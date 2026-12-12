import { Effect, Option } from "effect"
import {
  CHILD_PAGES_KEY,
  childHref,
  childPagesMarkdown,
  inFreeProTeam,
  liquidFields,
  readFrontMatter,
  replaceFields,
  versionFeatures,
  type ChildPage
} from "../core/front-matter.ts"
import {
  EMPTY_LIQUID_DATA,
  expandLiquid,
  featureEnabled,
  frontMatterTitle,
  isSatisfied,
  parseDataFile,
  restApiVersions,
  type LiquidData,
  type LiquidNeeds
} from "../core/liquid.ts"
import { splitFrontMatter } from "../core/page.ts"
import { articleMarkdown, decodeArticle } from "../core/blog.ts"
import { githubContentPath, pageId, type ArticleSource, type PageRef, type RepositorySource } from "../core/source.ts"
import { hasLiquid, rawVariables, variableFile, variableFilePath, variablePaths, variableResolver } from "../core/variables.ts"
import { SourceNotFound, SourceUnavailable } from "./errors.ts"
import { SourceArticles, SourceRepository, SourceSite } from "./ports.ts"
import { readFirst } from "./source-file.ts"

/** 取得した原文。 */
interface FetchedSource {
  /** 原文のリポジトリの中のファイル。 */
  readonly file: string
  readonly text: string
  /** 取得した時点の、原文のブランチのコミット。取得できなければ`undefined`。 */
  readonly commit: string | undefined
  /** 原文と、原文が参照するファイルを読む版。コミットが分かればコミット、分からなければブランチ。 */
  readonly revision: string
}

/** ページの原文を、原文のリポジトリの最新のコミットから取得する。 */
export const fetchSource = Effect.fn("fetchSource")(function* (ref: PageRef<RepositorySource>) {
  const { source } = ref
  const commit = yield* (yield* SourceRepository).latestCommit(source.repo, source.branch)
  const revision = Option.getOrElse(commit, () => source.branch)
  const found = yield* readFirst(source.repo, revision, source.candidates(ref.path))

  if (Option.isNone(found)) {
    return yield* new SourceNotFound({ page: pageId(source.host, ref.path) })
  }

  const fetched: FetchedSource = { ...found.value, commit: Option.getOrUndefined(commit), revision }

  return fetched
})

/** 取得した記事。 */
interface FetchedArticle {
  /** 題名と導入文をフロントマターにした原文。 */
  readonly text: string
  /** 原文のサイトでの、記事の最後の更新日時。 */
  readonly modifiedAt: string
}

/** 記事の原文を、原文のサイトが記事ごとに出すJSONから取得する。 */
export const fetchArticle = Effect.fn("fetchArticle")(function* (ref: PageRef<ArticleSource>) {
  const { source } = ref
  const url = source.articleUrl(ref.path)
  const json = yield* (yield* SourceArticles).read(url)

  if (Option.isNone(json)) {
    return yield* new SourceNotFound({ page: pageId(source.host, ref.path) })
  }

  const article = yield* decodeArticle(json.value).pipe(Effect.mapError((issue) => new SourceUnavailable({ url, detail: String(issue) })))
  const fetched: FetchedArticle = { text: articleMarkdown(article), modifiedAt: article.meta.modifiedAt }

  return fetched
})

// 原文のサイトの、REST APIの版の設定。`{{ allVersions[currentVersion].latestApiVersion }}`などが使う。
const REST_CONFIG = "src/rest/lib/config.json"

// Liquidの展開に足りない値のうち、リンク先の題名を除くものを、原文のリポジトリから取得して足す。
// 原文のリポジトリへの問い合わせが一度に集中しないよう、1つずつ取得する。
const fetchDataNeeds = Effect.fn("fetchDataNeeds")(function* (
  source: RepositorySource,
  revision: string,
  data: LiquidData,
  needs: LiquidNeeds
) {
  const repository = yield* SourceRepository
  const read = (file: string) => repository.read(source.repo, revision, file).pipe(Effect.map(Option.getOrUndefined))
  const features = new Map(data.features)
  const reusables = new Map(data.reusables)
  const files = new Map(data.files)

  for (const name of needs.features) {
    features.set(name, featureEnabled(yield* read(`data/features/${name}.yml`)))
  }

  for (const path of needs.reusables) {
    reusables.set(path, yield* read(`data/reusables/${path}.md`))
  }

  for (const path of needs.files) {
    files.set(path, parseDataFile(yield* read(`data/${path}.yml`)))
  }

  const apiVersions = needs.apiVersions ? restApiVersions(yield* read(REST_CONFIG)) : data.apiVersions
  const next: LiquidData = { ...data, features, reusables, files, apiVersions }

  return next
})

// 題名を引くリンク先を、原文のリポジトリのファイルとして読む。
const readLinked = (source: RepositorySource, revision: string, path: string) => readFirst(source.repo, revision, source.candidates(path))

/**
 * リンク先のページの題名。版の付いたパス(`/enterprise-cloud@latest/…`)は版を除いて引く。
 * 原文のリポジトリに無ければ、移動したページなので、原文のサイトの転送先(`redirect_from`から作られる)で引き直す。
 */
const linkedTitle = Effect.fn("linkedTitle")(function* (source: RepositorySource, revision: string, href: string) {
  const path = githubContentPath(href)
  const page = yield* readLinked(source, revision, path)

  if (Option.isSome(page)) {
    return frontMatterTitle(page.value.text)
  }

  const moved = yield* (yield* SourceSite).redirect(`https://${source.host}/en/${path}`)
  const target = Option.isSome(moved) ? yield* readLinked(source, revision, githubContentPath(moved.value)) : Option.none()

  return Option.getOrUndefined(Option.flatMap(target, ({ text }) => Option.fromUndefinedOr(frontMatterTitle(text))))
})

// 部品の中の部品、部品の中の条件分岐、データのファイルの区切りは段階的に分かる。部品の深さの上限より多く回れば足りる。
const MAX_ROUNDS = 12

type Fetcher<R> = (data: LiquidData, needs: LiquidNeeds) => Effect.Effect<LiquidData, SourceUnavailable, R>

/** 展開した文の並びと、展開できずに残したタグ。 */
interface ExpandedTexts {
  readonly texts: ReadonlyArray<string>
  readonly unresolved: ReadonlyArray<string>
}

// いくつかの文を同じ値で展開する。足りない値を取得して、足りなくなくなるまで展開し直す。
const expandAll = <R>(texts: ReadonlyArray<string>, fetchNeeds: Fetcher<R>): Effect.Effect<ExpandedTexts, SourceUnavailable, R> =>
  Effect.gen(function* () {
    let data = EMPTY_LIQUID_DATA

    for (let round = 0; ; round += 1) {
      const current = data
      const results = texts.map((text) => expandLiquid(text, current))

      const needs: LiquidNeeds = {
        features: new Set(results.flatMap((result) => [...result.needs.features])),
        reusables: new Set(results.flatMap((result) => [...result.needs.reusables])),
        titles: new Set(results.flatMap((result) => [...result.needs.titles])),
        files: new Set(results.flatMap((result) => [...result.needs.files])),
        apiVersions: results.some((result) => result.needs.apiVersions)
      }

      if (isSatisfied(needs) || round >= MAX_ROUNDS) {
        return { texts: results.map((result) => result.text), unresolved: [...new Set(results.flatMap((result) => result.unresolved))] }
      }

      data = yield* fetchNeeds(data, needs)
    }
  })

// 題名も取得する。
const githubFetcher =
  (source: RepositorySource, revision: string): Fetcher<SourceRepository | SourceSite> =>
  (data, needs) =>
    Effect.gen(function* () {
      const next = yield* fetchDataNeeds(source, revision, data, needs)
      const titles = new Map(data.titles)

      for (const path of needs.titles) {
        titles.set(path, yield* linkedTitle(source, revision, path))
      }

      return { ...next, titles }
    })

// 分類のページ(`children`のあるページ)の、下のページの題名と導入文。読者の版(fpt)に無いページは除く。
const childPages = Effect.fn("childPages")(function* (ref: PageRef<RepositorySource>, revision: string, children: ReadonlyArray<string>) {
  const repository = yield* SourceRepository
  const pages: ChildPage[] = []

  for (const child of children) {
    const href = childHref(ref.path, child)
    const found = yield* readLinked(ref.source, revision, githubContentPath(href))
    const front = Option.isSome(found) ? readFrontMatter(splitFrontMatter(found.value.text).front ?? "") : undefined
    const features = new Map<string, boolean>()

    for (const name of front === undefined ? [] : versionFeatures(front)) {
      features.set(
        name,
        featureEnabled(Option.getOrUndefined(yield* repository.read(ref.source.repo, revision, `data/features/${name}.yml`)))
      )
    }

    if (front?.title !== undefined && inFreeProTeam(front, (name) => features.get(name) === true)) {
      pages.push({ href, title: front.title, intro: front.intro })
    }
  }

  return pages
})

/** GitHub Docsのページを展開した結果。 */
interface ExpandedPage {
  readonly text: string
  /** 展開できずに字面のまま残したタグ。 */
  readonly unresolved: ReadonlyArray<string>
}

/**
 * GitHub Docsの原文のLiquidを、読者の版(fpt)で展開する。
 *
 * 本文のほか、フロントマターの題名、導入文、`permissions`、`product`も展開する。
 * 分類のページには、下のページの題名と導入文の一覧(`childPages`)をフロントマターに足し、本文と一緒に訳す。
 */
export const expandGithubLiquid = Effect.fn("expandGithubLiquid")(function* (
  text: string,
  ref: PageRef<RepositorySource>,
  revision: string
) {
  const { front, body } = splitFrontMatter(text)
  const parsed = front === undefined ? undefined : readFrontMatter(front)
  const fields = parsed === undefined ? new Map<string, string>() : new Map(liquidFields(parsed))
  const children = parsed?.children ?? []

  if (children.length > 0) {
    fields.set(CHILD_PAGES_KEY, childPagesMarkdown(yield* childPages(ref, revision, children)))
  }

  const keys = [...fields.keys()]
  const expanded = yield* expandAll([body, ...fields.values()], githubFetcher(ref.source, revision))
  const values = new Map(keys.map((key, index) => [key, (expanded.texts[index + 1] ?? "").trim()]))
  const prefix = front === undefined ? "" : `---\n${replaceFields(front, values)}\n---\n`
  const page: ExpandedPage = { text: prefix + (expanded.texts[0] ?? ""), unresolved: expanded.unresolved }

  return page
})

// 変数の値のLiquidを、読者の版(fpt)で展開する。展開できないタグが残れば`undefined`。
const expandVariable = Effect.fn("expandVariable")(function* (value: string, source: RepositorySource, revision: string) {
  const result = yield* expandAll([value], (data, needs) => fetchDataNeeds(source, revision, data, needs))

  return result.unresolved.length === 0 ? result.texts[0] : undefined
})

// 変数の値のLiquidを展開する回数の上限。値の中の変数の値の中の変数、と続く深さ。
const MAX_VARIABLE_ROUNDS = 5

/**
 * 原文に出てくる`{% data variables.… %}`の値を引く関数を作る。変数のファイルは、出てくるものだけを取得する。
 *
 * GitHub Docsの変数の値にLiquid(`{% ifversion %}`や`{% octicon %}`)があれば、読者の版(fpt)で展開する。
 */
export const loadVariables = Effect.fn("loadVariables")(function* (text: string, source: RepositorySource, revision: string) {
  const repository = yield* SourceRepository
  const files = new Map<string, string | undefined>()
  const expanded = new Map<string, string | undefined>()
  let paths: string[] = [...variablePaths(text)]

  for (let round = 0; round < MAX_VARIABLE_ROUNDS && paths.length > 0; round += 1) {
    for (const file of new Set(paths.map((path) => variableFile(path)))) {
      if (!files.has(file)) {
        files.set(file, Option.getOrUndefined(yield* repository.read(source.repo, revision, variableFilePath(file))))
      }
    }

    const raw = rawVariables(files)
    const withLiquid = paths.filter((path) => !expanded.has(path) && hasLiquid(raw(path) ?? ""))
    paths = []

    for (const path of withLiquid) {
      const value = source.host === "docs.github.com" ? yield* expandVariable(raw(path) ?? "", source, revision) : undefined
      expanded.set(path, value)
      paths.push(...variablePaths(value ?? ""))
    }
  }

  return variableResolver(files, expanded)
})

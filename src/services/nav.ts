import { Effect, Option, Schema } from "effect"
import { githubNavEntry, navItem, NavTreeSchema, VscodeTocSchema, vscodeNav, type NavItem, type NavTree } from "../core/nav.ts"
import { repositorySourceOf, type RepositorySource } from "../core/source.ts"
import { replaceVariables } from "../core/variables.ts"
import { SourceNotFound, SourceUnavailable } from "./errors.ts"
import { loadVariables } from "./source.ts"
import { SourceRepository, TranslationStore } from "./ports.ts"
import { readFirst } from "./source-file.ts"

const VSCODE = repositorySourceOf("code.visualstudio.com")
const GITHUB = repositorySourceOf("docs.github.com")

const VSCODE_TOC = "docs/toc.json"

/** ナビゲーションの名前。訳文の置き場所に、この名前で書く。 */
const VSCODE_NAV = "code.visualstudio.com"
const githubNavName = (product: string): string => `docs.github.com/en/${product}`

/** VS Codeのドキュメントのナビゲーションを、原文のリポジトリの`docs/toc.json`から作る。 */
const fetchVscodeNav = Effect.fn("fetchVscodeNav")(function* (source: RepositorySource) {
  const text = yield* (yield* SourceRepository).read(source.repo, source.branch, VSCODE_TOC)

  if (Option.isNone(text)) {
    return yield* new SourceNotFound({ page: `${source.repo}/${VSCODE_TOC}` })
  }

  const toc = yield* Schema.decodeEffect(Schema.fromJsonString(VscodeTocSchema))(text.value).pipe(
    Effect.mapError((issue) => new SourceUnavailable({ url: `${source.repo}/${VSCODE_TOC}`, detail: String(issue) }))
  )

  return vscodeNav(toc)
})

// GitHub Docsの製品の階層は、製品、分類、話題、記事の4段まで。
const MAX_GITHUB_DEPTH = 4

interface GithubPage {
  readonly path: string
  readonly title: string | undefined
  readonly children: ReadonlyArray<GithubPage>
}

// pathはenを除いたサイトのパス(get-started/learning-about-github)。下のページを順に読む。
// 原文のリポジトリへの問い合わせが一度に集中しないよう、1つずつ読む。
const readGithubPage = (
  source: RepositorySource,
  path: string,
  depth: number
): Effect.Effect<Option.Option<GithubPage>, SourceUnavailable, SourceRepository> =>
  Effect.gen(function* () {
    const found = yield* readFirst(source.repo, source.branch, source.candidates(path))
    const entry = Option.flatMap(found, (file) => githubNavEntry(file.text))

    if (Option.isNone(entry)) {
      return Option.none()
    }

    const children: GithubPage[] = []

    if (depth < MAX_GITHUB_DEPTH) {
      for (const child of entry.value.children) {
        const page = yield* readGithubPage(source, `${path}/${child.replaceAll(/^\/+|\/+$/g, "")}`, depth + 1)

        if (Option.isSome(page)) {
          children.push(page.value)
        }
      }
    }

    return Option.some({ path, title: entry.value.title, children })
  })

const titlesOf = (page: GithubPage): ReadonlyArray<string> => [page.title ?? "", ...page.children.flatMap(titlesOf)]

const toNavItem = (page: GithubPage, resolve: (path: string) => string): NavItem =>
  navItem(
    resolve(page.title ?? page.path),
    { page: `docs.github.com/en/${page.path}` },
    page.children.map((child) => toNavItem(child, resolve))
  )

/** GitHub Docsの製品(`get-started`など)のナビゲーションを、原文の`index.md`の`children`をたどって作る。 */
const fetchGithubNav = Effect.fn("fetchGithubNav")(function* (source: RepositorySource, product: string) {
  const found = yield* readGithubPage(source, product, 1)

  if (Option.isNone(found)) {
    return yield* new SourceNotFound({ page: githubNavName(product) })
  }

  const root = found.value
  const resolver = yield* loadVariables(titlesOf(root).join("\n"), source, source.branch)
  const resolve = (title: string): string => replaceVariables(title, resolver)

  const tree: NavTree = {
    title: resolve(root.title ?? product),
    page: `docs.github.com/en/${product}`,
    items: root.children.map((child) => toNavItem(child, resolve))
  }

  return tree
})

/** 訳したページから、ナビゲーションが要る原文のサイトと製品を決める。 */
const navNamesFor = (pages: ReadonlyArray<string>): ReadonlyArray<string> => {
  const names = new Set<string>()

  for (const page of pages) {
    const github = /^docs\.github\.com\/en\/([^/]+)/.exec(page)

    if (page.startsWith("code.visualstudio.com/docs/")) {
      names.add(VSCODE_NAV)
    } else if (github !== null) {
      names.add(githubNavName(github[1] ?? ""))
    }
  }

  return [...names].toSorted()
}

const fetchNav = (name: string) => {
  if (name === VSCODE_NAV && VSCODE !== undefined) {
    return fetchVscodeNav(VSCODE)
  }

  const product = /^docs\.github\.com\/en\/(.+)$/.exec(name)?.[1]

  return product === undefined || GITHUB === undefined ? Effect.fail(new SourceNotFound({ page: name })) : fetchGithubNav(GITHUB, product)
}

/**
 * 訳したページが載る、原文のサイトのナビゲーションを取り込み、訳文の置き場所に書く。
 *
 * 原文のナビゲーションは訳文とは別に変わるので、ジョブのたびに取り込み直す。
 */
const encodeNav = Schema.encodeEffect(Schema.fromJsonString(NavTreeSchema))

export const refreshNavs = Effect.fn("refreshNavs")(function* () {
  const store = yield* TranslationStore
  const names = navNamesFor((yield* store.list).map((stored) => stored.page))

  for (const name of names) {
    const tree = yield* fetchNav(name)
    yield* store.writeNav(name, yield* encodeNav(tree))
  }

  return names
})

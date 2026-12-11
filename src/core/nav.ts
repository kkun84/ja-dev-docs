/**
 * 原文のサイトの左側のナビゲーション。原文のサイトと同じ並びで見せ、訳があるページは訳の題名にする。
 *
 * VS Codeは原文のリポジトリの`docs/toc.json`、GitHub Docsは製品ごとの`index.md`の`children`から作る。
 */
import { Option, Schema, SchemaTransformation } from "effect"
import { parse as parseYaml } from "yaml"
import { splitFrontMatter } from "./page.ts"
import { hostLabel, hostOf, sectionOf } from "./site.ts"

/** ナビゲーションの1項目。 */
export interface NavItem {
  readonly title: string
  /** このサイトでのページの場所。見出しだけの項目と、原文のサイトの外へのリンクは`undefined`。 */
  readonly page: string | undefined
  /** 原文のサイトの外へのリンク。 */
  readonly url: string | undefined
  readonly children: ReadonlyArray<NavItem>
}

/** 1つのナビゲーション。VS Codeはドキュメント全体、GitHub Docsは製品ごとに1つ。 */
export interface NavTree {
  /** 一番上の見出し。 */
  readonly title: string
  /** 見出しのリンク先のページの場所。 */
  readonly page: string | undefined
  readonly items: ReadonlyArray<NavItem>
}

interface EncodedNavItem {
  readonly title: string
  readonly page: string | null
  readonly url: string | null
  readonly children: ReadonlyArray<EncodedNavItem>
}

// JSONは`undefined`を書けないので、無い場所は`null`で書く。
const OptionalString = Schema.NullOr(Schema.String).pipe(
  Schema.decodeTo(
    Schema.UndefinedOr(Schema.String),
    SchemaTransformation.transform({ decode: (value) => value ?? undefined, encode: (value) => value ?? null })
  )
)

/** ナビゲーションのJSONの形。ジョブが書き、サイトのビルドが読む。 */
const NavItemSchema: Schema.Codec<NavItem, EncodedNavItem> = Schema.Struct({
  title: Schema.String,
  page: OptionalString,
  url: OptionalString,
  children: Schema.Array(Schema.suspend(() => NavItemSchema))
})

export const NavTreeSchema = Schema.Struct({
  title: Schema.String,
  page: OptionalString,
  items: Schema.Array(NavItemSchema)
})

/** 項目を作る。 */
export const navItem = (
  title: string,
  link: { readonly page?: string; readonly url?: string },
  children: ReadonlyArray<NavItem> = []
): NavItem => ({
  title,
  page: link.page,
  url: link.url,
  children
})

// VS Codeのtoc.jsonの形。topicsの1項目は[題名, パス]か[題名, パス, 設定]で、設定が節のときは題名とパスが空。
interface TocSection {
  readonly name: string
  readonly topics: ReadonlyArray<TocTopic>
}
type TocTopic = readonly [string, string] | readonly [string, string, TocOptions]
type TocOptions = TocSection | { readonly secondary?: boolean | undefined }

const TocSectionSchema: Schema.Codec<TocSection> = Schema.Struct({
  name: Schema.String,
  topics: Schema.Array(Schema.suspend(() => TocTopicSchema))
})
const TocOptionsSchema: Schema.Codec<TocOptions> = Schema.Union([
  Schema.suspend(() => TocSectionSchema),
  Schema.Struct({ secondary: Schema.optional(Schema.Boolean) })
])
const TocTopicSchema: Schema.Codec<TocTopic> = Schema.Union([
  Schema.Tuple([Schema.String, Schema.String]),
  Schema.Tuple([Schema.String, Schema.String, TocOptionsSchema])
])

/** VS Codeの`docs/toc.json`の形。外から入る値なので、使う前にこれでdecodeする。 */
export const VscodeTocSchema = Schema.Array(TocSectionSchema)

const VSCODE = "code.visualstudio.com"

// toc.jsonのパスは/docs/editing/codebasicsのようなサイトのパス。外のサイトへのリンクもある。
const vscodeLink = (path: string): { readonly page?: string; readonly url?: string } => {
  if (/^https?:\/\//.test(path)) {
    return { url: path }
  }
  const clean = path.replace(/#.*$/, "").replaceAll(/^\/+|\/+$/g, "")
  return clean === "" ? {} : { page: `${VSCODE}/${clean}` }
}

const isSection = (options: TocOptions | undefined): options is TocSection => options !== undefined && "topics" in options

const tocItems = (topics: ReadonlyArray<TocTopic>): ReadonlyArray<NavItem> =>
  topics.map(([title, path, options]) =>
    isSection(options) ? navItem(options.name, {}, tocItems(options.topics)) : navItem(title, vscodeLink(path))
  )

/** VS Codeのドキュメントのナビゲーション。原文のサイトと同じく、一番上の節を並べる。 */
export const vscodeNav = (toc: ReadonlyArray<TocSection>): NavTree => ({
  title: "ドキュメント",
  page: `${VSCODE}/docs`,
  items: toc.map((section) => navItem(section.name, {}, tocItems(section.topics)))
})

const someItem = (items: ReadonlyArray<NavItem>, found: (item: NavItem) => boolean): boolean =>
  items.some((item) => found(item) || someItem(item.children, found))

/** ナビゲーションに、そのページが載っているか。 */
const navHas = (tree: NavTree, page: string): boolean => tree.page === page || someItem(tree.items, (item) => item.page === page)

/** ナビゲーションのうち、そのページが載っているもの。どれにも無ければ`undefined`。 */
export const navFor = (trees: ReadonlyArray<NavTree>, page: string): NavTree | undefined => trees.find((tree) => navHas(tree, page))

const localizeItems = (items: ReadonlyArray<NavItem>, titles: ReadonlyMap<string, string>): ReadonlyArray<NavItem> =>
  items.map((item) => ({
    ...item,
    title: (item.page === undefined ? undefined : titles.get(item.page)) ?? item.title,
    children: localizeItems(item.children, titles)
  }))

/** 訳があるページの題名を、訳の題名にする。 */
export const localizeNav = (tree: NavTree, titles: ReadonlyMap<string, string>): NavTree => ({
  ...tree,
  title: (tree.page === undefined ? undefined : titles.get(tree.page)) ?? tree.title,
  items: localizeItems(tree.items, titles)
})

/** ナビゲーションに載っているページ1つ。 */
interface NavPage {
  readonly page: string
  readonly title: string
  /** 一番上の見出しから、ページの1つ上までの見出し。 */
  readonly trail: ReadonlyArray<string>
}

const pagesOf = (items: ReadonlyArray<NavItem>, trail: ReadonlyArray<string>): ReadonlyArray<NavPage> =>
  items.flatMap((item) => [
    ...(item.page === undefined ? [] : [{ page: item.page, title: item.title, trail }]),
    ...pagesOf(item.children, [...trail, item.title])
  ])

/** ナビゲーションに載っているページを、載っている順に並べる。同じページが何度も載っていれば、最初の1つだけにする。 */
export const navPages = (tree: NavTree): ReadonlyArray<NavPage> => {
  const seen = new Set<string>()
  return pagesOf(tree.items, [tree.title]).filter((entry) => {
    const fresh = !seen.has(entry.page)
    seen.add(entry.page)
    return fresh
  })
}

/** ページまでの項目の並び。パンくずリストと、ナビゲーションのどの節を開くかに使う。ページが無ければ空。 */
export const pathTo = (items: ReadonlyArray<NavItem>, page: string): ReadonlyArray<NavItem> => {
  for (const item of items) {
    if (item.page === page) {
      return [item]
    }
    const below = pathTo(item.children, page)
    if (below.length > 0) {
      return [item, ...below]
    }
  }
  return []
}

const MAX_FALLBACK_ITEMS = 200

/**
 * 原文のナビゲーションがまだ取り込まれていないときのナビゲーション。同じ節の訳したページだけを、場所の順に並べる。
 *
 * 全ページを並べると、1ページ足すたびに全ページのHTMLが変わり、サイトの大きさがページ数の2乗で増えるため。
 */
export const fallbackNav = (pages: ReadonlyArray<{ readonly id: string; readonly title: string }>, current: string): NavTree => {
  const section = sectionOf(current)
  return {
    title: `${hostLabel(hostOf(current))}: ${section.split("/").slice(1).join("/")}`,
    page: undefined,
    items: pages
      .filter((page) => sectionOf(page.id) === section)
      .toSorted((left, right) => left.id.localeCompare(right.id))
      .slice(0, MAX_FALLBACK_ITEMS)
      .map((page) => navItem(page.title, { page: page.id }))
  }
}

const GithubFrontMatterSchema = Schema.Struct({
  title: Schema.optional(Schema.String),
  shortTitle: Schema.optional(Schema.String),
  children: Schema.optional(Schema.Array(Schema.String))
})

/** GitHub Docsの原文の、ナビゲーションに使うフロントマター。 */
interface GithubNavEntry {
  /** 題名。`shortTitle`があればそれ。Liquidは展開していない。 */
  readonly title: string | undefined
  /** 下に並ぶページの、このページからの相対パス(`/learning-about-github`など)。 */
  readonly children: ReadonlyArray<string>
}

/** GitHub Docsの原文のフロントマターから、題名と下に並ぶページを取り出す。読めなければ`None`。 */
export const githubNavEntry = (markdown: string): Option.Option<GithubNavEntry> => {
  const { front } = splitFrontMatter(markdown)
  return Option.fromUndefinedOr(front).pipe(
    Option.flatMap((yaml) => Schema.decodeUnknownOption(GithubFrontMatterSchema)(parseYamlOrUndefined(yaml))),
    Option.map((fields) => ({ title: fields.shortTitle ?? fields.title, children: fields.children ?? [] }))
  )
}

const parseYamlOrUndefined = (yaml: string): unknown => {
  try {
    return parseYaml(yaml)
  } catch {
    return undefined
  }
}

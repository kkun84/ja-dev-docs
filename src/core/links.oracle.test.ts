import { differs, oracleProperty, pass, type Observation } from "@tanstack/oracles"
import { Match } from "effect"
import * as fc from "fast-check"
import { rewriteLink, type LinkOrigin } from "./links.ts"
import { sourceOf } from "./source.ts"

// 「リンクの向き先」の法則を、小さなモデルと突き合わせる。訳があるページへのリンクだけがこのサイトに向き、
// 訳が無いページや外のサイトへのリンクは原文のURLのまま。#の後ろは保つ。このサイトへ向けるときは、クエリのplatformとtoolだけを残す。
// VS Codeの原文がパスか#だけで書いた見出しへのリンクは、原文のサイトと同じく#の後ろに_を付ける。
// 相対リンクの「原文のURL」は、原文のページを基準に解決した、原文のサイトの絶対URLを指す。
//
// モデルは本番のlinks.tsもsource.tsも使わない。生成する側で、どのサイトのどのページ(または画像)へのリンクかと、
// そのページのサイトでのパスを表で持ち、リンクの書き方(相対、/始まり、絶対URL)はその表から組み立てる。
// 期待するhrefは、書き方を解かずに、表のパスと訳の有無とクエリと#の後ろから直接作る。
// 訳文を描画するページの原文での場所(PageRef)だけは、本番の呼び出し元と同じく、source.tsの原文のサイトの決まりで作る。

const VSCODE = "code.visualstudio.com"
const GITHUB = "docs.github.com"
const MERMAID = "mermaid.js.org"
const BLOG = "blog.github.com"

// 原文のサイトが同じパスのままblog.github.comへ転送する、GitHub Blogの別のホスト名。
const BLOG_ALIAS = "github.blog"

// リンクに付くクエリ。表示する手順を選ぶplatformとtoolと、それ以外が混ざるもの。
const QUERIES = ["?view=all", "?platform=mac", "?view=all&tool=cli&platform=linux", "?toolbar=1&tool=webui"] as const

// VS Codeのページ。原文のリポジトリのファイルと、サイトでのパス。サイトのパスは原文のサイトのURLを見て書いた。
interface VscodePage {
  readonly file: string
  readonly path: string
}

const VSCODE_PAGES: ReadonlyArray<VscodePage> = [
  { file: "docs/agents/overview.md", path: "docs/agents/overview" },
  { file: "docs/agents/quickstart.md", path: "docs/agents/quickstart" },
  { file: "docs/editing/codebasics.md", path: "docs/editing/codebasics" },
  { file: "docs/setup/index.md", path: "docs/setup" },
  { file: "docs/index.md", path: "docs" },
  { file: "release-notes/v1_146.md", path: "updates/v1_146" },
  { file: "release-notes/v1_147.md", path: "updates/v1_147" }
]

// GitHub Docsのページ。言語も版も無いパス。サイトでのパスは前にenが付く。
const GITHUB_PAGES: ReadonlyArray<string> = ["copilot/x", "copilot/y", "copilot/concepts/agents", ""]
const githubPath = (page: string): string => (page === "" ? "en" : `en/${page}`)

// GitHub Docsのリンクに書かれる版。free-pro-team@latestはgithub.comの版で、書かなくても同じページ。
// Enterpriseの版は別のページで、このサイトは訳さない。
const VERSIONS = ["", "free-pro-team@latest", "enterprise-cloud@latest"] as const

type Version = (typeof VERSIONS)[number]

const ENTERPRISE: Version = "enterprise-cloud@latest"

const joinPath = (...parts: ReadonlyArray<string>): string => parts.filter((part) => part !== "").join("/")

// GitHub Docsのページの、リンクに書いたとおりのサイトでのパスと、ページとしてのサイトでのパス。
const githubWritten = (page: string, version: Version): string => joinPath("en", version, page)

const githubCanonical = (page: string, version: Version): string =>
  version === ENTERPRISE ? githubWritten(page, version) : githubPath(page)

// Mermaidのページ。原文のリポジトリのファイルと、サイトでのパスと、原文のサイトのURLでのパス。
// 原文のサイトのURLは、原文のサイトを見て書いた(index.mdはディレクトリ、ほかは.html)。トップページ(docs/index.md)は訳さない。
interface MermaidPage {
  readonly file: string
  readonly path: string
  readonly served: string
}

const MERMAID_PAGES: ReadonlyArray<MermaidPage> = [
  { file: "docs/intro/index.md", path: "intro", served: "intro/" },
  { file: "docs/syntax/flowchart.md", path: "syntax/flowchart", served: "syntax/flowchart.html" },
  { file: "docs/syntax/gantt.md", path: "syntax/gantt", served: "syntax/gantt.html" },
  { file: "docs/config/setup/README.md", path: "config/setup/README", served: "config/setup/README.html" },
  { file: "docs/index.md", path: "", served: "" }
]

const mermaidUrl = (path: string): string => {
  const page = MERMAID_PAGES.find((candidate) => candidate.path === path)

  if (page === undefined) {
    throw new Error(`no Mermaid page at ${path}`)
  }

  return `https://${MERMAID}/${page.served}`
}

// GitHub Blogの記事。リンクに書くパスと、ページとしてのサイトでのパス。原文のサイトは、大文字のパスを小文字のパスへ転送する。
// 記事のURLは、サイトでのパスの後ろに/を付けたもの。
interface BlogPage {
  readonly written: string
  readonly path: string
}

const BLOG_PAGES: ReadonlyArray<BlogPage> = [
  { written: "changelog/2026-12-11-y", path: "changelog/2026-12-11-y" },
  { written: "ai-and-ml/github-copilot/x", path: "ai-and-ml/github-copilot/x" },
  { written: "ai-and-ml/github-copilot/w", path: "ai-and-ml/github-copilot/w" },
  { written: "news-insights/Company-News/z", path: "news-insights/company-news/z" }
]

// GitHub Blogの記事から指す、記事ではないもの。パスはサイトの/からのもの。
// 拡張子のあるファイルと、トップページ(空のパス)と、記事を返すAPI(api/)は、原文のサイトのそのURLから読む。
// slashableは、書かれた末尾の/を保つもの(ファイルではないもの)。mediaOnlyは拡張子の無い画像で、img要素などから参照されるときだけ現れる。
interface BlogAsset {
  readonly path: string
  readonly slashable: boolean
  readonly mediaOnly: boolean
}

const BLOG_ASSETS: ReadonlyArray<BlogAsset> = [
  { path: "wp-content/uploads/2026/12/chart.png", slashable: false, mediaOnly: false },
  { path: "wp-content/uploads/2026/12/demo.mp4", slashable: false, mediaOnly: false },
  { path: "wp-content/uploads/2026/12/Diagram", slashable: false, mediaOnly: true },
  { path: "api/article", slashable: true, mediaOnly: false },
  { path: "API", slashable: true, mediaOnly: false },
  { path: "", slashable: true, mediaOnly: false }
]

// Mermaidのページから指す、ページではないもの。hrefはリンクに書く形(相対パスはfileから組み立てる)。
// docs/の中のファイルはリポジトリのmasterから、docs/の外はGitHubのファイルのページ、/始まりは原文のサイトから読む。
interface MermaidAsset {
  readonly file: string
  readonly rooted: boolean
  readonly served: string
}

const MERMAID_RAW = "https://raw.githubusercontent.com/mermaid-js/mermaid/master"

const MERMAID_ASSETS: ReadonlyArray<MermaidAsset> = [
  { file: "docs/syntax/img/flowchart.png", rooted: false, served: `${MERMAID_RAW}/docs/syntax/img/flowchart.png` },
  { file: "docs/intro/img/diagram", rooted: false, served: `${MERMAID_RAW}/docs/intro/img/diagram` },
  { file: "docs/community/data.json", rooted: false, served: `${MERMAID_RAW}/docs/community/data.json` },
  {
    file: "packages/mermaid/src/mermaid.ts",
    rooted: false,
    served: "https://github.com/mermaid-js/mermaid/blob/master/packages/mermaid/src/mermaid.ts"
  },
  { file: "/header.png", rooted: true, served: `https://${MERMAID}/header.png` }
]

// VS Codeの画像、動画、ファイル。原文のサイトが配信している場所は、原文のサイトのURLを見て書いた。
// mediaOnlyは拡張子の無い画像で、img要素などから参照されるときだけ現れる。
interface VscodeAsset {
  readonly file: string
  readonly served: string
  readonly mediaOnly: boolean
}

const VSCODE_ASSETS: ReadonlyArray<VscodeAsset> = [
  { file: "docs/agents/images/overview/chat.png", served: `https://${VSCODE}/assets/docs/agents/overview/chat.png`, mediaOnly: false },
  {
    file: "docs/editing/images/codebasics/multi.gif",
    served: `https://${VSCODE}/assets/docs/editing/codebasics/multi.gif`,
    mediaOnly: false
  },
  { file: "release-notes/images/1_147/agent.mp4", served: `https://${VSCODE}/assets/updates/1_147/agent.mp4`, mediaOnly: false },
  { file: "docs/agents/images/diagram", served: `https://${VSCODE}/assets/docs/agents/diagram`, mediaOnly: true },
  { file: "docs/files/sample.zip", served: `https://${VSCODE}/docs/files/sample.zip`, mediaOnly: false }
]

// GitHub Docsの画像は、サイトの/assets/から配信される。
const GITHUB_ASSETS: ReadonlyArray<string> = ["/assets/images/help/copilot/chat.png", "/assets/cb-1234/images/help/x.gif"]

// 訳文を描画するページ。VS Codeのページか、GitHub Docsのページか、Mermaidのページか、GitHub Blogの記事。
type Origin =
  | { readonly site: "vscode"; readonly page: VscodePage }
  | { readonly site: "github"; readonly page: string }
  | { readonly site: "mermaid"; readonly page: MermaidPage }
  | { readonly site: "blog"; readonly page: BlogPage }

const sourceFor = (host: string) => {
  const source = sourceOf(host)

  if (source === undefined) {
    throw new Error(`no source for ${host}`)
  }

  return source
}

const linkOrigin = (origin: Origin): LinkOrigin => {
  if (origin.site === "vscode") {
    return { page: { source: sourceFor(VSCODE), path: origin.page.path }, file: origin.page.file }
  }

  if (origin.site === "mermaid") {
    return { page: { source: sourceFor(MERMAID), path: origin.page.path }, file: origin.page.file }
  }

  if (origin.site === "blog") {
    return { page: { source: sourceFor(BLOG), path: origin.page.path }, file: undefined }
  }

  return { page: { source: sourceFor(GITHUB), path: githubPath(origin.page) }, file: `content/${origin.page}.md` }
}

// リンク先の種類。モデルはこれだけから期待するhrefを作る。
// page: 原文のサイトのページ。pathはページとしてのサイトでのパス。writtenAsUrlは、原文のリンクが絶対URLで書かれていたか。
// asset: 画像などの、配信される場所が決まっているもの。
// asWritten: 外のサイト、ほかのスキーム、GitHub DocsとMermaidの#だけのリンク。書かれたまま残る。
// vscodeFragment: VS Codeのページの、#だけのリンク。
type Target =
  | {
      readonly kind: "page"
      readonly host: string
      readonly path: string
      readonly query: string
      readonly hash: string
      readonly writtenAsUrl: boolean
    }
  | { readonly kind: "asset"; readonly served: string; readonly query: string; readonly hash: string }
  | { readonly kind: "asWritten" }
  | { readonly kind: "vscodeFragment" }

interface Link {
  readonly href: string
  readonly media: boolean
  readonly target: Target
}

// 描画したページ1つ分。訳文を描画するページと、訳があるページと、そのページの中のリンク。
interface Plan {
  readonly origin: Origin
  // 訳があるページの場所(https://を除いた原文のURL)。
  readonly translated: ReadonlyArray<string>
  readonly links: ReadonlyArray<Link>
}

// 訳があるかを引く場所。原文のURLから`https://`を除いた形。
const siteId = (host: string, path: string): string => `${host}/${path}`

// 訳がありうるページ。Enterpriseの版は、このサイトが受け付けないので入らない。
const ALL_IDS: ReadonlyArray<string> = [
  ...VSCODE_PAGES.map((page) => siteId(VSCODE, page.path)),
  ...GITHUB_PAGES.map((page) => siteId(GITHUB, githubPath(page))),
  ...MERMAID_PAGES.flatMap((page) => (page.path === "" ? [] : [siteId(MERMAID, page.path)])),
  ...BLOG_PAGES.map((page) => siteId(BLOG, page.path))
]

// モデル。訳があればこのサイトの/<host>/<path>に#の後ろを付け、無ければ原文のURLにする。
// 原文のURLは、絶対URLで書かれていれば書かれたまま(//始まりはhttps:を補う)、パスで書かれていれば、
// 表にあるサイトでのパスから組み立てた絶対URL(Mermaidは表の原文のサイトのURL)にクエリと#の後ろを付けたもの。画像は表の配信元にクエリと#の後ろを付ける。
// 外のリンクは書かれたまま。
const asWritten = (href: string): string => (href.startsWith("//") ? `https:${href}` : href)

// VS Codeの原文のサイトの見出しのIDは、前に_が付く。空の#と、すでに_で始まるものはそのまま。
const underscored = (hash: string): string => (hash === "" || hash === "#" || hash.startsWith("#_") ? hash : `#_${hash.slice(1)}`)

// このサイトへ向けるときに残すクエリ。platformとtoolの組だけを、書かれた順に残す。
const siteQuery = (query: string): string => {
  const kept =
    query === ""
      ? []
      : query
          .slice(1)
          .split("&")
          .filter((pair) => pair.startsWith("platform=") || pair.startsWith("tool="))

  return kept.length === 0 ? "" : `?${kept.join("&")}`
}

const expectedHref = (link: Link, translated: ReadonlySet<string>): string => {
  const target = link.target

  if (target.kind === "asset") {
    return `${target.served}${target.query}${target.hash}`
  }

  if (target.kind === "asWritten") {
    return asWritten(link.href)
  }

  if (target.kind === "vscodeFragment") {
    return underscored(link.href)
  }

  const id = siteId(target.host, target.path)
  const hash = target.host === VSCODE && !target.writtenAsUrl ? underscored(target.hash) : target.hash

  if (translated.has(id)) {
    return `/${id}${siteQuery(target.query)}${hash}`
  }

  if (target.writtenAsUrl) {
    return asWritten(link.href)
  }

  const url = Match.value(target.host).pipe(
    Match.when(MERMAID, () => mermaidUrl(target.path)),
    Match.when(BLOG, () => `https://${id}/`),
    Match.orElse(() => `https://${id}`)
  )

  return `${url}${target.query}${hash}`
}

const model = (plan: Plan): ReadonlyArray<string> => {
  const translated = new Set(plan.translated)

  return plan.links.map((link) => expectedHref(link, translated))
}

// リンクの書き方を組み立てる道具。モデルは使わない。
const directoryParts = (file: string): ReadonlyArray<string> => file.split("/").slice(0, -1)

// fromのファイルから見た、toのファイルへの最短の相対パス。
const relativePath = (from: string, to: string): string => {
  const fromDirectory = directoryParts(from)
  const toParts = to.split("/")
  let common = 0

  while (common < fromDirectory.length && common < toParts.length - 1 && fromDirectory[common] === toParts[common]) {
    common += 1
  }

  return [...Array.from({ length: fromDirectory.length - common }, () => ".."), ...toParts.slice(common)].join("/")
}

// 同じファイルを指す、相対パスの書き方の揺れ。./を付ける、いったん最上位まで上がってから下る。
type RelativeForm = "shortest" | "dot" | "detour"

const relativeHref = (from: string, to: string, form: RelativeForm): string => {
  const shortest = relativePath(from, to)

  if (form === "dot") {
    return shortest.startsWith("..") ? shortest : `./${shortest}`
  }

  return form === "detour" ? `${"../".repeat(directoryParts(from).length)}${to}` : shortest
}

// 書かれたまま残るリンク。外のサイト(訳があるページと同じパスを持つものも)、//始まり、大文字のスキーム、
// 解釈できない絶対URL、http以外のスキーム、#だけ、空。
const OUTSIDE: ReadonlyArray<string> = [
  "https://example.com/docs/agents/quickstart",
  "https://example.com/en/copilot/y#usage",
  'https://example.com/?a=1&b="x"',
  "//example.com/x",
  "HTTP://Example.com/Docs#Top",
  "https://github.com/microsoft/vscode/issues/1#issuecomment-1",
  "https://[bad",
  "mailto:someone@example.com",
  "Mailto:someone@example.com",
  "vscode:extension/ms-python.python",
  "command:workbench.action.files.save",
  "#top",
  "#",
  ""
]

// 訳文を描画するページ。docs/index.mdを除くVS Codeのページと、GitHub Docsの2ページと、トップページを除くMermaidのページ。
const ORIGINS: ReadonlyArray<Origin> = [
  ...VSCODE_PAGES.flatMap((page): ReadonlyArray<Origin> => (page.file === "docs/index.md" ? [] : [{ site: "vscode", page }])),
  { site: "github", page: "copilot/x" },
  { site: "github", page: "copilot/concepts/agents" },
  ...MERMAID_PAGES.flatMap((page): ReadonlyArray<Origin> => (page.path === "" ? [] : [{ site: "mermaid", page }])),
  ...BLOG_PAGES.map((page): Origin => ({ site: "blog", page }))
]

// 生成する履歴は、shrinkできるよう、表の番号と書き方の選択だけの値にする。resolveが、それを表から引いて、
// リンクのhrefと、モデルが使うリンク先の種類に組み立てる。
const KINDS = ["vscodePage", "githubPage", "mermaidPage", "blogPage", "asset", "outside"] as const
const FORMS = ["url", "shortest", "dot", "detour", "root", "rootWithoutMd"] as const
const HASHES = ["", "#usage", "#step-2_b", "#_hot-exit"] as const
const SCHEMES = ["https://", "http://", "HTTPS://", "//"] as const

// リンク1つの選び方。itemは種類ごとの表の番号(表の長さで割った余りを使う)。
// formは書き方で、urlは絶対URL、ほかはパス。パスで書けないリンク(ほかのサイトの原文のページ)はurlになる。
// scheme、upperHost、slashは絶対URLの書き方の揺れ(スキーム、ホスト名の大文字、末尾の/)。queryはクエリを付けるか、
// queryItemは付けるクエリの表の番号。
// languageとversionはGitHub Docsのリンクの揺れで、絶対URLに/en/を書くかと、書く版。
// aliasはGitHub Blogの絶対URLの揺れで、ホスト名をgithub.blogと書くか。
interface LinkSpec {
  readonly kind: (typeof KINDS)[number]
  readonly item: number
  readonly form: (typeof FORMS)[number]
  readonly hash: (typeof HASHES)[number]
  readonly scheme: (typeof SCHEMES)[number]
  readonly upperHost: boolean
  readonly slash: boolean
  readonly query: boolean
  readonly queryItem: number
  readonly media: boolean
  readonly language: boolean
  readonly version: Version
  readonly alias: boolean
}

interface History {
  // ORIGINSの番号。
  readonly origin: number
  readonly translated: ReadonlyArray<string>
  readonly links: ReadonlyArray<LinkSpec>
}

const pick = <T>(table: ReadonlyArray<T>, index: number): T => {
  const item = table[index % table.length]

  if (item === undefined) {
    throw new Error(`empty table at ${index}`)
  }

  return item
}

const queryOf = (spec: LinkSpec): string => (spec.query ? pick(QUERIES, spec.queryItem) : "")

// 末尾の/は、パスが空のときは足さない(ホストの直後の/と重なるため)。
const absoluteUrl = (spec: LinkSpec, host: string, path: string): string =>
  `${spec.scheme}${spec.upperHost ? host.toUpperCase() : host}/${path}${spec.slash && path !== "" ? "/" : ""}${queryOf(spec)}${spec.hash}`

const pageLink = (href: string, host: string, path: string, spec: LinkSpec, writtenAsUrl: boolean): Link => ({
  href,
  media: false,
  target: { kind: "page", host, path, query: queryOf(spec), hash: spec.hash, writtenAsUrl }
})

const isRelative = (form: LinkSpec["form"]): form is RelativeForm => form === "shortest" || form === "dot" || form === "detour"

// VS Codeのページへのリンク。VS Codeの原文からは、ファイルへの相対パスか、/始まりのリポジトリのパスでも書く。
// .mdを省いた/始まりの書き方も現れる。
const vscodePageLink = (origin: Origin, spec: LinkSpec): Link => {
  const page = pick(VSCODE_PAGES, spec.item)

  if (origin.site !== "vscode" || spec.form === "url") {
    return pageLink(absoluteUrl(spec, VSCODE, page.path), VSCODE, page.path, spec, true)
  }

  const path = Match.value(spec.form).pipe(
    Match.when("root", () => `/${page.file}`),
    Match.when("rootWithoutMd", () => `/${page.file.replace(/\.md$/, "")}`),
    Match.orElse((form) => relativeHref(origin.page.file, page.file, form))
  )

  return pageLink(`${path}${queryOf(spec)}${spec.hash}`, VSCODE, page.path, spec, false)
}

// GitHub Docsのページへのリンク。ほかのサイトの原文からは絶対URLで、/en/を省くことも、版を書くこともある。
// GitHub Docsの原文からは、言語の無い/始まりのパスか、原文のページのURLからの相対パスでも書く。
// 最上位のページに末尾の/を足すと//になり、ほかのホストを指してしまうので足さない。
const githubPageLink = (origin: Origin, spec: LinkSpec): Link => {
  const page = pick(GITHUB_PAGES, spec.item)
  const canonical = githubCanonical(page, spec.version)

  if (origin.site !== "github" || spec.form === "url") {
    const written = joinPath(spec.language ? "en" : "", spec.version, page)

    return pageLink(absoluteUrl(spec, GITHUB, written), GITHUB, canonical, spec, true)
  }

  const suffix = `${queryOf(spec)}${spec.hash}`

  if (isRelative(spec.form)) {
    return pageLink(
      `${relativeHref(githubPath(origin.page), githubWritten(page, spec.version), spec.form)}${suffix}`,
      GITHUB,
      canonical,
      spec,
      false
    )
  }

  const rooted = joinPath(spec.version, page)

  return pageLink(`/${rooted}${spec.slash && rooted !== "" ? "/" : ""}${suffix}`, GITHUB, canonical, spec, false)
}

// Mermaidのページへのリンク。Mermaidの原文からは、.mdのファイルへの相対パスで書く。
// ほかのサイトの原文からは、原文のサイトの絶対URLで書く。末尾の/は、書き方の揺れとして付け外しする。
// Mermaidの原文から、埋め込む要素(img要素など)で.mdのファイルを指すと、ページではなくファイルとして読む。
const mermaidPageLink = (origin: Origin, spec: LinkSpec): Link => {
  const page = pick(MERMAID_PAGES, spec.item)

  if (origin.site !== "mermaid" || spec.form === "url") {
    return pageLink(absoluteUrl(spec, MERMAID, page.served.replace(/\/$/, "")), MERMAID, page.path, spec, true)
  }

  const href = `${relativeHref(origin.page.file, page.file, isRelative(spec.form) ? spec.form : "shortest")}${queryOf(spec)}${spec.hash}`

  if (spec.media) {
    return { href, media: true, target: { kind: "asset", served: `${MERMAID_RAW}/${page.file}`, query: queryOf(spec), hash: spec.hash } }
  }

  return pageLink(href, MERMAID, page.path, spec, false)
}

// GitHub Blogの記事から見た相対パス。記事のURLは/で終わるので、記事のパスをディレクトリとして扱う。
const blogRelative = (origin: BlogPage, to: string, form: RelativeForm): string => relativeHref(`${origin.path}/index`, to, form)

// GitHub Blogの記事へのリンク。GitHub Blogの原文からは、/始まりのサイトのパスか、記事のURLからの相対パスでも書く。
// ほかのサイトの原文からは絶対URLで、ホスト名をgithub.blogと書くこともある。末尾の/は、書き方の揺れとして付け外しする。
// 埋め込む要素(img要素など)で記事を指すと、ページではなくファイルとして、書かれたパスのまま原文のサイトから読む。
const blogPageLink = (origin: Origin, spec: LinkSpec): Link => {
  const page = pick(BLOG_PAGES, spec.item)

  if (origin.site !== "blog" || spec.form === "url") {
    return pageLink(absoluteUrl(spec, spec.alias ? BLOG_ALIAS : BLOG, page.written), BLOG, page.path, spec, true)
  }

  const written = isRelative(spec.form) ? blogRelative(origin.page, page.written, spec.form) : `/${page.written}`
  const slash = spec.slash ? "/" : ""
  const href = `${written}${slash}${queryOf(spec)}${spec.hash}`

  if (spec.media) {
    return {
      href,
      media: true,
      target: { kind: "asset", served: `https://${BLOG}/${page.written}${slash}`, query: queryOf(spec), hash: spec.hash }
    }
  }

  return pageLink(href, BLOG, page.path, spec, false)
}

// GitHub Blogの記事の、記事ではないものへのリンク。/始まりのサイトのパスか、ファイルは記事のURLからの相対パスでも書く。
const blogAssetLink = (origin: Origin & { readonly site: "blog" }, spec: LinkSpec): Link => {
  const asset = pick(BLOG_ASSETS, spec.item)
  const slash = asset.slashable && spec.slash && asset.path !== "" ? "/" : ""
  const written = !asset.slashable && isRelative(spec.form) ? blogRelative(origin.page, asset.path, spec.form) : `/${asset.path}${slash}`

  return {
    href: `${written}${queryOf(spec)}${spec.hash}`,
    media: spec.media || asset.mediaOnly,
    target: { kind: "asset", served: `https://${BLOG}/${asset.path}${slash}`, query: queryOf(spec), hash: spec.hash }
  }
}

// Mermaidの原文の、ページではないものへのリンク。/始まりのものは書いたまま、ほかは相対パスで書く。
const mermaidAssetLink = (origin: Origin & { readonly site: "mermaid" }, spec: LinkSpec): Link => {
  const asset = pick(MERMAID_ASSETS, spec.item)
  const path = asset.rooted ? asset.file : relativeHref(origin.page.file, asset.file, isRelative(spec.form) ? spec.form : "shortest")

  return {
    href: `${path}${queryOf(spec)}${spec.hash}`,
    media: spec.media,
    target: { kind: "asset", served: asset.served, query: queryOf(spec), hash: spec.hash }
  }
}

// 画像などへのリンク。VS Codeの原文では相対パスか/始まり、GitHub Docsの原文では/assets/始まり。
const assetLink = (origin: Origin, spec: LinkSpec): Link => {
  const suffix = `${queryOf(spec)}${spec.hash}`

  if (origin.site === "mermaid") {
    return mermaidAssetLink(origin, spec)
  }

  if (origin.site === "blog") {
    return blogAssetLink(origin, spec)
  }

  if (origin.site !== "vscode") {
    const path = pick(GITHUB_ASSETS, spec.item)

    return {
      href: `${path}${suffix}`,
      media: spec.media,
      target: { kind: "asset", served: `https://${GITHUB}${path}`, query: queryOf(spec), hash: spec.hash }
    }
  }

  const asset = pick(VSCODE_ASSETS, spec.item)
  const path = isRelative(spec.form) ? relativeHref(origin.page.file, asset.file, spec.form) : `/${asset.file}`

  return {
    href: `${path}${suffix}`,
    media: spec.media || asset.mediaOnly,
    target: { kind: "asset", served: asset.served, query: queryOf(spec), hash: spec.hash }
  }
}

const resolveLink = (origin: Origin, spec: LinkSpec): Link => {
  if (spec.kind === "vscodePage") {
    return vscodePageLink(origin, spec)
  }

  if (spec.kind === "githubPage") {
    return githubPageLink(origin, spec)
  }

  if (spec.kind === "mermaidPage") {
    return mermaidPageLink(origin, spec)
  }

  if (spec.kind === "blogPage") {
    return blogPageLink(origin, spec)
  }

  if (spec.kind === "asset") {
    return assetLink(origin, spec)
  }

  const href = pick(OUTSIDE, spec.item)
  const fragment = origin.site === "vscode" && href.startsWith("#")

  return { href, media: spec.media, target: { kind: fragment ? "vscodeFragment" : "asWritten" } }
}

const resolve = (history: History): Plan => {
  const origin = pick(ORIGINS, history.origin)

  return { origin, translated: history.translated, links: history.links.map((spec) => resolveLink(origin, spec)) }
}

const linkSpec: fc.Arbitrary<LinkSpec> = fc.record({
  kind: fc.constantFrom(...KINDS),
  item: fc.nat({ max: 19 }),
  form: fc.constantFrom(...FORMS),
  hash: fc.constantFrom(...HASHES),
  scheme: fc.constantFrom(...SCHEMES),
  upperHost: fc.boolean(),
  slash: fc.boolean(),
  query: fc.boolean(),
  queryItem: fc.nat({ max: QUERIES.length - 1 }),
  media: fc.boolean(),
  language: fc.boolean(),
  version: fc.constantFrom(...VERSIONS),
  alias: fc.boolean()
})

const history: fc.Arbitrary<History> = fc.record({
  origin: fc.nat({ max: ORIGINS.length - 1 }),
  translated: fc.subarray([...ALL_IDS]),
  links: fc.array(linkSpec, { minLength: 1, maxLength: OUTSIDE.length })
})

// 固定の履歴を書く道具。表の中の場所を、ファイルやパスで指す。
const indexOf = <T>(table: ReadonlyArray<T>, matches: (item: T) => boolean): number => {
  const index = table.findIndex((item) => matches(item))

  if (index === -1) {
    throw new Error("not in the table")
  }

  return index
}

const DEFAULT_SPEC: Omit<LinkSpec, "kind" | "item"> = {
  form: "url",
  hash: "",
  scheme: "https://",
  upperHost: false,
  slash: false,
  query: false,
  queryItem: 0,
  media: false,
  language: true,
  version: "",
  alias: false
}

const vscodePage = (file: string, spec: Partial<LinkSpec> = {}): LinkSpec => ({
  ...DEFAULT_SPEC,
  kind: "vscodePage",
  item: indexOf(VSCODE_PAGES, (page) => page.file === file),
  ...spec
})

const githubPage = (page: string, spec: Partial<LinkSpec> = {}): LinkSpec => ({
  ...DEFAULT_SPEC,
  kind: "githubPage",
  item: indexOf(GITHUB_PAGES, (candidate) => candidate === page),
  ...spec
})

const vscodeAsset = (file: string, spec: Partial<LinkSpec> = {}): LinkSpec => ({
  ...DEFAULT_SPEC,
  kind: "asset",
  item: indexOf(VSCODE_ASSETS, (asset) => asset.file === file),
  ...spec
})

const mermaidPage = (file: string, spec: Partial<LinkSpec> = {}): LinkSpec => ({
  ...DEFAULT_SPEC,
  kind: "mermaidPage",
  item: indexOf(MERMAID_PAGES, (page) => page.file === file),
  ...spec
})

const mermaidAsset = (file: string, spec: Partial<LinkSpec> = {}): LinkSpec => ({
  ...DEFAULT_SPEC,
  kind: "asset",
  item: indexOf(MERMAID_ASSETS, (asset) => asset.file === file),
  ...spec
})

const blogPage = (written: string, spec: Partial<LinkSpec> = {}): LinkSpec => ({
  ...DEFAULT_SPEC,
  kind: "blogPage",
  item: indexOf(BLOG_PAGES, (page) => page.written === written),
  ...spec
})

const blogAsset = (path: string, spec: Partial<LinkSpec> = {}): LinkSpec => ({
  ...DEFAULT_SPEC,
  kind: "asset",
  item: indexOf(BLOG_ASSETS, (asset) => asset.path === path),
  ...spec
})

const outsideSpec = (item: number): LinkSpec => ({ ...DEFAULT_SPEC, kind: "outside", item })

const originAt = (file: string): number =>
  indexOf(ORIGINS, (origin) =>
    Match.value(origin).pipe(
      Match.when({ site: "github" }, (github) => `github:${github.page}` === file),
      Match.when({ site: "blog" }, (blog) => `blog:${blog.page.path}` === file),
      Match.orElse((other) => other.page.file === file)
    )
  )

// 訳があるページを、生成する側と同じ順に並べる。
const translatedOnly = (...ids: ReadonlyArray<string>): ReadonlyArray<string> => ALL_IDS.filter((id) => ids.includes(id))

oracleProperty({
  id: "link-targets",
  law: {
    statement:
      "For every link in a rendered translation, rewriteLink points it to this site only when its target page has a translation; " +
      "links to pages without a translation and links to other sites keep the source URL, and the fragment after # is kept. " +
      "Which page a link names follows the rules for source URLs: for VS Code, .md and /index are removed and release-notes/ is shown as updates/; " +
      "for GitHub Docs, the en/ language is added when missing and free-pro-team@latest/ is removed, " +
      "and Enterprise versions are not translated, so links to them are links to pages without a translation; " +
      "for Mermaid, .html, .md and a trailing index are removed, and the top page of mermaid.js.org is not translated; " +
      "for GitHub Blog, github.blog is read as blog.github.com, the path is made lowercase, and the top page and api/ paths are not translated. " +
      "A link to a code.visualstudio.com, docs.github.com, mermaid.js.org or GitHub Blog page that has a translation, whether written as a path or as an absolute http(s) URL " +
      "(any letter case in the scheme and host, with or without a trailing / or a query), becomes /<host>/<page path> followed by " +
      "the platform= and tool= parameters of the link's query in their written order (as ?a&b, nothing when there are none; other parameters are dropped) " +
      "and the link's fragment. " +
      "A link to a page without a translation that is written as a path (relative to the source page, which is the repository file for VS Code " +
      "and the page URL for GitHub Docs, or from the root of the source repository or site) " +
      "becomes that page's absolute URL on the source site, https://<host>/<page path> followed by the link's query and fragment; " +
      "on a Mermaid page a link to a page is a relative path to a .md file under docs/, and the URL on mermaid.js.org is " +
      "<page path>.html, or <directory>/ for an index.md (the top page for docs/index.md); " +
      "on a GitHub Blog article a link to an article is a path from the root of the site or relative to the article URL, which ends with /, " +
      "and the URL on blog.github.com is https://blog.github.com/<page path>/. " +
      "A link written as an absolute http(s) URL to a page without a translation or to another site stays as written, and a protocol-relative // link gets https:. " +
      "A link that is only a fragment, an empty link, and a link with another scheme (mailto:, vscode:, command:) stay as written, " +
      "except that on a VS Code page a link that is only a fragment gets _ after # as code.visualstudio.com heading IDs have it " +
      "(a lone # and a fragment already starting with _ stay as written). " +
      "Likewise a link from a VS Code page to a VS Code page written as a path gets _ after # in its fragment, whether it goes to this site or to the source site; " +
      "a VS Code link written as an absolute URL keeps its fragment as written. " +
      "An image, video or other file of the VS Code docs resolves to where code.visualstudio.com serves it " +
      "(<dir>/images/<rest> at /assets/<dir>/<rest> with release-notes as updates, other files at their repository path), " +
      "and a GitHub Docs /assets/ path resolves to docs.github.com, both followed by the link's query and fragment. " +
      "On a Mermaid page, a file under docs/ that is not a .md file, or any file that an image or video element embeds, " +
      "resolves to raw.githubusercontent.com/mermaid-js/mermaid/master/<repository path>, a path outside docs/ resolves to " +
      "github.com/mermaid-js/mermaid/blob/master/<repository path>, and a path starting with / resolves to the same path on mermaid.js.org, " +
      "all followed by the link's query and fragment. " +
      "On a GitHub Blog article, a path with a file extension, the top page, an api/ path, or an article that an image or video element embeds " +
      "resolves to the same path on blog.github.com as written (with its trailing / when written), followed by the link's query and fragment.",
    authority:
      "The law 「リンクの向き先」 approved by the user on 2026-12-10 (訳があるページへのリンクだけがこのサイトに向き、訳が無いページや外のサイトへのリンクは原文のURLのまま。#の後ろは保つ。), " +
      "with the changes approved by the user on 2026-12-10: keep ?platform= and ?tool= when pointing to this site, " +
      "write Enterprise version links as links to the source site, and give VS Code heading links the _ that code.visualstudio.com uses; " +
      "the Mermaid rules (relative .md links, files from the repository, / paths at mermaid.js.org) approved by the user on 2026-12-11; " +
      "the GitHub Blog rules (articles to this site when translated and otherwise to the lowercase article URL ending with /, " +
      "files, the top page and api/ at blog.github.com, absolute github.blog and blog.github.com URLs to this site only when translated) " +
      "approved by the user on 2026-12-13; " +
      "docs/design.md (ページ内のリンク, URL) and src/core/links.ts rewriteLink",
    limits:
      "Pages are drawn from small tables of VS Code, GitHub Docs, Mermaid and GitHub Blog pages, and the translating page is one of them; " +
      "its PageRef is built with source.ts sourceOf, as production callers get it from parsePageUrl. " +
      "Not generated: paths that climb above the repository root, images at the root of the repository, " +
      "GitHub Docs links written from the root with the language (/en/...), Enterprise pages in the translated set (the site does not accept them), " +
      "and query values outside a small table of four queries. " +
      "Whether the site really has the page is given by the translated set, not by a build."
  },
  histories: {
    arbitrary: history,
    runs: 200,
    fixedSeeds: [20261210],
    fixed: [
      {
        name: "relative links to a translated and an untranslated page",
        history: {
          origin: originAt("docs/agents/overview.md"),
          translated: translatedOnly("code.visualstudio.com/docs/agents/quickstart"),
          links: [
            vscodePage("docs/agents/quickstart.md", { form: "shortest", hash: "#usage" }),
            vscodePage("docs/editing/codebasics.md", { form: "shortest", hash: "#usage" }),
            vscodePage("docs/setup/index.md", { form: "detour" })
          ]
        }
      },
      {
        name: "VS Code relative links with a query",
        history: {
          origin: originAt("docs/agents/overview.md"),
          translated: translatedOnly("code.visualstudio.com/docs/agents/quickstart"),
          links: [
            vscodePage("docs/agents/quickstart.md", { form: "shortest", query: true, hash: "#usage" }),
            vscodePage("docs/editing/codebasics.md", { form: "shortest", query: true, hash: "#usage" }),
            vscodePage("docs/setup/index.md", { form: "root", query: true })
          ]
        }
      },
      {
        name: "release notes and index pages map to their site paths",
        history: {
          origin: originAt("release-notes/v1_147.md"),
          translated: translatedOnly("code.visualstudio.com/updates/v1_146", "code.visualstudio.com/docs"),
          links: [
            vscodePage("release-notes/v1_146.md", { form: "dot" }),
            vscodePage("docs/setup/index.md", { form: "root", hash: "#step-2_b" }),
            vscodePage("docs/index.md", { form: "shortest" }),
            vscodePage("release-notes/v1_147.md", { form: "rootWithoutMd" })
          ]
        }
      },
      {
        name: "absolute URLs of the source sites",
        history: {
          origin: originAt("docs/agents/overview.md"),
          translated: translatedOnly("code.visualstudio.com/docs/agents/quickstart", "docs.github.com/en/copilot/y"),
          links: [
            vscodePage("docs/agents/quickstart.md", { slash: true, query: true, hash: "#usage" }),
            vscodePage("docs/agents/quickstart.md", { scheme: "HTTPS://", upperHost: true }),
            vscodePage("docs/editing/codebasics.md", { scheme: "http://", slash: true, query: true, hash: "#usage" }),
            githubPage("copilot/y", { scheme: "//", hash: "#usage" }),
            githubPage("copilot/x", { scheme: "//" })
          ]
        }
      },
      {
        name: "absolute GitHub Docs URLs without /en/ or with a version",
        history: {
          origin: originAt("docs/agents/overview.md"),
          translated: translatedOnly("docs.github.com/en/copilot/y", "docs.github.com/en"),
          links: [
            githubPage("copilot/y", { language: false, hash: "#usage" }),
            githubPage("copilot/y", { version: "free-pro-team@latest", slash: true }),
            githubPage("copilot/y", { language: false, version: "free-pro-team@latest", query: true, hash: "#usage" }),
            githubPage("copilot/y", { version: "enterprise-cloud@latest" }),
            githubPage("copilot/y", { language: false, version: "enterprise-cloud@latest" }),
            githubPage("copilot/x", { language: false, hash: "#usage" }),
            githubPage("", { language: false, slash: true })
          ]
        }
      },
      {
        name: "GitHub Docs links from the root of the site",
        history: {
          origin: originAt("github:copilot/x"),
          translated: translatedOnly("docs.github.com/en/copilot/y", "docs.github.com/en"),
          links: [
            githubPage("copilot/y", { form: "root", hash: "#usage" }),
            githubPage("copilot/concepts/agents", { form: "root", slash: true, query: true, hash: "#usage" }),
            githubPage("", { form: "root", slash: true }),
            githubPage("copilot/y", { form: "root", version: "free-pro-team@latest" }),
            githubPage("copilot/y", { form: "root", version: "enterprise-cloud@latest", hash: "#usage" }),
            { ...DEFAULT_SPEC, kind: "asset", item: 0, media: true, hash: "#usage" }
          ]
        }
      },
      {
        name: "GitHub Docs relative links resolve against the page URL",
        history: {
          origin: originAt("github:copilot/concepts/agents"),
          translated: translatedOnly("docs.github.com/en/copilot/y"),
          links: [
            githubPage("copilot/y", { form: "shortest", hash: "#usage" }),
            githubPage("copilot/x", { form: "dot", query: true, hash: "#usage" }),
            githubPage("copilot/concepts/agents", { form: "dot" }),
            githubPage("", { form: "shortest" }),
            githubPage("copilot/y", { form: "detour", version: "free-pro-team@latest" }),
            githubPage("copilot/x", { form: "shortest", version: "enterprise-cloud@latest" })
          ]
        }
      },
      {
        name: "images, videos and files come from where the source site serves them",
        history: {
          origin: originAt("release-notes/v1_147.md"),
          translated: [],
          links: [
            vscodeAsset("release-notes/images/1_147/agent.mp4", { form: "shortest", media: true, hash: "#usage" }),
            vscodeAsset("docs/agents/images/overview/chat.png", { form: "shortest" }),
            vscodeAsset("docs/agents/images/diagram", { form: "root", media: true, query: true }),
            vscodeAsset("docs/files/sample.zip", { form: "root", hash: "#step-2_b" })
          ]
        }
      },
      {
        name: "only platform and tool stay in the query when pointing to this site",
        history: {
          origin: originAt("github:copilot/x"),
          translated: translatedOnly("docs.github.com/en/copilot/y", "code.visualstudio.com/docs/agents/quickstart"),
          links: [
            githubPage("copilot/y", { form: "root", query: true, queryItem: 1, hash: "#usage" }),
            githubPage("copilot/y", { form: "shortest", query: true, queryItem: 2 }),
            githubPage("copilot/y", { query: true, queryItem: 3, hash: "#usage" }),
            githubPage("copilot/y", { form: "root", query: true, queryItem: 0 }),
            githubPage("copilot/concepts/agents", { form: "root", query: true, queryItem: 2, hash: "#usage" }),
            vscodePage("docs/agents/quickstart.md", { query: true, queryItem: 1, hash: "#_hot-exit" })
          ]
        }
      },
      {
        name: "VS Code heading links get the underscore of the source site",
        history: {
          origin: originAt("docs/editing/codebasics.md"),
          translated: translatedOnly("code.visualstudio.com/docs/agents/quickstart"),
          links: [
            vscodePage("docs/agents/quickstart.md", { form: "root", hash: "#usage" }),
            vscodePage("docs/agents/overview.md", { form: "shortest", hash: "#usage" }),
            vscodePage("docs/agents/quickstart.md", { form: "shortest", hash: "#_hot-exit" }),
            vscodePage("docs/agents/overview.md", { hash: "#usage" }),
            outsideSpec(OUTSIDE.indexOf("#top")),
            outsideSpec(OUTSIDE.indexOf("#"))
          ]
        }
      },
      {
        name: "Mermaid relative links to pages",
        history: {
          origin: originAt("docs/syntax/flowchart.md"),
          translated: translatedOnly("mermaid.js.org/intro", "mermaid.js.org/syntax/flowchart"),
          links: [
            mermaidPage("docs/intro/index.md", { form: "shortest", hash: "#usage" }),
            mermaidPage("docs/syntax/gantt.md", { form: "dot", query: true, hash: "#usage" }),
            mermaidPage("docs/intro/index.md", { form: "detour", query: true, queryItem: 2 }),
            mermaidPage("docs/config/setup/README.md", { form: "shortest" }),
            mermaidPage("docs/index.md", { form: "shortest", hash: "#usage" }),
            mermaidPage("docs/syntax/flowchart.md", { form: "dot", hash: "#usage" })
          ]
        }
      },
      {
        name: "Mermaid images and files come from the repository or the source site",
        history: {
          origin: originAt("docs/intro/index.md"),
          translated: translatedOnly("mermaid.js.org/syntax/gantt"),
          links: [
            mermaidAsset("docs/syntax/img/flowchart.png", { form: "shortest", media: true }),
            mermaidAsset("docs/intro/img/diagram", { form: "dot", media: true, hash: "#usage" }),
            mermaidAsset("docs/community/data.json", { form: "shortest", query: true }),
            mermaidAsset("packages/mermaid/src/mermaid.ts", { form: "shortest", hash: "#usage" }),
            mermaidAsset("/header.png", { media: true }),
            mermaidPage("docs/syntax/gantt.md", { form: "shortest", media: true }),
            outsideSpec(OUTSIDE.indexOf("#top"))
          ]
        }
      },
      {
        name: "absolute Mermaid URLs from other source sites",
        history: {
          origin: originAt("docs/agents/overview.md"),
          translated: translatedOnly("mermaid.js.org/intro", "mermaid.js.org/syntax/flowchart"),
          links: [
            mermaidPage("docs/intro/index.md", { slash: true, query: true, queryItem: 1, hash: "#usage" }),
            mermaidPage("docs/syntax/flowchart.md", { scheme: "//" }),
            mermaidPage("docs/syntax/gantt.md", { scheme: "HTTPS://", upperHost: true, hash: "#usage" }),
            mermaidPage("docs/index.md", { slash: true })
          ]
        }
      },
      {
        name: "GitHub Blog links to articles",
        history: {
          origin: originAt("blog:ai-and-ml/github-copilot/x"),
          translated: translatedOnly("blog.github.com/changelog/2026-12-11-y"),
          links: [
            blogPage("changelog/2026-12-11-y", { form: "root", slash: true, hash: "#usage" }),
            blogPage("ai-and-ml/github-copilot/w", { form: "shortest", slash: true }),
            blogPage("news-insights/Company-News/z", { form: "root", slash: true, hash: "#usage" }),
            blogPage("changelog/2026-12-11-y", { form: "dot", query: true, queryItem: 2 }),
            blogPage("ai-and-ml/github-copilot/x", { form: "detour", query: true, hash: "#step-2_b" })
          ]
        }
      },
      {
        name: "GitHub Blog files, the top page and api/ stay at the source site",
        history: {
          origin: originAt("blog:changelog/2026-12-11-y"),
          translated: translatedOnly("blog.github.com/changelog/2026-12-11-y", "blog.github.com/ai-and-ml/github-copilot/x"),
          links: [
            blogAsset("wp-content/uploads/2026/12/chart.png", { form: "shortest" }),
            blogAsset("wp-content/uploads/2026/12/demo.mp4", { form: "root", media: true, hash: "#usage" }),
            blogAsset("wp-content/uploads/2026/12/Diagram", { form: "dot", query: true }),
            blogAsset("api/article", { form: "root", slash: true }),
            blogAsset("API", { form: "root" }),
            blogAsset("", { form: "root", slash: true, hash: "#usage" }),
            blogPage("ai-and-ml/github-copilot/x", { form: "root", media: true, slash: true })
          ]
        }
      },
      {
        name: "absolute GitHub Blog URLs from other source sites",
        history: {
          origin: originAt("docs/agents/overview.md"),
          translated: translatedOnly("blog.github.com/changelog/2026-12-11-y", "blog.github.com/news-insights/company-news/z"),
          links: [
            blogPage("changelog/2026-12-11-y", { alias: true, slash: true, query: true, queryItem: 1, hash: "#usage" }),
            blogPage("changelog/2026-12-11-y", { scheme: "HTTPS://", upperHost: true }),
            blogPage("news-insights/Company-News/z", { slash: true }),
            blogPage("ai-and-ml/github-copilot/w", { alias: true, scheme: "//", slash: true })
          ]
        }
      },
      {
        name: "links outside the source sites stay as written",
        history: {
          origin: originAt("docs/agents/overview.md"),
          translated: translatedOnly("code.visualstudio.com/docs/agents/quickstart"),
          links: OUTSIDE.map((_href, item) => outsideSpec(item))
        }
      }
    ]
  },
  resolve,
  owns: ["src/core/links.ts"],
  model: (plan) => model(plan),
  // 本番の入口に、描画した要素の属性1つずつを渡し、書き換えた値を順に記録する。
  driver: (plan, observe) => {
    try {
      const translated = new Set(plan.translated)
      observe(
        "hrefs",
        plan.links.map((link) => rewriteLink(link.href, linkOrigin(plan.origin), translated, link.media))
      )
    } catch (error) {
      observe("error", String(error))
    }
  },
  // リンクの書き換えは、リンクごとの値を一度に比べる。
  check: (_plan, observations: ReadonlyArray<Observation>, expected) => {
    const valueOf = (checkpoint: string) => observations.find((observation) => observation.checkpoint === checkpoint)?.value

    return (
      differs("error", "production does not fail", valueOf("error") ?? null, null) ??
      differs("hrefs", "link targets", valueOf("hrefs"), expected) ??
      pass
    )
  },
  calibrations: [
    {
      name: "a translated page left at the source site",
      law: "link targets",
      history: { fixed: "relative links to a translated and an untranslated page" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" && Array.isArray(observation.value)
            ? { ...observation, value: observation.value.map((href) => String(href).replace(/^\/(?!\/)/, "https://")) }
            : observation
        )
    },
    {
      name: "dropping the fragment",
      law: "link targets",
      history: { fixed: "relative links to a translated and an untranslated page" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" && Array.isArray(observation.value)
            ? { ...observation, value: observation.value.map((href) => String(href).replace(/#.*$/, "")) }
            : observation
        )
    },
    {
      name: "leaving relative links unresolved",
      law: "link targets",
      history: { fixed: "relative links to a translated and an untranslated page" },
      corrupt: (trace, plan) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" ? { ...observation, value: plan.links.map((link) => link.href) } : observation
        )
    },
    {
      name: "keeping a GitHub Docs relative link relative",
      law: "link targets",
      history: { fixed: "GitHub Docs relative links resolve against the page URL" },
      corrupt: (trace, plan) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" ? { ...observation, value: plan.links.map((link) => link.href) } : observation
        )
    },
    {
      name: "dropping platform from the query",
      law: "link targets",
      history: { fixed: "only platform and tool stay in the query when pointing to this site" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" && Array.isArray(observation.value)
            ? { ...observation, value: observation.value.map((href) => String(href).replace(/\?[^#]*/, "")) }
            : observation
        )
    },
    {
      name: "VS Code heading links without the underscore",
      law: "link targets",
      history: { fixed: "VS Code heading links get the underscore of the source site" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" && Array.isArray(observation.value)
            ? { ...observation, value: observation.value.map((href) => String(href).replace("#_", "#")) }
            : observation
        )
    },
    {
      name: "Mermaid pages at the repository path instead of the site URL",
      law: "link targets",
      history: { fixed: "Mermaid relative links to pages" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" && Array.isArray(observation.value)
            ? { ...observation, value: observation.value.map((href) => String(href).replace(".html", ".md")) }
            : observation
        )
    },
    {
      name: "GitHub Blog article URLs without the trailing slash",
      law: "link targets",
      history: { fixed: "GitHub Blog links to articles" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" && Array.isArray(observation.value)
            ? {
                ...observation,
                value: observation.value.map((href) => String(href).replace(/(https:\/\/blog\.github\.com\/[^?#]+)\//, "$1"))
              }
            : observation
        )
    },
    {
      name: "leaving an absolute GitHub Docs URL without /en/ at the source",
      law: "link targets",
      history: { fixed: "absolute GitHub Docs URLs without /en/ or with a version" },
      corrupt: (trace, plan) =>
        trace.map((observation) =>
          observation.checkpoint === "hrefs" ? { ...observation, value: plan.links.map((link) => asWritten(link.href)) } : observation
        )
    }
  ]
})

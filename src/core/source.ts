/**
 * 原文のサイトのURLと、原文のリポジトリのファイルを対応させる純関数。
 *
 * 同じページを別の名前で列に入れられないよう、URLの表記の揺れはここで1つにまとめる。
 */
import { prepareBlog } from "./blog.ts"
import { prepareMermaid } from "./mermaid.ts"

/** 原文のサイト1つ分の決まりのうち、原文の置き場所によらないもの。 */
interface SourceRules {
  readonly host: string
  /** URLのパスを、このサイトでのページの名前に正規化する。受け付けないURLは`undefined`。 */
  readonly canonical: (path: string) => string | undefined
  /** 取得した原文を、訳す前に整える。サイトに出ない注記を除き、原文のサイトの書き方をこのサイトの書き方にそろえる。 */
  readonly prepare: (markdown: string) => string
}

/** 原文のMarkdownを、GitHubのリポジトリのファイルとして読むサイト。 */
export interface RepositorySource extends SourceRules {
  readonly kind: "repository"
  readonly repo: string
  readonly branch: string
  /** 正規化したパスから、候補になるリポジトリ内のファイルを返す。先に見つかったものを使う。 */
  readonly candidates: (path: string) => ReadonlyArray<string>
}

/** 原文を、原文のサイトが記事ごとに出すJSON(題名などの情報とMarkdownの本文)として読むサイト。 */
export interface ArticleSource extends SourceRules {
  readonly kind: "article"
  /** 正規化したパスから、記事のJSONのURLを作る。 */
  readonly articleUrl: (path: string) => string
}

/** 原文のサイト1つ分の決まり。 */
type Source = RepositorySource | ArticleSource

/** 原文のページ1つ。 */
export interface PageRef<S extends Source = Source> {
  readonly source: S
  /** 正規化したURLのパス。先頭と末尾の`/`は無い。ページの名前と、訳文の置き場所に使う。 */
  readonly path: string
}

const vscode: RepositorySource = {
  kind: "repository",
  host: "code.visualstudio.com",
  repo: "microsoft/vscode-docs",
  branch: "main",
  // リリースノートは、リポジトリのrelease-notes/v1_147とサイトのupdates/v1_147を同じページとして扱う。
  canonical: (path) => path.replace(/^release-notes\//, "updates/").replace(/\.md$/, ""),
  candidates: (path) => {
    const updates = /^updates\/(v\d+_\d+)$/.exec(path)

    return updates === null ? [`${path}.md`, `${path}/index.md`] : [`release-notes/${updates[1]}.md`]
  },
  prepare: (markdown) => markdown
}

const stripLanguage = (path: string): string => path.replace(/^en(?:\/|$)/, "")

const ENTERPRISE = /^enterprise-(?:server|cloud)@/

const github: RepositorySource = {
  kind: "repository",
  host: "docs.github.com",
  repo: "github/docs",
  branch: "main",
  // 言語はenに揃える。版はgithub.com(free-pro-team)だけを受け付ける。
  // Enterpriseの版は本文の条件分岐が違うので、今は訳さない。
  canonical: (path) => {
    const withoutLanguage = stripLanguage(path)
    const page = withoutLanguage.replace(/^free-pro-team@latest(?:\/|$)/, "")

    return ENTERPRISE.test(withoutLanguage) ? undefined : ["en", page].filter((part) => part !== "").join("/")
  },
  candidates: (path) => {
    const page = stripLanguage(path)

    return page === "" ? ["content/index.md"] : [`content/${page}.md`, `content/${page}/index.md`]
  },
  prepare: (markdown) => markdown
}

const mermaid: RepositorySource = {
  kind: "repository",
  host: "mermaid.js.org",
  repo: "mermaid-js/mermaid",
  // サイトはmasterから作られる(developは次の版の作業場所)。
  branch: "master",
  // サイトのURLは`syntax/flowchart.html`と`intro/`の形。`.html`と末尾の`index`を除いて1つにまとめる。
  // トップページは文書ではない(VitePressの表紙)ので受け付けない。
  canonical: (path) => {
    const page = path.replace(/\.(?:html|md)$/, "").replace(/(?:^|\/)index$/, "")

    return page === "" ? undefined : page
  },
  // 原文は、リポジトリのdocs/にある、GitHubで読める形に変換したMarkdown。
  // サイトの元(packages/mermaid/src/docs/)は独自の書き方を含むので、変換済みのほうを訳す。
  candidates: (path) => [`docs/${path}.md`, `docs/${path}/index.md`, `docs/${path}/README.md`],
  prepare: prepareMermaid
}

/** GitHub Blogのホスト名。`github.blog`は、同じパスのまま、ここへ転送される。 */
export const BLOG_HOST = "blog.github.com"

const blog: ArticleSource = {
  kind: "article",
  host: BLOG_HOST,
  // 原文のサイトは、大文字のパスを小文字のパスへ転送する。
  // トップページと、記事を返すAPI(`api/…`)は記事ではないので受け付けない。分類の一覧のページは、記事のJSONが無いので取得の時に分かる。
  canonical: (path) => {
    const page = path.toLowerCase()

    return page === "" || page === "api" || page.startsWith("api/") ? undefined : page
  },
  // 記事のページが`<link rel="alternate" type="application/json">`で示す、題名などの情報と本文のMarkdownを返すAPI。
  articleUrl: (path) => `https://${BLOG_HOST}/api/article/?pathname=${encodeURIComponent(`/${path}/`)}`,
  prepare: prepareBlog
}

// 別のホスト名で同じ原文を指すサイト。ホスト名を、対象のサイトのものに読み替える。
const ALIASES: ReadonlyMap<string, string> = new Map([["github.blog", BLOG_HOST]])

/** Mermaidの原文のリポジトリ。リンクを、リポジトリのファイルへ向けるときに使う。 */
export const MERMAID_SOURCE: RepositorySource = mermaid

/**
 * GitHub Docsの本文のリンク(`/enterprise-cloud@latest/admin/…`、`/en/get-started/…`)から、
 * 原文のリポジトリでの`content/`からのパスを作る。版はどれも同じファイルを指すので除く。
 */
export const githubContentPath = (href: string): string =>
  stripLanguage(href.replaceAll(/^\/+|\/+$/g, "")).replace(/^(?:free-pro-team|enterprise-cloud|enterprise-server)@[^/]+(?:\/|$)/, "")

const SOURCES: ReadonlyMap<string, Source> = new Map([vscode, github, mermaid, blog].map((source) => [source.host, source]))

/** ホスト名から原文のサイトを引く。別名のホスト名(`github.blog`)も受け付ける。対象外のホストは`undefined`。 */
export const sourceOf = (host: string): Source | undefined => SOURCES.get(ALIASES.get(host) ?? host)

/** ホスト名から、原文をリポジトリのファイルとして読むサイトを引く。それ以外のサイトは`undefined`。 */
export const repositorySourceOf = (host: string): RepositorySource | undefined => {
  const source = sourceOf(host)

  return source?.kind === "repository" ? source : undefined
}

/** このサイトでのページの場所。原文のURLから`https://`を除いたもの。 */
export const pageId = (host: string, path: string): string => (path === "" ? host : `${host}/${path}`)

/** ページの原文のURL。 */
export const pageUrl = (ref: PageRef): string =>
  // 記事のサイト(GitHub Blog)のURLは、原文のサイトと同じく`/`で終える。
  `https://${ref.source.host}/${ref.path}${ref.source.kind === "article" ? "/" : ""}`

/** 原文のリポジトリのファイルを、そのまま取得できるURL。`revision`はブランチ名かコミット。 */
export const rawUrl = (repo: string, revision: string, file: string): string =>
  `https://raw.githubusercontent.com/${repo}/${revision}/${file}`

// パスに使ってよい文字。.や..だけの区間は認めない(原文のリポジトリの外や、content/の外を指させないため)。
const SAFE_PATH = /^[A-Za-z0-9@_-][A-Za-z0-9@._-]*(?:\/[A-Za-z0-9@_-][A-Za-z0-9@._-]*)*$/
const MAX_PATH_LENGTH = 300

const isSafePath = (path: string): boolean =>
  path.length <= MAX_PATH_LENGTH && (path === "" || SAFE_PATH.test(path)) && !path.split("/").some((segment) => /^\.+$/.test(segment))

const toUrl = (input: string): URL | undefined => {
  const trimmed = input.trim()

  try {
    const decoded = /^https?%3A/i.test(trimmed) ? decodeURIComponent(trimmed) : trimmed

    return new URL(/^https?:\/\//.test(decoded) ? decoded : `https://${decoded}`)
  } catch {
    // 不正な%などで解釈できないURL。
    return undefined
  }
}

const decodePath = (pathname: string): string | undefined => {
  try {
    return decodeURIComponent(pathname).replaceAll(/^\/+|\/+$/g, "")
  } catch {
    return undefined
  }
}

/**
 * 原文のURL(`https://`の有無、URLエンコードを問わない)を解釈し、ページの名前に正規化する。
 * 対象外のサイト、使えない文字を含むパス、受け付けない版は`undefined`。
 */
export const parsePageUrl = (input: string): PageRef | undefined => {
  const url = toUrl(input)
  const source = url === undefined ? undefined : sourceOf(url.hostname)
  const raw = url === undefined ? undefined : decodePath(url.pathname)

  if (source === undefined || raw === undefined || !isSafePath(raw)) {
    return undefined
  }

  const path = source.canonical(raw)

  return path === undefined ? undefined : { source, path }
}

/** 読者が入力欄に入れた文字の解釈。 */
export type Lookup =
  /** 対象のサイトのページ。`page`はこのサイトでの場所。 */
  | { readonly kind: "page"; readonly page: string }
  /** 対象外のサイトのURL。 */
  | { readonly kind: "unsupported-site"; readonly host: string }
  /** 対象のサイトの、受け付けないURL(Enterpriseの版、使えない文字)。 */
  | { readonly kind: "unsupported-page"; readonly host: string }
  /** URLではない文字。訳したページを探す言葉として扱う。 */
  | { readonly kind: "words" }

// 空白が無く、`https://`で始まるか、`example.com/path`の形をしていればURLとみなす。
// `settings.json`や`v1.147`のような言葉をURLと取り違えないよう、パスの無いホスト名だけの形は、対象のサイトに限る。
const URL_LIKE = /^(?:https?(?::\/\/|%3A)\S+|[a-z0-9-]+(?:\.[a-z0-9-]+)+\/\S*)$/i

/**
 * 入力欄の文字を、開くページか、探す言葉かに分ける。
 * URLの形をしていれば原文のURLとして解釈し、対象外なら、探さずにその旨を伝えられるようにする。
 */
export const lookupOf = (input: string): Lookup => {
  const trimmed = input.trim()
  const url = URL_LIKE.test(trimmed) || sourceOf(trimmed.toLowerCase()) !== undefined ? toUrl(trimmed) : undefined

  if (url === undefined) {
    return { kind: "words" }
  }

  const ref = parsePageUrl(trimmed)

  if (ref !== undefined) {
    return { kind: "page", page: pageId(ref.source.host, ref.path) }
  }

  return { kind: sourceOf(url.hostname) === undefined ? "unsupported-site" : "unsupported-page", host: url.hostname }
}

/**
 * このサイトのURLのパスから、原文のページを解釈する。
 *
 * `/https:/code.visualstudio.com/...`のように、ブラウザやCDNが`//`を1つにまとめた形も受け付ける。
 */
export const parseSitePath = (pathname: string): PageRef | undefined =>
  parsePageUrl(pathname.slice(1).replace(/^(https?):\/(?!\/)/, "$1://"))

/** VS Codeのリリースノートを置く、原文のサイトとリポジトリのディレクトリ。 */
export const RELEASE_NOTES = { source: vscode, directory: "release-notes" } as const

const RELEASE_NOTES_FILE = /^v(\d+)_(\d+)\.md$/

/**
 * VS Codeのリリースノートのファイル名(`v1_147.md`など)から、いちばん新しい版のページを選ぶ。
 * 版は数として比べる(`v1_99`より`v1_100`が新しい)。リリースノートが1つも無ければ`undefined`。
 */
export const latestReleaseNotes = (names: ReadonlyArray<string>): PageRef | undefined => {
  let latest: { readonly major: number; readonly minor: number; readonly name: string } | undefined

  for (const name of names) {
    const match = RELEASE_NOTES_FILE.exec(name)
    const major = Number(match?.[1])
    const minor = Number(match?.[2])

    if (match !== null && (latest === undefined || major > latest.major || (major === latest.major && minor > latest.minor))) {
      latest = { major, minor, name: `v${match[1]}_${match[2]}` }
    }
  }

  return latest === undefined ? undefined : { source: vscode, path: `updates/${latest.name}` }
}

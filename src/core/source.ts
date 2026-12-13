/**
 * 原文のサイトのURLと、原文のリポジトリのファイルを対応させる純関数。
 *
 * 同じページを別の名前で列に入れられないよう、URLの表記の揺れはここで1つにまとめる。
 */
import { Effect, type Schema } from "effect"
import { articleDocument, prepareBlog } from "./blog.ts"
import { CLAUDE_HOST, isJapaneseApiDocument, PLATFORM_HOST, prepareClaudeDocs } from "./claude.ts"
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

/** 原文のサイトがページごとに出すファイルを、訳す原文にしたもの。 */
interface Document {
  /** 訳す原文のMarkdown。 */
  readonly text: string
  /** 原文のサイトでの、ページの最後の更新日時。原文のサイトが示さなければ`undefined`。 */
  readonly modifiedAt: string | undefined
}

/** 公式の日本語版があるかを、日本語版のファイルの先頭で確かめる方法。 */
interface JapaneseCheck {
  /** 正規化したパスから、確かめるファイルのURLを作る。 */
  readonly url: (path: string) => string
  /** ファイルの先頭から、日本語版かどうかを決める。 */
  readonly isJapanese: (start: string) => boolean
}

/** 原文を、原文のサイトがページごとに出すファイルとして読むサイト。GitHub BlogはJSON、ClaudeのドキュメントはMarkdown。 */
export interface DocumentSource extends SourceRules {
  readonly kind: "document"
  /** ページのURLが`/`で終わるか。 */
  readonly trailingSlash: boolean
  /** 正規化したパスから、原文のファイルのURLを作る。 */
  readonly documentUrl: (path: string) => string
  /** 取得したファイルを、訳す原文にする。読めない形なら失敗する。 */
  readonly decode: (body: string) => Effect.Effect<Document, Schema.SchemaError>
  /** 公式の日本語版があるページは、訳さずに日本語版へ案内する。その案内先と確かめ方。 */
  readonly japanese?: { readonly page: (path: string) => string; readonly check: JapaneseCheck } | undefined
}

/** 原文のサイト1つ分の決まり。 */
type Source = RepositorySource | DocumentSource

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

const blog: DocumentSource = {
  kind: "document",
  host: BLOG_HOST,
  trailingSlash: true,
  // 原文のサイトは、大文字のパスを小文字のパスへ転送する。
  // トップページと、記事を返すAPI(`api/…`)は記事ではないので受け付けない。分類の一覧のページは、記事のJSONが無いので取得の時に分かる。
  canonical: (path) => {
    const page = path.toLowerCase()

    return page === "" || page === "api" || page.startsWith("api/") ? undefined : page
  },
  // 記事のページが`<link rel="alternate" type="application/json">`で示す、題名などの情報と本文のMarkdownを返すAPI。
  documentUrl: (path) => `https://${BLOG_HOST}/api/article/?pathname=${encodeURIComponent(`/${path}/`)}`,
  decode: articleDocument,
  prepare: prepareBlog
}

// Claudeのドキュメントの、ページのMarkdown。原文のサイトは、ページのURLに`.md`を付けたURLで、ページごとのMarkdownを出す。
// ディレクトリのページは、`index`を付けても付けなくても同じページになる。
const withoutMarkdown = (path: string): string => path.replace(/\.md$/, "").replace(/(?:^|\/)index$/, "")

// Claudeのドキュメントのページのパスか。どのサイトも、ドキュメントは`docs/…`にある。
const isDocsPath = (path: string): boolean => path === "docs" || path.startsWith("docs/")

const markdownDocument = (body: string) => Effect.succeed<Document>({ text: body, modifiedAt: undefined })

const claude: DocumentSource = {
  kind: "document",
  host: CLAUDE_HOST,
  trailingSlash: false,
  // Claudeアプリのドキュメント(`docs/…`)だけを受け付ける。claude.comのほかのページ(記事、変更履歴など)は、Markdownを出さない。
  canonical: (path) => {
    const page = withoutMarkdown(path)

    return isDocsPath(page) ? page : undefined
  },
  // トップページ(`docs`)だけは、`docs.md`が無く、`docs/index.md`にある。
  documentUrl: (path) => `https://${CLAUDE_HOST}/${path === "docs" ? "docs/index" : path}.md`,
  decode: markdownDocument,
  prepare: prepareClaudeDocs
}

// Claude APIのドキュメントの言語。`docs/ja/…`や`docs/pt-BR/…`の形。
const PLATFORM_LANGUAGE = /^docs\/[a-z]{2}(?:-[A-Z]{2})?(?=\/|$)/

// Claude APIのドキュメントのパスの言語をenにする。言語の無いパスにはenを足す。
const platformEnglish = (page: string): string =>
  PLATFORM_LANGUAGE.test(page) ? page.replace(PLATFORM_LANGUAGE, "docs/en") : page.replace(/^docs/, "docs/en")

// トップページ(`docs/en`)は、原文のサイトが転送する`docs/en/home`にする。
const platformHome = (page: string): string => (page === "docs/en" ? "docs/en/home" : page)

const platform: DocumentSource = {
  kind: "document",
  host: PLATFORM_HOST,
  trailingSlash: false,
  // ドキュメント(`docs/…`)だけを受け付け、言語はenに揃える。トップページ(`docs`、`docs/en`)は、原文のサイトが転送する`docs/en/home`にする。
  canonical: (path) => {
    const page = withoutMarkdown(path)

    return isDocsPath(page) ? platformHome(platformEnglish(page)) : undefined
  },
  documentUrl: (path) => `https://${PLATFORM_HOST}/${path}.md`,
  decode: markdownDocument,
  prepare: prepareClaudeDocs,
  // 日本語版は、英語版と同じパスのenをjaにしたURL。日本語版の無いページも、同じURLで英語の原文を返すので、
  // ファイルの先頭で、日本語版かどうかを確かめる。
  japanese: {
    page: (path) => `https://${PLATFORM_HOST}/${path.replace(/^docs\/en/, "docs/ja")}`,
    check: { url: (path) => `https://${PLATFORM_HOST}/${path.replace(/^docs\/en/, "docs/ja")}.md`, isJapanese: isJapaneseApiDocument }
  }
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

const SOURCES: ReadonlyMap<string, Source> = new Map(
  [vscode, github, mermaid, blog, claude, platform].map((source) => [source.host, source])
)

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
  `https://${ref.source.host}/${ref.path}${ref.source.kind === "document" && ref.source.trailingSlash ? "/" : ""}`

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

// 原文のURLを、ホスト名と、先頭と末尾の`/`を除いたパスに分ける。解釈できないURLと、使えない文字を含むパスは`undefined`。
const parseUrl = (input: string): { readonly host: string; readonly path: string } | undefined => {
  const url = toUrl(input)
  const path = url === undefined ? undefined : decodePath(url.pathname)

  return url === undefined || path === undefined || !isSafePath(path) ? undefined : { host: url.hostname, path }
}

/**
 * 原文のURL(`https://`の有無、URLエンコードを問わない)を解釈し、ページの名前に正規化する。
 * 対象外のサイト、使えない文字を含むパス、受け付けない版は`undefined`。
 */
export const parsePageUrl = (input: string): PageRef | undefined => {
  const parsed = parseUrl(input)
  const source = parsed === undefined ? undefined : sourceOf(parsed.host)
  const path = parsed === undefined ? undefined : source?.canonical(parsed.path)

  return source === undefined || path === undefined ? undefined : { source, path }
}

/** Claude Codeのドキュメントのホスト名。 */
const CLAUDE_CODE_HOST = "code.claude.com"

/** Claudeのヘルプセンターのホスト名。 */
const SUPPORT_HOST = "support.claude.com"

// ページのパスの先頭の言語(`en`、`pt-BR`など)。
const LANGUAGE = /^[a-z]{2}(?:-[A-Z]{2})?(?=\/|$)\/?/

const japanesePath = (rest: string): string => (rest === "" ? "ja" : `ja/${rest}`)

// 訳さずに、公式の日本語版へ案内するだけのサイト。どちらも、ほぼすべてのページに公式の日本語版がある。
// パスから日本語版のURLを作る。日本語版の無いページと、ドキュメントではないパスは`undefined`。
const GUIDES: ReadonlyMap<string, (path: string) => string | undefined> = new Map([
  [
    CLAUDE_CODE_HOST,
    (path: string) => {
      const page = path.replace(/\.md$/, "")
      const rest = page.replace(/^docs\/?/, "").replace(LANGUAGE, "")

      // 変更履歴だけは日本語版が無い(日本語版のURLは、GitHubの英語の変更履歴へ転送される)。
      return isDocsPath(page) && rest !== "changelog" ? `https://${CLAUDE_CODE_HOST}/docs/${japanesePath(rest)}` : undefined
    }
  ],
  [
    SUPPORT_HOST,
    (path: string) => (LANGUAGE.test(path) ? `https://${SUPPORT_HOST}/${japanesePath(path.replace(LANGUAGE, ""))}` : undefined)
  ]
])

/** 原文のURLが、公式の日本語版へ案内するだけのサイトのページなら、日本語版のURL。それ以外は`undefined`。 */
export const officialPageOf = (input: string): string | undefined => {
  const parsed = parseUrl(input)

  return parsed === undefined ? undefined : GUIDES.get(parsed.host)?.(parsed.path)
}

/** 原文のページの、公式の日本語版の案内先と、日本語版があるかの確かめ方。公式の日本語版が無いサイトは`undefined`。 */
export const japaneseOf = (ref: PageRef) =>
  ref.source.kind === "document" && ref.source.japanese !== undefined
    ? {
        page: ref.source.japanese.page(ref.path),
        check: ref.source.japanese.check.url(ref.path),
        isJapanese: ref.source.japanese.check.isJapanese
      }
    : undefined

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

  // 公式の日本語版へ案内するサイトのページは、このサイトの同じ場所を開く。そこから日本語版へ移る。
  if (officialPageOf(trimmed) !== undefined) {
    return { kind: "page", page: pageId(url.hostname, decodePath(url.pathname) ?? "") }
  }

  return { kind: sourceOf(url.hostname) === undefined ? "unsupported-site" : "unsupported-page", host: url.hostname }
}

// このサイトのURLのパスを、原文のURLにする。
const siteUrlOf = (pathname: string): string => pathname.slice(1).replace(/^(https?):\/(?!\/)/, "$1://")

/**
 * このサイトのURLのパスから、原文のページを解釈する。
 *
 * `/https:/code.visualstudio.com/...`のように、ブラウザやCDNが`//`を1つにまとめた形も受け付ける。
 */
export const parseSitePath = (pathname: string): PageRef | undefined => parsePageUrl(siteUrlOf(pathname))

/** このサイトのURLのパスが、公式の日本語版へ案内するだけのサイトのページを指すなら、日本語版のURL。 */
export const officialPageOfSitePath = (pathname: string): string | undefined => officialPageOf(siteUrlOf(pathname))

// 訳す原文の長さの上限(文字数)。これより長いページは、1ページで1日の翻訳の回数の枠の大半を使い、原文の解析にも時間がかかるので訳さない。
// Claude APIのリファレンスの、下のページをまとめた一覧のページ(数百KBから数MB)が当たる。
const MAX_SOURCE_LENGTH = 400_000

/** 原文が長すぎて訳さないページか。 */
export const isTooLong = (text: string): boolean => text.length > MAX_SOURCE_LENGTH

/**
 * 原文のサイトが新しいページを知らせる、公式のフィード(RSS 2.0かAtom)。新しいページを翻訳の列に入れるのに使う。
 * 原文のサイトを足すときは、そのサイトのフィードをここに足す。
 */
export const NEW_PAGE_FEEDS: ReadonlyArray<string> = [
  // VS Codeのリリースノートとブログ(Atom)。
  `https://${vscode.host}/feed.xml`,
  // GitHub Blogの記事(RSS 2.0)。変更履歴の記事は載らない。
  `https://${BLOG_HOST}/feed/`,
  // GitHub Changelogの記事(RSS 2.0)。
  `https://${BLOG_HOST}/changelog/feed/`
]

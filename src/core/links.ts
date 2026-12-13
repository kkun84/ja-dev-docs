/**
 * 訳文の中のリンクを書き換える。
 *
 * 描画した後の要素の属性(aのhref、img、video、sourceのsrcなど)だけを書き換える。Markdownの文字列に正規表現をかけると、
 * コードブロックの中の`handlers[name](event)`のような文字までリンクとして書き換えてしまうため。
 * リンク先に訳があれば、このサイトの訳のページへ。無ければ原文のサイトへ。画像は原文のサイトから読む。
 * どちらでも、#の後ろは保つ。VS Codeの原文がパスや#だけで書いた見出しへのリンクは、原文のサイトと同じく#の後ろに`_`を付ける。
 * このサイトへ向けるときは、表示する手順を選ぶ`platform`と`tool`だけをクエリに残す。
 */
import { CLAUDE_HOST, PLATFORM_HOST } from "./claude.ts"
import { BLOG_HOST, MERMAID_SOURCE, pageId, parsePageUrl, rawUrl, type PageRef } from "./source.ts"
import { capture } from "./text.ts"

/** リンクを書き換えるページの、原文での場所。 */
export interface LinkOrigin {
  /** 原文のページ。GitHub Docs、GitHub Blog、Claudeのドキュメントの相対リンクを解決する起点になる。 */
  readonly page: PageRef
  /** 原文のリポジトリの中のファイル。VS Codeの相対リンクを解決する起点になる。原文がリポジトリに無いサイト(GitHub Blog)は`undefined`。 */
  readonly file: string | undefined
}

const VSCODE = "code.visualstudio.com"
const GITHUB = "docs.github.com"
const MERMAID = "mermaid.js.org"

// パスの.と..を解決する。先頭より上へは出ない。
const normalizePath = (path: string): string => {
  const resolved: string[] = []

  for (const segment of path.split("/")) {
    if (segment === "..") {
      resolved.pop()
    } else if (segment !== "" && segment !== ".") {
      resolved.push(segment)
    }
  }

  return resolved.join("/")
}

const directoryOf = (file: string | undefined): string => (file ?? "").split("/").slice(0, -1).join("/")

// hrefを、パスと、?から#の前までのクエリと、#からの後ろに分ける。
interface Parts {
  readonly path: string
  readonly query: string
  readonly hash: string
}

const splitAt = (text: string, mark: string): readonly [before: string, after: string] => {
  const index = text.indexOf(mark)

  return index === -1 ? [text, ""] : [text.slice(0, index), text.slice(index)]
}

const partsOf = (href: string): Parts => {
  const [beforeHash, hash] = splitAt(href, "#")
  const [path, query] = splitAt(beforeHash, "?")

  return { path, query, hash }
}

// VS Codeの画像と動画は、原文のリポジトリではGit LFSに入っていて、raw.githubusercontent.comからは取れない。
// 原文のサイトが配信している場所に対応させる。docs/agents/images/x/y.pngは/assets/docs/agents/x/y.png、
// release-notes/images/1_147/y.pngは/assets/updates/1_147/y.pngになる。
const vscodeAsset = (repoPath: string): string => {
  const match = /^(.*?)\/images\/(.+)$/.exec(repoPath)

  if (match === null) {
    return `https://${VSCODE}/${repoPath}`
  }

  return `https://${VSCODE}/assets/${capture(match, 1).replace(/^release-notes$/, "updates")}/${match[2]}`
}

interface Target {
  readonly origin: LinkOrigin
  /** 訳があるページの場所。 */
  readonly translated: ReadonlySet<string>
  /** 画像や動画などの、ページではないもの。 */
  readonly media: boolean
}

// このサイトへ向けるときに残すクエリ。原文のサイトと同じく、開いたときに表示する手順(OSやツール)を選ぶ。
const KEPT_QUERY: ReadonlySet<string> = new Set(["platform", "tool"])

const keptQuery = (query: string): string => {
  const kept = query
    .slice(1)
    .split("&")
    .filter((pair) => KEPT_QUERY.has(splitAt(pair, "=")[0]))

  return kept.length === 0 ? "" : `?${kept.join("&")}`
}

// このサイトの訳のページへのリンク。
const toSite = (id: string, parts: Parts): string => `/${id}${keptQuery(parts.query)}${parts.hash}`

/**
 * VS Codeの見出しへの#の後ろ。原文のサイトは、見出しのIDの前に`_`を付け、原文のMarkdownの`#hot-exit`を`#_hot-exit`にする。
 * 空のときと、すでに`_`で始まるときはそのまま。
 */
const vscodeFragment = (hash: string): string => (hash.length <= 1 || hash.startsWith("#_") ? hash : `#_${hash.slice(1)}`)

// 原文のサイトのページへのリンク。訳があればこのサイトへ、無ければ原文のURLへ。
const toPage = (host: string, urlPath: string, parts: Parts, translated: ReadonlySet<string>): string => {
  const id = pageId(host, urlPath)

  return translated.has(id) ? toSite(id, parts) : `https://${host}/${urlPath}${parts.query}${parts.hash}`
}

// VS Codeの原文は、リポジトリ内のファイルを相対パスか/始まりで指す。
const resolveVscode = (parts: Parts, target: Target): string => {
  const repoPath = normalizePath(parts.path.startsWith("/") ? parts.path : `${directoryOf(target.origin.file)}/${parts.path}`)
  const isAsset = !repoPath.endsWith(".md") && /\.\w{2,5}$/.test(repoPath)

  if (target.media || isAsset) {
    return `${vscodeAsset(repoPath)}${parts.query}${parts.hash}`
  }

  const urlPath = repoPath
    .replace(/\.md$/, "")
    .replace(/\/index$/, "")
    .replace(/^release-notes\//, "updates/")

  return toPage(VSCODE, urlPath, { ...parts, hash: vscodeFragment(parts.hash) }, target.translated)
}

// GitHub Docsの原文は、サイトのパス(言語なし)を/始まりで指す。相対パスは、原文のページのURLを起点に解決する。
// 言語と版の表記の揺れは、原文のURLと同じ規則でまとめる。Enterpriseの版のように受け付けないパスは、そのまま原文のサイトへ。
const resolveGithub = (parts: Parts, target: Target): string => {
  if (parts.path.startsWith("/assets/")) {
    return `https://${GITHUB}${parts.path}${parts.query}${parts.hash}`
  }

  const sitePath = normalizePath(parts.path.startsWith("/") ? `en${parts.path}` : `${directoryOf(target.origin.page.path)}/${parts.path}`)

  return toPage(GITHUB, target.origin.page.source.canonical(sitePath) ?? sitePath, parts, target.translated)
}

// Mermaidの原文(docs/の変換済みのMarkdown)は、ほかのページを`.md`のファイルへの相対パスで指す。
// サイトのページは`syntax/flowchart.html`の形。/始まりは、原文のサイトのpublic/に置いたもの(`/header.png`)。
// ページの横に置いた画像(`img/x.png`)は、サイトが名前を変えて配るので、リポジトリから読む。docs/の外は、リポジトリのファイルへ。
const resolveMermaid = (parts: Parts, target: Target): string => {
  if (parts.path.startsWith("/")) {
    return `https://${MERMAID}${parts.path}${parts.query}${parts.hash}`
  }

  const { repo, branch } = MERMAID_SOURCE
  const repoPath = normalizePath(`${directoryOf(target.origin.file)}/${parts.path}`)

  if (!repoPath.startsWith("docs/")) {
    return `https://github.com/${repo}/blob/${branch}/${repoPath}${parts.query}${parts.hash}`
  }

  if (target.media || !repoPath.endsWith(".md")) {
    return `${rawUrl(repo, branch, repoPath)}${parts.query}${parts.hash}`
  }

  const urlPath = target.origin.page.source.canonical(repoPath.replace(/^docs\//, "")) ?? ""
  const id = pageId(MERMAID, urlPath)

  if (target.translated.has(id)) {
    return toSite(id, parts)
  }

  const file = urlPath === "" || repoPath.endsWith("/index.md") ? `${urlPath}/` : `${urlPath}.html`

  return `https://${MERMAID}/${file.replace(/^\//, "")}${parts.query}${parts.hash}`
}

// GitHub Blogの原文は、サイトのパスを/始まりで指す。記事のURLは`/`で終わるので、相対パスは記事のURLを起点に解決する。
// 画像などのファイル(拡張子のあるパス)と、記事として受け付けないパス(トップページなど)は、そのまま原文のサイトへ。
const resolveBlog = (parts: Parts, target: Target): string => {
  const sitePath = normalizePath(parts.path.startsWith("/") ? parts.path : `${target.origin.page.path}/${parts.path}`)
  const isFile = /\.\w{2,5}$/.test(sitePath)
  const page = target.media || isFile ? undefined : target.origin.page.source.canonical(sitePath)

  if (page === undefined) {
    return `https://${BLOG_HOST}/${sitePath}${parts.path.endsWith("/") && sitePath !== "" ? "/" : ""}${parts.query}${parts.hash}`
  }

  const id = pageId(BLOG_HOST, page)

  return target.translated.has(id) ? toSite(id, parts) : `https://${BLOG_HOST}/${page}/${parts.query}${parts.hash}`
}

// Claudeのドキュメントの原文は、ほかのページを完全なURLで指すが、/始まりと相対パスも、同じサイトのパスとして読む。
// 相対パスは、原文のページのURL(末尾に/が無い)を起点に解決する。ページの名前は、原文のURLと同じ規則でまとめる(.mdとindexを除き、言語をenにする)。
// 画像などのファイル(.md以外の拡張子のあるパス)と、ドキュメントとして受け付けないパスは、解決したパスのまま原文のサイトへ。
const resolveClaudeDocs =
  (host: string) =>
  (parts: Parts, target: Target): string => {
    const sitePath = normalizePath(parts.path.startsWith("/") ? parts.path : `${directoryOf(target.origin.page.path)}/${parts.path}`)
    const isFile = !sitePath.endsWith(".md") && /\.\w{2,5}$/.test(sitePath)
    const page = target.media || isFile ? undefined : target.origin.page.source.canonical(sitePath)

    return page === undefined ? `https://${host}/${sitePath}${parts.query}${parts.hash}` : toPage(host, page, parts, target.translated)
  }

// 絶対URLは、原文のサイトの訳があるページを指すときだけ書き換える。原文のURLとして読むときと同じ規則で正規化する。
const resolveAbsolute = (href: string, parts: Parts, translated: ReadonlySet<string>): string => {
  const page = parsePageUrl(`${parts.path.replace(/^https?:\/\//i, "")}${parts.query}`)
  const id = page === undefined ? undefined : pageId(page.source.host, page.path)

  return id !== undefined && translated.has(id) ? toSite(id, parts) : href
}

const RESOLVERS: ReadonlyMap<string, (parts: Parts, target: Target) => string> = new Map([
  [VSCODE, resolveVscode],
  [GITHUB, resolveGithub],
  [MERMAID, resolveMermaid],
  [BLOG_HOST, resolveBlog],
  [CLAUDE_HOST, resolveClaudeDocs(CLAUDE_HOST)],
  [PLATFORM_HOST, resolveClaudeDocs(PLATFORM_HOST)]
])

const isOtherScheme = (href: string): boolean => /^[a-z][a-z0-9+.-]*:/i.test(href) && !/^https?:/i.test(href)

/** リンク先1つを書き換える。 */
const resolveHref = (rawHref: string, target: Target): string => {
  // ページ内のリンクと、http(s)以外のスキーム(mailto:、vscode:、command:など)はそのまま。
  // ただし、VS Codeのページ内の見出しへのリンクは、原文のサイトと同じく#の後ろに`_`を付ける。
  if (rawHref.startsWith("#") && target.origin.page.source.host === VSCODE) {
    return vscodeFragment(rawHref)
  }

  if (rawHref === "" || rawHref.startsWith("#") || isOtherScheme(rawHref)) {
    return rawHref
  }

  const href = rawHref.startsWith("//") ? `https:${rawHref}` : rawHref
  const parts = partsOf(href)

  if (/^https?:\/\//i.test(parts.path)) {
    return resolveAbsolute(href, parts, target.translated)
  }

  const resolve = RESOLVERS.get(target.origin.page.source.host)

  // 原文のサイトは、どれもRESOLVERSにある。無いサイトのリンクは、解決の規則が無いので書かれたまま。
  return resolve === undefined ? href : resolve(parts, target)
}

/**
 * 描画した訳文のリンク先1つを書き換える。`media`は、画像や動画など、ページではないものの参照先のとき`true`にする。
 */
export const rewriteLink = (href: string, origin: LinkOrigin, translated: ReadonlySet<string>, media: boolean): string =>
  resolveHref(href, { origin, translated, media })

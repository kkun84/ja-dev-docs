/**
 * サイトの表示のための純関数。訳文を表示用に整え、ページをまとめ、見出しのIDと帰属表示を作る。
 */
import GithubSlugger from "github-slugger"
import type { Nodes } from "mdast"
import { toString } from "mdast-util-to-string"
import { NAME_SEPARATOR } from "./blog.ts"
import { displayInline } from "./inline.ts"
import { parseMarkdown } from "./markdown.ts"
import { MODEL_ORDER } from "./model.ts"
import { splitFrontMatter } from "./page.ts"
import type { TranslationRecord } from "./record.ts"
import { capture } from "./text.ts"

const HOST_LABELS: ReadonlyMap<string, string> = new Map([
  ["code.visualstudio.com", "VS Code"],
  ["docs.github.com", "GitHub Docs"],
  ["mermaid.js.org", "Mermaid"],
  ["blog.github.com", "GitHub Blog"],
  ["claude.com", "Claude"],
  ["platform.claude.com", "Claude API"]
])

/** 読者に見せる、原文のサイトの名前。 */
export const hostLabel = (host: string): string => HOST_LABELS.get(host) ?? host

/** ページの場所から、原文のサイトのホスト名を取り出す。 */
export const hostOf = (id: string): string => id.split("/")[0] ?? ""

// 節の深さ。VS Codeはdocs/agentsのように2階層、GitHub Docsはen/copilotのように2階層、Mermaidはsyntaxのように1階層。
// GitHub Blogは、ai-and-mlのような記事の分類と、changelogの1階層。Claudeはdocs/pluginsのように2階層、Claude APIはdocs/en/apiのように3階層。
const SECTION_DEPTHS: ReadonlyMap<string, number> = new Map([
  ["mermaid.js.org", 1],
  ["blog.github.com", 1],
  ["platform.claude.com", 3]
])

const SECTION_DEPTH = 2

/** ページが属する節。原文のサイトの、左のナビゲーションの区切りに合わせる。 */
export const sectionOf = (id: string): string =>
  id
    .split("/")
    .slice(0, 1 + (SECTION_DEPTHS.get(hostOf(id)) ?? SECTION_DEPTH))
    .join("/")

const HOST_HOMES: ReadonlyMap<string, string> = new Map([
  ["code.visualstudio.com", "https://code.visualstudio.com/docs"],
  ["docs.github.com", "https://docs.github.com/en"],
  ["mermaid.js.org", "https://mermaid.js.org/intro/"],
  ["blog.github.com", "https://blog.github.com/"],
  ["claude.com", "https://claude.com/docs"],
  ["platform.claude.com", "https://platform.claude.com/docs/en/home"]
])

/** 対象の原文のサイト。読者に見せる名前と、文書の入口のURL。 */
export const SOURCE_SITES: ReadonlyArray<{ readonly host: string; readonly label: string; readonly home: string }> = [...HOST_HOMES].map(
  ([host, home]) => ({ host, label: hostLabel(host), home })
)

/** 一覧に出す1ページ。 */
export interface CatalogEntry {
  readonly id: string
  readonly title: string
  /** 既定の訳を作った日時(ISO 8601)。 */
  readonly translatedAt: string
}

/** 原文のサイト1つ分の一覧。節(`docs/editing`など)ごとにまとめ、節もページも場所の順に並べる。 */
export interface CatalogHost {
  readonly host: string
  readonly label: string
  readonly count: number
  readonly sections: ReadonlyArray<{ readonly name: string; readonly pages: ReadonlyArray<CatalogEntry> }>
}

/** 訳したページを、原文のサイトごと、節ごとにまとめる。対象のサイトは、訳したページが無くても載せる。 */
export const catalogOf = (entries: ReadonlyArray<CatalogEntry>): ReadonlyArray<CatalogHost> => {
  const sorted = entries.toSorted((left, right) => left.id.localeCompare(right.id))
  const hosts = new Set([...SOURCE_SITES.map((site) => site.host), ...sorted.map((entry) => hostOf(entry.id))])

  return [...hosts].map((host) => {
    const pages = sorted.filter((entry) => hostOf(entry.id) === host)
    const sections = Map.groupBy(pages, (entry) => sectionOf(entry.id).slice(host.length + 1))

    return {
      host,
      label: hostLabel(host),
      count: pages.length,
      sections: [...sections].map(([name, grouped]) => ({ name, pages: grouped }))
    }
  })
}

/** 訳した日時の新しい順に、先頭の`limit`件。同じ日時なら場所の順。 */
export const recentOf = (entries: ReadonlyArray<CatalogEntry>, limit: number): ReadonlyArray<CatalogEntry> =>
  entries.toSorted((left, right) => right.translatedAt.localeCompare(left.translatedAt) || left.id.localeCompare(right.id)).slice(0, limit)

/** 1ページの、モデルごとの訳の1つ。 */
export interface VariantLike {
  /** ページの場所。 */
  readonly page: string
  readonly record: Pick<TranslationRecord, "model" | "untranslated">
}

/** 1ページと、その訳。 */
export interface Page<V> {
  readonly id: string
  /** 既定の訳を先頭にした、モデルごとの訳。 */
  readonly variants: ReadonlyArray<V>
  readonly primary: V
}

const rank = (model: string): number => {
  const index = MODEL_ORDER.indexOf(model)

  return index === -1 ? MODEL_ORDER.length : index
}

/** 訳をページごとにまとめる。既定の訳は、訳せなかった断片が少ないものを選び、同じなら`MODEL_ORDER`の順。 */
export const groupPages = <V>(variants: ReadonlyArray<V>, describe: (variant: V) => VariantLike): ReadonlyArray<Page<V>> =>
  [...Map.groupBy(variants, (variant) => describe(variant).page)].flatMap(([id, group]) => {
    const sorted = group.toSorted((left, right) => {
      const [a, b] = [describe(left).record, describe(right).record]

      return a.untranslated.length - b.untranslated.length || rank(a.model) - rank(b.model)
    })

    const [primary] = sorted

    return primary === undefined ? [] : [{ id, variants: sorted, primary }]
  })

const CALLOUTS: ReadonlyMap<string, readonly [kind: string, title: string]> = new Map([
  ["NOTE", ["note", "メモ"]],
  ["TIP", ["tip", "ヒント"]],
  ["IMPORTANT", ["important", "重要"]],
  ["WARNING", ["warning", "警告"]],
  ["CAUTION", ["caution", "注意"]]
])

const ALERT_LINE = /^([ \t]*)>[ \t]?\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*$/

/**
 * GitHubのアラート(`> [!NOTE]`)を、囲みのHTML(`<div class="callout callout-note">`)にする。リストの中の字下げにも対応する。
 * 見た目は原文のサイトごとにCSSで決める。中身はMarkdownのまま残すため、前後に空行を入れる。
 */
export const alertsToCallouts = (markdown: string): string => {
  const lines = markdown.split("\n")
  const out: string[] = []
  let index = 0

  while (index < lines.length) {
    const line = lines[index] ?? ""
    const match = ALERT_LINE.exec(line)
    const callout = CALLOUTS.get(capture(match, 2))
    index += 1

    if (match === null || callout === undefined) {
      out.push(line)
    } else {
      const indent = capture(match, 1)
      const [kind, title] = callout
      out.push(`${indent}<div class="callout callout-${kind}"><p class="callout-title">${title}</p>`, "")

      // 引用が続く間の行を、>を除いて中身にする。
      while (lines[index]?.startsWith(`${indent}>`) === true) {
        out.push(indent + (lines[index] ?? "").slice(indent.length + 1).replace(/^[ \t]/, ""))
        index += 1
      }

      out.push("", `${indent}</div>`)
    }
  }

  return out.join("\n")
}

const DISPLAY_LINE = /^(\w+):[ \t]+(.+)$/

const displayValue = (raw: string): string => {
  const value = raw.trim()

  if (!value.startsWith('"')) {
    return value.replace(/^'(.*)'$/, "$1").replaceAll("''", "'")
  }

  try {
    const parsed: unknown = JSON.parse(value)

    return typeof parsed === "string" ? parsed : value
  } catch {
    return value
  }
}

const displayFrontMatter = (front: string | undefined): ReadonlyMap<string, string> =>
  new Map(
    (front ?? "").split("\n").flatMap((line) => {
      const match = DISPLAY_LINE.exec(line)

      return match === null ? [] : [[capture(match, 1), displayValue(capture(match, 2))] as const]
    })
  )

// HTMLコメントを除く。除いた結果、前後がつながって新しいコメントの始まりができることがあるので、
// 変わらなくなるまで繰り返し、残ったコメントの始まりも除く。
const stripComments = (text: string): string => {
  let current = text
  let previous = ""

  while (current !== previous) {
    previous = current
    current = current.replaceAll(/<!--[\s\S]*?-->/g, "")
  }

  return current.replaceAll("<!--", "")
}

/** VS Codeのリリースノートの、題名の下に原文のサイトが出す版の情報。 */
export interface Release {
  /** 原文のサイトと同じ英語の書き方の日付。例: `November 11, 2026`。 */
  readonly date: string
  /** 例: `Stable`。 */
  readonly edition: string | undefined
  /** ダウンロードできる版。例: `1.146.0`。 */
  readonly version: string | undefined
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
] as const

/** `2026-11-11`を、原文のサイトと同じ`November 11, 2026`にする。読めない日付は書かれたまま返す。 */
export const releaseDate = (date: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const month = match === null ? undefined : MONTHS[Number(capture(match, 2)) - 1]

  return match === null || month === undefined ? date : `${month} ${Number(capture(match, 3))}, ${capture(match, 1)}`
}

/** 表示するために整えた訳文。 */
export interface DisplayPage {
  readonly title: string | undefined
  readonly description: string | undefined
  /** VS Codeのリリースノートの版の情報。 */
  readonly release: Release | undefined
  /** VS Codeの文書の、本文の最後に原文のサイトが出す日付(`DateApproved`)。 */
  readonly approved: string | undefined
  /** GitHub Docsのパンくずリストの最後に出す、短い題名(`shortTitle`)。 */
  readonly shortTitle: string | undefined
  /** 描画するMarkdown。フロントマターと、題名にした先頭の見出しは除いてある。 */
  readonly markdown: string
  /** 描画するMarkdownの見出しに対応する、原文の見出し。 */
  readonly headings: ReadonlyArray<string>
  /** GitHub Docsのプラットフォームの切り替え(`ghd-tool mac`など)で、原文が既定にするプラットフォーム。 */
  readonly defaultPlatform?: string | undefined
  /** GitHub Docsのツールの切り替え(`ghd-tool webui`など)で、原文が既定にするツール。 */
  readonly defaultTool?: string | undefined
  /** GitHub Docsの「Who can use this feature?」の囲みの、使える人(Markdown)。 */
  readonly permissions?: string | undefined
  /** GitHub Docsの「Who can use this feature?」の囲みの、使える製品(Markdown)。 */
  readonly product?: string | undefined
  /** GitHub Docsの分類のページの、下のページの一覧。原文の目次(`table-of-contents`)と同じ並び。 */
  readonly children?: ReadonlyArray<ChildEntry> | undefined
  /** GitHub Blogの記事の、題名の周りに出す情報。 */
  readonly blog?: BlogMeta | undefined
}

/** GitHub Blogの記事の、題名の周りに原文のサイトが出す情報。名前は原文のまま。 */
export interface BlogMeta {
  /** 変更履歴(`changelog`)の記事か。 */
  readonly changelog: boolean
  /** 公開した日。原文のサイトと同じ英語の書き方。例: `December 11, 2026`。 */
  readonly published: string | undefined
  /** 公開した日時。原文の記事のJSONのまま(ISO 8601)。 */
  readonly publishedAt: string | undefined
  readonly authors: ReadonlyArray<string>
  readonly category: string | undefined
  readonly subcategory: string | undefined
  /** 変更履歴の種類。例: `Release`。 */
  readonly changeType: string | undefined
  readonly labels: ReadonlyArray<string>
}

/** 分類のページの、下のページ1つ。 */
export interface ChildEntry {
  /** 原文のサイトでのパス(`/get-started/learning-about-github/githubs-plans`)。サイトのリンクと同じく書き換えて使う。 */
  readonly path: string
  readonly title: string
  /** 導入文(Markdown)。無ければ`undefined`。 */
  readonly intro: string | undefined
}

const markdownOf = (source: string, node: Nodes | undefined): string | undefined => {
  const start = node?.position?.start.offset
  const end = node?.position?.end.offset

  return start === undefined || end === undefined ? undefined : source.slice(start, end)
}

// 下のページの一覧のMarkdown(`* [題名](パス)`と、字下げした導入文の段落)を読む。
const childEntries = (markdown: string | undefined): ReadonlyArray<ChildEntry> | undefined => {
  if (markdown === undefined) {
    return undefined
  }

  const list = parseMarkdown(markdown).children.find((node) => node.type === "list")

  return (list?.children ?? []).flatMap((item) => {
    const [first, second] = item.children
    const link = first?.type === "paragraph" ? first.children.find((node) => node.type === "link") : undefined

    if (link === undefined) {
      return []
    }

    return [{ path: link.url, title: toString(link), intro: markdownOf(markdown, second)?.replaceAll(/\n {2}/g, "\n") }]
  })
}

// GitHub Docsだけにあるフロントマターの値。無いものはキーごと除く。
const githubFields = (fields: ReadonlyMap<string, string>): Partial<DisplayPage> => {
  const text = (key: "defaultPlatform" | "defaultTool" | "permissions" | "product"): Partial<DisplayPage> => {
    const value = fields.get(key)

    return value === undefined ? {} : { [key]: value }
  }

  const children = childEntries(fields.get("childPages"))

  return {
    ...text("defaultPlatform"),
    ...text("defaultTool"),
    ...text("permissions"),
    ...text("product"),
    ...(children === undefined ? {} : { children })
  }
}

// 原文のサイトは、公開日時を米国太平洋時間の日付で出す(UTCの12日0時台の変更履歴を11日と出し、URLの日付も11日になる)。
const BLOG_TIME_ZONE = "America/Los_Angeles"
const BLOG_DATE = new Intl.DateTimeFormat("en-US", { timeZone: BLOG_TIME_ZONE, year: "numeric", month: "long", day: "numeric" })

const blogDate = (iso: string | undefined): string | undefined => {
  const time = iso === undefined ? Number.NaN : Date.parse(iso)

  return Number.isNaN(time) ? iso : BLOG_DATE.format(time)
}

const nameList = (value: string | undefined): ReadonlyArray<string> =>
  value === undefined ? [] : value.split(NAME_SEPARATOR).filter((name) => name !== "")

// GitHub Blogだけにあるフロントマターの値(記事をMarkdownにするときに足したもの)。記事でなければ空。
const blogFields = (fields: ReadonlyMap<string, string>): Partial<DisplayPage> => {
  const collection = fields.get("collection")

  return collection === undefined
    ? {}
    : {
        blog: {
          changelog: collection === "changelog",
          published: blogDate(fields.get("published")),
          publishedAt: fields.get("published"),
          authors: nameList(fields.get("author")),
          category: fields.get("category"),
          subcategory: fields.get("subcategory"),
          changeType: fields.get("changeType"),
          labels: nameList(fields.get("labels"))
        }
      }
}

/** GitHub Changelogの一覧のページの場所。原文の`https://blog.github.com/changelog/`にあたる。 */
export const CHANGELOG_LIST = "blog.github.com/changelog"

/** 一覧に載せる、訳した変更履歴の記事1つ。 */
export interface ChangelogEntry {
  /** ページの場所。 */
  readonly id: string
  readonly title: string
  /** 公開した日時(ISO 8601)。 */
  readonly publishedAt: string | undefined
  /** 種類。例: `Release`。 */
  readonly changeType: string | undefined
  readonly labels: ReadonlyArray<string>
}

/** 一覧の、月1つ分。 */
export interface ChangelogMonth {
  /** 原文のサイトと同じ英語の書き方。例: `December 2026`。 */
  readonly name: string
  /** 新しい順の記事と、原文のサイトと同じ書き方の日付(`Dec.11`)。 */
  readonly entries: ReadonlyArray<{ readonly entry: ChangelogEntry; readonly day: string }>
}

const BLOG_MONTH = new Intl.DateTimeFormat("en-US", { timeZone: BLOG_TIME_ZONE, year: "numeric", month: "long" })
const BLOG_DAY = new Intl.DateTimeFormat("en-US", { timeZone: BLOG_TIME_ZONE, month: "short", day: "numeric" })

// URLの先頭の日付(`changelog/2026-12-01-...`)。太平洋時間で同じ日になるよう、UTCの正午とみなす。
const URL_DATE = /\/changelog\/(\d{4}-\d{2}-\d{2})-/

const timeOf = (entry: ChangelogEntry): number => {
  const published = entry.publishedAt === undefined ? Number.NaN : Date.parse(entry.publishedAt)
  const date = URL_DATE.exec(entry.id)?.[1]

  return Number.isNaN(published) && date !== undefined ? Date.parse(`${date}T12:00:00Z`) : published
}

const dayOf = (time: number): string => {
  const parts = new Map(BLOG_DAY.formatToParts(time).map((part) => [part.type, part.value]))

  return `${parts.get("month") ?? ""}.${parts.get("day") ?? ""}`
}

/**
 * 訳した変更履歴の記事を、原文の一覧と同じく、公開した月ごとに新しい順に並べる。
 *
 * 公開日時が無い記事は、URLの日付を使う。どちらも無い記事は載せない。
 */
export const changelogMonths = (entries: ReadonlyArray<ChangelogEntry>): ReadonlyArray<ChangelogMonth> => {
  const dated = entries
    .flatMap((entry) => {
      const time = timeOf(entry)

      return Number.isNaN(time) ? [] : [{ entry, time }]
    })
    .toSorted((left, right) => right.time - left.time || right.entry.id.localeCompare(left.entry.id))

  return [...Map.groupBy(dated, ({ time }) => BLOG_MONTH.format(time))].map(([name, grouped]) => ({
    name,
    entries: grouped.map(({ entry, time }) => ({ entry, day: dayOf(time) }))
  }))
}

const releaseOf = (fields: ReadonlyMap<string, string>): Release | undefined => {
  const date = fields.get("Date")

  return date === undefined
    ? undefined
    : { date: releaseDate(date), edition: fields.get("ProductEdition"), version: fields.get("DownloadVersion") }
}

/**
 * 訳文を表示用に整える。
 *
 * 題名はフロントマターから取り、無ければ先頭の`#`の見出しを題名にして本文から除く。
 */
export const displayPage = (text: string, originalHeadings: ReadonlyArray<string>): DisplayPage => {
  const { front, body } = splitFrontMatter(text)
  const fields = displayFrontMatter(front)
  const h1 = /^\s*# (.+)\n/.exec(body)
  const markdown = h1 === null ? body : body.slice(h1[0].length)

  return {
    title: fields.get("title") ?? fields.get("PageTitle") ?? (h1 === null ? undefined : stripComments(capture(h1, 1)).trim()),
    description: fields.get("intro") ?? fields.get("MetaDescription"),
    release: releaseOf(fields),
    approved: fields.get("DateApproved"),
    shortTitle: fields.get("shortTitle"),
    markdown: alertsToCallouts(displayInline(markdown)),
    headings: h1 === null ? originalHeadings : originalHeadings.slice(1),
    ...githubFields(fields),
    ...blogFields(fields)
  }
}

// VitePressの見出しのIDの規則(@mdit-vue/sharedのslugify)。分解した結合文字と制御文字を除き、記号と空白の並びを`-`1つにし、
// 両端の`-`を除き、数字で始まれば`_`を付け、小文字にする。
const VITEPRESS_SPECIAL = /[\s~`!@#$%^&*()\-_+=[\]{}|\\;:"'“”‘’<>,.?/]+/g

const vitepressSlug = (heading: string): string =>
  heading
    .normalize("NFKD")
    .replaceAll(/[\u0300-\u036F]/g, "")
    .split("")
    .filter((char) => char >= " ")
    .join("")
    .replaceAll(VITEPRESS_SPECIAL, "-")
    .replaceAll(/-{2,}/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .replace(/^(\d)/, "_$1")
    .toLowerCase()

// VitePressは、同じIDが続くと`-1`、`-2`と番号を付ける。
const uniqueSlug = (slugger: GithubSlugger, slug: string): string => {
  const seen = slugger.occurrences
  const count = seen[slug] ?? 0
  seen[slug] = count + 1

  return count === 0 ? slug : `${slug}-${count}`
}

/**
 * 見出し1つのID。GitHub Docsはgithub-sluggerと同じ規則。VS Codeの原文のサイトは、その前に`_`を付け、
 * 続くハイフンを1つにまとめる(「Save / Auto Save」は`_save-auto-save`)。MermaidはVitePressの規則。
 */
export const headingId = (slugger: GithubSlugger, heading: string, host: string): string => {
  if (host === "mermaid.js.org") {
    return uniqueSlug(slugger, vitepressSlug(heading))
  }

  const slug = slugger.slug(heading)

  return host === "code.visualstudio.com" ? `_${slug.replaceAll(/-{2,}/g, "-")}` : slug
}

/**
 * 見出しのID。訳した見出しではなく原文の見出しから、原文のサイトと同じ規則で作る。原文のIDを指すリンクが切れないように。
 *
 * 描画した見出しの順に対応する。原文の見出しが空なら、空文字列を返す。呼ぶ側は訳した見出しから作る。
 */
export const headingIds = (originalHeadings: ReadonlyArray<string>, host: string): ReadonlyArray<string> => {
  const slugger = new GithubSlugger()

  return originalHeadings.map((heading) => (heading === "" ? "" : headingId(slugger, heading, host)))
}

/** 原文のライセンス。 */
interface License {
  readonly name: string
  readonly url: string
}

/** 帰属表示に出す、原文の権利。`license`が`undefined`なら、原文はライセンスを示さずに公開されている。 */
export interface Rights {
  readonly author: string
  readonly license: License | undefined
}

const GITHUB_RIGHTS: Rights = {
  author: "GitHub, Inc. and contributors",
  license: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" }
}

const VSCODE_RIGHTS: Rights = {
  author: "Microsoft Corporation and contributors",
  license: { name: "CC BY 3.0 US", url: "https://creativecommons.org/licenses/by/3.0/us/" }
}

const MERMAID_RIGHTS: Rights = {
  author: "Knut Sveidqvist and contributors",
  license: { name: "MIT License", url: "https://github.com/mermaid-js/mermaid/blob/master/LICENSE" }
}

// GitHub Blogは、どの記事も「© GitHub, Inc.」とだけ示し、ライセンスを示していない。
const BLOG_RIGHTS: Rights = { author: "GitHub, Inc.", license: undefined }

// ClaudeとClaude APIのドキュメントは、どのページも「© Anthropic PBC」とだけ示し、ライセンスを示していない。
const ANTHROPIC_RIGHTS: Rights = { author: "Anthropic PBC", license: undefined }

const RIGHTS: ReadonlyMap<string, Rights> = new Map([
  ["docs.github.com", GITHUB_RIGHTS],
  ["mermaid.js.org", MERMAID_RIGHTS],
  ["blog.github.com", BLOG_RIGHTS],
  ["claude.com", ANTHROPIC_RIGHTS],
  ["platform.claude.com", ANTHROPIC_RIGHTS]
])

/** 原文のURLから、帰属表示に出す原文の権利を決める。 */
export const rightsOf = (url: string): Rights => RIGHTS.get(URL.parse(url)?.hostname ?? "") ?? VSCODE_RIGHTS

/** 原文のコミットの時点の、原文のファイルのURL。コミットか原文のファイルが分からなければ`undefined`。 */
export const sourceFileUrl = (record: Pick<TranslationRecord, "repo" | "file" | "commit">): string | undefined =>
  record.commit === undefined || record.repo === undefined || record.file === undefined
    ? undefined
    : `https://github.com/${record.repo}/blob/${record.commit}/${record.file}`

/** 開き方の説明に載せるブックマークレット。原文のページで押すと、このサイトの日本語訳を開く。 */
export const bookmarklet = (site: string): string => `javascript:location.href='${site}/'+location.href.replace(/^https?:\\/\\//,'')`

import { differs, oracleProperty, pass, type Observation } from "@tanstack/oracles"
import { Match } from "effect"
import * as fc from "fast-check"
import type { Nodes } from "mdast"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import { unified } from "unified"
import { parse as parseYaml } from "yaml"
import { segmentErrors } from "./check.ts"
import { judge, planPage, renderPage, type PagePlan } from "./page.ts"
import type { SegmentKind } from "./segment.ts"

// 法則「訳しても文書構造は変わらない」を、小さなモデルと突き合わせる。
// planPageで断片を取り出し、断片ごとに訳を作り、検査(judge)が採った訳をrenderPageで組み立てる。
// どんな訳でも、組み立てたページのコードブロック、リンク先、画像、見出しの数は原文と同じ。
// 訳さずに断片をそのまま返せば、原文と同じページになる。
//
// 原文は、フロントマターと、見出し、段落、コードブロック、リスト、引用、表、HTMLブロック、参照リンクの定義を並べたものとして、この中で書く。
// フロントマターのMarkdownの値(introなど)のリンクと画像も、ページの一部として数える。
// 書く側が構造を知っているので、モデルは本番のMarkdownの解析を使わず、構造から期待値を直接出す。
// 組み立てたページの文書構造は、本番の関数を経由せず、unifiedとremarkで読み取る。
// 検査(judge)は、整形した訳が断片の検査を通り、採った訳に足しても文書構造を変えなければ、その訳を採る。
// 断片の検査が、断片の種類(フロントマターの1行の値、表のセル、ほかの文)で落とす訳は採らず、その理由を返す。
// 指紋(skeleton.ts)そのものの法則は、skeleton.oracle.test.tsが受け持つ。
//
// 履歴は、部品の表の番号と真偽値だけでできている。固定の履歴を縮められるよう、生成した値を作り直さずに戻せる形にするため。

// --- 部品の表 ---

/** 空でない表の`index`番目。範囲の外は折り返す。 */
const at = <T>(list: readonly [T, ...T[]], index: number): T => list[index % list.length] ?? list[0]

interface Target {
  readonly dest: string
  readonly url: string
}

const WORDS = ["Use", "the", "editor", "to", "open", "files", "Settings", "and", "run", "Copilot", "workflow", "jobs"] as const

// リンク先と画像の場所。原文に書く形(dest)と、解析して得られる値(url)の組。
const LINK_TARGETS: readonly [Target, ...Target[]] = [
  { dest: "https://code.visualstudio.com/docs/editor/codebasics", url: "https://code.visualstudio.com/docs/editor/codebasics" },
  { dest: "/en/actions/reference/workflow-syntax#on", url: "/en/actions/reference/workflow-syntax#on" },
  { dest: "#keyboard-shortcuts", url: "#keyboard-shortcuts" },
  { dest: "../setup/setup-overview.md", url: "../setup/setup-overview.md" },
  // 括弧を含むリンク先と、山括弧で囲んだ空白を含むリンク先。
  { dest: "https://example.com/a_(b)", url: "https://example.com/a_(b)" },
  { dest: "<https://example.com/with space>", url: "https://example.com/with space" }
]

const IMAGE_TARGETS: readonly [Target, ...Target[]] = [
  { dest: "images/editor.png", url: "images/editor.png" },
  { dest: "/assets/images/help/repository/code-button.png", url: "/assets/images/help/repository/code-button.png" },
  { dest: "https://code.visualstudio.com/assets/docs/a.gif", url: "https://code.visualstudio.com/assets/docs/a.gif" },
  { dest: "<images/with space.png>", url: "images/with space.png" }
]

const LINK_TEXTS = ["docs", "the `settings.json` file", "**bold** guide", "Visual Studio Code", ""] as const
const ALT_TEXTS = ["screenshot of the editor", "", "Logo"] as const

// コードスパン。中のURLやリンクの形は、リンクにならない。
const CODE_SPANS = ["`npm install`", "`` a`b ``", "`[not a link](https://in.code.example/)`", "`{{ github.token }}`"] as const
const BARE_URLS = ["https://github.com/features/copilot", "https://code.visualstudio.com/download"] as const

// Liquid、行内のHTML、コメント、強調。どれもリンクや画像を持たない。
const RAW = [
  "{% data variables.product.prodname_vscode %}",
  "{{ site.data.reusables.note }}",
  "<kbd>Ctrl</kbd>+<kbd>P</kbd>",
  "<br>",
  "<!-- note -->",
  "**Note**",
  // 原文にもともと書かれた目印の形の文字列。本番の目印の表に無い。
  "⟦note⟧"
] as const

const HTML_IMAGES = ["/assets/inline.png", "images/icon.svg"] as const

// 参照リンクのラベル。定義の行(`[ラベル]: 行き先`)があれば、リンクや画像になる。大文字と小文字は区別しない。
const REF_LABELS = ["guide", "Setup Docs", "missing"] as const

// 参照の書き方。full(`[docs][ラベル]`)、collapsed(`[ラベル][]`)、shortcut(`[ラベル]`)、ラベルを大文字で書いたfull。
const REF_STYLES = ["full", "collapsed", "shortcut", "upper"] as const

// コードブロックの中身。Markdownに見える行、Liquid、コメント、URLを入れ、そのまま残ることを見る。
const CODE_LINES = [
  "const x = 1",
  "# not a heading",
  "[not a link](https://in.code.example/)",
  "![no image](in-code.png)",
  "{{ github.token }}",
  "<!-- kept -->",
  "  indented line",
  "| a | b |",
  "    four spaces",
  "https://in.code.example/bare",
  ""
] as const

// 情報文字列。空白の後ろはmetaになる。
// HTMLの<pre>の中身。英語の文を入れ、コードとして訳されずに残ることを見る。
const PRE_LINES = ["Use the editor to open files", "const x = 1", "Run the workflow and the jobs"] as const
const preLines = (lines: ReadonlyArray<number>): string => (lines.length === 0 ? [0] : lines).map((line) => at(PRE_LINES, line)).join("\n")

// 情報文字列。空白の後ろはmetaになる。
const INFOS = ["", "json", "bash", "shell copy"] as const
const ALERTS = ["", "NOTE", "WARNING"] as const
const SUMMARIES = ["Show the steps", "Details"] as const

// フロントマター。1行の文として訳すキー、Markdownとして訳すキー(intro、permissions、product、childPages)、訳さないキー(type)を混ぜる。
const FRONT_KEYS = ["title", "shortTitle", "intro", "type", "PageTitle", "MetaDescription", "permissions", "product", "childPages"] as const
const MARKDOWN_KEYS: ReadonlySet<string> = new Set(["intro", "permissions", "product", "childPages"])
const TRANSLATED_KEYS: ReadonlySet<string> = new Set(["title", "shortTitle", "PageTitle", "MetaDescription", ...MARKDOWN_KEYS])
const FRONT_LINK = "https://code.visualstudio.com/docs"
const FRONT_IMAGE = "images/editor.png"

// 値。番号と行内コードだけの値は訳す文字が無いので、訳さない。
// :と空白を含む値と、*で始まる値は、引用符で囲まなければYAMLとして読めない。*で始まる値は別名(alias)の記法なので、囲まずに書いたときは訳さない。
const FRONT_VALUES = [
  "Use the editor",
  "Run `npm install` first",
  "About {% data variables.product.prodname_vscode %}",
  "Copilot",
  "1. `npm install`",
  "Note: use the editor",
  "*Use* the editor",
  `See [the docs](${FRONT_LINK}) and ![Logo](${FRONT_IMAGE})`,
  // 番号で始まる1行の文。1行の値として訳すと、断片の頭がリストの記号になる。
  "1. Use the editor",
  // 二重引用符で囲むと、\nが改行になって表になる。
  "| Use | the editor |\\n| --- | --- |\\n| Run | the jobs |"
] as const

const TABLE_VALUE = 9

// --- 履歴 ---

type Inline =
  | { readonly kind: "word"; readonly word: number }
  | { readonly kind: "code"; readonly span: number }
  | { readonly kind: "link"; readonly text: number; readonly target: number; readonly title: boolean }
  | { readonly kind: "image"; readonly alt: number; readonly target: number; readonly title: boolean }
  | { readonly kind: "autolink"; readonly url: number }
  | { readonly kind: "bare"; readonly url: number }
  | { readonly kind: "raw"; readonly raw: number }
  | { readonly kind: "htmlImage"; readonly url: number }
  | { readonly kind: "ref"; readonly label: number; readonly style: number; readonly image: boolean }

// 1行の行内。語で始まる。行頭のHTMLやコメントは、段落ではなくHTMLブロックになるため。
interface Line {
  readonly first: number
  readonly rest: ReadonlyArray<Inline>
}

type Break = "soft" | "spaces" | "backslash"

interface Code {
  readonly fence: "```" | "~~~" | "indent"
  readonly info: number
  readonly lines: ReadonlyArray<number>
}

interface Item {
  readonly line: Line
  readonly code: Code | undefined
}

type Block =
  | { readonly kind: "heading"; readonly level: number; readonly style: "atx" | "closed" | "setext"; readonly line: Line }
  | { readonly kind: "paragraph"; readonly lines: ReadonlyArray<Line>; readonly breaks: ReadonlyArray<Break> }
  | { readonly kind: "code"; readonly code: Code }
  | { readonly kind: "list"; readonly ordered: boolean; readonly items: ReadonlyArray<Item> }
  | {
      readonly kind: "quote"
      readonly alert: number
      readonly lines: ReadonlyArray<Line>
      readonly breaks: ReadonlyArray<Break>
      readonly code: Code | undefined
    }
  | { readonly kind: "table"; readonly header: ReadonlyArray<Line>; readonly rows: ReadonlyArray<ReadonlyArray<Line>> }
  | { readonly kind: "details"; readonly summary: number; readonly body: Line }
  | { readonly kind: "figure"; readonly target: number }
  | { readonly kind: "pre"; readonly lines: ReadonlyArray<number> }
  | { readonly kind: "rule" }
  | { readonly kind: "definition"; readonly label: number; readonly target: number }

// フロントマターの1行。nestedは、値を持たず下に入れ子の行を持つキー(versions)。
// styleのcommentは、値の後ろにYAMLのコメントを書く。blockは、値を|の後ろの字下げした行に書く(1行の値ではないので訳さない)。
type FrontStyle = "plain" | "single" | "double" | "comment" | "block"

type FrontEntry =
  | { readonly kind: "scalar"; readonly key: number; readonly value: number; readonly style: FrontStyle }
  | { readonly kind: "nested" }

interface Source {
  readonly front: ReadonlyArray<FrontEntry> | undefined
  readonly blocks: ReadonlyArray<Block>
  readonly endsWithNewline: boolean
}

interface History {
  readonly source: Source
  // 目印のIDを決める種。
  readonly seed: string
  // 訳。断片の中の文の部分を、ページの頭から順に、この列の文字列で置き換える。列は繰り返して使い、nullの所は元の文のまま残す。
  readonly rewrite: ReadonlyArray<string | null>
}

// HTMLの<pre>ブロックも、コードブロックとして数える。言語の代わりにこの印を付ける。
const PRE = "<pre>"

interface CodeBlock {
  readonly lang: string | null
  readonly meta: string | null
  readonly value: string
}

// 原文の構造から直接数える、文書構造の一部。
interface Skeleton {
  readonly code: ReadonlyArray<CodeBlock>
  readonly links: ReadonlyArray<string>
  readonly images: ReadonlyArray<string>
  readonly headings: number
}

interface Expected {
  // 訳が1つも無いときのページ。原文そのもの。
  readonly source: string
  // 断片をそのまま返したときの本文。複数行の段落は、行が空白でつながって1行になる(同じページ)。ほかは原文と同じ。
  readonly echoBody: string
  // フロントマターをYAMLとして読んだ値。訳を差し込んだ行は引用符の書き方が変わるので、値で比べる。
  // 断片をそのまま返したときのフロントマター。訳す値の行は、値をJSONの文字列で書き直した行になる(YAMLとしては同じ値)。
  readonly echoFront: string | undefined
  readonly skeleton: Skeleton
  // 原文の文書構造。
  readonly structure: ReadonlyArray<string>
  // フロントマターの行ごとの、断片の種類。
  readonly frontKinds: ReadonlyMap<string, SegmentKind>
}

// --- 原文を書く ---

const TITLE = ' "A title"'

const refText = (inline: Extract<Inline, { kind: "ref" }>): string => {
  const label = at(REF_LABELS, inline.label)
  const style = at(REF_STYLES, inline.style)
  const bang = inline.image ? "!" : ""

  if (style === "collapsed") {
    return `${bang}[${label}][]`
  }

  if (style === "shortcut") {
    return `${bang}[${label}]`
  }

  return `${bang}[docs][${style === "upper" ? label.toUpperCase() : label}]`
}

const inlineText = (inline: Inline): string => {
  if (inline.kind === "word") {
    return at(WORDS, inline.word)
  }

  if (inline.kind === "code") {
    return at(CODE_SPANS, inline.span)
  }

  if (inline.kind === "raw") {
    return at(RAW, inline.raw)
  }

  if (inline.kind === "link") {
    return `[${at(LINK_TEXTS, inline.text)}](${at(LINK_TARGETS, inline.target).dest}${inline.title ? TITLE : ""})`
  }

  if (inline.kind === "image") {
    return `![${at(ALT_TEXTS, inline.alt)}](${at(IMAGE_TARGETS, inline.target).dest}${inline.title ? TITLE : ""})`
  }

  if (inline.kind === "ref") {
    return refText(inline)
  }

  if (inline.kind === "autolink") {
    return `<${at(BARE_URLS, inline.url)}>`
  }

  return inline.kind === "bare" ? at(BARE_URLS, inline.url) : `<img src="${at(HTML_IMAGES, inline.url)}" alt="icon">`
}

// 行の部品。裸のURLが行末に来ると、硬い改行の\までURLに入るので、その後ろに語を足す。
const pieces = (line: Line): ReadonlyArray<Inline> => {
  const all: ReadonlyArray<Inline> = [{ kind: "word", word: line.first }, ...line.rest]

  return all.at(-1)?.kind === "bare" ? [...all, { kind: "word", word: line.first }] : all
}

const lineText = (line: Line): string =>
  pieces(line)
    .map((inline) => inlineText(inline))
    .join(" ")

// 行の区切り。joinedなら、断片をそのまま返したときの形(軟らかい改行は空白になり、次の行の字下げや>も消える)にする。
const separator = (kind: Break, prefix: string, joined: boolean): string => {
  if (kind === "spaces") {
    return `  \n${prefix}`
  }

  if (kind === "backslash") {
    return `\\\n${prefix}`
  }

  return joined ? " " : `\n${prefix}`
}

const paragraphText = (lines: ReadonlyArray<Line>, breaks: ReadonlyArray<Break>, prefix: string, joined: boolean): string =>
  lines.map((line, index) => (index === 0 ? "" : separator(breaks[index - 1] ?? "soft", prefix, joined)) + lineText(line)).join("")

// コードブロックの行。字下げのコードブロックの空行は先頭や末尾で落ちるので除き、1行も無ければ1行足す。
const codeLines = (code: Code): ReadonlyArray<string> => {
  const lines = code.lines.map((index) => at(CODE_LINES, index))

  if (code.fence !== "indent") {
    return lines
  }

  const filled = lines.filter((text) => text !== "")

  return filled.length === 0 ? [CODE_LINES[0]] : filled
}

const codeText = (code: Code, indent: string): string => {
  const lines =
    code.fence === "indent"
      ? codeLines(code).map((text) => `    ${text}`)
      : [`${code.fence}${at(INFOS, code.info)}`, ...codeLines(code), code.fence]

  return lines.map((text) => (text === "" ? (indent.startsWith(">") ? ">" : "") : indent + text)).join("\n")
}

// リストや引用の中のコードブロックは、囲みで書く。字下げのコードブロックは、入れ物の中で字下げの数え方が変わるため。
const fencedOnly = (code: Code): Code => (code.fence === "indent" ? { ...code, fence: "~~~" } : code)

// 字下げのコードブロックは、リストの直後に置くとリストの続きになり、字下げのコードブロックの直後に置くと1つにつながる。そこでは囲みで書く。
const placed = (code: Code, previous: Block | undefined): Code =>
  previous?.kind === "list" || (previous?.kind === "code" && previous.code.fence === "indent") ? fencedOnly(code) : code

const itemText = (item: Item, marker: string): string => {
  const head = marker + lineText(item.line)

  return item.code === undefined ? head : `${head}\n\n${codeText(fencedOnly(item.code), " ".repeat(marker.length))}`
}

const quoteText = (block: Extract<Block, { kind: "quote" }>, joined: boolean): string => {
  const alert = at(ALERTS, block.alert)
  const head = alert === "" ? "" : `> [!${alert}]\n`
  const body = `> ${paragraphText(block.lines, block.breaks, "> ", joined)}`

  return head + body + (block.code === undefined ? "" : `\n>\n${codeText(fencedOnly(block.code), "> ")}`)
}

const headingLevel = (block: Extract<Block, { kind: "heading" }>): number =>
  block.style === "setext" ? (block.level === 1 ? 1 : 2) : Math.min(Math.max(block.level, 1), 6)

const headingText = (block: Extract<Block, { kind: "heading" }>): string => {
  const text = lineText(block.line)
  const level = headingLevel(block)

  if (block.style === "setext") {
    return `${text}\n${level === 1 ? "===" : "---"}`
  }

  const hashes = "#".repeat(level)

  return block.style === "closed" ? `${hashes} ${text} ${hashes}` : `${hashes} ${text}`
}

const tableRow = (cells: ReadonlyArray<string>): string => `| ${cells.join(" | ")} |`

// 表の行は、見出しの行と同じ数のセルにそろえる。足りないセルは空にする。
const tableRows = (block: Extract<Block, { kind: "table" }>): ReadonlyArray<ReadonlyArray<Line | undefined>> =>
  block.rows.map((row) => block.header.map((_cell, index) => row[index]))

const tableText = (block: Extract<Block, { kind: "table" }>): string => {
  const header = block.header.map((cell) => lineText(cell))
  const rows = tableRows(block).map((row) => tableRow(row.map((cell) => (cell === undefined ? "" : lineText(cell)))))

  return [tableRow(header), tableRow(header.map(() => "---")), ...rows].join("\n")
}

const blockText = (block: Block, previous: Block | undefined, joined: boolean): string => {
  if (block.kind === "heading") {
    return headingText(block)
  }

  if (block.kind === "paragraph") {
    return paragraphText(block.lines, block.breaks, "", joined)
  }

  if (block.kind === "code") {
    return codeText(placed(block.code, previous), "")
  }

  if (block.kind === "list") {
    return block.items.map((item, index) => itemText(item, block.ordered ? `${index + 1}. ` : "- ")).join("\n")
  }

  if (block.kind === "quote") {
    return quoteText(block, joined)
  }

  if (block.kind === "table") {
    return tableText(block)
  }

  if (block.kind === "details") {
    return `<details>\n<summary>${at(SUMMARIES, block.summary)}</summary>\n\n${lineText(block.body)}\n\n</details>`
  }

  if (block.kind === "pre") {
    return `<pre>\n${preLines(block.lines)}\n</pre>`
  }

  if (block.kind === "figure") {
    return `<p align="center">\n<img src="${at(IMAGE_TARGETS, block.target).url}" alt="Logo">\n</p>`
  }

  if (block.kind === "definition") {
    return `[${at(REF_LABELS, block.label)}]: ${at(LINK_TARGETS, block.target).dest}`
  }

  // ページの頭の---はフロントマターの始まりと読まれるので、区切り線は***で書く。
  return "***"
}

const FRONT_STYLES: Readonly<Record<FrontStyle, (value: string) => string>> = {
  plain: (value) => value,
  single: (value) => `'${value}'`,
  double: (value) => `"${value}"`,
  comment: (value) => `${value} # note`,
  block: (value) => `|\n  ${value}`
}

// 訳す文字(英字)があるか。行内コード、Liquid、リンク先は訳さない。
const frontHasText = (value: string): boolean =>
  /[A-Za-z]/.test(
    value
      .replaceAll(/`[^`]*`/g, "")
      .replaceAll(/\{%.*?%\}/g, "")
      .replaceAll(/\]\([^)]*\)/g, "]")
  )

// 引用符で囲まずに書くと、1行の文字列ではなくYAMLの記法になる値。
const needsQuotes = (value: string): boolean => /^[|>&*![{]/.test(value)

// YAMLとして読んだ値。二重引用符で囲んだ値だけ、\nなどの書き方が文字になる。
const frontValue = (value: string, style: FrontStyle): string => {
  const parsed: unknown = style === "double" ? parseYaml(FRONT_STYLES.double(value)) : value

  return typeof parsed === "string" ? parsed : value
}

// フロントマターの1行(blockなら2行)。echoなら、断片をそのまま返したときの形にする。
const frontLine = (entry: FrontEntry, echo: boolean): readonly [key: string, text: string] => {
  if (entry.kind === "nested") {
    return ["versions", "versions:\n  fpt: '*'\n  ghec: '*'"]
  }

  const key = at(FRONT_KEYS, entry.key)
  const value = at(FRONT_VALUES, entry.value)
  const quoted = entry.style === "single" || entry.style === "double"
  const rewritten = echo && entry.style !== "block" && (quoted || !needsQuotes(value)) && TRANSLATED_KEYS.has(key) && frontHasText(value)

  return [key, `${key}: ${rewritten ? JSON.stringify(frontValue(value, entry.style)) : FRONT_STYLES[entry.style](value)}`]
}

const frontKey = (entry: FrontEntry): string => (entry.kind === "nested" ? "versions" : at(FRONT_KEYS, entry.key))

// 書く行。同じキーは最初の1行だけを書く。
const frontEntries = (entries: ReadonlyArray<FrontEntry>): ReadonlyArray<FrontEntry> =>
  entries.filter((entry, position) => entries.findIndex((other) => frontKey(other) === frontKey(entry)) === position)

const frontContent = (entries: ReadonlyArray<FrontEntry>, echo = false): string =>
  frontEntries(entries)
    .map((entry) => frontLine(entry, echo)[1])
    .join("\n")

const bodyText = (source: Source, joined: boolean): string =>
  source.blocks.map((block, index) => blockText(block, source.blocks[index - 1], joined)).join("\n\n") +
  (source.endsWithNewline ? "\n" : "")

const sourceText = (source: Source): string =>
  (source.front === undefined ? "" : `---\n${frontContent(source.front)}\n---\n`) + bodyText(source, false)

// --- モデル ---
// 原文の構造から、コードブロック、リンク、画像、見出しを直接数える。コードスパンの中のURLや、コードブロックの中のMarkdownらしい行は、リンクにも画像にもならない。
// 裸のURLと<URL>はリンクになる。HTMLブロック(details)の要約の行はMarkdownとして読まれないので、何も数えない。

// 数えている途中の値と、参照リンクのラベルから行き先への表。
interface Counting {
  readonly code: CodeBlock[]
  readonly links: string[]
  readonly images: string[]
  readonly definitions: ReadonlyMap<string, string>
}

const normalizeLabel = (label: string): string => label.toLowerCase()

// 定義の行。同じラベルは最初の定義が効く。
const definitionsOf = (blocks: ReadonlyArray<Block>): ReadonlyMap<string, string> => {
  const definitions = new Map<string, string>()

  for (const block of blocks) {
    const label = block.kind === "definition" ? normalizeLabel(at(REF_LABELS, block.label)) : undefined

    if (block.kind === "definition" && label !== undefined && !definitions.has(label)) {
      definitions.set(label, at(LINK_TARGETS, block.target).url)
    }
  }

  return definitions
}

const lineSkeleton = (line: Line, counting: Counting): void => {
  const { links, images, definitions } = counting

  for (const inline of pieces(line)) {
    const resolved = inline.kind === "ref" ? definitions.get(normalizeLabel(at(REF_LABELS, inline.label))) : undefined

    if (inline.kind === "ref" && resolved !== undefined) {
      const list = inline.image ? images : links
      list.push(resolved)
    } else if (inline.kind === "link") {
      links.push(at(LINK_TARGETS, inline.target).url)
    } else if (inline.kind === "autolink" || inline.kind === "bare") {
      links.push(at(BARE_URLS, inline.url))
    } else if (inline.kind === "image") {
      images.push(at(IMAGE_TARGETS, inline.target).url)
    } else if (inline.kind === "htmlImage") {
      images.push(at(HTML_IMAGES, inline.url))
    }
  }
}

const codeBlock = (code: Code): CodeBlock => {
  const info = code.fence === "indent" ? "" : at(INFOS, code.info)
  const [lang = "", ...meta] = info.split(" ")

  return { lang: lang === "" ? null : lang, meta: meta.length === 0 ? null : meta.join(" "), value: codeLines(code).join("\n") }
}

// ブロックの中の行。リンクと画像はこの行の中にある。
const blockLines = (block: Block): ReadonlyArray<Line> => {
  if (block.kind === "heading") {
    return [block.line]
  }

  if (block.kind === "paragraph" || block.kind === "quote") {
    return block.lines
  }

  if (block.kind === "list") {
    return block.items.map((item) => item.line)
  }

  if (block.kind === "table") {
    return [...block.header, ...tableRows(block).flat()].filter((cell) => cell !== undefined)
  }

  return block.kind === "details" ? [block.body] : []
}

// ブロックの中のコードブロック。リストや引用の中のものは囲みで書く。
const blockCode = (block: Block, previous: Block | undefined): ReadonlyArray<CodeBlock> => {
  if (block.kind === "code") {
    return [codeBlock(placed(block.code, previous))]
  }

  if (block.kind === "pre") {
    return [{ lang: PRE, meta: null, value: preLines(block.lines) }]
  }

  const inner: ReadonlyArray<Code | undefined> = Match.value(block).pipe(
    Match.when({ kind: "list" }, (list) => list.items.map((item) => item.code)),
    Match.when({ kind: "quote" }, (quote) => [quote.code]),
    Match.orElse(() => [])
  )

  return inner.flatMap((code) => (code === undefined ? [] : [codeBlock(fencedOnly(code))]))
}

const blockSkeleton = (block: Block, previous: Block | undefined, counting: Counting): void => {
  for (const line of blockLines(block)) {
    lineSkeleton(line, counting)
  }

  counting.code.push(...blockCode(block, previous))

  if (block.kind === "figure") {
    counting.images.push(at(IMAGE_TARGETS, block.target).url)
  }
}

// フロントマターのMarkdownの値も、ページの一部としてリンクと画像を数える。本文の後ろに、行の順に並べる。
const LINKED_VALUE = 7

const modelSkeleton = (source: Source): Skeleton => {
  const skeleton: Counting = { code: [], links: [], images: [], definitions: definitionsOf(source.blocks) }

  for (const [index, block] of source.blocks.entries()) {
    blockSkeleton(block, source.blocks[index - 1], skeleton)
  }

  for (const entry of frontEntries(source.front ?? [])) {
    const linked = entry.kind === "scalar" && at(FRONT_VALUES, entry.value) === FRONT_VALUES[LINKED_VALUE]

    if (linked && entry.style !== "block" && MARKDOWN_KEYS.has(frontKey(entry))) {
      skeleton.links.push(FRONT_LINK)
      skeleton.images.push(FRONT_IMAGE)
    }
  }

  const { code, links, images } = skeleton

  return { code, links, images, headings: source.blocks.filter((block) => block.kind === "heading").length }
}

// フロントマターの行ごとの、断片の種類。1行の文として訳すキーの行は"front"、二重引用符で囲んだ表の値の行は"cell"。
// ほかのMarkdownの値の断片は、断片の検査で"paragraph"と同じに扱われる種類なので、表に入れない。
const frontKinds = (source: Source): ReadonlyMap<string, SegmentKind> =>
  new Map(
    frontEntries(source.front ?? []).flatMap((entry): ReadonlyArray<readonly [string, SegmentKind]> => {
      if (entry.kind === "nested" || entry.style === "block") {
        return []
      }

      const [key, text] = frontLine(entry, false)

      if (!MARKDOWN_KEYS.has(key)) {
        return TRANSLATED_KEYS.has(key) ? [[text, "front"]] : []
      }

      return entry.style === "double" && at(FRONT_VALUES, entry.value) === FRONT_VALUES[TABLE_VALUE] ? [[text, "cell"]] : []
    })
  )

const model = (history: History): Expected => ({
  source: sourceText(history.source),
  echoBody: bodyText(history.source, true),
  echoFront: history.source.front === undefined ? undefined : frontContent(history.source.front, true),
  skeleton: modelSkeleton(history.source),
  structure: structureOf(sourceText(history.source)),
  frontKinds: frontKinds(history.source)
})

// --- 訳を作る ---
// 断片の文字列のうち、目印、リンク先の括弧、HTMLタグ、原文のMarkdownの記号を残し、その間の文の部分を置き換える。
// 文の部分は前後の空白ごと置き換え、空にもする。目印の順序は変えない。置き換える文字には、目印の括弧と改行を入れないが、
// Markdownの記号は入れる。文書構造を変える訳も作り、検査(judge)が落とすことを確かめる。

const KEPT = /⟦[^⟧]*⟧|<[^>]*>|[[\]()!\\`*_~|<>"]/g

const rewriteText = (text: string, rewrite: ReadonlyArray<string | null>, counter: { next: number }): string => {
  let out = ""
  let position = 0

  const replace = (prose: string): string => {
    const replacement = rewrite[counter.next % rewrite.length] ?? null
    counter.next += 1

    return replacement ?? prose
  }

  for (const match of text.matchAll(KEPT)) {
    if (match.index > position) {
      out += replace(text.slice(position, match.index))
    }

    out += match[0]
    position = match.index + match[0].length
  }

  return out + (position < text.length ? replace(text.slice(position)) : "")
}

// --- 組み立てたページを読む ---

const parser = unified().use(remarkParse).use(remarkGfm)
const FRONT = /^---\n([\s\S]*?)\n---\n/
const IMG_SRC = /<img\b[^>]*\bsrc="([^"]*)"/g
const PRE_BLOCK = /^<pre>\n([\s\S]*)\n<\/pre>$/

const splitPage = (page: string): { readonly front: string | undefined; readonly body: string } => {
  const match = FRONT.exec(page)

  return match === null ? { front: undefined, body: page } : { front: match[1], body: page.slice(match[0].length) }
}

// フロントマターのMarkdownの値。行ごとにYAMLとして読み、読めない行と、値が次の行に続く行は数えない。
const frontMarkdown = (front: string | undefined): ReadonlyArray<string> =>
  (front ?? "").split("\n").flatMap((line) => {
    try {
      const value: unknown = parseYaml(line)

      return typeof value === "object" && value !== null
        ? Object.entries(value).flatMap(([key, text]) => (MARKDOWN_KEYS.has(key) && typeof text === "string" ? [text] : []))
        : []
    } catch {
      // Liquidや:を含み、YAMLとして読めない行。本番と同じく、キーの後ろをそのまま値とする。
      const match = /^(\w+):[ \t]+(.+)$/.exec(line)

      return match !== null && MARKDOWN_KEYS.has(match[1] ?? "") ? [match[2] ?? ""] : []
    }
  })

const childrenOf = (node: Nodes): ReadonlyArray<Nodes> => ("children" in node ? node.children : [])

const nodesOf = (node: Nodes): ReadonlyArray<Nodes> => [node, ...childrenOf(node).flatMap((child) => nodesOf(child))]

// 読んだ節点を、文書の順に数える。参照リンクは、定義の行き先のリンクや画像として数える。
// 参照リンクの行き先。定義が無い参照は、remarkが参照にしないので現れない。
const destination = (node: Nodes, definitions: ReadonlyMap<string, string>): string | undefined => {
  if (node.type === "link" || node.type === "image") {
    return node.url
  }

  return node.type === "linkReference" || node.type === "imageReference"
    ? (definitions.get(node.identifier) ?? `undefined ${node.identifier}`)
    : undefined
}

const countNode = (node: Nodes, counting: Counting): void => {
  const { code, links, images } = counting
  const target = destination(node, counting.definitions)

  if (target !== undefined) {
    const list = node.type === "link" || node.type === "linkReference" ? links : images
    list.push(target)
  } else if (node.type === "code") {
    code.push({ lang: node.lang ?? null, meta: node.meta ?? null, value: node.value })
  } else if (node.type === "html") {
    const pre = PRE_BLOCK.exec(node.value)?.[1]
    code.push(...(pre === undefined ? [] : [{ lang: PRE, meta: null, value: pre }]))
    images.push(...[...node.value.matchAll(IMG_SRC)].map((match) => match[1] ?? ""))
  }
}

const pageSkeleton = (page: string): Skeleton => {
  const { front, body } = splitPage(page)
  const counting: Omit<Counting, "definitions"> = { code: [], links: [], images: [] }
  let headings = 0

  for (const markdown of [body, ...frontMarkdown(front)]) {
    const nodes = nodesOf(parser.parse(markdown))
    const definitions = new Map<string, string>()

    for (const node of nodes) {
      if (node.type === "definition" && !definitions.has(node.identifier)) {
        definitions.set(node.identifier, node.url)
      }
    }

    for (const node of nodes) {
      countNode(node, { ...counting, definitions })
    }

    headings += nodes.filter((node) => node.type === "heading").length
  }

  return { ...counting, headings }
}

// --- 文書構造 ---
// 法則の文書構造。文の中身(テキスト、強調、行内コード、改行)は訳で変わるので数えず、それ以外の節点を文書の順に並べる。

const PLAIN_MARKS: ReadonlySet<string> = new Set(["blockquote", "paragraph", "thematicBreak"])

const REFERENCES: ReadonlySet<string> = new Set(["linkReference", "imageReference", "footnoteReference", "footnoteDefinition"])

const referenceMark = (node: Nodes): string | undefined =>
  "identifier" in node && REFERENCES.has(node.type) ? `${node.type} ${node.identifier}` : undefined

const containerMark = (node: Nodes): string | undefined => {
  if (node.type === "list") {
    return `list ${JSON.stringify([node.ordered, node.start, node.children.length])}`
  }

  if (node.type === "listItem") {
    return `item ${String(node.checked)}`
  }

  if (node.type === "table") {
    return `table ${JSON.stringify(node.align)}`
  }

  if (node.type === "tableRow") {
    return `row ${node.children.length}`
  }

  return PLAIN_MARKS.has(node.type) ? node.type : undefined
}

const structureMark = (node: Nodes): string | undefined => {
  if (node.type === "heading") {
    return `heading ${node.depth}`
  }

  if (node.type === "code") {
    return `code ${JSON.stringify([node.lang, node.meta, node.value])}`
  }

  if (node.type === "link" || node.type === "image") {
    return `${node.type} ${JSON.stringify([node.url, node.title])}`
  }

  if (node.type === "definition") {
    return `definition ${JSON.stringify([node.identifier, node.url, node.title])}`
  }

  if (node.type === "html") {
    return `html ${(node.value.match(/<[^>]*>/g) ?? []).join("")}`
  }

  return referenceMark(node) ?? containerMark(node)
}

const sameStructure = (left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean =>
  left.length === right.length && left.every((mark, position) => mark === right[position])

const marksOf = (nodes: ReadonlyArray<Nodes>): ReadonlyArray<string> =>
  nodes.flatMap((node) => {
    const mark = structureMark(node)

    return mark === undefined ? [] : [mark]
  })

// 段落ごとに、リンクでない節点を順に並べ、その後にリンクを辞書順に並べる。段落の中のリンクの順序は問わないため。
const markdownStructure = (node: Nodes): ReadonlyArray<string> => {
  if (node.type !== "paragraph") {
    return [...marksOf([node]), ...childrenOf(node).flatMap((child) => markdownStructure(child))]
  }

  const inside = childrenOf(node).flatMap((child) => nodesOf(child))

  return [
    ...marksOf([node]),
    ...marksOf(inside.filter((child) => child.type !== "link")),
    ...marksOf(inside.filter((child) => child.type === "link")).toSorted()
  ]
}

/** ページの文書構造。本文と、フロントマターのMarkdownの値を、文書ごとに並べる。 */
const structureOf = (page: string): ReadonlyArray<string> => {
  const { front, body } = splitPage(page)

  return [body, ...frontMarkdown(front)].flatMap((markdown, document) =>
    [`document ${document}`].concat(markdownStructure(parser.parse(markdown)))
  )
}

// --- 検査が訳に施す整形 ---
// judgeは、日本語と英数字や記号の間の空白を除き、裸のURLの目印の前後には空白を置き、断片の頭のリストの記号の後ろの空白を戻す。
// 生成した訳は目印を壊さないので、目印の書き間違いの修復は何もしない。

const CJK = "　-ヿ㐀-鿿＀-￯"
const AROUND_CJK = [new RegExp(`(?<=[${CJK}]) +(?=\\S)`, "g"), new RegExp(`(?<=\\S) +(?=[${CJK}])`, "g")]
const LEADING_MARKER = /^(?:\d{1,9}[.)]|[-*+])[ \t]+/

const spaceBareUrl = (text: string, id: string): string =>
  text
    .replaceAll(new RegExp(`(?<=[^\\s(\\[<])⟦${id}⟧`, "g"), ` ⟦${id}⟧`)
    .replaceAll(new RegExp(`⟦${id}⟧(?=[^\\s)\\]>.,;:!?])`, "g"), `⟦${id}⟧ `)

const normalized = (plan: PagePlan, source: string, translation: string): string => {
  const bare = [...source.matchAll(/⟦([^⟧]*)⟧/g)].flatMap((match) =>
    plan.masker.get(match[1] ?? "")?.kind === "bareurl" ? [match[1] ?? ""] : []
  )

  const tidied = bare.reduce(
    (text, id) => spaceBareUrl(text, id),
    AROUND_CJK.reduce((text, pattern) => text.replaceAll(pattern, ""), translation)
  )

  const marker = LEADING_MARKER.exec(source)?.[0]
  const sign = marker?.trimEnd() ?? ""

  return marker === undefined || tidied.startsWith(marker) || !tidied.startsWith(sign)
    ? tidied
    : marker + tidied.slice(sign.length).trimStart()
}

// --- 断片の種類 ---

// 断片の検査にかける種類。フロントマターの断片は、原文を書いた側が知っている行の種類から決める。本文の断片はplanPageの種類を使う。
const segmentKinds = (plan: PagePlan, kinds: ReadonlyMap<string, SegmentKind>): ReadonlyMap<number, SegmentKind | undefined> => {
  const lineOf = new Map<number, string>()

  for (const [index, segment] of plan.frontSegments) {
    lineOf.set(segment.id, plan.frontLines?.[index] ?? "")
  }

  for (const [index, prepared] of plan.frontMarkdown) {
    for (const segment of prepared.segments) {
      lineOf.set(segment.id, plan.frontLines?.[index] ?? "")
    }
  }

  return new Map(
    plan.segments.map((segment) => {
      const line = lineOf.get(segment.id)

      return [segment.id, line === undefined ? plan.kinds.get(segment.id) : (kinds.get(line) ?? "paragraph")]
    })
  )
}

// judgeが採らない訳と、その理由。整形した訳が断片の検査に落ちればその理由、通るのに採られなければページの文書構造。
const expectedFailures = (
  errors: ReadonlyArray<readonly [number, ReadonlyArray<string>]>,
  accepted: ReadonlyArray<readonly [number, string]>
): ReadonlyArray<readonly [number, ReadonlyArray<string>]> => {
  const taken = new Set(accepted.map(([id]) => id))

  return errors.flatMap(([id, found]): ReadonlyArray<readonly [number, ReadonlyArray<string>]> => {
    if (found.length > 0) {
      return [[id, found]]
    }

    return taken.has(id) ? [] : [[id, ["page structure"]]]
  })
}

// --- 生成する履歴 ---

const index = (list: ReadonlyArray<unknown>): fc.Arbitrary<number> => fc.integer({ min: 0, max: list.length - 1 })

const inline: fc.Arbitrary<Inline> = fc.oneof(
  { weight: 4, arbitrary: fc.record({ kind: fc.constant("word" as const), word: index(WORDS) }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("code" as const), span: index(CODE_SPANS) }) },
  {
    weight: 2,
    arbitrary: fc.record({ kind: fc.constant("link" as const), text: index(LINK_TEXTS), target: index(LINK_TARGETS), title: fc.boolean() })
  },
  {
    weight: 1,
    arbitrary: fc.record({ kind: fc.constant("image" as const), alt: index(ALT_TEXTS), target: index(IMAGE_TARGETS), title: fc.boolean() })
  },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("autolink" as const), url: index(BARE_URLS) }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("bare" as const), url: index(BARE_URLS) }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("raw" as const), raw: index(RAW) }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("htmlImage" as const), url: index(HTML_IMAGES) }) },
  {
    weight: 1,
    arbitrary: fc.record({ kind: fc.constant("ref" as const), label: index(REF_LABELS), style: index(REF_STYLES), image: fc.boolean() })
  }
)

const line: fc.Arbitrary<Line> = fc.record({ first: index(WORDS), rest: fc.array(inline, { maxLength: 4 }) })
const lines = fc.array(line, { minLength: 1, maxLength: 3 })
const breaks = fc.array(fc.constantFrom<Break>("soft", "spaces", "backslash"), { maxLength: 2 })

const code: fc.Arbitrary<Code> = fc.record({
  fence: fc.constantFrom<Code["fence"]>("```", "~~~", "indent"),
  info: index(INFOS),
  lines: fc.array(index(CODE_LINES), { maxLength: 4 })
})

const block: fc.Arbitrary<Block> = fc.oneof(
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant("heading" as const),
      level: fc.integer({ min: 1, max: 6 }),
      style: fc.constantFrom("atx" as const, "closed" as const, "setext" as const),
      line
    })
  },
  { weight: 3, arbitrary: fc.record({ kind: fc.constant("paragraph" as const), lines, breaks }) },
  { weight: 2, arbitrary: fc.record({ kind: fc.constant("code" as const), code }) },
  {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("list" as const),
      ordered: fc.boolean(),
      items: fc.array(fc.record({ line, code: fc.option(code, { nil: undefined }) }), { minLength: 1, maxLength: 3 })
    })
  },
  {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("quote" as const),
      alert: index(ALERTS),
      lines,
      breaks,
      code: fc.option(code, { nil: undefined })
    })
  },
  {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("table" as const),
      header: fc.array(line, { minLength: 1, maxLength: 3 }),
      rows: fc.array(fc.array(line, { maxLength: 3 }), { maxLength: 2 })
    })
  },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("details" as const), summary: index(SUMMARIES), body: line }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("figure" as const), target: index(IMAGE_TARGETS) }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("pre" as const), lines: fc.array(index(PRE_LINES), { maxLength: 3 }) }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("rule" as const) }) },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("definition" as const), label: index(REF_LABELS), target: index(LINK_TARGETS) }) }
)

const frontEntry: fc.Arbitrary<FrontEntry> = fc.oneof(
  {
    weight: 3,
    arbitrary: fc.record({
      kind: fc.constant("scalar" as const),
      key: index(FRONT_KEYS),
      value: index(FRONT_VALUES),
      style: fc.constantFrom<FrontStyle>("plain", "single", "double", "comment", "block")
    })
  },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("nested" as const) }) }
)

// 訳の文字。日本語、英数字、空白、句読点と、Markdownの記号。
const TRANSLATION_CHARS = ["訳", "文", "の", "日本語", "。", "、", "a", "Z", "7", " ", ".", ",", ":", "1", "&", "!", "?", ";"] as const
const MARKUP_CHARS = ["[", "]", "(", ")", "\\", "`", "*", "_", "~", "|", " | ", "<", ">", '"', "-", "#", "+", "=", "1."] as const

const translationUnit = fc.oneof(
  { weight: 3, arbitrary: fc.constantFrom(...TRANSLATION_CHARS) },
  { weight: 1, arbitrary: fc.constantFrom(...MARKUP_CHARS) }
)

const history: fc.Arbitrary<History> = fc.record({
  source: fc.record({
    front: fc.option(fc.array(frontEntry, { minLength: 1, maxLength: 10 }), { nil: undefined }),
    blocks: fc.array(block, { maxLength: 6 }),
    endsWithNewline: fc.boolean()
  }),
  seed: fc.string({ maxLength: 6 }),
  rewrite: fc.array(fc.option(fc.string({ unit: translationUnit, maxLength: 8 }), { nil: null }), {
    minLength: 1,
    maxLength: 5
  })
})

// 変数の値。値を決められない変数として扱うため、空にする。
const NO_VALUES: ReadonlyMap<string, string> = new Map()

// --- 固定の履歴 ---

const word = (number: number): Inline => ({ kind: "word", word: number })
const link = (target: number): Inline => ({ kind: "link", text: 0, target, title: false })
const image = (target: number): Inline => ({ kind: "image", alt: 2, target, title: false })
const say = (rest: ReadonlyArray<Inline>): Line => ({ first: 0, rest })
const JAPANESE = ["日本語の訳"]

const LINK_AND_IMAGE: History = {
  source: {
    front: undefined,
    blocks: [{ kind: "paragraph", lines: [say([link(0), word(7), image(0), word(4)])], breaks: [] }],
    endsWithNewline: true
  },
  seed: "a",
  rewrite: JAPANESE
}

const CODE_LIKE_MARKDOWN: History = {
  source: {
    front: undefined,
    blocks: [
      { kind: "heading", level: 2, style: "atx", line: say([]) },
      { kind: "code", code: { fence: "```", info: 3, lines: [0, 1, 2] } }
    ],
    endsWithNewline: true
  },
  seed: "b",
  rewrite: JAPANESE
}

const HARD_BREAKS: History = {
  source: {
    front: undefined,
    blocks: [
      {
        kind: "quote",
        alert: 1,
        lines: [say([link(1)]), say([]), say([word(2)])],
        breaks: ["spaces", "backslash"],
        code: { fence: "```", info: 1, lines: [1, 10, 4] }
      },
      {
        kind: "list",
        ordered: true,
        items: [
          { line: say([image(3)]), code: { fence: "~~~", info: 0, lines: [8] } },
          { line: say([]), code: undefined }
        ]
      },
      { kind: "code", code: { fence: "indent", info: 0, lines: [7, 5] } }
    ],
    endsWithNewline: true
  },
  seed: "e",
  rewrite: JAPANESE
}

// 硬い改行で2行にした段落の、2行目の文を`second`に置き換える訳。断片だけでは段落のままでも、ページの中では行頭の記号になる。
const afterHardBreak = (second: string, after: ReadonlyArray<Block>, seed: string): History => ({
  source: {
    front: undefined,
    blocks: [{ kind: "paragraph", lines: [say([]), say([])], breaks: ["backslash"] }, ...after],
    endsWithNewline: true
  },
  seed,
  rewrite: ["訳", second]
})

const FENCED: Block = { kind: "code", code: { fence: "```", info: 1, lines: [0] } }

oracleProperty({
  id: "page-structure",
  law: {
    statement:
      "For every source page and every translation that keeps each placeholder token of a segment and rewrites the prose around it, " +
      "the page that renderPage assembles from the translations judge accepts has the same document structure as the source, in the same order: " +
      "code blocks (language, meta and content), link and image targets with their titles, definitions and references, HTML tags, " +
      "heading depths, lists (ordered, start and number of items), list items (checked), tables (alignment) and their rows (number of cells), " +
      "quotes, paragraphs and thematic breaks, where the links inside one paragraph count as a set of targets with their titles, in any order; " +
      "judge accepts each translation that, in the shape judge gives it, passes the segment check and, added to the translations judge accepts, " +
      "leaves that document structure unchanged; " +
      "judge does not accept a translation that the segment check, for the kind of its segment " +
      "(a one-line front-matter value, a table cell, including a cell of a table in a front-matter Markdown value, or other prose), rejects, " +
      "and gives as the reason the errors of the segment check, or a page-structure error for a translation that passes it; " +
      "and when every segment is returned untranslated (its own text) or no translation is given, renderPage gives back the source page.",
    authority:
      "Approved by the user (訳しても文書構造は変わらない); the scope widened to the whole document structure and the clause that judge accepts " +
      "translations that keep it, approved by the user on 2026-12-10; " +
      "the user approved on 2026-12-10 rewriting this oracle to make it stricter, under which the clause on the kinds of segments was added; " +
      "the user approved on 2026-12-10 ignoring the order of links inside one paragraph, because Japanese word order can put them the other way; " +
      "src/core/segment.ts (the program keeps the Markdown structure and gives only the prose to the model as segments)",
    limits:
      "Translations that break placeholder tokens are not generated, and the segment check's own law belongs to another oracle: " +
      "a translation it rejects is not passed to renderPage, and judge is not required to accept it. Tokens keep their order. " +
      "The shape judge gives a translation is modelled as removing spaces between Japanese and other characters, " +
      "keeping spaces around bare URLs and after a leading list marker; the generated tokens need no repair. " +
      "Variables have no values and kb() has no keybindings, so masked parts come back as written; their expansion is renderPage's own feature. " +
      "VS Code block tags (tabs, tab, action-card) and feature() are not generated: renderPage turns them into HTML, " +
      "so no page with them is checked to come back as written. " +
      "Nested lists are not generated. " +
      "The kind of a body segment is taken from planPage (segment.ts decides it); the kinds of front-matter segments are known from the generated front matter. " +
      "An untranslated multi-line paragraph comes back on one line (the same page), and a front-matter value with a segment comes back as a JSON string (the same YAML value)."
  },

  histories: {
    arbitrary: history,
    runs: 100,
    fixedSeeds: [20261210],
    fixed: [
      { name: "a link and an image in one paragraph", history: LINK_AND_IMAGE },
      { name: "a code block that looks like Markdown", history: CODE_LIKE_MARKDOWN },
      { name: "hard breaks and code inside a quote with an alert, and code inside a list", history: HARD_BREAKS },
      {
        name: "link targets with parentheses, angle brackets and titles, autolinks and bare URLs",
        history: {
          source: {
            front: undefined,
            blocks: [
              {
                kind: "paragraph",
                lines: [
                  say([link(4), { kind: "link", text: 4, target: 5, title: true }, { kind: "autolink", url: 0 }]),
                  say([{ kind: "bare", url: 1 }])
                ],
                breaks: ["soft"]
              }
            ],
            endsWithNewline: false
          },
          seed: "c",
          rewrite: ["訳", "a", ""]
        }
      },
      {
        name: "headings of every style",
        history: {
          source: {
            front: undefined,
            blocks: [
              { kind: "heading", level: 1, style: "setext", line: say([]) },
              { kind: "heading", level: 2, style: "setext", line: say([link(2)]) },
              { kind: "heading", level: 3, style: "closed", line: say([{ kind: "code", span: 0 }]) },
              { kind: "heading", level: 6, style: "atx", line: say([]) }
            ],
            endsWithNewline: true
          },
          seed: "d",
          rewrite: ["訳", "a 1", "訳 :"]
        }
      },
      {
        name: "a table and HTML blocks with images",
        history: {
          source: {
            front: undefined,
            blocks: [
              {
                kind: "table",
                header: [say([]), say([])],
                rows: [[say([{ kind: "code", span: 0 }]), say([link(3), { kind: "htmlImage", url: 0 }])], [say([])]]
              },
              { kind: "details", summary: 0, body: say([link(0)]) },
              { kind: "figure", target: 1 },
              { kind: "pre", lines: [0, 1, 2] }
            ],
            endsWithNewline: true
          },
          seed: "f",
          rewrite: JAPANESE
        }
      },
      {
        name: "front matter with translated and untranslated keys",
        history: {
          source: {
            front: [
              { kind: "scalar", key: 0, value: 2, style: "single" },
              { kind: "nested" },
              { kind: "scalar", key: 2, value: 1, style: "plain" },
              { kind: "scalar", key: 3, value: 0, style: "double" }
            ],
            blocks: [{ kind: "paragraph", lines: [say([])], breaks: [] }],
            endsWithNewline: true
          },
          seed: "g",
          rewrite: JAPANESE
        }
      },
      { name: "a translation of one character for every prose run", history: { ...LINK_AND_IMAGE, rewrite: ["a"] } },
      { name: "a translation that starts a heading after a hard break", history: afterHardBreak("# a", [], "h") },
      { name: "a translation that underlines a paragraph after a hard break", history: afterHardBreak("=", [], "i") },
      { name: "a translation that opens a code block after a hard break", history: afterHardBreak("~~~", [FENCED], "j") },
      { name: "a translation that starts a list after a hard break", history: afterHardBreak("- a", [FENCED], "k") },
      { name: "a translation that starts a quote after a hard break", history: afterHardBreak("> a", [], "l") },
      { name: "a translation that draws a rule after a hard break", history: afterHardBreak("***", [], "m") },
      {
        name: "a translation that turns a link into an image",
        history: { ...LINK_AND_IMAGE, rewrite: ["訳!", null, null, null] }
      },
      {
        name: "a translation that underlines the line of a GitHub alert",
        history: {
          source: {
            front: undefined,
            blocks: [{ kind: "quote", alert: 2, lines: [say([])], breaks: [], code: undefined }],
            endsWithNewline: true
          },
          seed: "n",
          rewrite: ["="]
        }
      },
      {
        name: "a translation that runs on from a bare URL",
        history: {
          source: {
            front: undefined,
            blocks: [{ kind: "paragraph", lines: [say([{ kind: "bare", url: 0 }])], breaks: [] }],
            endsWithNewline: true
          },
          seed: "o",
          rewrite: ["訳", ".a"]
        }
      },
      {
        name: "a blank translation that brings an HTML comment to the start of a line",
        history: {
          source: {
            front: undefined,
            blocks: [{ kind: "paragraph", lines: [say([{ kind: "raw", raw: 4 }])], breaks: [] }],
            endsWithNewline: true
          },
          seed: "p",
          rewrite: ["", "訳"]
        }
      },
      {
        name: "reference links and a translation that escapes one",
        history: {
          source: {
            front: undefined,
            blocks: [
              {
                kind: "paragraph",
                lines: [
                  say([
                    { kind: "ref", label: 0, style: 2, image: false },
                    { kind: "ref", label: 1, style: 3, image: true },
                    { kind: "ref", label: 1, style: 1, image: false },
                    { kind: "ref", label: 2, style: 0, image: false }
                  ])
                ],
                breaks: []
              },
              { kind: "definition", label: 1, target: 5 },
              { kind: "definition", label: 0, target: 4 },
              { kind: "definition", label: 1, target: 0 }
            ],
            endsWithNewline: true
          },
          seed: "t",
          rewrite: ["訳\\", null, "訳", null, null]
        }
      },
      {
        name: "a translation that makes a list item a task",
        history: {
          source: {
            front: undefined,
            blocks: [{ kind: "list", ordered: false, items: [{ line: say([]), code: undefined }] }],
            endsWithNewline: true
          },
          seed: "u",
          rewrite: ["[ ] a"]
        }
      },
      {
        name: "front matter titles that start with a list marker or a number, and a table in a Markdown value",
        history: {
          source: {
            front: [
              { kind: "scalar", key: 0, value: 0, style: "plain" },
              { kind: "scalar", key: 1, value: 8, style: "plain" },
              { kind: "scalar", key: 2, value: 9, style: "double" }
            ],
            blocks: [{ kind: "paragraph", lines: [say([{ kind: "raw", raw: 6 }])], breaks: [] }],
            endsWithNewline: true
          },
          seed: "v",
          rewrite: ["訳", "- a", "1. 訳"]
        }
      },
      {
        name: "a translation that adds a cell to a table in a Markdown value of the front matter",
        history: {
          source: {
            front: [{ kind: "scalar", key: 2, value: TABLE_VALUE, style: "double" }],
            blocks: [],
            endsWithNewline: true
          },
          seed: "w",
          rewrite: [null, null, "a | a", "訳"]
        }
      },
      {
        name: "a translation that escapes an HTML image",
        history: {
          source: {
            front: undefined,
            blocks: [{ kind: "paragraph", lines: [say([{ kind: "htmlImage", url: 0 }])], breaks: [] }],
            endsWithNewline: true
          },
          seed: "r",
          rewrite: ["訳\\"]
        }
      },
      {
        name: "a translation that starts a heading in a Markdown value of the front matter",
        history: {
          source: {
            front: [{ kind: "scalar", key: 2, value: 0, style: "plain" }],
            blocks: [],
            endsWithNewline: true
          },
          seed: "s",
          rewrite: ["# a"]
        }
      },
      {
        name: "front matter of every key and style",
        history: {
          source: {
            front: [
              { kind: "scalar", key: 0, value: 6, style: "plain" },
              { kind: "scalar", key: 1, value: 3, style: "comment" },
              { kind: "scalar", key: 2, value: 7, style: "double" },
              { kind: "scalar", key: 3, value: 0, style: "plain" },
              { kind: "scalar", key: 4, value: 2, style: "single" },
              { kind: "scalar", key: 5, value: 0, style: "block" },
              { kind: "scalar", key: 6, value: 4, style: "plain" },
              { kind: "scalar", key: 7, value: 5, style: "comment" },
              { kind: "scalar", key: 8, value: 7, style: "plain" },
              { kind: "nested" }
            ],
            blocks: [{ kind: "paragraph", lines: [say([])], breaks: [] }],
            endsWithNewline: false
          },
          seed: "q",
          rewrite: ["訳", "", "訳!", null]
        }
      },
      { name: "an empty page", history: { source: { front: undefined, blocks: [], endsWithNewline: false }, seed: "", rewrite: [null] } }
    ]
  },
  // 結果を変えずに仕事(評価の回数)だけを増やす変異を落とす。
  work: { ratio: 1 },
  // judgeは、断片の検査(check.tsのsegmentErrors)を呼ぶので持たない。持つと、別のオラクルの持ち分の検査まで、このオラクルが持つことになる。
  // judgeのうち、整形と、ページ全体の文書構造の検査を持つ。
  owns: [
    "src/core/page.ts#planPage",
    "src/core/page.ts#bareUrls",
    "src/core/page.ts#keepLeadingMarker",
    "src/core/page.ts#structureBreakers",
    "src/core/page.ts#renderPage"
  ],
  model: (chosen) => model(chosen),
  // 本番の流れ: planPageで断片を取り出し、訳を検査(judge)にかけ、採った訳をrenderPageで組み立てる。
  // 訳が無いとき、断片をそのまま返したとき、文を置き換えたときの3つのページを記録する。
  driver: (chosen, observe) => {
    try {
      const plan = planPage(sourceText(chosen.source), { seed: chosen.seed, variables: (path) => NO_VALUES.get(path) })
      const options = { glossary: {} }
      observe("untranslated", renderPage(plan, new Map(), options))
      observe("echo", renderPage(plan, new Map(plan.segments.map((segment) => [segment.id, segment.text])), options))
      const counter = { next: 0 }
      const output = new Map(plan.segments.map((segment) => [segment.id, rewriteText(segment.text, chosen.rewrite, counter)]))
      const verdict = judge(plan, plan.segments, output)
      observe("accepted", [...verdict.accepted])
      observe(
        "failed",
        verdict.failed.map((failure) => [failure.id, [...failure.errors]]).toSorted(([left], [right]) => Number(left) - Number(right))
      )
      observe("translated", renderPage(plan, verdict.accepted, options))

      const normalizedById = new Map(
        plan.segments.map((segment) => [segment.id, normalized(plan, segment.text, output.get(segment.id) ?? "")])
      )

      observe("shaped", [...normalizedById])
      // 整形した訳を、断片の種類ごとの検査にかけた結果。
      const kinds = segmentKinds(plan, frontKinds(chosen.source))

      const errors = plan.segments.map(
        (segment) => [segment.id, segmentErrors(segment.text, normalizedById.get(segment.id), kinds.get(segment.id))] as const
      )

      observe("errors", errors)
      // 整形した訳が断片の検査を通るのに採られなかった断片ごとに、採った訳に足して組み立てたページ。
      observe(
        "trials",
        errors
          .filter(([id, found]) => found.length === 0 && !verdict.accepted.has(id))
          .map(([id]) => [id, renderPage(plan, new Map([...verdict.accepted, [id, normalizedById.get(id) ?? ""]]), options)])
      )
    } catch (error) {
      observe("error", String(error))
    }
  },
  check: (_history, observations: ReadonlyArray<Observation>, expected) => {
    const observed = (checkpoint: string): Observation | undefined =>
      observations.find((observation) => observation.checkpoint === checkpoint)

    const page = (checkpoint: string): string => {
      const value = observed(checkpoint)?.value

      return typeof value === "string" ? value : ""
    }

    const pairs = (checkpoint: string): ReadonlyArray<readonly [number, string]> => {
      const value = observed(checkpoint)?.value

      return Array.isArray(value) ? value.filter((pair): pair is [number, string] => Array.isArray(pair) && pair.length === 2) : []
    }

    const normalizedById = new Map(pairs("shaped"))
    const accepted = pairs("accepted")

    const failures = (checkpoint: string): ReadonlyArray<readonly [number, ReadonlyArray<string>]> => {
      const value = observed(checkpoint)?.value

      return Array.isArray(value)
        ? value.filter((pair): pair is [number, ReadonlyArray<string>] => Array.isArray(pair) && pair.length === 2)
        : []
    }

    // 文書構造を変えないのに採られなかった断片。
    const refused = pairs("trials")
      .filter(([, trial]) => sameStructure(structureOf(trial), expected.structure))
      .map(([id]) => id)

    const error = observations.find((observation) => observation.checkpoint === "error")?.value
    const echo = splitPage(page("echo"))
    const translated = pageSkeleton(page("translated"))

    return (
      differs("error", "production does not fail", error ?? null, null) ??
      differs("untranslated", "no translation gives back the source", page("untranslated"), expected.source) ??
      differs("echo", "an untranslated echo gives back the source body", echo.body, expected.echoBody) ??
      differs("echo", "an untranslated echo gives back the source front matter", echo.front, expected.echoFront) ??
      differs("translated", "code blocks", translated.code, expected.skeleton.code) ??
      differs("translated", "images", translated.images, expected.skeleton.images) ??
      differs("translated", "link targets", translated.links, expected.skeleton.links) ??
      differs("translated", "headings", translated.headings, expected.skeleton.headings) ??
      differs("translated", "document structure", structureOf(page("translated")), expected.structure) ??
      differs(
        "accepted",
        "judge accepts a translation in the shape judge gives it",
        accepted,
        accepted.map(([id]) => [id, normalizedById.get(id)])
      ) ??
      differs(
        "failed",
        "judge does not accept a translation the segment check rejects for the kind of its segment, and gives the reason",
        failures("failed"),
        expectedFailures(failures("errors"), accepted)
      ) ??
      differs("trials", "judge accepts each translation that passes the segment check and keeps the document structure", refused, []) ??
      pass
    )
  },
  calibrations: [
    {
      name: "a translation that turns an image into a link",
      law: "images",
      history: { fixed: "a link and an image in one paragraph" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "translated" && typeof observation.value === "string"
            ? { ...observation, value: observation.value.replace("![", "[") }
            : observation
        )
    },
    {
      name: "a translation that drops a link",
      law: "link targets",
      history: { fixed: "a link and an image in one paragraph" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "translated" && typeof observation.value === "string"
            ? { ...observation, value: observation.value.replace(/(?<!!)\[([^\]]*)\]\([^)]*\)/, "$1") }
            : observation
        )
    },
    {
      name: "a translation inserted into a code block",
      law: "code blocks",
      history: { fixed: "a code block that looks like Markdown" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "translated" && typeof observation.value === "string"
            ? { ...observation, value: observation.value.replace("const x = 1", "訳") }
            : observation
        )
    },
    {
      name: "a heading that loses its marker",
      law: "headings",
      history: { fixed: "a code block that looks like Markdown" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "translated" && typeof observation.value === "string"
            ? { ...observation, value: observation.value.replace("## ", "") }
            : observation
        )
    },
    {
      name: "an echo that loses a hard line break",
      law: "an untranslated echo gives back the source body",
      history: { fixed: "hard breaks and code inside a quote with an alert, and code inside a list" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "echo" && typeof observation.value === "string"
            ? { ...observation, value: observation.value.replace("  \n", " ") }
            : observation
        )
    }
  ]
})

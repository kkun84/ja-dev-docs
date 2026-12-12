/**
 * GitHub Docsの原文にあるLiquidを、訳す前に展開する。原文のサイトの描画(github/docsの`src/content-render/liquid`)に合わせる。
 *
 * 読者が見るのはgithub.comの版(fpt)なので、`{% ifversion %}`はその版で評価する。
 * `{% data reusables.… %}`と`{% indented_data_reference %}`は本文に埋め込み、ページ全体を同じ文脈で訳せるようにする。
 * `{% data variables.… %}`は残し、訳すときに目印にする。`[AUTOTITLE](/path)`は、リンク先の題名に置き換える。
 * ツールとプラットフォームの切り替え、コードのタブ、プロンプト、行見出しの表、アイコンは、サイトが描画するHTMLの囲みにする。
 * `{% if %}`、`{% for %}`、`{% assign %}`、`{% case %}`、`{% capture %}`と`{{ }}`は、原文のデータ(`data/tables/`など)で評価する。
 *
 * 展開には原文のリポジトリの別のファイルが要る。ここでは取得せず、手元の`LiquidData`だけで展開し、
 * 足りなかったものを`needs`で返す。呼ぶ側は、足りないものを取得して、`needs`が空になるまで呼び直す。
 * 展開できなかったタグは原文の字面のまま残し、`unresolved`に記録する。
 */
import { Option, Schema } from "effect"
import { parse as parseYaml } from "yaml"
import {
  evaluateCondition,
  evaluateValue,
  iterationOf,
  outputText,
  property,
  UNRESOLVED,
  type DataPath,
  type Scope
} from "./liquid-expression.ts"
import { parseLiquid, type BlockNode, type LiquidNode, type OutputNode, type TagNode, type Template } from "./liquid-syntax.ts"
import { capture } from "./text.ts"

/** 展開に使う、原文のリポジトリから取得済みの値。キーがあって値が`undefined`なら、原文に無いことが分かっている。 */
export interface LiquidData {
  /** `data/features/`の機能の名前が、読者の版(fpt)で有効か。 */
  readonly features: ReadonlyMap<string, boolean>
  /** `data/reusables/`からの相対パス(拡張子なし)と、その本文。 */
  readonly reusables: ReadonlyMap<string, string | undefined>
  /** リンク先のパスと、そのページの題名。 */
  readonly titles: ReadonlyMap<string, string | undefined>
  /** `data/`からの相対パス(拡張子なし、`tables/copilot/model-comparison`など)と、そのYAMLを解釈した値。 */
  readonly files: ReadonlyMap<string, unknown>
  /** 読者の版(fpt)のREST APIの版(`src/rest/lib/config.json`)。取得していなければ`undefined`。 */
  readonly apiVersions: ReadonlyArray<string> | undefined
}

/** 展開に足りなかった値のキー。 */
export interface LiquidNeeds {
  readonly features: ReadonlySet<string>
  readonly reusables: ReadonlySet<string>
  readonly titles: ReadonlySet<string>
  readonly files: ReadonlySet<string>
  readonly apiVersions: boolean
}

/** 展開の結果。 */
interface Expanded {
  readonly text: string
  readonly needs: LiquidNeeds
  /** 展開できずに字面のまま残したタグ。タグの名前か、`data reusables.…`、`{{ 式 }}`の形。 */
  readonly unresolved: ReadonlyArray<string>
}

/** 何も取得していない状態。 */
export const EMPTY_LIQUID_DATA: LiquidData = {
  features: new Map(),
  reusables: new Map(),
  titles: new Map(),
  files: new Map(),
  apiVersions: undefined
}

interface Needs {
  readonly features: Set<string>
  readonly reusables: Set<string>
  readonly titles: Set<string>
  readonly files: Set<string>
  apiVersions: boolean
}

interface Context {
  readonly data: LiquidData
  readonly needs: Needs
  readonly unresolved: Set<string>
  readonly raws: string[]
  /** `{% assign %}`と`{% capture %}`の変数。Liquidと同じく、ページ全体で共有する。 */
  readonly assigns: Map<string, unknown>
  /** `{% for %}`の変数。内側のものほど後ろ。 */
  readonly loops: Array<ReadonlyMap<string, unknown>>
  readonly depth: number
  /** 直前の囲みの後ろで行を分けたので、続く文字の頭の空白を除く。 */
  readonly pending: { trimStart: boolean }
}

const MAX_DEPTH = 5
const MAX_ITERATIONS = 10_000

/** ツールのタグ。原文の`allTools`と同じ順。github/docsの`src/tools/lib/all-tools.ts`。 */
const ALL_TOOLS: ReadonlyArray<string> = [
  "vscode",
  "jetbrains",
  "visualstudio",
  "cli",
  "webui",
  "eclipse",
  "desktop",
  "vimneovim",
  "azure_data_studio",
  "xcode",
  "curl",
  "javascript",
  "windowsterminal",
  "codespaces",
  "api",
  "mobile",
  "copilotcli",
  "bash",
  "powershell",
  "skillsets",
  "agents",
  "jetbrains_beta",
  "github_mobile",
  "ides",
  "importer_cli"
]

/** プラットフォームのタグ。原文の`allPlatforms`と同じ順。 */
const ALL_PLATFORMS: ReadonlyArray<string> = ["mac", "windows", "linux"]

const VARIANT_TAGS: ReadonlySet<string> = new Set([...ALL_TOOLS, ...ALL_PLATFORMS])
const BLOCK_NAMES: ReadonlyArray<string> = [...ALL_TOOLS, ...ALL_PLATFORMS, "rowheaders"]

// 以前の原文にあった、表示に関わらない囲みのタグ。開始と終了を除き、中身は残す。
const DROP_TAGS: ReadonlySet<string> = new Set(["note", "tip", "warning", "danger", "caution"])

// コードのタブの言語の表示名。github/docsの`src/content-render/lib/code-languages.ts`。
const CODE_LANGUAGES: ReadonlyMap<string, string> = new Map([
  ["typescript", "TypeScript"],
  ["python", "Python"],
  ["go", "Go"],
  ["csharp", "C#"],
  ["java", "Java"],
  ["ruby", "Ruby"],
  ["shell", "Shell"],
  ["javascript", "JavaScript"],
  ["dotnet", ".NET"],
  ["rust", "Rust"]
])

// 読者の版(fpt)で決まっている版の名前。それ以外の名前は、data/features/の機能として引く。
const VERSIONS: ReadonlyMap<string, boolean> = new Map([
  ["fpt", true],
  ["ghec", false],
  ["ghes", false]
])

const CURRENT_VERSION = "free-pro-team@latest"

const isEnabled = (name: string, context: Context): boolean => {
  const known = VERSIONS.get(name) ?? context.data.features.get(name)

  if (known === undefined) {
    context.needs.features.add(name)

    return false
  }

  return known
}

// 比較つきの条件(ghes > 3.10など)はghesのときだけ意味を持つ。fptではghesが無効なので、名前だけで判定する。
const TERM = /^(not\s+)?([\w.-]+)(?:\s*(?:<=|>=|<|>|=|!=)\s*[\d.]+)?$/

const evaluateTerm = (term: string, context: Context): boolean => {
  const match = TERM.exec(term.trim())
  const name = match?.[2]

  if (match === null || name === undefined) {
    return false
  }

  return isEnabled(name, context) !== (match[1] !== undefined)
}

const evaluateVersion = (condition: string, context: Context): boolean =>
  condition.split(/\s+or\s+/).some((alternative) => alternative.split(/\s+and\s+/).every((term) => evaluateTerm(term, context)))

// ファイルの名前になりうる区切り。
const FILE_SEGMENT = /^[\w-]+$/

// 原文のデータのパスを値にする。パスのどこまでがファイルかは分からないので、短い方から順に、取得済みのファイルを探す。
// まだ取得していない区切りに来たら、そこを取得するよう求めて止まる。ファイルの中のキーまで取得しようとしないため。
const resolveData = (path: DataPath, context: Context): unknown => {
  const segments = path.dataPath

  for (const [index, segment] of segments.entries()) {
    const file = segments.slice(0, index + 1).join("/")

    if (!FILE_SEGMENT.test(segment)) {
      return UNRESOLVED
    }

    if (!context.data.files.has(file)) {
      context.needs.files.add(file)

      return UNRESOLVED
    }

    const value = context.data.files.get(file)

    if (value !== undefined) {
      return segments.slice(index + 1).reduce<unknown>((node, key) => property(node, key), value)
    }
  }

  return UNRESOLVED
}

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === "object" && value !== null

// 原文の用語集のページ(github-glossary)が使う変数。用語の説明のLiquidを展開し、用語の順に並べる。
const glossaries = (context: Context): unknown => {
  const entries = resolveData({ dataPath: ["glossaries", "external"] }, context)

  if (!Array.isArray(entries)) {
    return UNRESOLVED
  }

  return entries
    .filter((entry): entry is Readonly<Record<string, unknown>> => isRecord(entry))
    .map((entry): Readonly<Record<string, unknown>> =>
      Object.fromEntries([...Object.entries(entry), ["description", renderString(outputText(entry["description"]), context)]])
    )
    .toSorted((left, right) => outputText(left["term"]).localeCompare(outputText(right["term"]), "en"))
}

// REST APIの版から決まる変数。原文の`src/frame/middleware/context/context.ts`と同じ値にする。
const apiVersionVariable = (name: string, context: Context): unknown => {
  const versions = context.data.apiVersions

  if (versions === undefined) {
    context.needs.apiVersions = true

    return UNRESOLVED
  }

  if (versions.length === 0) {
    return UNRESOLVED
  }

  const newestFirst = versions.toSorted().toReversed()
  const initial = newestFirst[0] ?? ""

  const values: ReadonlyMap<string, unknown> = new Map<string, unknown>([
    [
      "allVersions",
      { [CURRENT_VERSION]: { version: CURRENT_VERSION, currentRelease: "latest", apiVersions: newestFirst, latestApiVersion: initial } }
    ],
    ["defaultRestApiVersion", newestFirst.at(-1)],
    ["initialRestVersioningReleaseDate", initial],
    ["initialRestVersioningReleaseDateLong", new Date(initial).toUTCString().split(" 00:")[0]]
  ])

  return values.get(name)
}

const API_VERSION_VARIABLES: ReadonlySet<string> = new Set([
  "allVersions",
  "defaultRestApiVersion",
  "initialRestVersioningReleaseDate",
  "initialRestVersioningReleaseDateLong"
])

const globalVariable = (name: string, context: Context): unknown => {
  if (API_VERSION_VARIABLES.has(name)) {
    return apiVersionVariable(name, context)
  }

  switch (name) {
    case "currentVersion": {
      return CURRENT_VERSION
    }

    case "tables": {
      return { dataPath: ["tables"] }
    }

    case "glossaries": {
      return glossaries(context)
    }

    case "query": {
      // 原文のサイトのURLのクエリ。このサイトの訳文は、クエリの無いページとして展開する。
      return {}
    }

    default: {
      return UNRESOLVED
    }
  }
}

const scopeOf = (context: Context): Scope => ({
  variable: (name) => {
    for (const loop of context.loops.toReversed()) {
      if (loop.has(name)) {
        return loop.get(name)
      }
    }

    return context.assigns.has(name) ? context.assigns.get(name) : globalVariable(name, context)
  },
  data: (path) => resolveData(path, context),
  render: (text) => renderString(text, context)
})

const lineStart = (input: string, offset: number): number => input.lastIndexOf("\n", offset - 1) + 1

const lineEnd = (input: string, offset: number): number => {
  const end = input.indexOf("\n", offset)

  return end === -1 ? input.length : end
}

// 原文の字面のまま残し、記録する。
const keep = (template: Template, node: { readonly begin: number; readonly end: number }, label: string, context: Context): string => {
  context.unresolved.add(label)

  return template.input.slice(node.begin, node.end)
}

// 複数行の部品の2行目以降の頭に付けるもの。字下げ、引用の>、リストの記号の幅を合わせる。
const continuationPad = (before: string): string => {
  const match = /^((?:[ \t]*>[ \t]?)*)([ \t]*)((?:[-*+]|\d+[.)])[ \t]+)?/.exec(before)

  return capture(match, 1) + capture(match, 2) + " ".repeat(match?.[3]?.length ?? 0)
}

const indentLines = (text: string, pad: string): string =>
  text
    .split("\n")
    .map((line, index) => (index === 0 ? line : line === "" ? pad.trimEnd() : pad + line))
    .join("\n")

// 再利用部品の本文。取得していなければ求め、原文に無ければ`undefined`。
const reusableBody = (path: string, context: Context): string | undefined => {
  if (!context.data.reusables.has(path)) {
    context.needs.reusables.add(path)

    return undefined
  }

  return context.data.reusables.get(path)
}

const nested = (context: Context): Context => ({ ...context, depth: context.depth + 1 })

// 再利用部品を、行のどこにあっても展開する。複数行の部品は、埋め込む位置の字下げ、リストの記号の幅、引用の>に合わせる。
const renderData = (template: Template, node: TagNode, context: Context): string => {
  const dotted = capture(/^reusables\.([\w.\-/]+)$/.exec(node.args), 1)

  if (/^variables\.[\w.-]+$/.test(node.args)) {
    return template.input.slice(node.begin, node.end)
  }

  const path = dotted.replaceAll(".", "/")
  const body = dotted === "" || context.depth >= MAX_DEPTH ? undefined : reusableBody(path, context)

  if (body === undefined) {
    return keep(template, node, `data ${node.args}`, context)
  }

  const pad = continuationPad(template.input.slice(lineStart(template.input, node.begin), node.begin))

  return indentLines(renderString(body, nested(context)).replace(/\n+$/, ""), pad)
}

// `{% indented_data_reference reusables.… spaces=3 %}`。部品のすべての行の頭に空白を足してから展開する。
const renderIndented = (template: Template, node: TagNode, context: Context): string => {
  const match = /^reusables\.([\w.\-/]+)(?:\s+spaces\s*=\s*(\d+))?$/.exec(node.args)
  const path = capture(match, 1).replaceAll(".", "/")
  const body = match === null || context.depth >= MAX_DEPTH ? undefined : reusableBody(path, context)

  if (body === undefined) {
    return keep(template, node, "indented_data_reference", context)
  }

  const spaces = " ".repeat(Number(match?.[2] ?? "2"))

  return renderString(body.replace(/\s+$/, "").replaceAll(/^/gm, spaces), nested(context))
}

const escapeAttribute = (text: string): string => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")

// 原文で名前の変わったアイコン。github/docsの`src/content-render/liquid/octicon.ts`。
const OCTICON_RENAMES: ReadonlyMap<string, string> = new Map([
  ["trashcan", "trash"],
  ["duplicate", "copy"],
  ["clippy", "paste"]
])

// アイコン。サイトがprimer/octiconsの絵を描く。説明が無ければ、原文と同じく名前から作る。
const renderOcticon = (template: Template, node: TagNode, context: Context): string => {
  const match = /^"([a-zA-Z-]+)"((?:\s+[a-zA-Z-]+\s*=\s*"[^"]*")*)\s*$/.exec(node.args)

  if (match === null) {
    return keep(template, node, "octicon", context)
  }

  const name = OCTICON_RENAMES.get(capture(match, 1)) ?? capture(match, 1)

  const options = new Map(
    [...capture(match, 2).matchAll(/([a-zA-Z-]+)\s*=\s*"([^"]*)"/g)].map((option) => [capture(option, 1), capture(option, 2)])
  )

  const label = options.get("aria-label") ?? options.get("label") ?? `${name.toLowerCase().replaceAll(/[^a-z0-9]+/g, " ")} icon`

  return `<span class="octicon" data-octicon="${escapeAttribute(name)}" aria-label="${escapeAttribute(label)}"></span>`
}

const renderAssign = (template: Template, node: TagNode, context: Context): string => {
  const match = /^([\w-]+)\s*=\s*([\s\S]+)$/.exec(node.args)
  const value = match === null ? UNRESOLVED : evaluateValue(capture(match, 2), scopeOf(context), true)

  if (match !== null) {
    context.assigns.set(capture(match, 1), value)
  }

  return value === UNRESOLVED ? keep(template, node, "assign", context) : ""
}

const renderTag = (template: Template, node: TagNode, context: Context): string => {
  switch (node.name) {
    case "data": {
      return renderData(template, node, context)
    }

    case "indented_data_reference": {
      return renderIndented(template, node, context)
    }

    case "octicon": {
      return renderOcticon(template, node, context)
    }

    case "assign": {
      return renderAssign(template, node, context)
    }

    case "raw":
    case "endraw": {
      return ""
    }

    default: {
      return DROP_TAGS.has(node.name.replace(/^end/, "")) ? "" : keep(template, node, node.name, context)
    }
  }
}

const renderOutput = (template: Template, node: OutputNode, context: Context): string => {
  const value = evaluateValue(node.expression, scopeOf(context))

  return value === UNRESOLVED ? keep(template, node, `{{ ${node.expression} }}`, context) : outputText(value)
}

const renderNodes = (template: Template, nodes: ReadonlyArray<LiquidNode>, context: Context): string => {
  let out = ""

  for (const node of nodes) {
    switch (node.kind) {
      case "text": {
        out += context.pending.trimStart ? node.text.replace(/^[ \t]+/, "") : node.text
        context.pending.trimStart = false
        break
      }

      case "raw": {
        out += `${RAW_MARK}${context.raws.push(node.text) - 1}${RAW_MARK}`
        break
      }

      case "output": {
        out += renderOutput(template, node, context)
        break
      }

      case "tag": {
        out += renderTag(template, node, context)
        break
      }

      case "block": {
        out += renderBlock(template, node, context)
      }
    }
  }

  return out
}

const branchChildren = (node: BlockNode, index: number): ReadonlyArray<LiquidNode> => node.branches[index]?.children ?? []

// 条件の枝を選ぶ。決められない条件があれば`undefined`。
const chooseBranch = (node: BlockNode, context: Context): number | undefined => {
  for (const [index, branch] of node.branches.entries()) {
    if (branch.name === "else") {
      return index
    }

    const result = node.name === "ifversion" ? evaluateVersion(branch.args, context) : evaluateCondition(branch.args, scopeOf(context))

    if (result === UNRESOLVED) {
      return undefined
    }

    if (result !== (node.name === "unless" && index === 0)) {
      return index
    }
  }

  return -1
}

const renderCondition = (template: Template, node: BlockNode, context: Context): string => {
  const chosen = chooseBranch(node, context)

  return chosen === undefined ? keep(template, node, node.name, context) : renderNodes(template, branchChildren(node, chosen), context)
}

// `{% case %}`。`{% when a, b %}`と`{% when a or b %}`のどれかに等しい枝を選ぶ。
const renderCase = (template: Template, node: BlockNode, context: Context): string => {
  const scope = scopeOf(context)
  const subject = evaluateValue(node.args, scope)

  if (subject === UNRESOLVED) {
    return keep(template, node, "case", context)
  }

  for (const [index, branch] of node.branches.entries()) {
    const candidates = branch.name === "when" ? branch.args.split(/\s*,\s*|\s+or\s+/).map((value) => evaluateValue(value, scope)) : []

    if (candidates.includes(UNRESOLVED)) {
      return keep(template, node, "case", context)
    }

    if (branch.name === "else" || candidates.includes(subject)) {
      return renderNodes(template, branchChildren(node, index), context)
    }
  }

  return ""
}

const FOR_SYNTAX = /^([\w-]+)\s+in\s+(\S+(?:\s*\[[^\]]*\])*)((?:\s+(?:reversed|limit\s*:\s*\d+|offset\s*:\s*\d+))*)\s*$/

const sliceItems = (items: ReadonlyArray<unknown>, parameters: string): ReadonlyArray<unknown> => {
  const offset = Number(capture(/offset\s*:\s*(\d+)/.exec(parameters), 1) || "0")
  const limit = capture(/limit\s*:\s*(\d+)/.exec(parameters), 1)
  const sliced = items.slice(offset, limit === "" ? undefined : offset + Number(limit))

  return parameters.includes("reversed") ? sliced.toReversed() : sliced
}

const renderFor = (template: Template, node: BlockNode, context: Context): string => {
  const match = FOR_SYNTAX.exec(node.args)
  const collection = match === null ? UNRESOLVED : evaluateValue(capture(match, 2), scopeOf(context))

  if (match === null || collection === UNRESOLVED) {
    return keep(template, node, "for", context)
  }

  const items = sliceItems(iterationOf(collection), capture(match, 3)).slice(0, MAX_ITERATIONS)

  if (items.length === 0) {
    return renderNodes(template, node.branches.find((branch) => branch.name === "else")?.children ?? [], context)
  }

  return items
    .map((item, index) => {
      const forloop = { index: index + 1, index0: index, first: index === 0, last: index === items.length - 1, length: items.length }
      context.loops.push(
        new Map([
          [capture(match, 1), item],
          ["forloop", { ...forloop, rindex: items.length - index }]
        ])
      )
      const out = renderNodes(template, branchChildren(node, 0), context)
      context.loops.pop()

      return out
    })
    .join("")
}

// タグの前が、行の頭から字下げと引用の>だけか。
const startsLine = (input: string, offset: number): boolean => /^[ \t>]*$/.test(input.slice(lineStart(input, offset), offset))

// タグの後ろが、行の終わりまで空白だけか。
const endsLine = (input: string, offset: number): boolean => input.slice(offset, lineEnd(input, offset)).trim() === ""

// 囲みの中身から、開始タグの行の残りと、終了タグの行の字下げと、前後の空行を除く。
const innerLines = (text: string): string => text.replace(/^(?:[ \t>]*\n)+/, "").replace(/(?:\n[ \t>]*)+$/, "")

/**
 * 中身をMarkdownのまま描画できるよう、HTMLの<div>の囲みの前後に空行を入れる。
 * 囲みの前後は、開始タグの行の字下げ、引用の>、リストの記号の幅に合わせる。
 * 開始タグが文の途中にあれば、その前で行を分ける。終了タグの後ろに文が続けば、その前で行を分ける。
 */
const wrapBlock = (template: Template, node: BlockNode, open: string, inner: string, context: Context): string => {
  const { input } = template
  const before = input.slice(lineStart(input, node.begin), node.begin)
  const opensLine = startsLine(input, node.begin)
  const prefix = opensLine ? before : continuationPad(before)
  const blank = prefix.trimEnd()
  const head = opensLine ? "" : `\n${blank}\n${prefix}`
  const body = innerLines(inner)
  const closesLine = endsLine(input, node.end)
  context.pending.trimStart = !closesLine
  const tail = closesLine ? "" : `\n${blank}\n${prefix}`

  return `${head}${open}\n${blank}\n${opensLine ? "" : prefix}${body}\n${blank}\n${prefix}</div>${tail}`
}

// ツールとプラットフォームの切り替え({% mac %}、{% webui %}など)。
// 段落の中に収まるものは<span>、行を占めるものと、段落をまたぐものは<div>で囲む。
const renderVariant = (template: Template, node: BlockNode, context: Context): string => {
  const inner = renderNodes(template, branchChildren(node, 0), context)
  const { input } = template
  const isBlock = (startsLine(input, node.begin) && endsLine(input, node.openEnd)) || /\n[ \t>]*\n/.test(innerLines(inner))

  return isBlock
    ? wrapBlock(template, node, `<div class="ghd-tool ${node.name}">`, inner, context)
    : `<span class="ghd-tool ${node.name}">${inner}</span>`
}

const renderBlockWrapper = (template: Template, node: BlockNode, context: Context, open: string): string =>
  wrapBlock(template, node, open, renderNodes(template, branchChildren(node, 0), context), context)

// `{% codetab typescript %}`か`{% codetab typescript "表示名" %}`。
const renderCodeTab = (template: Template, node: BlockNode, context: Context): string => {
  const match = /^([a-z0-9-]+)(?:\s+"([^"]+)")?$/.exec(node.args)
  const key = capture(match, 1)
  const label = match?.[2] ?? CODE_LANGUAGES.get(key)

  if (match === null || label === undefined) {
    return keep(template, node, "codetab", context)
  }

  return renderBlockWrapper(template, node, context, `<div class="ghd-codetab" data-lang="${key}" data-label="${escapeAttribute(label)}">`)
}

const PROMPT_LABEL = "Run this prompt in Copilot Chat"

// `{% prompt %}…{% endprompt %}`。原文と同じく、文をコードにし、Copilot Chatで開くリンクを付ける。
// コードはMarkdownの行内コードにし、訳さないよう目印にさせる。
const renderPrompt = (template: Template, node: BlockNode, context: Context): string => {
  const text = renderNodes(template, branchChildren(node, 0), context)
  const fence = "`".repeat(Math.max(0, ...[...text.matchAll(/`+/g)].map((run) => run[0].length)) + 1)
  // 行内コードは前後の空白を1つずつ除くので、端が空白か`なら空白を足す。
  const code = /^[ `]|[ `]$/.test(text) ? `${fence} ${text} ${fence}` : `${fence}${text}${fence}`
  const href = `https://github.com/copilot?prompt=${encodeURIComponent(text)}`

  return `${code}<a class="ghd-prompt" href="${escapeAttribute(href)}" aria-label="${PROMPT_LABEL}"></a>`
}

const renderBlock = (template: Template, node: BlockNode, context: Context): string => {
  if (VARIANT_TAGS.has(node.name)) {
    return renderVariant(template, node, context)
  }

  switch (node.name) {
    case "ifversion":
    case "if":
    case "unless": {
      return renderCondition(template, node, context)
    }

    case "case": {
      return renderCase(template, node, context)
    }

    case "for": {
      return renderFor(template, node, context)
    }

    case "capture": {
      context.assigns.set(node.args.trim(), renderNodes(template, branchChildren(node, 0), context))

      return ""
    }

    case "comment": {
      return ""
    }

    case "prompt": {
      return renderPrompt(template, node, context)
    }

    case "codetabs": {
      return renderBlockWrapper(template, node, context, '<div class="ghd-codetabs">')
    }

    case "codetab": {
      return renderCodeTab(template, node, context)
    }

    default: {
      return renderBlockWrapper(template, node, context, '<div class="ghd-rowheaders">')
    }
  }
}

function renderString(text: string, context: Context): string {
  const template = parseLiquid(text, BLOCK_NAMES)

  return renderNodes(template, template.nodes, context)
}

// `[AUTOTITLE](/path?tool=vscode#anchor)`。題名はパスだけで引き、クエリとアンカーはリンクに残す。
// 題名の中のLiquid(`{% data variables.… %}`など)も、本文と同じく展開する。
const replaceAutotitles = (text: string, context: Context): string =>
  text.replaceAll(/\[AUTOTITLE\]\(([^)\s#?]+)([?#][^)\s]*)?\)/g, (all, path: string, rest: string | undefined) => {
    if (!context.data.titles.has(path)) {
      context.needs.titles.add(path)

      return all
    }

    const title = context.data.titles.get(path)

    if (title === undefined) {
      context.unresolved.add("AUTOTITLE")

      return all
    }

    return `[${renderString(title, nested(context))}](${path}${rest ?? ""})`
  })

const RAW_MARK = "\u0000"
const RAW_PLACEHOLDER = new RegExp(`${RAW_MARK}(\\d+)${RAW_MARK}`, "g")

/** 手元の値でLiquidを展開する。足りなかった値は`needs`に入れ、その部分は展開せずに残す。 */
export const expandLiquid = (text: string, data: LiquidData): Expanded => {
  const context: Context = {
    data,
    needs: { features: new Set(), reusables: new Set(), titles: new Set(), files: new Set(), apiVersions: false },
    unresolved: new Set(),
    raws: [],
    assigns: new Map(),
    loops: [],
    depth: 0,
    pending: { trimStart: false }
  }

  const rendered = replaceAutotitles(renderString(text, context), context)

  // 原文の`processLiquidPost`と同じく、条件分岐が残した3つ続きの改行を2つにする。
  const expanded = rendered
    .replaceAll(RAW_PLACEHOLDER, (_all, index: string) => context.raws[Number(index)] ?? "")
    .replaceAll(/(\r?\n){3}/g, "\n\n")

  return { text: expanded, needs: context.needs, unresolved: [...context.unresolved] }
}

/** 足りない値がもう無いか。 */
export const isSatisfied = (needs: LiquidNeeds): boolean =>
  needs.features.size + needs.reusables.size + needs.titles.size + needs.files.size === 0 && !needs.apiVersions

/** `data/features/<名前>.yml`の中身から、その機能が読者の版(fpt)で有効かを決める。ファイルが無ければ無効。 */
export const featureEnabled = (yaml: string | undefined): boolean => {
  if (yaml === undefined) {
    return false
  }

  const parsed: unknown = parseYaml(yaml)
  const versions = isRecord(parsed) ? parsed["versions"] : undefined

  return isRecord(versions) && "fpt" in versions
}

/** 原文のMarkdownのフロントマターから、題名を取り出す。 */
export const frontMatterTitle = (markdown: string): string | undefined =>
  /^title:[ \t]*(.+)$/m
    .exec(markdown)?.[1]
    ?.trim()
    .replace(/^(['"])(.*)\1$/, "$2")

/** `data/`のYAMLファイルの中身を、Liquidの値にする。ファイルが無いか、YAMLとして読めなければ`undefined`。 */
export const parseDataFile = (yaml: string | undefined): unknown => {
  try {
    return yaml === undefined ? undefined : (parseYaml(yaml) ?? undefined)
  } catch {
    return undefined
  }
}

const RestConfig = Schema.Struct({ "api-versions": Schema.Struct({ fpt: Schema.Array(Schema.String) }) })
const decodeRestConfig = Schema.decodeUnknownOption(Schema.fromJsonString(RestConfig))

/** 原文の`src/rest/lib/config.json`から、読者の版(fpt)のREST APIの版を取り出す。読めなければ空。 */
export const restApiVersions = (json: string | undefined): ReadonlyArray<string> =>
  json === undefined ? [] : Option.match(decodeRestConfig(json), { onNone: () => [], onSome: (config) => config["api-versions"].fpt })

/**
 * GitHub DocsのLiquidの字句と構文の解析。原文を、文字、タグ、出力(`{{ }}`)、囲みのタグの木に分ける。
 *
 * 評価はしない。どのタグを囲みとして扱うかだけを決め、閉じていない囲みや、対応の無い終了タグは文字として残す。
 * 各節点は原文の中の位置を持つ。展開できなかったタグを、原文の字面のまま戻すため。
 */

/** 文字。 */
interface TextNode {
  readonly kind: "text"
  readonly text: string
}

/** `{% raw %}`の中身。展開しない。 */
interface RawNode {
  readonly kind: "raw"
  readonly text: string
}

/** 囲みでないタグ(`{% data … %}`、`{% assign … %}`など)。 */
export interface TagNode {
  readonly kind: "tag"
  readonly name: string
  readonly args: string
  readonly begin: number
  readonly end: number
}

/** `{{ 式 }}`。 */
export interface OutputNode {
  readonly kind: "output"
  readonly expression: string
  readonly begin: number
  readonly end: number
}

/** 囲みのタグの枝。先頭の枝は開始タグ、続く枝は`elsif`、`else`、`when`など。 */
interface Branch {
  readonly name: string
  readonly args: string
  readonly children: ReadonlyArray<LiquidNode>
}

/** 開始タグから終了タグまで。 */
export interface BlockNode {
  readonly kind: "block"
  readonly name: string
  readonly args: string
  readonly branches: ReadonlyArray<Branch>
  /** 開始タグの始まりと終わり。 */
  readonly begin: number
  readonly openEnd: number
  /** 終了タグの始まりと終わり。 */
  readonly closeBegin: number
  readonly end: number
}

export type LiquidNode = TextNode | RawNode | TagNode | OutputNode | BlockNode

/** 解析した原文。節点の位置は`input`の中の位置。 */
export interface Template {
  readonly input: string
  readonly nodes: ReadonlyArray<LiquidNode>
}

interface Token {
  readonly kind: "text" | "raw" | "tag" | "output"
  text: string
  readonly name: string
  readonly args: string
  readonly begin: number
  readonly end: number
  readonly trimLeft: boolean
  readonly trimRight: boolean
}

const textToken = (text: string, begin: number, kind: "text" | "raw" = "text"): Token => ({
  kind,
  text,
  name: "",
  args: "",
  begin,
  end: begin + text.length,
  trimLeft: false,
  trimRight: false
})

const OPEN = /\{%|\{\{/g
const END_RAW = /\{%-?\s*endraw\s*-?%\}/g

// タグ1つを字句にする。閉じていないタグは`undefined`。
const readTag = (input: string, begin: number): Token | undefined => {
  const isOutput = input.startsWith("{{", begin)
  const close = input.indexOf(isOutput ? "}}" : "%}", begin + 2)

  if (close === -1) {
    return undefined
  }

  const content = input.slice(begin + 2, close)
  const inner = content.replace(/^-/, "").replace(/-$/, "").trim()
  const name = isOutput ? "" : capture1(/^(\w+)/.exec(inner))

  if (!isOutput && name === "") {
    return undefined
  }

  return {
    kind: isOutput ? "output" : "tag",
    text: input.slice(begin, close + 2),
    name,
    args: isOutput ? inner : inner.slice(name.length).trim(),
    begin,
    end: close + 2,
    trimLeft: content.startsWith("-"),
    trimRight: content.endsWith("-")
  }
}

const capture1 = (match: RegExpExecArray | null): string => match?.[1] ?? ""

// `{% raw %}`から`{% endraw %}`までを1つの字句にする。`{% endraw %}`が無ければ`undefined`。
const readRaw = (input: string, tag: Token): readonly [Token, Token] | undefined => {
  END_RAW.lastIndex = tag.end
  const end = END_RAW.exec(input)

  if (end === null) {
    return undefined
  }

  const close = end[0]
  const raw = textToken(input.slice(tag.end, end.index), tag.end, "raw")

  const closing: Token = {
    ...tag,
    text: close,
    name: "endraw",
    begin: end.index,
    end: end.index + close.length,
    trimLeft: close.startsWith("{%-"),
    trimRight: close.endsWith("-%}")
  }

  return [raw, closing]
}

const tokenize = (input: string): Token[] => {
  const tokens: Token[] = []
  let position = 0

  for (OPEN.lastIndex = 0; ;) {
    const open = OPEN.exec(input)
    const tag = open === null ? undefined : readTag(input, open.index)

    if (open === null) {
      break
    }

    if (tag === undefined) {
      OPEN.lastIndex = open.index + 2
      continue
    }

    const raw = tag.name === "raw" ? readRaw(input, tag) : undefined
    // 閉じていない`{% raw %}`は、文字として残す。
    const opening: Token = tag.name === "raw" && raw === undefined ? { ...tag, kind: "text", trimLeft: false, trimRight: false } : tag
    tokens.push(textToken(input.slice(position, tag.begin), position), opening, ...(raw ?? []))
    position = raw?.[1].end ?? tag.end
    OPEN.lastIndex = position
  }

  tokens.push(textToken(input.slice(position), position))

  return trimWhitespace(tokens)
}

// {%-と-%}の空白除去。Liquidと同じく、前(後ろ)の文字の、改行を含む空白を除く。
const trimWhitespace = (tokens: Token[]): Token[] => {
  for (const [index, token] of tokens.entries()) {
    const before = tokens[index - 1]
    const after = tokens[index + 1]

    if (token.trimLeft && before?.kind === "text") {
      before.text = before.text.replace(/\s+$/, "")
    }

    if (token.trimRight && after?.kind === "text") {
      after.text = after.text.replace(/^\s+/, "")
    }
  }

  return tokens
}

/** 囲みのタグの決まり。終了タグの名前と、途中の枝になるタグの名前。 */
interface BlockRule {
  readonly end: string
  readonly branches: ReadonlySet<string>
}

const CONDITION_BRANCHES: ReadonlySet<string> = new Set(["elsif", "else"])
const NO_BRANCHES: ReadonlySet<string> = new Set()

const rule = (name: string, branches: ReadonlySet<string> = NO_BRANCHES): readonly [string, BlockRule] => [
  name,
  { end: `end${name}`, branches }
]

/** 囲みとして扱うタグ。ツールとプラットフォームのタグは呼ぶ側が足す。 */
const BASE_BLOCKS: ReadonlyArray<readonly [string, BlockRule]> = [
  ["ifversion", { end: "endif", branches: CONDITION_BRANCHES }],
  rule("if", CONDITION_BRANCHES),
  rule("unless", CONDITION_BRANCHES),
  rule("case", new Set(["when", "else"])),
  rule("for", new Set(["else"])),
  rule("capture"),
  rule("comment"),
  rule("prompt"),
  rule("codetabs"),
  rule("codetab")
]

interface Parsed {
  readonly nodes: LiquidNode[]
  readonly next: number
  /** 止まった枝か終了タグ。原文の終わりまで来たら`undefined`。 */
  readonly stop: Token | undefined
}

// 囲みのタグを読んだ結果。囲みは閉じるまで読むので、止まった場所は持たない。
interface ParsedBlock {
  readonly nodes: LiquidNode[]
  readonly next: number
}

const leafOf = (token: Token): LiquidNode => {
  if (token.kind === "text" || token.kind === "raw") {
    return { kind: token.kind, text: token.text }
  }

  if (token.kind === "output") {
    return { kind: "output", expression: token.args, begin: token.begin, end: token.end }
  }

  return { kind: "tag", name: token.name, args: token.args, begin: token.begin, end: token.end }
}

class Parser {
  private readonly tokens: ReadonlyArray<Token>
  private readonly blocks: ReadonlyMap<string, BlockRule>

  constructor(tokens: ReadonlyArray<Token>, blocks: ReadonlyMap<string, BlockRule>) {
    this.tokens = tokens
    this.blocks = blocks
  }

  // `stops`のタグが来るまでの節点を集める。
  parse(start: number, stops: ReadonlySet<string>): Parsed {
    const nodes: LiquidNode[] = []
    let index = start

    while (index < this.tokens.length) {
      const token = this.tokens[index]
      index += 1

      if (token === undefined) {
        break
      }

      if (token.kind === "tag" && stops.has(token.name)) {
        return { nodes, next: index, stop: token }
      }

      const blockRule = token.kind === "tag" ? this.blocks.get(token.name) : undefined

      if (blockRule === undefined) {
        nodes.push(leafOf(token))
        continue
      }

      const block = this.block(token, blockRule, index)
      nodes.push(...block.nodes)
      index = block.next
    }

    return { nodes, next: index, stop: undefined }
  }

  // 囲みのタグを、終了タグまで読む。閉じていなければ、開始タグを文字にして中身をそのまま並べる。
  private block(open: Token, blockRule: BlockRule, start: number): ParsedBlock {
    const stops = new Set([...blockRule.branches, blockRule.end])
    const branches: Branch[] = []
    let header: Token = open
    let index = start
    const collected: LiquidNode[] = []

    for (;;) {
      const parsed = this.parse(index, stops)
      branches.push({ name: header.name, args: header.args, children: parsed.nodes })
      collected.push(...(header === open ? [] : [leafOf({ ...header, kind: "text" })]), ...parsed.nodes)
      index = parsed.next

      if (parsed.stop === undefined) {
        return { nodes: [{ kind: "text", text: open.text }, ...collected], next: index }
      }

      if (parsed.stop.name === blockRule.end) {
        const node: BlockNode = {
          kind: "block",
          name: open.name,
          args: open.args,
          branches,
          begin: open.begin,
          openEnd: open.end,
          closeBegin: parsed.stop.begin,
          end: parsed.stop.end
        }

        return { nodes: [node], next: index }
      }

      header = parsed.stop
    }
  }
}

/** 原文を解析する。`blockNames`は、決まった囲みのほかに囲みとして扱うタグの名前。 */
export const parseLiquid = (input: string, blockNames: ReadonlyArray<string>): Template => {
  const blocks = new Map([...BASE_BLOCKS, ...blockNames.map((name) => rule(name))])

  return { input, nodes: new Parser(tokenize(input), blocks).parse(0, new Set()).nodes }
}

import { differs, oracleProperty, pass, type Observation } from "@tanstack/oracles"
import * as fc from "fast-check"
import type { Nodes } from "mdast"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import { unified } from "unified"
import { sameSkeleton, skeletonOf } from "./skeleton.ts"

// 法則「文書構造の指紋は、文書構造が同じときに限り一致する」を、小さなモデルと突き合わせる。
// 訳を通さずに、Markdownの文書を1つ書き、その文書構造を1か所だけ変えた文書か、文の文字だけを変えた文書と組にして、
// skeletonOfの指紋をsameSkeletonで比べる。
//
// モデルは本番のskeleton.tsを使わず、unifiedとremarkで2つの文書を読み、文書構造を文書の順に並べて比べる。
//
// 履歴は、部品の表の番号だけでできている。固定の履歴を縮められるよう、生成した値を作り直さずに戻せる形にするため。

// --- 部品の表 ---

const WORDS = ["Use the editor", "Run the jobs", "Settings", "Open files"] as const
const URLS = ["https://code.visualstudio.com/docs", "https://github.com/features/copilot", "/docs/editor", "images/editor.png"] as const
const TITLES = ["", ' "A title"', " 'Other title'", ' "A title"'] as const
const LABELS = ["guide", "setup", "Guide", "notes"] as const
const LANGS = ["", "json", "bash", "ts"] as const
const METAS = ["", "copy", "title=a.json", "copy"] as const
const CODE = ["const x = 1", "npm install", "# not a heading", "const x = 1"] as const

const TAGS = [
  ["<div>", "</div>"],
  ["<section>", "</section>"],
  ['<p align="center">', "</p>"],
  ["<div>", "</div>"]
] as const

const ALIGNS = ["---", ":--", ":-:", "--:"] as const
const CHECKS = ["", "[ ] ", "[x] ", ""] as const

/** 空でない表の`index`番目。範囲の外は折り返す。 */
const at = <T>(list: readonly [T, ...T[]], index: number): T => list[index % list.length] ?? list[0]

// --- 履歴 ---

const KINDS = ["heading", "code", "paragraph", "definition", "footnote", "html", "list", "table", "quote", "rule"] as const

type Kind = (typeof KINDS)[number]

// 1つのブロック。種類ごとに、fieldsの番号を部品の表の番号として読む。
interface Block {
  readonly kind: number
  readonly fields: ReadonlyArray<number>
}

// 2つ目の文書の作り方。fieldは1つのブロックの1つの番号を進める。textは文の文字だけを変える。
// dropはブロックを1つ除き、copyは1つ重ね、swapは隣と入れ替え、unquoteは引用の中身を引用の後ろに出し、
// reorderは段落の中の2つのリンクの順序を入れ替える。
type Edit =
  | { readonly kind: "field"; readonly block: number; readonly field: number; readonly step: number }
  | { readonly kind: "text"; readonly step: number }
  | { readonly kind: "drop" | "copy" | "swap" | "unquote" | "reorder"; readonly block: number }

interface History {
  readonly blocks: ReadonlyArray<Block>
  readonly edit: Edit
}

interface Expected {
  readonly same: boolean
}

// --- 文書を書く ---

const field = (block: Block, position: number): number => block.fields[position] ?? 0

// 文の文字の番号。textの書き換えは、この番号だけを進める。
const wordOf = (block: Block, shift: number): string => at(WORDS, field(block, 5) + shift)

const inlineText = (block: Block, shift: number, reordered = false): string => {
  const word = wordOf(block, shift)
  const url = at(URLS, field(block, 1))
  const title = at(TITLES, field(block, 2))
  const label = at(LABELS, field(block, 3))
  // 1つの段落に並ぶ2つのリンク。2つ目の行き先は、1つ目と同じこともある。
  const pair = [`[${word}](${url}${title})`, `[${word}](${at(URLS, field(block, 4))})`]

  const pieces = [
    word,
    `[${word}](${url}${title})`,
    `![${word}](${url}${title})`,
    `[${word}][${label}]`,
    `![${word}][${label}]`,
    `${word}[^${label}]`,
    (reordered ? pair.toReversed() : pair).join(` ${word} `)
  ] as const

  return pieces[field(block, 0) % pieces.length] ?? word
}

const listText = (block: Block, shift: number): string => {
  const ordered = field(block, 0) % 2 === 1
  const start = 1 + field(block, 1)
  const items = 1 + (field(block, 2) % 3)

  return Array.from({ length: items }, (_, item) => {
    const marker = ordered ? `${start + item}.` : "-"

    return `${marker} ${item === 0 ? at(CHECKS, field(block, 3)) : ""}${wordOf(block, shift)}`
  }).join("\n")
}

const tableText = (block: Block, shift: number): string => {
  const columns = 1 + (field(block, 0) % 3)
  const row = (cells: number): string => `| ${Array.from({ length: cells }, () => wordOf(block, shift)).join(" | ")} |`
  const delimiter = `| ${Array.from({ length: columns }, (_, column) => (column === 0 ? at(ALIGNS, field(block, 1)) : "---")).join(" | ")} |`
  // 1行目のセルは、列の数より1つ少なくも多くもなる。
  const first = Math.max(1, columns + (field(block, 3) % 3) - 1)
  const rows = Array.from({ length: field(block, 2) % 3 }, (_, index) => row(index === 0 ? first : columns))

  return [row(columns), delimiter, ...rows].join("\n")
}

const BLOCK_TEXT: Readonly<Record<Kind, (block: Block, shift: number) => string>> = {
  heading: (block, shift) => `${"#".repeat(1 + (field(block, 0) % 6))} ${wordOf(block, shift)}`,
  code: (block) => `\`\`\`${at(LANGS, field(block, 0))} ${at(METAS, field(block, 1))}\n${at(CODE, field(block, 2))}\n\`\`\``,
  paragraph: inlineText,
  definition: (block) => `[${at(LABELS, field(block, 0))}]: ${at(URLS, field(block, 1))}${at(TITLES, field(block, 2))}`,
  footnote: (block, shift) => `[^${at(LABELS, field(block, 0))}]: ${wordOf(block, shift)}`,
  html: (block, shift) => {
    const [open, close] = at(TAGS, field(block, 0))

    return `${open}\n${wordOf(block, shift)}\n${close}`
  },
  list: listText,
  table: tableText,
  quote: (block, shift) => (field(block, 0) % 2 === 0 ? ">" : `> ${inlineText(block, shift)}`),
  rule: () => "***"
}

const blockText = (block: Block, shift: number): string => BLOCK_TEXT[at(KINDS, block.kind)](block, shift)

const documentText = (blocks: ReadonlyArray<Block>, shift = 0): string => blocks.map((block) => blockText(block, shift)).join("\n\n") + "\n"

const fieldEdited = (blocks: ReadonlyArray<Block>, edit: Extract<Edit, { kind: "field" }>): ReadonlyArray<Block> =>
  blocks.map((block, index) =>
    index === edit.block % blocks.length
      ? { ...block, fields: block.fields.map((value, position) => (position === edit.field ? value + edit.step : value)) }
      : block
  )

// 2つ目の文書。
const editedText = (history: History): string => {
  const { blocks, edit } = history

  if (edit.kind === "text") {
    return documentText(blocks, edit.step)
  }

  if (edit.kind === "field") {
    return documentText(fieldEdited(blocks, edit))
  }

  const index = blocks.length === 0 ? 0 : edit.block % blocks.length
  const texts = blocks.map((block) => blockText(block, 0))
  const target = texts[index] ?? ""

  const edited: Readonly<Record<Exclude<Edit["kind"], "text" | "field">, () => ReadonlyArray<string>>> = {
    drop: () => texts.toSpliced(index, 1),
    copy: () => texts.toSpliced(index, 0, target),
    swap: () => texts.toSpliced(index, 2, ...texts.slice(index, index + 2).toReversed()),
    // 引用の中身を、空の引用の後ろに出す。
    unquote: () => texts.toSpliced(index, 1, ...(target.startsWith("> ") ? [">", target.slice(2)] : [target])),
    reorder: () => {
      const chosen = blocks[index]
      const kind = chosen === undefined ? undefined : at(KINDS, chosen.kind)

      return chosen !== undefined && (kind === "paragraph" || kind === "quote")
        ? texts.toSpliced(index, 1, BLOCK_TEXT[kind](chosen, 0).replace(inlineText(chosen, 0), inlineText(chosen, 0, true)))
        : texts
    }
  }

  return edited[edit.kind]().join("\n\n") + "\n"
}

// --- 文書構造 ---
// 法則の文書構造。文の中身(テキスト、強調、行内コード、改行)は数えず、それ以外の節点を文書の順に並べる。
// ただし段落の中のリンクは、段落の終わりに行き先の辞書順で並べる。

const parser = unified().use(remarkParse).use(remarkGfm)

const childrenOf = (node: Nodes): ReadonlyArray<Nodes> => ("children" in node ? node.children : [])

const nodesOf = (node: Nodes): ReadonlyArray<Nodes> => [node, ...childrenOf(node).flatMap((child) => nodesOf(child))]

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

const marksOf = (nodes: ReadonlyArray<Nodes>): ReadonlyArray<string> =>
  nodes.flatMap((node) => {
    const mark = structureMark(node)

    return mark === undefined ? [] : [mark]
  })

// 段落ごとに、リンクでない節点を順に並べ、その後にリンクを辞書順に並べる。
const structureOf = (markdown: string): ReadonlyArray<string> => {
  const walk = (node: Nodes): ReadonlyArray<string> => {
    if (node.type !== "paragraph") {
      return [...marksOf([node]), ...childrenOf(node).flatMap((child) => walk(child))]
    }

    const inside = childrenOf(node).flatMap((child) => nodesOf(child))
    const links = marksOf(inside.filter((child) => child.type === "link")).toSorted()

    return [...marksOf([node]), ...marksOf(inside.filter((child) => child.type !== "link")), ...links]
  }

  return walk(parser.parse(markdown))
}

const sameStructure = (left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean =>
  left.length === right.length && left.every((mark, position) => mark === right[position])

const model = (history: History): Expected => ({
  same: sameStructure(structureOf(documentText(history.blocks)), structureOf(editedText(history)))
})

// --- 生成する履歴 ---

const FIELDS = 6

const block: fc.Arbitrary<Block> = fc.record({
  kind: fc.integer({ min: 0, max: KINDS.length - 1 }),
  fields: fc.array(fc.integer({ min: 0, max: 6 }), { minLength: FIELDS, maxLength: FIELDS })
})

const edit: fc.Arbitrary<Edit> = fc.oneof(
  {
    weight: 4,
    arbitrary: fc.record({
      kind: fc.constant("field" as const),
      block: fc.nat(5),
      field: fc.integer({ min: 0, max: FIELDS - 2 }),
      step: fc.integer({ min: 1, max: 3 })
    })
  },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("text" as const), step: fc.integer({ min: 1, max: 3 }) }) },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constantFrom("drop" as const, "copy" as const, "swap" as const, "unquote" as const, "reorder" as const),
      block: fc.nat(5)
    })
  }
)

const history: fc.Arbitrary<History> = fc.record({ blocks: fc.array(block, { maxLength: 5 }), edit })

// --- 固定の履歴 ---

const kindOf = (kind: Kind): number => KINDS.indexOf(kind)

const one = (kind: Kind, fields: ReadonlyArray<number>, change: Edit): History => ({
  blocks: [{ kind: kindOf(kind), fields: [...fields, 0, 0, 0, 0, 0, 0].slice(0, FIELDS) }],
  edit: change
})

const bump = (position: number): Edit => ({ kind: "field", block: 0, field: position, step: 1 })

oracleProperty({
  id: "skeleton",
  law: {
    statement:
      "For every two Markdown documents, sameSkeleton(skeletonOf(a), skeletonOf(b)) is true exactly when the two have the same document structure, " +
      "in the same order: code blocks (language, meta and content), link and image targets with their titles, definitions and references, HTML tags, " +
      "heading depths, lists (ordered, start and number of items), list items (checked), tables (alignment) and their rows (number of cells), " +
      "quotes, paragraphs and thematic breaks. Inside one paragraph, the links count as a set of targets with their titles, in any order.",
    authority:
      "The user approved on 2026-12-10 rewriting the oracle of the law 訳しても文書構造は変わらない to make it stricter; " +
      "this oracle checks the fingerprint that law relies on, with the document structure of src/core/page.oracle.test.ts. " +
      "The user approved on 2026-12-10 ignoring the order of links inside one paragraph, because Japanese word order can put them the other way.",
    limits:
      "The second document is the first with one change to its structure or to the characters of its prose, so the pairs are near each other. " +
      "Nested lists and nested quotes are not generated."
  },

  histories: {
    arbitrary: history,
    runs: 200,
    fixedSeeds: [20261210],
    fixed: [
      { name: "a heading of another depth", history: one("heading", [0], bump(0)) },
      { name: "a heading with other words", history: one("heading", [0], { kind: "text", step: 1 }) },
      { name: "a code block of another language", history: one("code", [1, 0, 0], bump(0)) },
      { name: "a code block with other meta", history: one("code", [1, 1, 0], bump(1)) },
      { name: "a code block with other content", history: one("code", [1, 1, 0], bump(2)) },
      { name: "a link to another target", history: one("paragraph", [1, 0, 0], bump(1)) },
      { name: "a link with another title", history: one("paragraph", [1, 0, 1], bump(2)) },
      { name: "a link that becomes an image", history: one("paragraph", [1, 0, 0], bump(0)) },
      { name: "two links in a paragraph swapped", history: one("paragraph", [6, 0, 0, 0, 1], { kind: "reorder", block: 0 }) },
      { name: "the second link in a paragraph to another target", history: one("paragraph", [6, 0, 0, 0, 1], bump(4)) },
      {
        name: "a reference to another label, with its definitions",
        history: {
          blocks: [
            { kind: kindOf("paragraph"), fields: [3, 0, 0, 0, 0, 0] },
            { kind: kindOf("definition"), fields: [0, 0, 0, 0, 0, 0] },
            { kind: kindOf("definition"), fields: [1, 1, 0, 0, 0, 0] }
          ],
          edit: { kind: "field", block: 0, field: 3, step: 1 }
        }
      },
      { name: "a definition to another target", history: one("definition", [0, 0, 0], bump(1)) },
      { name: "a definition with another title", history: one("definition", [0, 0, 1], bump(2)) },
      { name: "a definition with another label", history: one("definition", [0, 0, 0], bump(0)) },
      {
        name: "a footnote reference to another label",
        history: {
          blocks: [
            { kind: kindOf("paragraph"), fields: [5, 0, 0, 0, 0, 0] },
            { kind: kindOf("footnote"), fields: [0, 0, 0, 0, 0, 0] },
            { kind: kindOf("footnote"), fields: [1, 0, 0, 0, 0, 0] }
          ],
          edit: { kind: "field", block: 0, field: 3, step: 1 }
        }
      },
      { name: "an HTML block with another tag", history: one("html", [0], bump(0)) },
      { name: "an HTML block with other words", history: one("html", [0], { kind: "text", step: 1 }) },
      { name: "a list that becomes ordered", history: one("list", [0, 0, 1], bump(0)) },
      { name: "an ordered list with another start", history: one("list", [1, 0, 1], bump(1)) },
      { name: "a list with another number of items", history: one("list", [0, 0, 1], bump(2)) },
      { name: "a list item that becomes a task", history: one("list", [0, 0, 0, 0], bump(3)) },
      { name: "a task that is checked", history: one("list", [0, 0, 0, 1], bump(3)) },
      { name: "a table with another alignment", history: one("table", [1, 0, 1, 1], bump(1)) },
      { name: "a table row with another number of cells", history: one("table", [1, 0, 1, 1], bump(3)) },
      { name: "a table with more columns", history: one("table", [0, 0, 1, 1], bump(0)) },
      { name: "a table with more rows", history: one("table", [1, 0, 1, 1], bump(2)) },
      { name: "a table with other words", history: one("table", [1, 0, 2, 1], { kind: "text", step: 1 }) },
      { name: "a paragraph taken out of a quote", history: one("quote", [1], { kind: "unquote", block: 0 }) },
      {
        name: "a rule and a paragraph swapped",
        history: {
          blocks: [
            { kind: kindOf("rule"), fields: [0, 0, 0, 0, 0, 0] },
            { kind: kindOf("paragraph"), fields: [0, 0, 0, 0, 0, 0] }
          ],
          edit: { kind: "swap", block: 0 }
        }
      },
      { name: "a quote dropped", history: one("quote", [0], { kind: "drop", block: 0 }) },
      { name: "a heading added", history: one("heading", [0], { kind: "copy", block: 0 }) },
      { name: "an empty document", history: { blocks: [], edit: { kind: "drop", block: 0 } } }
    ]
  },
  work: { ratio: 1 },
  owns: ["src/core/skeleton.ts#skeletonOf", "src/core/skeleton.ts#sameSkeleton"],
  model: (chosen) => model(chosen),
  // 2つの文書の指紋を本番のskeletonOfで作り、sameSkeletonで比べる。
  driver: (chosen, observe) => {
    observe("same", sameSkeleton(skeletonOf(documentText(chosen.blocks)), skeletonOf(editedText(chosen))))
  },
  check: (_history, observations: ReadonlyArray<Observation>, expected) =>
    differs(
      "same",
      "the fingerprints are the same exactly when the document structure is",
      observations.find((observation) => observation.checkpoint === "same")?.value,
      expected.same
    ) ?? pass,
  calibrations: [
    {
      name: "fingerprints that do not see the depth of a heading",
      law: "the fingerprints are the same exactly when the document structure is",
      history: { fixed: "a heading of another depth" },
      corrupt: (trace) => trace.map((observation) => (observation.checkpoint === "same" ? { ...observation, value: true } : observation))
    },
    {
      name: "fingerprints that see the words of a heading",
      law: "the fingerprints are the same exactly when the document structure is",
      history: { fixed: "a heading with other words" },
      corrupt: (trace) => trace.map((observation) => (observation.checkpoint === "same" ? { ...observation, value: false } : observation))
    },
    {
      name: "fingerprints that see the order of links in a paragraph",
      law: "the fingerprints are the same exactly when the document structure is",
      history: { fixed: "two links in a paragraph swapped" },
      corrupt: (trace) => trace.map((observation) => (observation.checkpoint === "same" ? { ...observation, value: false } : observation))
    }
  ]
})

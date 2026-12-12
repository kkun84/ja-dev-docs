import { differs, oracleProperty, pass, type Observation } from "@tanstack/oracles"
import * as fc from "fast-check"
import { segmentErrors } from "./check.ts"
import type { SegmentKind } from "./segment.ts"

// 法則「壊れた訳は必ず落とす」: 訳の検査(segmentErrors)は、目印を消したり増やしたり、コードを書き換えたりした訳を
// 必ず不合格にし、目印を保った訳は通す。
//
// 目印は⟦K7QM⟧の形のトークンで、行内コード、リンク先、変数などを隠している(src/core/mask.ts)。
// 行内コードはsrc/core/segment.tsのmaskInlineが種類"code"の目印にするので、「コードを書き換える」は、
// コードの目印を消す、別の目印に変える、壊す、目印の代わりにコードをそのまま書く、のどれかとして現れる。
//
// 範囲: 原文の断片は、目印を置いた後の形で直接作る(segment.tsの目印づけは通さない)。原文の目印はどれも1回だけ出る。
// 目印を保った訳は、ほかの規則に掛からないように作る。日本語を含み、改行を含まず、HTMLのタグを原文と同じだけ持つ。
// 日本語で始まるが、フロントマターの値はリストの番号(1.と空白)で始めてもよい。|は表のセルの外でだけ入れる。
// ほかの規則(改行、HTMLのタグ、訳し漏れなど)だけに掛かる訳は作らないので、それらの規則が落とすべき訳を落とすかは確かめない。
// judgeの書き間違いの修復と空白の整理は通さない。

const MARK_KINDS = ["code", "variable", "bareurl", "kbd", "liquid", "comment", "break"] as const

type MarkKind = (typeof MARK_KINDS)[number]

const KINDS: ReadonlyArray<SegmentKind> = ["paragraph", "heading", "cell", "html", "front"]

// 原文の目印のIDは、本番と同じ30文字からZを除いた29文字から4文字。Zは新しい目印に取っておく。
const SOURCE_ALPHABET = Array.from("ABCDEFGHJKMNPQRSTVWXY23456789")
const FRESH_UNITS = ["Z", "z", "0", "1"]

// 原文の部品。英語の語句、目印、リンク(リンク先が目印)、HTMLのタグ。
type SourcePart =
  | { readonly t: "words"; readonly text: string }
  | { readonly t: "mark"; readonly kind: MarkKind; readonly id: string }
  | { readonly t: "link"; readonly text: string; readonly id: string; readonly image: boolean }
  | { readonly t: "tag"; readonly tag: string }

// 壊れた目印の形。閉じていない、開いていない、中に空白がある、中身が13文字、中身が空。
type Malformed = "unclosed" | "unopened" | "spaced" | "long" | "empty"

// 訳に加える操作。slotは原文の目印(リンク先を含む)の番号で、目印の数で割った余りを使う。
type Op =
  // 目印を消す。リンクなら`[訳]()`になる。
  | { readonly op: "drop"; readonly slot: number }
  // 目印をもう1つ書く。
  | { readonly op: "repeat"; readonly slot: number; readonly at: number }
  // 目印を、原文にある別の目印に変える。
  | { readonly op: "retarget"; readonly slot: number; readonly to: number }
  // 目印を、原文に無い目印に変える。
  | { readonly op: "invent"; readonly slot: number; readonly id: string }
  // 目印を壊す。
  | { readonly op: "break"; readonly slot: number; readonly form: Malformed }
  // 目印の代わりに、隠していた中身(コードならコード)をそのまま書く。changedなら書き換えて書く。
  | { readonly op: "inline"; readonly slot: number; readonly changed: boolean }
  // 原文に無い目印を足す。
  | { readonly op: "add"; readonly id: string; readonly at: number }
  // 壊れた目印を足す。
  | { readonly op: "addBroken"; readonly form: Malformed; readonly at: number }
  // 目印を保ったまま、文だけ変える。
  | { readonly op: "reword"; readonly at: number; readonly text: string }

type Flourish = "none" | "pipe" | "list" | "definition"

interface History {
  readonly kind: SegmentKind
  // 原文の先頭の英語の語句。原文を英語で始め、ブロックの種類を段落にする。
  readonly lead: string
  readonly source: ReadonlyArray<SourcePart>
  // 訳で部品を並べる順。原文の部品(語句を除く)ごとの並べ替えの鍵。
  readonly order: ReadonlyArray<number>
  // 部品の間に入る日本語。
  readonly japanese: ReadonlyArray<string>
  readonly ops: ReadonlyArray<Op>
  // 目印に関係なく、ほかの規則が許す言い回し。pipeは表のセル以外で日本語に|を入れ、listはフロントマターの値をリストの番号(1.と空白)で始める。
  // definitionはフロントマターの値を、最初のリンク(画像でないもの)を行き先にしたリンク定義にし、残りをその題に入れる。
  // 種類が合わなければ何もしない。
  readonly flourish: Flourish
}

// 訳の部品。原文の目印から来たものは、どの目印から来たか(slot)を持つ。
type Target = { readonly t: "mark"; readonly id: string } | { readonly t: "bad"; readonly text: string } | { readonly t: "none" }

type OutputPart =
  | { readonly t: "ja"; readonly text: string }
  | { readonly t: "mark"; readonly id: string; readonly slot?: number }
  | { readonly t: "bad"; readonly text: string }
  | { readonly t: "literal"; readonly text: string }
  | { readonly t: "link"; readonly label: string; readonly target: Target; readonly slot: number; readonly image: boolean }
  | { readonly t: "tag"; readonly tag: string }

// 目印が隠していた中身。本番のMaskerが覚えるoriginalの代わり。
const LITERAL: Readonly<Record<MarkKind | "url", readonly [string, string]>> = {
  code: ["`npm install`", "`npm i`"],
  variable: ["Visual Studio Code", "VS Code"],
  bareurl: ["https://code.visualstudio.com", "https://github.com"],
  kbd: ["kb(workbench.action.files.save)", "Ctrl+S"],
  liquid: ["{% ifversion ghes %}", "{% if ghes %}"],
  comment: ["<!-- note -->", "<!-- memo -->"],
  break: ["\\", "  "],
  url: ["https://code.visualstudio.com/docs", "/docs"]
}

// 文の中に書かれても、訳した語や空白と区別できない中身。
const WORD_LIKE: ReadonlySet<string> = new Set([...LITERAL.variable, LITERAL.kbd[1], ...LITERAL.break])

const malformed = (id: string, form: Malformed): string => {
  if (form === "unclosed") {
    return `⟦${id} `
  }

  if (form === "unopened") {
    return `${id}⟧`
  }

  if (form === "spaced") {
    return `⟦${id.slice(0, 2)} ${id.slice(2)}⟧`
  }

  return form === "long" ? `⟦${id.repeat(4).slice(0, 13)}⟧` : "⟦⟧"
}

type Slot = Extract<SourcePart, { readonly t: "mark" | "link" }>

const sourceSlots = (source: ReadonlyArray<SourcePart>): ReadonlyArray<Slot> =>
  source.filter((part): part is Slot => part.t === "mark" || part.t === "link")

// 目印を保った訳。原文の部品(語句を除く)を鍵の順に並べ、間に日本語を入れる。日本語で始まり、日本語で終わる。
const keptOutput = (history: History): Array<OutputPart> => {
  const slots = sourceSlots(history.source)

  const parts = history.source
    .filter((part) => part.t !== "words")
    .map((part, index) => ({ part, key: history.order[index % history.order.length] ?? 0, index }))
    .toSorted((left, right) => left.key - right.key || left.index - right.index)

  const japanese = (index: number): string => history.japanese[index % history.japanese.length] ?? "訳"
  const output: Array<OutputPart> = [{ t: "ja", text: japanese(0) }]

  if (history.flourish === "list" && history.kind === "front") {
    output.splice(0, 1, { t: "ja", text: `1. ${japanese(0)}` })
  }

  if (history.flourish === "pipe" && history.kind !== "cell") {
    output.push({ t: "ja", text: "既定|設定" })
  }

  for (const [index, { part }] of parts.entries()) {
    const slot = slots.findIndex((candidate) => candidate === part)

    if (part.t === "mark") {
      output.push({ t: "mark", id: part.id, slot })
    } else if (part.t === "link") {
      output.push({ t: "link", label: japanese(index + 2), target: { t: "mark", id: part.id }, slot, image: part.image })
    } else if (part.t === "tag") {
      output.push({ t: "tag", tag: part.tag })
    }

    output.push({ t: "ja", text: japanese(index + 1) })
  }

  const first = output.findIndex((part) => part.t === "link" && !part.image)

  if (history.flourish === "definition" && history.kind === "front" && first >= 0) {
    output.unshift(...output.splice(first, 1))
  }

  return output
}

// 訳がリンク定義になるか。先頭のリンクの行き先が目印のときだけ、`[訳]: ⟦ID⟧ "残り"`の形で書く。
// リンク定義の題は文字列なので、残りに書いたリンクはリンクにならない。
const isDefinition = (history: History, output: ReadonlyArray<OutputPart>): boolean => {
  const head = output[0]

  return history.flourish === "definition" && history.kind === "front" && head?.t === "link" && !head.image && head.target.t === "mark"
}

// 先頭は日本語のままにするため、足す位置は1以降にする。
const insertAt = (output: Array<OutputPart>, at: number, part: OutputPart): void => {
  output.splice(1 + (at % output.length), 0, part)
}

// 目印の置き換え先。literalは隠していた中身をそのまま書いたもので、リンク先に書けばリンク先の文字列になる。
type Replacement = Target | { readonly t: "literal"; readonly text: string }

// slotの目印を、nextに置き換える。リンクならリンク先を置き換える。
const replaceSlot = (output: Array<OutputPart>, slot: number, next: Replacement): void => {
  const index = output.findIndex((part) => (part.t === "mark" || part.t === "link") && part.slot === slot)
  const part = output[index]

  if (part?.t === "mark") {
    output.splice(index, 1, ...(next.t === "none" ? [] : [next]))
  } else if (part?.t === "link" && part.target.t === "mark") {
    output.splice(index, 1, { ...part, target: next.t === "literal" ? { t: "bad", text: next.text } : next })
  }
}

type SlotOp = Extract<Op, { readonly slot: number }>

// 原文の目印に掛ける操作の、置き換え先。repeatは置き換えずに足すので、ここには来ない。
const replacement = (op: Exclude<SlotOp, { readonly op: "repeat" }>, source: Slot, slots: ReadonlyArray<Slot>): Replacement => {
  if (op.op === "drop") {
    return { t: "none" }
  }

  if (op.op === "retarget") {
    return { t: "mark", id: slots[op.to % slots.length]?.id ?? source.id }
  }

  if (op.op === "invent") {
    return { t: "mark", id: op.id }
  }

  if (op.op === "break") {
    return { t: "bad", text: malformed(source.id, op.form) }
  }

  return { t: "literal", text: LITERAL[source.t === "link" ? "url" : source.kind][op.changed ? 1 : 0] }
}

const applySlotOp = (output: Array<OutputPart>, op: SlotOp, slots: ReadonlyArray<Slot>): void => {
  const slot = op.slot % Math.max(slots.length, 1)
  const source = slots[slot]

  if (source === undefined) {
    return
  }

  if (op.op === "repeat") {
    insertAt(output, op.at, { t: "mark", id: source.id })
  } else {
    replaceSlot(output, slot, replacement(op, source, slots))
  }
}

// 操作を順に当てた訳の部品。モデルも本番を動かす側も、これを読む。
const outputParts = (history: History): ReadonlyArray<OutputPart> => {
  const slots = sourceSlots(history.source)
  const output = keptOutput(history)

  for (const op of history.ops) {
    if (op.op === "add") {
      insertAt(output, op.at, { t: "mark", id: op.id })
    } else if (op.op === "addBroken") {
      insertAt(output, op.at, { t: "bad", text: malformed("ZQ7K", op.form) })
    } else if (op.op === "reword") {
      const index = op.at % output.length

      if (output[index]?.t === "ja") {
        output.splice(index, 1, { t: "ja", text: op.text })
      }
    } else {
      applySlotOp(output, op, slots)
    }
  }

  return output
}

const renderSource = (lead: string, source: ReadonlyArray<SourcePart>): string =>
  [{ t: "words" as const, text: lead }, ...source]
    .map((part) => {
      if (part.t === "words") {
        return part.text
      }

      if (part.t === "mark") {
        return `⟦${part.id}⟧`
      }

      if (part.t === "link") {
        return `${part.image ? "!" : ""}[${part.text}](⟦${part.id}⟧)`
      }

      return part.tag
    })
    .join(" ")

const renderTarget = (target: Target): string => {
  if (target.t === "mark") {
    return `⟦${target.id}⟧`
  }

  return target.t === "bad" ? target.text : ""
}

const renderParts = (output: ReadonlyArray<OutputPart>): string =>
  output
    .map((part) => {
      if (part.t === "mark") {
        return `⟦${part.id}⟧`
      }

      if (part.t === "link") {
        return `${part.image ? "!" : ""}[${part.label}](${renderTarget(part.target)})`
      }

      return part.t === "tag" ? part.tag : part.text
    })
    .join("")

const renderOutput = (history: History, output: ReadonlyArray<OutputPart>): string => {
  const [head, ...rest] = output

  if (isDefinition(history, output) && head?.t === "link") {
    return `[${head.label}]: ${renderTarget(head.target)} "${renderParts(rest)}"`
  }

  return renderParts(output)
}

// モデル。本番の正規表現も構文解析も使わず、組み立てた訳の部品を数える。
// - 訳に書いた目印(リンク先を含む)の集まりが、原文の目印の集まりと、重複も含めて同じでなければ、消した・増やした・変えた。
// - 壊れた目印の部品があれば、目印を壊した。
// - リンク、画像、リンク定義の行き先が、原文のリンク先に無い目印になっていれば、リンクの目印を別の目印に変えた。
//   リンク定義の題に入ったリンクは、リンクではないので見ない。行き先が空のリンクは、行き先を持たないので見ない。
// どれかに当たれば不合格、どれにも当たらなければ目印を保った訳なので合格。
// コードを書き換えた訳は、コードの目印がliteralかbadに置き換わり、目印の集まりが変わるので不合格になる。
// モデルの答え。訳を捨てるか。
interface Expected {
  readonly rejected: boolean
}

const model = (history: History): Expected => {
  const slots = sourceSlots(history.source)
  const output = outputParts(history)
  const sourceIds = slots.map((slot) => slot.id).toSorted()
  const linkTargets = new Set(slots.filter((slot) => slot.t === "link").map((slot) => slot.id))

  const outputIds = output
    .flatMap((part) => {
      if (part.t === "mark") {
        return [part.id]
      }

      return part.t === "link" && part.target.t === "mark" ? [part.target.id] : []
    })
    .toSorted()

  const changed = sourceIds.length !== outputIds.length || sourceIds.some((id, index) => id !== outputIds[index])
  const broken = output.some((part) => part.t === "bad" || (part.t === "link" && part.target.t === "bad"))
  // 隠していた中身をそのまま書いた部品。同じ目印を別の所に書き足してあれば目印の集まりは変わらないが、中身を書いたことに変わりはない。
  // ただし変数の値、書き換えたショートカット(Ctrl+S)、硬い改行は、訳した語や空白と見分けられないので、目印の集まりでしか判定しない。
  const leaked = output.some((part) => part.t === "literal" && !WORD_LIKE.has(part.text))
  const links = isDefinition(history, output) ? output.slice(0, 1) : output
  const moved = links.some((part) => part.t === "link" && part.target.t === "mark" && !linkTargets.has(part.target.id))

  return { rejected: changed || broken || moved || leaked }
}

// 生成。原文は英語の語句で始まり、目印、リンク、タグ、語句を1から8個持つ。訳への操作は0から3個で、0個(目印を保った訳)を多めにする。
// 固定の履歴も生成できる形にするため、mapを使わず、recordとarrayだけで組む。
const sourceId = fc.string({ unit: fc.constantFrom(...SOURCE_ALPHABET), minLength: 4, maxLength: 4 })

// 原文のIDに無い文字(Z、z、0、1)だけでできているので、原文に無い。1から12文字で、12文字は目印として正しい形の境目。
const freshId = fc.string({ unit: fc.constantFrom(...FRESH_UNITS), minLength: 1, maxLength: 12 })
const words = fc.constantFrom("open the", "select", "in the", "in", "Visual Studio Code", "and then run", "to", "settings for your")

const part: fc.Arbitrary<SourcePart> = fc.oneof(
  { weight: 3, arbitrary: fc.record({ t: fc.constant("mark" as const), kind: fc.constantFrom(...MARK_KINDS), id: sourceId }) },
  {
    weight: 2,
    arbitrary: fc.record({
      t: fc.constant("link" as const),
      text: fc.constantFrom("settings", "the docs", "Copilot"),
      id: sourceId,
      image: fc.boolean()
    })
  },
  { weight: 1, arbitrary: fc.record({ t: fc.constant("tag" as const), tag: fc.constantFrom("<br>", "<kbd>", "</kbd>", "<sup>") }) },
  { weight: 1, arbitrary: fc.record({ t: fc.constant("words" as const), text: words }) }
)

// 本番の目印は1回ずつしか出ないので、同じIDの目印やリンクは作らない。
const sameMarker = (left: SourcePart, right: SourcePart): boolean =>
  (left.t === "mark" || left.t === "link") && (right.t === "mark" || right.t === "link") && left.id === right.id

const japaneseText = fc.constantFrom("設定を開き", "次に", "を実行します", "で", "。", "ターミナルの", "訳")
const form = fc.constantFrom<Malformed>("unclosed", "unopened", "spaced", "long", "empty")
const slot = fc.nat({ max: 9 })
const at = fc.nat({ max: 20 })

const op: fc.Arbitrary<Op> = fc.oneof(
  fc.record({ op: fc.constant("drop" as const), slot }),
  fc.record({ op: fc.constant("repeat" as const), slot, at }),
  fc.record({ op: fc.constant("retarget" as const), slot, to: slot }),
  fc.record({ op: fc.constant("invent" as const), slot, id: freshId }),
  fc.record({ op: fc.constant("break" as const), slot, form }),
  fc.record({ op: fc.constant("inline" as const), slot, changed: fc.boolean() }),
  fc.record({ op: fc.constant("add" as const), id: freshId, at }),
  fc.record({ op: fc.constant("addBroken" as const), form, at }),
  fc.record({ op: fc.constant("reword" as const), at, text: japaneseText })
)

const history: fc.Arbitrary<History> = fc.record({
  kind: fc.constantFrom(...KINDS),
  lead: words,
  source: fc.uniqueArray(part, { comparator: sameMarker, minLength: 1, maxLength: 8 }),
  order: fc.array(fc.nat({ max: 9 }), { minLength: 1, maxLength: 5 }),
  japanese: fc.array(japaneseText, { minLength: 1, maxLength: 7 }),
  ops: fc.oneof(
    { weight: 2, arbitrary: fc.array(op, { maxLength: 0 }) },
    { weight: 3, arbitrary: fc.array(op, { minLength: 1, maxLength: 3 }) }
  ),
  flourish: fc.constantFrom<Flourish>("none", "pipe", "list", "definition")
})

// 固定の履歴の原文。「open the ⟦K7QM⟧ in [settings](⟦R2TX⟧) <kbd> and then run ⟦H4NP⟧」。
// K7QMはコード、R2TXはリンク先、H4NPは変数。
const FIXED_SOURCE: ReadonlyArray<SourcePart> = [
  { t: "mark", kind: "code", id: "K7QM" },
  { t: "words", text: "in" },
  { t: "link", text: "settings", id: "R2TX", image: false },
  { t: "tag", tag: "<kbd>" },
  { t: "words", text: "and then run" },
  { t: "mark", kind: "variable", id: "H4NP" }
]

// 固定の履歴の原文で、リンクを画像にしたもの。「open the ⟦K7QM⟧ in ![settings](⟦R2TX⟧) <kbd> and then run ⟦H4NP⟧」。
const FIXED_IMAGE_SOURCE: ReadonlyArray<SourcePart> = [
  { t: "mark", kind: "code", id: "K7QM" },
  { t: "words", text: "in" },
  { t: "link", text: "settings", id: "R2TX", image: true },
  { t: "tag", tag: "<kbd>" },
  { t: "words", text: "and then run" },
  { t: "mark", kind: "variable", id: "H4NP" }
]

const fixed = (ops: ReadonlyArray<Op>, order: ReadonlyArray<number> = [0, 1, 2, 3]): History => ({
  kind: "paragraph",
  lead: "open the",
  source: FIXED_SOURCE,
  order,
  japanese: ["設定を開き", "次に", "を実行します", "で"],
  ops,
  flourish: "none"
})

oracleProperty({
  id: "segment-check-markers",
  law: {
    statement:
      "For every masked source fragment and every translation built from it: segmentErrors returns at least one error " +
      "when the translation deletes a marker, writes a marker again, adds a marker that is not in the source, " +
      "turns a marker into another marker (including a link, image or link definition target that becomes a marker that was no link target), " +
      "breaks a marker (unclosed, unopened, with a space, longer than 12 characters, or empty), " +
      "or writes the hidden content (such as the inline code) in place of its marker, as it is or rewritten; " +
      "and it returns no error when the translation keeps every marker exactly once, in any order and with any Japanese wording, " +
      "and every link, image or link definition target is empty or a marker that was a link target in the source.",
    authority:
      "Law 「壊れた訳は必ず落とす」 approved by the project owner on 2026-12-10; " +
      "docs/design.md (行内コード、リンク先のURL、Liquidタグ、HTMLコメントは目印に置き換える; 断片ごとに検査し、落ちた断片だけを訳し直す); " +
      "src/core/mask.ts (目印は⟦K7QM⟧の形) and src/core/segment.ts maskInline (inline code becomes a marker of kind code).",
    limits:
      "Source fragments are generated in masked form; segment.ts masking itself is not run. Each source marker appears once and has 4 characters. " +
      "Translations that keep the markers contain Japanese, have no line break and keep the source's HTML tags; " +
      "they start with Japanese, except a front matter value, which may start like a list or be a link definition; only outside table cells may they add a pipe. " +
      "So the other rules (newline, html tag, block structure, table pipe, untranslated, URLs in HTML attributes) are only checked not to reject them; " +
      "translations that break those rules alone are not generated, and the oracle owns only markerFailures, not those rules. " +
      "A missing translation (undefined) is not generated. judge's repair of one-character typos and tidy are not run. " +
      "Swapping the targets of two links, or moving a link target out of its link and leaving the link empty, is accepted, since every marker is kept. " +
      "When a marker is written again elsewhere and its hidden content is written in its place, a variable's value, a rewritten keyboard shortcut (Ctrl+S) or a hard break " +
      "cannot be told from translated words or spaces, so for those three only the markers are judged (approved by the user on 2026-12-10)."
  },
  histories: {
    arbitrary: history,
    runs: 200,
    fixedSeeds: [20261210],
    fixed: [
      { name: "markers kept in another order pass", history: fixed([], [3, 2, 1, 0]) },
      { name: "a deleted code marker fails", history: fixed([{ op: "drop", slot: 0 }]) },
      { name: "inline code written in place of its marker fails", history: fixed([{ op: "inline", slot: 0, changed: false }]) },
      { name: "rewritten inline code fails", history: fixed([{ op: "inline", slot: 0, changed: true }]) },
      { name: "a marker written twice fails", history: fixed([{ op: "repeat", slot: 2, at: 3 }]) },
      {
        name: "inline code written in place of its marker, with the marker written elsewhere, fails",
        history: fixed([
          { op: "repeat", slot: 0, at: 1 },
          { op: "inline", slot: 0, changed: false }
        ])
      },
      ...(["liquid", "comment", "kbd"] as const).map((kind) => ({
        name: `a ${kind} marker's content written in place of it, with the marker written elsewhere, fails`,
        history: {
          kind: "paragraph" as const,
          lead: "open the",
          source: [{ t: "mark" as const, kind, id: "AAAA" }],
          order: [0],
          japanese: ["設定を開き"],
          ops: [
            { op: "repeat" as const, slot: 0, at: 0 },
            { op: "inline" as const, slot: 0, changed: false }
          ],
          flourish: "none" as const
        }
      })),
      {
        name: "a variable's value written in place of its marker, with the marker written elsewhere, passes (indistinguishable from words)",
        history: {
          kind: "paragraph",
          lead: "open the",
          source: [{ t: "mark", kind: "variable", id: "AAAA" }],
          order: [0],
          japanese: ["設定を開き"],
          ops: [
            { op: "repeat", slot: 0, at: 0 },
            { op: "inline", slot: 0, changed: false }
          ],
          flourish: "none"
        }
      },
      {
        // 目印を書き足し、元の目印の所には隠していた中身を書いた訳。目印の集まりは原文と同じになる。
        name: "a bare URL written in place of its marker, with the marker written elsewhere, fails",
        history: {
          kind: "paragraph",
          lead: "open the",
          source: [{ t: "mark", kind: "bareurl", id: "AAAA" }],
          order: [0],
          japanese: ["設定を開き"],
          ops: [
            { op: "repeat", slot: 0, at: 0 },
            { op: "inline", slot: 0, changed: false }
          ],
          flourish: "none"
        }
      },
      { name: "a link target turned into the code marker fails", history: fixed([{ op: "retarget", slot: 1, to: 0 }]) },
      {
        name: "two plain markers swapped pass",
        history: fixed([
          { op: "retarget", slot: 0, to: 2 },
          { op: "retarget", slot: 2, to: 0 }
        ])
      },
      { name: "a new marker of 12 characters fails", history: fixed([{ op: "add", id: "ZZZZZZZZZZZZ", at: 2 }]) },
      { name: "a new marker of 1 character fails", history: fixed([{ op: "add", id: "Z", at: 0 }]) },
      { name: "a stray marker of 13 characters fails", history: fixed([{ op: "addBroken", form: "long", at: 1 }]) },
      { name: "a stray empty marker fails", history: fixed([{ op: "addBroken", form: "empty", at: 1 }]) },
      { name: "a stray marker with a space fails", history: fixed([{ op: "addBroken", form: "spaced", at: 4 }]) },
      { name: "a stray unclosed marker fails", history: fixed([{ op: "addBroken", form: "unclosed", at: 2 }]) },
      { name: "a stray unopened marker fails", history: fixed([{ op: "addBroken", form: "unopened", at: 5 }]) },
      { name: "a deleted link target fails", history: fixed([{ op: "drop", slot: 1 }]) },
      {
        name: "a deleted marker written back elsewhere passes",
        history: fixed([
          { op: "drop", slot: 2 },
          { op: "repeat", slot: 2, at: 0 }
        ])
      },
      { name: "rewording alone passes", history: fixed([{ op: "reword", at: 2, text: "ターミナルの" }]) },
      {
        name: "markers kept in a front matter value pass",
        history: { ...fixed([]), kind: "front" }
      },
      {
        name: "markers kept in a table cell pass",
        history: { ...fixed([]), kind: "cell" }
      },
      {
        name: "a link target swapped with the code marker fails",
        history: fixed([
          { op: "retarget", slot: 1, to: 0 },
          { op: "retarget", slot: 0, to: 1 }
        ])
      },
      {
        name: "a kept translation with a pipe outside a table cell passes",
        history: { ...fixed([]), flourish: "pipe" }
      },
      {
        name: "a kept front matter value that reads like a list passes",
        history: { ...fixed([]), kind: "front", flourish: "list" }
      },
      {
        name: "a kept front matter value written as a link definition passes",
        history: { ...fixed([]), kind: "front", flourish: "definition" }
      },
      {
        name: "a link definition whose target is swapped with the code marker fails",
        history: {
          ...fixed([
            { op: "retarget", slot: 1, to: 0 },
            { op: "retarget", slot: 0, to: 1 }
          ]),
          kind: "front",
          flourish: "definition"
        }
      },
      {
        name: "an image target swapped with the code marker fails",
        history: {
          ...fixed([
            { op: "retarget", slot: 1, to: 0 },
            { op: "retarget", slot: 0, to: 1 }
          ]),
          source: FIXED_IMAGE_SOURCE
        }
      },
      {
        name: "a link target moved out of its link passes",
        history: fixed([
          { op: "drop", slot: 1 },
          { op: "repeat", slot: 1, at: 0 }
        ])
      }
    ]
  },
  owns: ["src/core/check.ts#markerFailures"],
  // 行き先を持たない節(段落や文字列)を飛ばす条件は、ここでは結果を変えない。原文の側にも同じ値(undefined)が入り、
  // 許される行き先に含まれるため。その条件が省く手間を、手間の上限で守る。
  work: { ratio: 1.05 },
  model: (plan) => model(plan),
  // 本番の検査を、原文と訳の文字列で呼ぶ。理由の一覧と、不合格か(理由が1つ以上か)を記録する。
  // 検査が例外を投げたら、合格でも不合格でもないので、その説明を記録する。
  driver: (plan, observe) => {
    const output = renderOutput(plan, outputParts(plan))
    observe("output", output)

    try {
      const errors = segmentErrors(renderSource(plan.lead, plan.source), output, plan.kind)
      observe("errors", errors)
      observe("rejected", errors.length > 0)
    } catch (error) {
      observe("error", String(error))
    }
  },
  // 検査が答えを返したことと、不合格かどうかを比べる。理由の一覧は、食い違ったときに読むために残す。
  check: (_plan, observations: ReadonlyArray<Observation>, expected) => {
    const valueOf = (checkpoint: string) => observations.find((observation) => observation.checkpoint === checkpoint)?.value

    return (
      differs("error", "the check answers without throwing", valueOf("error") ?? null, null) ??
      differs("rejected", "a broken translation fails and a kept one passes", valueOf("rejected"), expected.rejected) ??
      pass
    )
  },
  calibrations: [
    {
      name: "accepting a translation that dropped the code marker",
      law: "a broken translation fails and a kept one passes",
      history: { fixed: "a deleted code marker fails" },
      corrupt: (trace) =>
        trace.map((observation) => (observation.checkpoint === "rejected" ? { ...observation, value: false } : observation))
    },
    {
      name: "accepting a stray marker of 13 characters",
      law: "a broken translation fails and a kept one passes",
      history: { fixed: "a stray marker of 13 characters fails" },
      corrupt: (trace) =>
        trace.map((observation) => (observation.checkpoint === "rejected" ? { ...observation, value: false } : observation))
    },
    {
      name: "rejecting a translation that only reordered the markers",
      law: "a broken translation fails and a kept one passes",
      history: { fixed: "markers kept in another order pass" },
      corrupt: (trace) =>
        trace.map((observation) => (observation.checkpoint === "rejected" ? { ...observation, value: true } : observation))
    }
  ]
})

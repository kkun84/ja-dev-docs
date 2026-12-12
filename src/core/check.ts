/**
 * 断片ごとの検査。モデルの出力は信用できない入力として扱い、構造、リンク、HTML、目印、訳し漏れを見る。
 */
import type { Nodes } from "mdast"
import { HTML_TAG, parseMarkdown } from "./markdown.ts"
import { sortedTokenIds } from "./mask.ts"
import type { SegmentKind } from "./segment.ts"
import { capture } from "./text.ts"

/** 断片の訳を採らない理由。 */
export type SegmentError =
  | "missing"
  | "newline"
  | "placeholder"
  | "broken placeholder"
  | "html tag"
  | "block structure"
  | "table pipe"
  | "new link"
  | "untranslated"
  | "page structure"

// 閉じていないタグも数えるため、<の直後の文字で数える。
const TAG_START = /<[A-Za-z/!?]/g
const JAPANESE = /[　-ヿ㐀-鿿＀-￯]/
const UNESCAPED_PIPE = /(?<!\\)\|/g
const URL_ATTRIBUTE = /\b(?:href|src|action|formaction|srcset)\s*=\s*["']?([^"'\s>]+)/gi

const same = (left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean =>
  left.length === right.length && left.every((value, index) => value === right[index])

const count = (text: string, pattern: RegExp): number => text.match(pattern)?.length ?? 0

const tags = (text: string): ReadonlyArray<string> => (text.match(HTML_TAG) ?? []).toSorted()

const childrenOf = (node: Nodes): ReadonlyArray<Nodes> => ("children" in node ? node.children : [])

const markdownTargetOf = (node: Nodes): ReadonlyArray<string> => {
  if (node.type === "link" || node.type === "image" || node.type === "definition") {
    return node.url === "" ? [] : [node.url]
  }

  return []
}

// Markdownのリンク、画像、リンク定義の行き先。翻訳の前に目印に置き換えてある。
const markdownTargets = (node: Nodes): ReadonlyArray<string> => [
  ...markdownTargetOf(node),
  ...childrenOf(node).flatMap((child) => markdownTargets(child))
]

// HTMLの属性(hrefなど)に書かれたURL。目印にはならない。
const htmlTargets = (node: Nodes): ReadonlyArray<string> => [
  ...(node.type === "html" ? [...node.value.matchAll(URL_ATTRIBUTE)].map((match) => capture(match, 1)) : []),
  ...childrenOf(node).flatMap((child) => htmlTargets(child))
]

const blockTypes = (text: string): ReadonlyArray<string> => parseMarkdown(text).children.map((child) => child.type)

// 小文字で始まる語(the、andなど)が3つ以上ある文なのに日本語が無いものは、訳し漏れとみなす。
// 製品名だけの断片(Visual Studio Code 1.147など)は大文字で始まる語なので、英語のままでよい。
// リンクだけの断片(関連ページの題名の一覧など)は、題名を英語のまま残してよい。
const isUntranslated = (source: string, output: string): boolean => {
  const prose = source
    .replaceAll(/\[[^\]]*\]\(⟦\w+⟧\)/g, " ")
    .replaceAll(/⟦[^⟧]*⟧/g, " ")
    .replace(HTML_TAG, " ")

  return count(prose, /\b[a-z][a-z]+\b/g) >= 3 && !JAPANESE.test(output)
}

// 原文では目印に置き換えてあるもの。訳にこれが現れたら、隠していた中身を書いたことになる。
// 行内コード、HTMLコメント、Liquidのタグ、キーボードショートカット、URL。
const HIDDEN_CONTENT: ReadonlyArray<RegExp> = [/`[^`]+`/g, /<!--/g, /\{[{%]/g, /\bkb\([\w.-]+\)/g, /https?:\/\//gi, /<(?:https?|mailto):/gi]

// HTMLの属性に書いたURLは目印にしないので、タグの外だけを数える。タグの中のURLは別の検査(new link)が見る。
const outsideTags = (text: string): string => text.replaceAll(HTML_TAG, "")

const writesHidden = (source: string, output: string): boolean =>
  HIDDEN_CONTENT.some((pattern) => count(outsideTags(output), pattern) > count(outsideTags(source), pattern))

/** 目印の検査で見つかった誤り。 */
interface MarkerFailures {
  /**
   * 目印のIDの集まりが、重複も含めて原文と違うか、隠していた中身を書いた。
   * 目印を消した、増やした、別の目印に変えた、中身をそのまま書いた、のどれか。目印を書き足して元の所に中身を書くと、集まりは変わらない。
   */
  readonly changed: boolean
  /** 目印の形をしていない⟦か⟧が残っている。目印を壊した。 */
  readonly broken: boolean
  /** Markdownのリンク、画像、リンク定義の行き先に、原文に無いものがある。リンク先の目印を変えたか足した。 */
  readonly newTarget: boolean
}

/**
 * 目印についての検査。訳が原文の目印を、消さず、増やさず、変えず、壊さずに持っているかと、
 * Markdownの行き先(目印になっている)が原文にあるものかを見る。
 * `allowed`は原文にある行き先の全部で、HTMLの属性に書かれたURLも含む。原文のHTMLにあるURLへのリンクは足してよいため。
 */
const markerFailures = (source: string, output: string, outputTree: Nodes, allowed: ReadonlySet<string>): MarkerFailures => ({
  changed: !same(sortedTokenIds(source), sortedTokenIds(output)) || writesHidden(source, output),
  broken: /[⟦⟧]/.test(output.replaceAll(/⟦[^⟧\s]{1,12}⟧/g, "")),
  newTarget: markdownTargets(outputTree).some((url) => !allowed.has(url))
})

const htmlChanged = (source: string, output: string): boolean =>
  !same(tags(source), tags(output)) || count(source, TAG_START) !== count(output, TAG_START)

/** 断片の訳を検査し、採らない理由を返す。空なら採ってよい。 */
export const segmentErrors = (source: string, output: string | undefined, kind: SegmentKind = "paragraph"): ReadonlyArray<SegmentError> => {
  if (output === undefined) {
    return ["missing"]
  }

  const sourceTree = parseMarkdown(source)
  const outputTree = parseMarkdown(output)
  const allowed = new Set([...markdownTargets(sourceTree), ...htmlTargets(sourceTree)])
  const markers = markerFailures(source, output, outputTree, allowed)

  const checks: ReadonlyArray<readonly [SegmentError, boolean]> = [
    ["newline", output.includes("\n")],
    ["placeholder", markers.changed],
    ["broken placeholder", markers.broken],
    ["html tag", htmlChanged(source, output)],
    // 断片を単独で構文解析し、ブロックの種類が原文と同じかを見る。訳に「> 」や「1.」が入ると、引用やリストに変わるため。
    ["block structure", kind !== "front" && !same(blockTypes(source), blockTypes(output))],
    ["table pipe", kind === "cell" && count(source, UNESCAPED_PIPE) !== count(output, UNESCAPED_PIPE)],
    // 訳にリンクを足させない。訳のリンク先は、すべて原文にあるもの(目印)でなければならない。
    ["new link", markers.newTarget || htmlTargets(outputTree).some((url) => !allowed.has(url))],
    ["untranslated", isUntranslated(source, output)]
  ]

  return checks.flatMap(([error, failed]) => (failed ? [error] : []))
}

const CJK = String.raw`　-ヿ㐀-鿿＀-￯`
const SPACE_AFTER_CJK = new RegExp(`(?<=[${CJK}]) +(?=\\S)`, "g")
const SPACE_BEFORE_CJK = new RegExp(`(?<=\\S) +(?=[${CJK}])`, "g")

/**
 * 日本語と英数字や記号の間の空白を除く。モデルに指示しても多く入るため、機械的に直す。
 *
 * `keep`に入っている目印(裸のURL)の前後の空白は残す。除くと、自動リンクが後ろの日本語までURLに含めてしまう。
 */
export const tidy = (text: string, keep: ReadonlySet<string> = new Set()): string => {
  let tidied = text.replaceAll(SPACE_AFTER_CJK, "").replaceAll(SPACE_BEFORE_CJK, "")

  for (const id of keep) {
    tidied = tidied
      .replaceAll(new RegExp(`(?<=[^\\s(\\[<])⟦${id}⟧`, "g"), ` ⟦${id}⟧`)
      .replaceAll(new RegExp(`⟦${id}⟧(?=[^\\s)\\]>.,;:!?])`, "g"), `⟦${id}⟧ `)
  }

  return tidied
}

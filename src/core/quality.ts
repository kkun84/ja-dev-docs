/**
 * 構造の検査(check.ts)を通った訳の、中身の検査。数値、文体、訳し落としを見る
 *
 * どれも誤って引っ掛かることがあるので、見つけたら別の訳を試すが、最後まで直らなければその訳を採る。英語のまま残すより読めるため
 */
import type { Segment, SegmentKind } from "./segment.ts"
import { polish, prose } from "./terms.ts"

/** 中身の検査で見つけた問題。`number:30`、`style`、`length`の形 */
type QualityIssue = string

const NUMBER = /\d+(?:[.,:]\d+)*/g
const PLAIN_ENDING = /(?:だ|である|だった|であった|ではない|であろう)[)）」』*_]*。/
// 原文の文字数に対する訳の文字数の比の下限と上限。日本語の訳は原文の0.73倍ほどの文字数になる(docs/translation-method.mdの実測)
const MIN_LENGTH_RATIO = 0.25
const MAX_LENGTH_RATIO = 2.5
// 比を見る原文の長さの下限。短い断片は比のぶれが大きい
const MIN_LENGTH_FOR_RATIO = 80

const numbersOf = (text: string): ReadonlySet<string> =>
  new Set((prose(text).match(NUMBER) ?? []).map((number) => number.replaceAll(/(?<=\d),(?=\d{3}\b)/g, "")))

/** 原文の数値のうち、訳に無いもの。桁区切りのカンマは比べない */
const missingNumbers = (source: string, output: string): ReadonlyArray<string> => {
  const target = numbersOf(output)
  return [...numbersOf(source)].filter((number) => !target.has(number) && !prose(output).includes(number))
}

const lengthOf = (text: string): number => prose(text).replaceAll(/\s+/g, "").length

const badLength = (source: string, output: string): boolean => {
  const sourceLength = lengthOf(source)
  if (sourceLength < MIN_LENGTH_FOR_RATIO) {
    return false
  }
  const ratio = lengthOf(output) / sourceLength
  return ratio < MIN_LENGTH_RATIO || ratio > MAX_LENGTH_RATIO
}

/** 構造の検査を通った訳の、中身の問題。無ければ空 */
export const qualityIssues = (source: string, output: string, kind: SegmentKind = "paragraph"): ReadonlyArray<QualityIssue> => [
  ...missingNumbers(source, output).map((number) => `number:${number}`),
  ...(kind !== "heading" && (PLAIN_ENDING.test(output) || output.includes("あなた")) ? ["style"] : []),
  ...(badLength(source, output) ? ["length"] : [])
]

/** 訳の、構造の検査を通った訳を、問題の無いものと、中身の問題があるものに分ける */
interface QualitySplit {
  readonly clean: ReadonlyMap<number, string>
  readonly flagged: ReadonlyMap<number, { readonly text: string; readonly issues: ReadonlyArray<QualityIssue> }>
}

export const splitByQuality = (
  segments: ReadonlyArray<Segment>,
  translations: ReadonlyMap<number, string>,
  kinds: ReadonlyMap<number, SegmentKind>
): QualitySplit => {
  const sourceOf = new Map(segments.map((segment) => [segment.id, segment.text]))
  const clean = new Map<number, string>()
  const flagged = new Map<number, { readonly text: string; readonly issues: ReadonlyArray<QualityIssue> }>()
  for (const [id, text] of translations) {
    const issues = qualityIssues(sourceOf.get(id) ?? "", text, kinds.get(id))
    if (issues.length === 0) {
      clean.set(id, text)
    } else {
      flagged.set(id, { text, issues })
    }
  }
  return { clean, flagged }
}

/** 断片ごとの訳の、決まった誤りを直す(terms.tsのpolish) */
export const polishAll = (segments: ReadonlyArray<Segment>, translations: ReadonlyMap<number, string>): ReadonlyMap<number, string> =>
  new Map(
    segments.flatMap((segment) => {
      const text = translations.get(segment.id)
      return text === undefined ? [] : [[segment.id, polish(segment.text, text)] as const]
    })
  )

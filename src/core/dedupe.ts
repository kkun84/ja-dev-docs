/**
 * 同じ文の断片を1つにまとめて訳し、訳を残りの断片に写す
 *
 * 目印のIDは出てくるたびに違うので、目印を隠した中身に戻して比べる。まとめると呼ぶ量が減り、同じ文の訳がページの中でそろう
 */
import { tokenIds, type Masker } from "./mask.ts"
import type { Segment } from "./segment.ts"

/** まとめた断片 */
interface Grouped {
  /** モデルに渡す断片。同じ文のうち最初のもの */
  readonly representatives: ReadonlyArray<Segment>
  /** 代表の訳を、同じ文のすべての断片の訳に広げる */
  readonly expand: (translations: ReadonlyMap<number, string>) => ReadonlyMap<number, string>
  /** 断片の番号から、その断片の代わりに渡す代表の番号 */
  readonly representativeOf: (id: number) => number
}

const keyOf = (masker: Masker, text: string): string => masker.unmask(text, (masked) => `⟦${masked.kind}:${masked.original}⟧`)

// 代表の訳の目印を、同じ位置にある自分の目印に置き換える。同じ中身の目印はどれを使っても戻すと同じになる
const transfer = (representative: Segment, member: Segment, translation: string): string => {
  const from = tokenIds(representative.text)
  const to = tokenIds(member.text)
  const mapping = new Map(from.map((id, index) => [id, to[index] ?? id]))
  return translation.replaceAll(/⟦([^⟧\s]{1,12})⟧/g, (all, id: string) => {
    const mapped = mapping.get(id)
    return mapped === undefined ? all : `⟦${mapped}⟧`
  })
}

/** 断片を、目印を戻した中身が同じものごとにまとめる */
export const groupSegments = (masker: Masker, segments: ReadonlyArray<Segment>): Grouped => {
  const byKey = new Map<string, Segment>()
  const members: Array<readonly [Segment, Segment]> = []
  for (const segment of segments) {
    const key = keyOf(masker, segment.text)
    const representative = byKey.get(key)
    if (representative === undefined) {
      byKey.set(key, segment)
    } else {
      members.push([segment, representative])
    }
  }
  const representativeIds = new Map(members.map(([member, representative]) => [member.id, representative.id]))
  return {
    representatives: [...byKey.values()],
    representativeOf: (id) => representativeIds.get(id) ?? id,
    expand: (translations) => {
      const expanded = new Map(translations)
      for (const [member, representative] of members) {
        const translation = translations.get(representative.id)
        if (translation !== undefined) {
          expanded.set(member.id, transfer(representative, member, translation))
        }
      }
      return expanded
    }
  }
}

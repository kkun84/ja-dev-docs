import { describe, expect, it } from "vitest"
import { groupSegments } from "./dedupe.ts"
import { Masker } from "./mask.ts"

describe("groupSegments", () => {
  it("目印を戻した中身が同じ断片をまとめ、代表の訳を目印を付け替えて写す", () => {
    const masker = new Masker("seed")
    const first = `Run ${masker.put("code", "`a`")} now.`
    const second = `Run ${masker.put("code", "`a`")} now.`
    const other = `Run ${masker.put("code", "`b`")} now.`
    const segments = [
      { id: 1, text: first },
      { id: 2, text: second },
      { id: 3, text: other }
    ]
    const grouped = groupSegments(masker, segments)
    const firstId = /⟦(\w+)⟧/.exec(first)?.[1] ?? ""
    const secondId = /⟦(\w+)⟧/.exec(second)?.[1] ?? ""

    expect(grouped.representatives.map((segment) => segment.id)).toStrictEqual([1, 3])
    expect(grouped.representativeOf(2)).toBe(1)
    expect(grouped.representativeOf(3)).toBe(3)
    expect(
      grouped.expand(
        new Map([
          [1, `今すぐ⟦${firstId}⟧を実行します。`],
          [3, "訳"]
        ])
      )
    ).toStrictEqual(
      new Map([
        [1, `今すぐ⟦${firstId}⟧を実行します。`],
        [3, "訳"],
        [2, `今すぐ⟦${secondId}⟧を実行します。`]
      ])
    )
  })

  it("代表の訳が無ければ、同じ文の断片の訳も無い。原文に無い目印はそのまま残す", () => {
    const masker = new Masker("seed")
    const grouped = groupSegments(masker, [
      { id: 1, text: "Same." },
      { id: 2, text: "Same." }
    ])

    expect(grouped.expand(new Map())).toStrictEqual(new Map())
    expect(grouped.expand(new Map([[1, "⟦ZZZZ⟧同じ"]]))).toStrictEqual(
      new Map([
        [1, "⟦ZZZZ⟧同じ"],
        [2, "⟦ZZZZ⟧同じ"]
      ])
    )
  })
})

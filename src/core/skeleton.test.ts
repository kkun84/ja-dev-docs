import { describe, expect, it } from "vitest"
import { sameSkeleton, skeletonOf } from "./skeleton.ts"

describe("skeletonOf", () => {
  it("文の中身が違っても、構造が同じなら同じ指紋になる", () => {
    const source = "# Title\n\nSee [docs](https://a.example) and ![logo](i.png).\n\n- one\n- two\n\n```ts\nx\n```\n"
    const translated = "# 題名\n\n[資料](https://a.example)と![ロゴ](i.png)を見ます。\n\n- 一\n- 二\n\n```ts\nx\n```\n"

    expect(sameSkeleton(skeletonOf(source), skeletonOf(translated))).toBe(true)
  })

  it("見出しの深さ、リンク先、リストの項目数、コードの中身、表の列数の違いを見分ける", () => {
    const base = skeletonOf("## A\n\n[x](https://a.example)\n\n- a\n- b\n\n```\ncode\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |\n")

    const variants = [
      "### A\n\n[x](https://a.example)\n\n- a\n- b\n\n```\ncode\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |\n",
      "## A\n\n[x](https://b.example)\n\n- a\n- b\n\n```\ncode\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |\n",
      "## A\n\n[x](https://a.example)\n\n- a\n\n```\ncode\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |\n",
      "## A\n\n[x](https://a.example)\n\n- a\n- b\n\n```\nother\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |\n",
      "## A\n\n[x](https://a.example)\n\n- a\n- b\n\n```\ncode\n```\n\n| a |\n| - |\n| 1 |\n"
    ]

    for (const variant of variants) {
      expect(sameSkeleton(base, skeletonOf(variant))).toBe(false)
    }
  })

  it("段落の中のリンクは順序を問わず、行き先の組と段落の境は見分ける", () => {
    const source = skeletonOf("Go to [Updates](https://a.example/updates) on [site](https://a.example).\n")

    expect(sameSkeleton(source, skeletonOf("[site](https://a.example)の[Updates](https://a.example/updates)へ。\n"))).toBe(true)
    expect(sameSkeleton(source, skeletonOf("[site](https://a.example)の[Updates](https://b.example/updates)へ。\n"))).toBe(false)
    expect(sameSkeleton(source, skeletonOf("[site](https://a.example)の\n\n[Updates](https://a.example/updates)へ。\n"))).toBe(false)
    expect(
      sameSkeleton(
        skeletonOf("[a](https://a.example)\n\n[b](https://b.example)\n"),
        skeletonOf("[b](https://b.example)\n\n[a](https://a.example)\n")
      )
    ).toBe(false)
  })

  it("HTMLはタグだけを見て、タグの間の文は見ない", () => {
    expect(sameSkeleton(skeletonOf("<div>\nHello\n</div>\n"), skeletonOf("<div>\nこんにちは\n</div>\n"))).toBe(true)
    expect(sameSkeleton(skeletonOf("<div>\nHello\n</div>\n"), skeletonOf("<section>\nHello\n</section>\n"))).toBe(false)
  })
})

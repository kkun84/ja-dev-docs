import { describe, expect, it } from "vitest"
import { parseLiquid } from "./liquid-syntax.ts"

const kinds = (input: string, blocks: ReadonlyArray<string> = []): ReadonlyArray<string> =>
  parseLiquid(input, blocks).nodes.map((node) => (node.kind === "text" || node.kind === "raw" ? `${node.kind}:${node.text}` : node.kind))

describe("parseLiquid", () => {
  it("閉じていないタグ、名前の無いタグは文字にする", () => {
    expect(kinds("a {% data x")).toStrictEqual(["text:a {% data x"])
    expect(kinds("a {% %} b {{ x")).toStrictEqual(["text:a {% %} b {{ x"])
  })

  it("閉じていないrawは文字にし、閉じたrawの中は解析しない", () => {
    expect(kinds("{% raw %}{{ x }}")).toStrictEqual(["text:", "text:{% raw %}", "text:", "output", "text:"])
    expect(kinds("{% raw %} {% if %} {% endraw %}")).toStrictEqual(["text:", "tag", "raw: {% if %} ", "tag", "text:"])
  })

  it("{%-と-%}は、前後の文字の空白を除く", () => {
    expect(kinds("a \n{%- data x -%}\n b")).toStrictEqual(["text:a", "tag", "text:b"])
  })

  it("囲みのタグを枝ごとに分け、閉じていない囲みは開始タグを文字にする", () => {
    const [, block] = parseLiquid("{% mac %}A{% endmac %}", ["mac"]).nodes

    expect(block).toMatchObject({ kind: "block", name: "mac", begin: 0, openEnd: 9, closeBegin: 10, end: 22 })
    expect(kinds("{% if x %}A{% else %}B", [])).toStrictEqual(["text:", "text:{% if x %}", "text:A", "text:{% else %}", "text:B"])
  })
})

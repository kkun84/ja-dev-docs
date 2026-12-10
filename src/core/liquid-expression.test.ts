import { describe, expect, it } from "vitest"
import { evaluateCondition, evaluateValue, iterationOf, outputText, property, UNRESOLVED, type Scope } from "./liquid-expression.ts"

const variables: ReadonlyMap<string, unknown> = new Map<string, unknown>([
  ["items", ["a", "b", "c"]],
  ["record", { name: "Go", tags: ["x"], nested: { deep: 1 } }],
  ["text", "Hello"],
  ["zero", 0],
  ["nothing", null],
  ["tables", { dataPath: ["tables"] }]
])

const files: ReadonlyMap<string, unknown> = new Map<string, unknown>([["tables/langs", ["Go", "Rust"]]])

const scope: Scope = {
  variable: (name) => (variables.has(name) ? variables.get(name) : UNRESOLVED),
  data: (path) => files.get(path.dataPath.join("/")) ?? UNRESOLVED,
  render: (text) => text.replace("{{ x }}", "X")
}

const value = (source: string): unknown => evaluateValue(source, scope)
const condition = (source: string): unknown => evaluateCondition(source, scope)

describe("evaluateValue", () => {
  it("文字列、数、範囲、真偽とnil", () => {
    expect(value("'single'")).toBe("single")
    expect(value("-1.5")).toBe(-1.5)
    expect(value("(1..3)")).toStrictEqual([1, 2, 3])
    expect(value("(3..1)")).toStrictEqual([])
    expect(value("true")).toBe(true)
    expect(value("nil")).toBeNull()
  })

  it("変数のパスと添字", () => {
    expect(value("record.name")).toBe("Go")
    expect(value("record['nested'].deep")).toBe(1)
    expect(value("items[1]")).toBe("b")
    expect(value("items.last")).toBe("c")
    expect(value("items.size")).toBe(3)
    expect(value("text.size")).toBe(5)
    expect(value("record.size")).toBe(3)
    expect(value("record.missing")).toBeUndefined()
    expect(value("zero.size")).toBeUndefined()
    expect(value("items.first.size")).toBe(1)
  })

  it("原文のデータのパスは、使うときにファイルの値にする", () => {
    expect(value("tables.langs")).toStrictEqual(["Go", "Rust"])
    expect(evaluateValue("tables.langs", scope, true)).toStrictEqual({ dataPath: ["tables", "langs"] })
    expect(value("tables[0]")).toBe(UNRESOLVED)
    expect(value("tables[record]")).toBe(UNRESOLVED)
  })

  it("絞り込み", () => {
    expect(value("items | first")).toBe("a")
    expect(value("text | first")).toBeUndefined()
    expect(value("text | last")).toBeUndefined()
    expect(value("items | join")).toBe("a b c")
    expect(value("text | join: ','")).toBe("Hello")
    expect(value("record | size")).toBe(3)
    expect(value("zero | size")).toBe(0)
    expect(value("nothing | default: 'd'")).toBe("d")
    expect(value("'' | default: 'd'")).toBe("d")
    expect(value("text | default: 'd'")).toBe("Hello")
    expect(value("'{{ x }}' | render_liquid")).toBe("X")
    expect(value("zero | render_liquid")).toBe(0)
    expect(value("zero | upcase")).toBe("0")
    expect(value("tables.langs | join: '/'")).toBe("Go/Rust")
  })

  it("決められない式", () => {
    expect(value("unknown")).toBe(UNRESOLVED)
    expect(value("text | unknown_filter")).toBe(UNRESOLVED)
    expect(value("text | split: unknown")).toBe(UNRESOLVED)
    expect(value("tables.none | size")).toBe(UNRESOLVED)
    expect(value("text extra")).toBe(UNRESOLVED)
    expect(value("")).toBe(UNRESOLVED)
    expect(value("@")).toBe(UNRESOLVED)
    expect(value(",")).toBe(UNRESOLVED)
    expect(value("(1..x)")).toBe(UNRESOLVED)
    expect(value("(1 2)")).toBe(UNRESOLVED)
    expect(value("record.'name'")).toBe(UNRESOLVED)
    expect(value("items[1")).toBe(UNRESOLVED)
  })
})

describe("evaluateCondition", () => {
  it("比較", () => {
    expect(condition("text == 'Hello'")).toBe(true)
    expect(condition("nothing == record.missing")).toBe(true)
    expect(condition("record.missing == nothing")).toBe(true)
    expect(condition("text != 'Hello'")).toBe(false)
    expect(condition("text <> 'Bye'")).toBe(true)
    expect(condition("items contains 'b'")).toBe(true)
    expect(condition("zero contains 'b'")).toBe(false)
    expect(condition("1 < 2")).toBe(true)
    expect(condition("'b' > 'a'")).toBe(true)
    expect(condition("2 <= 2")).toBe(true)
    expect(condition("1 >= 2")).toBe(false)
    expect(condition("1 < 'a'")).toBe(false)
    expect(condition("items == empty")).toBe(false)
    expect(condition("empty == ''")).toBe(true)
    expect(condition("text != blank")).toBe(true)
  })

  it("真偽は、falseとnilだけが偽で、andとorは右から結合する", () => {
    expect(condition("zero")).toBe(true)
    expect(condition("nothing")).toBe(false)
    expect(condition("false or true and false")).toBe(false)
    expect(condition("true or false and false")).toBe(true)
  })

  it("決められない条件", () => {
    expect(condition("unknown")).toBe(UNRESOLVED)
    expect(condition("text == unknown")).toBe(UNRESOLVED)
    expect(condition("true xor false")).toBe(UNRESOLVED)
    expect(condition("@")).toBe(UNRESOLVED)
  })
})

describe("値の扱い", () => {
  it("並べる値の列にする", () => {
    expect(iterationOf({ a: 1 })).toStrictEqual([["a", 1]])
    expect(iterationOf("x")).toStrictEqual(["x"])
    expect(iterationOf("")).toStrictEqual([])
    expect(iterationOf(null)).toStrictEqual([])
  })

  it("出力の文字列にする", () => {
    expect(outputText(["a", 1, true, null])).toBe("a1true")
    expect(outputText(variables.get("missing"))).toBe("")
    expect(outputText({ a: 1 })).toBe("")
  })

  it("原文のデータのパスは、文字列と数のキーで伸ばす", () => {
    expect(property({ dataPath: ["a"] }, 2)).toStrictEqual({ dataPath: ["a", "2"] })
    expect(property({ dataPath: ["a"] }, null)).toBe(UNRESOLVED)
  })
})

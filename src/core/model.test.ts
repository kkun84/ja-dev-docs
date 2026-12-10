import { describe, expect, it } from "vitest"
import { dailyLimit, DEFAULT_CHAIN, freeAt, modelLabel, mostCommon, parseSpec, PLAMO_CHAIN } from "./model.ts"

describe("モデルの指定", () => {
  it("モデルのIDと推論の量に分ける", () => {
    expect(parseSpec("gemini-3.8-flash@low")).toStrictEqual({ model: "gemini-3.8-flash", level: "low" })
    expect(parseSpec("gemini-3.5-flash-lite")).toStrictEqual({ model: "gemini-3.5-flash-lite", level: undefined })
  })

  it("既定の順のモデルには、すべて1日の上限がある", () => {
    for (const spec of DEFAULT_CHAIN) {
      expect(dailyLimit(parseSpec(spec).model)).toBeGreaterThan(0)
    }
  })

  it("上限を決めていないモデルは呼ばない", () => {
    expect(dailyLimit("unknown-model")).toBe(0)
  })

  it("読者に見せる名前にする", () => {
    expect(modelLabel("gemini-3.5-flash-lite")).toBe("Gemini 3.5 Flash-Lite")
    expect(modelLabel("unknown-model")).toBe("unknown-model")
  })
})

describe("freeAt", () => {
  it("PLaMoの無償版は、日本時間の2027-01-31の終わりまで使い、期限の無いモデルはいつでも使う", () => {
    expect(freeAt("plamo-3.0-translate-trial", Date.UTC(2027, 0, 31, 14, 59))).toBe(true)
    expect(freeAt("plamo-3.0-translate-trial", Date.UTC(2027, 0, 31, 15))).toBe(false)
    expect(freeAt("gemini-3.5-flash-lite@low", Date.UTC(2030, 0, 1))).toBe(true)
  })

  it("PLaMoの訳す順のモデルにも1日の上限がある", () => {
    for (const spec of PLAMO_CHAIN) {
      expect(dailyLimit(parseSpec(spec).model)).toBeGreaterThan(0)
    }
  })
})

describe("mostCommon", () => {
  it("いちばん多い値を返し、同数なら先に出てきたものを返す", () => {
    expect(mostCommon(["a", "b", "b"])).toBe("b")
    expect(mostCommon(["a", "b"])).toBe("a")
    expect(mostCommon([])).toBeUndefined()
  })
})

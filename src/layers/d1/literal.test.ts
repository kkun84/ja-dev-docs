import { describe, expect, it } from "vitest"
import { inlineParams, sqlLiteral } from "./literal.ts"

describe("SQLに埋め込むリテラル", () => {
  it("値をSQLのリテラルにするとき、引用符をエスケープする", () => {
    expect(sqlLiteral("a'b")).toBe("'a''b'")
    expect(sqlLiteral(3)).toBe("3")
    expect(sqlLiteral(null)).toBe("NULL")
    expect(sqlLiteral(Number.NaN)).toBe("'NaN'")
  })

  it("番号の付いた場所に、値のリテラルを埋め込む", () => {
    expect(inlineParams("UPDATE t SET a = ?2, b = ?2 WHERE page = ?1 AND c = ?3", ["x'; DROP TABLE t; --", 5])).toBe(
      "UPDATE t SET a = 5, b = 5 WHERE page = 'x''; DROP TABLE t; --' AND c = NULL"
    )
  })
})

import { describe, expect, it } from "vitest"
import {
  hasLiquid,
  replaceVariables,
  unresolvedVariables,
  variableFile,
  variableFilePath,
  variablePaths,
  variableResolver
} from "./variables.ts"

describe("変数のパス", () => {
  it("原文に出てくる変数を、出てきた順に返す", () => {
    expect(
      variablePaths("{% data variables.product.prodname_copilot %} and {%- data variables.copilot.cca -%} {% data reusables.a.b %}")
    ).toStrictEqual(["product.prodname_copilot", "copilot.cca"])
  })

  it("パスの先頭がファイルの名前になる", () => {
    expect(variableFile("product.prodname_copilot")).toBe("product")
    expect(variableFilePath("product")).toBe("data/variables/product.yml")
  })
})

describe("variableResolver", () => {
  const resolve = variableResolver(
    new Map<string, string | undefined>([
      [
        "product",
        "prodname_copilot: GitHub Copilot\nnested:\n  name: Nested\nversioned: '{% ifversion ghes %}A{% else %}B{% endif %}'\ncount: 3\n"
      ],
      ["broken", "a: [unclosed"],
      ["missing", undefined]
    ])
  )

  it("ファイルの中の値を引く", () => {
    expect(resolve("product.prodname_copilot")).toBe("GitHub Copilot")
    expect(resolve("product.nested.name")).toBe("Nested")
  })

  it("Liquidを含む値、文字列でない値、無い値は決めない", () => {
    expect(resolve("product.versioned")).toBeUndefined()
    expect(resolve("product.count")).toBeUndefined()
    expect(resolve("product.nested")).toBeUndefined()
    expect(resolve("product.unknown.deep")).toBeUndefined()
    expect(resolve("broken.a")).toBeUndefined()
    expect(resolve("missing.a")).toBeUndefined()
    expect(resolve("never-fetched.a")).toBeUndefined()
  })
})

describe("variableResolver: 展開した値", () => {
  const files = new Map<string, string | undefined>([
    [
      "product",
      "github: GitHub\nprodname: '{% ifversion fpt %}{% data variables.product.github %} Pro{% endif %}'\nloop: '{% data variables.product.loop %}'\n"
    ],
    ["copilot", "plan: 'Plan {% data variables.product.unknown %}'\nlater: '{% data variables.product.prodname %}!'\n"]
  ])

  const resolve = variableResolver(
    files,
    new Map([
      ["product.prodname", "{% data variables.product.github %} Pro"],
      ["product.loop", "{% data variables.product.loop %}"],
      ["copilot.later", "{% data variables.product.prodname %}!"]
    ])
  )

  it("Liquidを含む値は展開した値を使い、中の変数も値にする", () => {
    expect(resolve("product.prodname")).toBe("GitHub Pro")
    expect(resolve("copilot.later")).toBe("GitHub Pro!")
  })

  it("値を決められない変数を含む値と、展開した値の無い値は決めない", () => {
    expect(resolve("product.loop")).toBeUndefined()
    expect(resolve("copilot.plan")).toBeUndefined()
  })

  it("値を決められない変数を、重ねずに返す", () => {
    expect(
      unresolvedVariables(
        "{% data variables.copilot.plan %} {% data variables.product.github %} {% data variables.copilot.plan %}",
        resolve
      )
    ).toStrictEqual(["copilot.plan"])
  })

  it("Liquidのタグか出力があるかを判定する", () => {
    expect(hasLiquid("a {{ b }}")).toBe(true)
    expect(hasLiquid("a {% b %}")).toBe(true)
    expect(hasLiquid("plain")).toBe(false)
  })
})

describe("replaceVariables", () => {
  const resolve = (path: string) => (path === "product.github" ? "GitHub" : undefined)

  it("変数を値にし、ほかのLiquidのタグは除いて、空白を詰める", () => {
    expect(replaceVariables("About {% data variables.product.github %} {% ifversion ghes %}Server{% endif %}  plans", resolve)).toBe(
      "About GitHub Server plans"
    )
  })

  it("値が分からない変数は除く", () => {
    expect(replaceVariables("{%- data variables.product.unknown -%} Copilot", resolve)).toBe("Copilot")
  })
})

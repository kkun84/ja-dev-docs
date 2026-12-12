import { describe, expect, it } from "vitest"
import { importsOf, packageOf, violations, zoneOf } from "./rule.ts"

const messages = (path: string, source: string): ReadonlyArray<string> => violations(path, source).map((found) => found.message)

describe("importsOf", () => {
  it("import文、型だけのimport、export ... from、import()、複数行のimportを拾う", () => {
    const source = [
      'import { Effect } from "effect"',
      'import type { Root } from "mdast"',
      'export { x } from "./x.ts"',
      'const m = await import("shiki")',
      "import {",
      "  a,",
      "  b",
      '} from "lodash"',
      'import "side-effect"'
    ].join("\n")

    expect(importsOf(source).map(({ specifier, typeOnly }) => [specifier, typeOnly])).toStrictEqual([
      ["effect", false],
      ["mdast", true],
      ["./x.ts", false],
      ["lodash", false],
      ["side-effect", false],
      ["shiki", false]
    ])
  })
})

describe("packageOf", () => {
  it("サブパスとスコープを外してパッケージの名前にし、相対パスは対象外にする", () => {
    expect(packageOf("effect/ui/html")).toBe("effect")
    expect(packageOf("@tanstack/oracles/x")).toBe("@tanstack/oracles")
    expect(packageOf("./links.ts")).toBeUndefined()
  })
})

describe("violations", () => {
  it("機能核は、許可リストのパッケージと、構文木の型だけを読み込める", () => {
    expect(
      messages("src/core/a.ts", 'import { Effect } from "effect"\nimport type { Root } from "mdast"\nimport { x } from "./b.ts"')
    ).toStrictEqual([])
    expect(messages("src/core/a.ts", 'import { chunk } from "lodash"')).toHaveLength(1)
    expect(messages("src/core/a.ts", 'import { visit } from "mdast"')[0]).toContain("型だけなら")
  })

  it("Workerの中で動く層と画面の部品は、effectだけを読み込める", () => {
    expect(messages("src/layers/http/a.ts", 'import { HttpClient } from "effect/unstable/http"')).toStrictEqual([])
    expect(messages("src/entrypoints/worker/a.ts", 'import { parse } from "yaml"')).toHaveLength(1)
    expect(messages("site/a.ts", 'import type { Element } from "hast"')).toStrictEqual([])
    expect(messages("site/a.ts", 'import { codeToHtml } from "shiki"')).toHaveLength(1)
  })

  it("殻とテストには許可リストが無い", () => {
    expect(zoneOf("src/layers/node/a.ts")).toBeUndefined()
    expect(zoneOf("src/entrypoints/site/a.ts")).toBeUndefined()
    expect(zoneOf("src/core/a.test.ts")).toBeUndefined()
    expect(messages("src/core/a.test.ts", 'import * as fc from "fast-check"')).toStrictEqual([])
    expect(messages("src/layers/d1/a.tear.ts", 'import { test } from "@anomaly/tear/mbt"')).toStrictEqual([])
  })
})

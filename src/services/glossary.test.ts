import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { testLayer } from "../layers/test/index.ts"
import { StoreFailed } from "./errors.ts"
import { loadGlossary } from "./glossary.ts"

const load = (glossary: string, host = "code.visualstudio.com") => loadGlossary(host).pipe(Effect.provide(testLayer({ glossary })))

describe("loadGlossary", () => {
  it.effect("原文のサイトの用語集を返す", () =>
    Effect.gen(function* () {
      const yaml = "code.visualstudio.com:\n  product.name: VS Code\ndocs.github.com:\n  product.github: GitHub\n"

      expect(yield* load(yaml)).toStrictEqual({ "product.name": "VS Code" })
      expect(yield* load(yaml, "docs.github.com")).toStrictEqual({ "product.github": "GitHub" })
    })
  )

  it.effect("そのサイトの用語集が無いか、ファイルが空なら、空の表にする", () =>
    Effect.gen(function* () {
      expect(yield* load("docs.github.com: {}\n")).toStrictEqual({})
      expect(yield* load("")).toStrictEqual({})
    })
  )

  it.effect("YAMLとして読めなければ、StoreFailedで失敗する", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(load("code.visualstudio.com: [\n"))

      expect(error).toBeInstanceOf(StoreFailed)
      expect(error).toMatchObject({ path: "data/glossary.yml" })
    })
  )

  it.effect("決まった形でなければ、StoreFailedで失敗する", () =>
    Effect.gen(function* () {
      expect(yield* Effect.flip(load("code.visualstudio.com:\n  product.name: 1\n"))).toBeInstanceOf(StoreFailed)
      expect(yield* Effect.flip(load("- a\n- b\n"))).toBeInstanceOf(StoreFailed)
    })
  )
})

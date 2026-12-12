import { describe, expect, it } from "@effect/vitest"
import { Cause, Effect, Exit, Option, Schema } from "effect"
import { NavTreeSchema, type NavItem } from "../core/nav.ts"
import { encodeRecord, type TranslationRecord } from "../core/record.ts"
import { testLayer, TestRecorder, type TestOptions } from "../layers/test/index.ts"
import { SourceNotFound, SourceUnavailable } from "./errors.ts"
import { refreshNavs } from "./nav.ts"

const record: TranslationRecord = {
  url: "https://code.visualstudio.com/docs/editing/codebasics",
  repo: "microsoft/vscode-docs",
  file: "docs/editing/codebasics.md",
  translatedAt: "2026-01-02T03:04:05.000Z",
  model: "gemini-3.5-flash-lite",
  chain: ["gemini-3.5-flash-lite"],
  segments: 1,
  segmentsByModel: { "gemini-3.5-flash-lite": 1 },
  untranslated: [],
  headings: []
}

const stored = (...pages: ReadonlyArray<string>) => pages.map((page) => ({ page, markdown: "# 題名\n", record: encodeRecord(record) }))

const VSCODE_TOC = "microsoft/vscode-docs:docs/toc.json"

const toc = JSON.stringify([
  {
    name: "Editor",
    topics: [
      ["Overview", "/docs/editing/overview"],
      ["", "", { name: "Write code", topics: [["Basic Editing", "/docs/editing/codebasics"]] }],
      ["Blog", "https://code.visualstudio.com/blogs"]
    ]
  }
])

const github = (path: string, front: string) => ({ [`github/docs:content/${path}/index.md`]: `---\n${front}\n---\n\n本文\n` })

const refresh = (options: TestOptions) =>
  Effect.gen(function* () {
    const names = yield* refreshNavs()
    const { navs } = yield* (yield* TestRecorder).read

    const decoded = yield* Effect.forEach([...navs], ([name, json]) =>
      Schema.decodeEffect(Schema.fromJsonString(NavTreeSchema))(json).pipe(Effect.map((tree) => [name, tree] as const))
    )

    return { names, navs: new Map(decoded) }
  }).pipe(Effect.provide(testLayer(options)))

// ナビゲーションの題名だけを、入れ子のまま並べたもの。
type TitleTree = ReadonlyArray<readonly [string, TitleTree]>

const failureOf = <A, E>(exit: Exit.Exit<A, E>) =>
  Exit.isFailure(exit) ? Option.getOrUndefined(Cause.findErrorOption(exit.cause)) : undefined

describe("refreshNavs", () => {
  it.effect("VS Codeのページを訳していれば、toc.jsonの節と項目をそのまま並べたナビゲーションを書く", () =>
    Effect.gen(function* () {
      const { names, navs } = yield* refresh({
        stored: stored("code.visualstudio.com/docs/editing/codebasics"),
        files: { [VSCODE_TOC]: toc }
      })

      expect(names).toStrictEqual(["code.visualstudio.com"])
      expect(navs.get("code.visualstudio.com")).toStrictEqual({
        title: "ドキュメント",
        page: "code.visualstudio.com/docs",
        items: [
          {
            title: "Editor",
            page: undefined,
            url: undefined,
            children: [
              { title: "Overview", page: "code.visualstudio.com/docs/editing/overview", url: undefined, children: [] },
              {
                title: "Write code",
                page: undefined,
                url: undefined,
                children: [{ title: "Basic Editing", page: "code.visualstudio.com/docs/editing/codebasics", url: undefined, children: [] }]
              },
              { title: "Blog", page: undefined, url: "https://code.visualstudio.com/blogs", children: [] }
            ]
          }
        ]
      })
    })
  )

  it.effect("GitHub Docsは製品ごとに、index.mdのchildrenをたどり、題名の変数を展開する", () =>
    Effect.gen(function* () {
      const { names, navs } = yield* refresh({
        stored: stored("docs.github.com/en/get-started/learning-about-github/access-permissions-on-github"),
        files: {
          ...github(
            "get-started",
            "title: Get started with {% data variables.product.github %}\nchildren:\n  - /learning-about-github\n  - /missing"
          ),
          ...github(
            "get-started/learning-about-github",
            "title: Learning about GitHub\nshortTitle: Learning\nchildren:\n  - /access-permissions-on-github"
          ),
          "github/docs:content/get-started/learning-about-github/access-permissions-on-github.md": "---\ntitle: Access permissions\n---\n",
          "github/docs:data/variables/product.yml": "github: GitHub\n"
        }
      })

      expect(names).toStrictEqual(["docs.github.com/en/get-started"])
      expect(navs.get("docs.github.com/en/get-started")).toStrictEqual({
        title: "Get started with GitHub",
        page: "docs.github.com/en/get-started",
        items: [
          {
            title: "Learning",
            page: "docs.github.com/en/get-started/learning-about-github",
            url: undefined,
            children: [
              {
                title: "Access permissions",
                page: "docs.github.com/en/get-started/learning-about-github/access-permissions-on-github",
                url: undefined,
                children: []
              }
            ]
          }
        ]
      })
    })
  )

  it.effect("GitHub Docsは、題名の無いページは場所を題名にし、決めた深さより下はたどらない", () =>
    Effect.gen(function* () {
      const { navs } = yield* refresh({
        stored: stored("docs.github.com/en/get-started/a"),
        files: {
          ...github("get-started", "title: Get started\nchildren:\n  - /a"),
          ...github("get-started/a", "children:\n  - /b"),
          ...github("get-started/a/b", "title: B\nchildren:\n  - /c"),
          ...github("get-started/a/b/c", "title: C\nchildren:\n  - /d"),
          ...github("get-started/a/b/c/d", "title: D")
        }
      })

      const titles = (items: ReadonlyArray<NavItem>): TitleTree => items.map((item) => [item.title, titles(item.children)])

      expect(titles(navs.get("docs.github.com/en/get-started")?.items ?? [])).toStrictEqual([["get-started/a", [["B", [["C", []]]]]]])
    })
  )

  it.effect("ナビゲーションの無いページ(リリースノート)しか訳していなければ、何も書かない", () =>
    Effect.gen(function* () {
      const { names, navs } = yield* refresh({ stored: stored("code.visualstudio.com/updates/v1_100") })

      expect(names).toStrictEqual([])
      expect(navs.size).toBe(0)
    })
  )

  it.effect("toc.jsonが無ければ、見つからないとして失敗する", () =>
    Effect.gen(function* () {
      const exit = yield* Effect.exit(refresh({ stored: stored("code.visualstudio.com/docs/editing/codebasics") }))

      expect(failureOf(exit)).toBeInstanceOf(SourceNotFound)
    })
  )

  it.effect("toc.jsonが決まった形でなければ、読めないとして失敗する", () =>
    Effect.gen(function* () {
      const exit = yield* Effect.exit(
        refresh({ stored: stored("code.visualstudio.com/docs/editing/codebasics"), files: { [VSCODE_TOC]: '{"not":"a list"}' } })
      )

      expect(failureOf(exit)).toBeInstanceOf(SourceUnavailable)
    })
  )

  it.effect("GitHub Docsの製品のindex.mdが無ければ、見つからないとして失敗する", () =>
    Effect.gen(function* () {
      const exit = yield* Effect.exit(refresh({ stored: stored("docs.github.com/en/copilot/overview") }))

      expect(failureOf(exit)).toBeInstanceOf(SourceNotFound)
      expect(failureOf(exit)).toMatchObject({ page: "docs.github.com/en/copilot" })
    })
  )
})

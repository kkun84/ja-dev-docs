import { describe, expect, it } from "@effect/vitest"
import { Cause, Effect, Exit, Option } from "effect"
import { TestClock } from "effect/testing"
import type { ModelOutput } from "../core/gemini.ts"
import { DEFAULT_CHAIN } from "../core/model.ts"
import { decodeRecord } from "../core/record.ts"
import type { Segment } from "../core/segment.ts"
import { parsePageUrl } from "../core/source.ts"
import { fakeTranslation, TestRecorder, testLayer, type TestOptions } from "../layers/test/index.ts"
import { ModelRequestFailed, PageNotPublishable, QuotaExceeded, SourceNotFound, SourceUnavailable, StoreFailed } from "./errors.ts"
import { translatePage } from "./translate-page.ts"

const NOW = Date.UTC(2026, 0, 2, 3, 4, 5)
const VSCODE = "microsoft/vscode-docs"
const GITHUB = "github/docs"
const MERMAID = "mermaid-js/mermaid"

const run = (url: string, options: TestOptions, chain: ReadonlyArray<string> = DEFAULT_CHAIN) =>
  Effect.gen(function* () {
    yield* TestClock.setTime(NOW)
    const ref = parsePageUrl(url)
    const exit = yield* Effect.exit(ref === undefined ? Effect.die("unsupported URL in the test") : translatePage(ref, chain))

    return { exit, record: yield* (yield* TestRecorder).read }
  }).pipe(Effect.provide(testLayer(options)))

const failureOf = <A, E>(exit: Exit.Exit<A, E>): E | undefined =>
  Exit.isFailure(exit) ? Option.getOrUndefined(Cause.findErrorOption(exit.cause)) : undefined

const constant =
  (text: string) =>
  (_spec: string, segments: ReadonlyArray<Segment>): Effect.Effect<ModelOutput> =>
    Effect.succeed({ translations: new Map(segments.map((segment) => [segment.id, text])), finishReason: "STOP" })

describe("translatePage: VS Codeのページ", () => {
  const files = {
    [`${VSCODE}:docs/editing/basics.md`]:
      "---\nMetaDescription: Learn the basics.\n---\n# Basic editing\n\nPress kb(editor.action.copy) to copy `feature(copy)`.\n",
    [`${VSCODE}:build/keybindings/doc.keybindings.win.json`]: JSON.stringify([{ key: "ctrl+c", command: "editor.action.copy" }]),
    [`${VSCODE}:build/keybindings/doc.keybindings.osx.json`]: JSON.stringify([{ key: "cmd+c", command: "editor.action.copy" }]),
    [`${VSCODE}:build/keybindings/doc.keybindings.linux.json`]: JSON.stringify([{ key: "ctrl+shift+c", command: "editor.action.copy" }]),
    [`${VSCODE}:build/feature-lifecycle.json`]: JSON.stringify({ features: { copy: { label: "Copy", state: "preview" } } })
  }

  it.effect("訳文と記録を、ホスト、パス、モデルの場所に書く", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run("https://code.visualstudio.com/docs/editing/basics", { files })
      const written = record.written.get("code.visualstudio.com/docs/editing/basics/gemini-3.5-flash-lite")

      expect(exit).toStrictEqual(
        Exit.succeed({
          url: "https://code.visualstudio.com/docs/editing/basics",
          model: "gemini-3.5-flash-lite",
          segments: 3,
          segmentsByModel: { "gemini-3.5-flash-lite": 3 },
          untranslated: 0
        })
      )
      expect(written?.markdown).toBe(
        '---\nMetaDescription: "訳Learn the basics."\n---\n# 訳Basic editing\n\n訳Press ' +
          '<span class="dynamic-keybinding" data-command="editor.action.copy" data-osx="⌘C" data-win="Ctrl+C" data-linux="Ctrl+Shift+C">' +
          '<span class="keybinding">⌘C</span> (Windows <span class="keybinding">Ctrl+C</span>, Linux <span class="keybinding">Ctrl+Shift+C</span>)</span>' +
          ' to copy <span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--preview" data-feature="copy" data-status="preview" ' +
          'data-description="Copyはプレビュー版です。一般提供の前に変わることがあります。">プレビュー</span>.\n'
      )
      expect(yield* decodeRecord(written?.record ?? "")).toMatchObject({
        url: "https://code.visualstudio.com/docs/editing/basics",
        repo: VSCODE,
        file: "docs/editing/basics.md",
        commit: "c0ffee",
        translatedAt: "2026-01-02T03:04:05.000Z",
        model: "gemini-3.5-flash-lite",
        chain: DEFAULT_CHAIN,
        segments: 3,
        untranslated: [],
        headings: ["Basic editing"],
        unresolvedLiquid: [],
        steps: [{ spec: "gemini-3.5-flash-lite", sent: 3, failed: [], finishReason: "STOP", seconds: 0 }]
      })
    })
  )

  it.effect("原文と、原文が参照するファイルを、同じコミットから読む", () =>
    Effect.gen(function* () {
      const { record } = yield* run("code.visualstudio.com/docs/editing/basics", { files })

      expect(record.reads).toStrictEqual([
        `${VSCODE}:docs/editing/basics.md@c0ffee`,
        `${VSCODE}:build/keybindings/doc.keybindings.win.json@c0ffee`,
        `${VSCODE}:build/keybindings/doc.keybindings.osx.json@c0ffee`,
        `${VSCODE}:build/keybindings/doc.keybindings.linux.json@c0ffee`,
        `${VSCODE}:build/feature-lifecycle.json@c0ffee`
      ])
    })
  )

  it.effect("コミットを取得できなければブランチから読み、記録にコミットを書かない", () =>
    Effect.gen(function* () {
      const { record } = yield* run("code.visualstudio.com/docs/editing/basics", { files, commit: null })
      const written = record.written.get("code.visualstudio.com/docs/editing/basics/gemini-3.5-flash-lite")

      expect(record.reads[0]).toBe(`${VSCODE}:docs/editing/basics.md@main`)
      expect((yield* decodeRecord(written?.record ?? "")).commit).toBeUndefined()
    })
  )

  it.effect("ファイル名の候補を順に試す", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run("code.visualstudio.com/docs/setup", {
        files: { [`${VSCODE}:docs/setup/index.md`]: "Set it up.\n" }
      })

      expect(Exit.isSuccess(exit)).toBe(true)
      expect(record.reads.slice(0, 2)).toStrictEqual([`${VSCODE}:docs/setup.md@c0ffee`, `${VSCODE}:docs/setup/index.md@c0ffee`])
    })
  )

  it.effect("原文が無ければSourceNotFoundで失敗する", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run("code.visualstudio.com/docs/missing", {})

      expect(failureOf(exit)).toStrictEqual(new SourceNotFound({ page: "code.visualstudio.com/docs/missing" }))
      expect(record.calls).toStrictEqual([])
    })
  )

  it.effect("原文のリポジトリの障害はSourceUnavailableで失敗する", () =>
    Effect.gen(function* () {
      const { exit } = yield* run("code.visualstudio.com/docs/a", { unreadable: [`${VSCODE}:docs/a.md`] })

      expect(failureOf(exit)).toBeInstanceOf(SourceUnavailable)
    })
  )

  it.effect("訳文を書けなければStoreFailedで失敗する", () =>
    Effect.gen(function* () {
      const { exit } = yield* run("code.visualstudio.com/docs/editing/basics", { files, failWrites: true })

      expect(failureOf(exit)).toBeInstanceOf(StoreFailed)
    })
  )

  it.effect("用語集が決まった形でなければStoreFailedで失敗する", () =>
    Effect.gen(function* () {
      const broken = yield* run("code.visualstudio.com/docs/editing/basics", { files, glossary: "code.visualstudio.com: [a" })
      const malformedGlossary = yield* run("code.visualstudio.com/docs/editing/basics", { files, glossary: "code.visualstudio.com: text" })

      expect(failureOf(broken.exit)).toBeInstanceOf(StoreFailed)
      expect(failureOf(malformedGlossary.exit)).toBeInstanceOf(StoreFailed)
      expect(failureOf(malformedGlossary.exit)).toMatchObject({ path: "data/glossary.yml" })
    })
  )
})

describe("translatePage: GitHub Docsのページ", () => {
  const files = {
    [`${GITHUB}:content/copilot/about.md`]: [
      "---",
      "title: About {% data variables.product.prodname_copilot_short %}",
      "versions:",
      "  fpt: '*'",
      "---",
      "{% ifversion cool-feature %}Use {% data variables.product.prodname_copilot_short %} today.{% else %}Not available.{% endif %}",
      "",
      "{% data reusables.copilot.note %}",
      "",
      "See [AUTOTITLE](/copilot/setup).",
      ""
    ].join("\n"),
    [`${GITHUB}:data/features/cool-feature.yml`]: "versions:\n  fpt: '*'\n",
    [`${GITHUB}:data/reusables/copilot/note.md`]:
      "{% ifversion ghes %}Server only.{% else %}Cloud only {% data variables.copilot.plan %}.{% endif %}\n",
    [`${GITHUB}:content/copilot/setup.md`]: "---\ntitle: Setting up\n---\n",
    [`${GITHUB}:data/variables/product.yml`]: "prodname_copilot_short: Copilot\n",
    [`${GITHUB}:data/variables/copilot.yml`]: "plan: Pro\n"
  }

  it.effect("読者の版でLiquidを展開し、再利用部品と題名を埋め、変数を値に戻す", () =>
    Effect.gen(function* () {
      const { record } = yield* run("docs.github.com/en/copilot/about", { files })

      expect(record.written.get("docs.github.com/en/copilot/about/gemini-3.5-flash-lite")?.markdown).toBe(
        "---\ntitle: \"訳About Copilot\"\nversions:\n  fpt: '*'\n---\n訳Use Copilot today.\n\n訳Cloud only Pro.\n\n訳See [Setting up](/copilot/setup).\n"
      )
    })
  )

  it.effect("モデルには、変数を目印にし、対応表で値を伝える", () =>
    Effect.gen(function* () {
      const { record } = yield* run("docs.github.com/en/copilot/about", { files })
      const [call] = record.calls

      expect(call?.ids).toStrictEqual([1, 2, 3, 4])
      expect(Object.values(call?.legend ?? {}).toSorted()).toStrictEqual(["/copilot/setup", "Copilot", "Copilot", "Pro"])
    })
  )

  it.effect("用語集に訳語がある変数は、その訳語で戻す", () =>
    Effect.gen(function* () {
      const { record } = yield* run("docs.github.com/en/copilot/about", { files, glossary: "docs.github.com:\n  copilot.plan: プロ\n" })

      expect(record.written.get("docs.github.com/en/copilot/about/gemini-3.5-flash-lite")?.markdown).toContain("訳Cloud only プロ.")
    })
  )

  it.effect("展開できずに残ったタグを記録に残す", () =>
    Effect.gen(function* () {
      const { record } = yield* run("docs.github.com/en/x", {
        files: { [`${GITHUB}:content/x.md`]: "Some text here.\n\n{% unknowntag %}\n" }
      })

      const written = record.written.get("docs.github.com/en/x/gemini-3.5-flash-lite")

      expect((yield* decodeRecord(written?.record ?? "")).unresolvedLiquid).toStrictEqual(["unknowntag"])
    })
  )

  it.effect("値を決められない変数も記録に残す", () =>
    Effect.gen(function* () {
      const { record } = yield* run("docs.github.com/en/x", {
        files: {
          [`${GITHUB}:content/x.md`]: "Use {% data variables.product.missing %} here.\n",
          [`${GITHUB}:data/variables/product.yml`]: "other: Other\n"
        }
      })

      const written = record.written.get("docs.github.com/en/x/gemini-3.5-flash-lite")

      expect((yield* decodeRecord(written?.record ?? "")).unresolvedLiquid).toStrictEqual(["data variables.product.missing"])
    })
  )
})

describe("translatePage: 訳し直し", () => {
  const files = { [`${VSCODE}:docs/a.md`]: "Run `git push` to push.\n\nAnother sentence here.\n" }
  const url = "code.visualstudio.com/docs/a"

  it.effect("検査に落ちた断片だけを、次の指定のモデルで訳し直す", () =>
    Effect.gen(function* () {
      const translate = (spec: string, segments: ReadonlyArray<Segment>) =>
        spec === "a" ? constant("目印を落とした訳です")(spec, segments) : Effect.succeed(fakeTranslation(segments))

      const { record } = yield* run(url, { files, translate }, ["a", "b@low"])
      const written = record.written.get("code.visualstudio.com/docs/a/a")

      expect(record.calls.map((call) => [call.spec, call.ids])).toStrictEqual([
        ["a", [1, 2]],
        ["b@low", [1]]
      ])
      expect(written?.markdown).toBe("訳Run `git push` to push.\n\n目印を落とした訳です\n")
      expect(yield* decodeRecord(written?.record ?? "")).toMatchObject({
        model: "a",
        segmentsByModel: { a: 1, b: 1 },
        steps: [
          { spec: "a", failed: [{ id: 1, errors: ["placeholder"] }] },
          { spec: "b@low", sent: 1, failed: [] }
        ]
      })
    })
  )

  it.effect("要求が拒否されたら、断片を半分に分けて送り直す", () =>
    Effect.gen(function* () {
      const translate = (spec: string, segments: ReadonlyArray<Segment>) =>
        segments.length > 1
          ? Effect.fail(new ModelRequestFailed({ spec, status: 400, detail: "too large" }))
          : Effect.succeed(fakeTranslation(segments))

      const { exit, record } = yield* run(
        url,
        { files: { [`${VSCODE}:docs/a.md`]: "One two three.\n\nFour five six.\n\nSeven eight nine.\n" }, translate },
        ["a"]
      )

      expect(Exit.isSuccess(exit)).toBe(true)
      expect(record.calls.map((call) => call.ids)).toStrictEqual([[1, 2, 3], [1, 2], [1], [2], [3]])
    })
  )

  it.effect("断片が多いページは、1回に送る数を抑えて分けて送る", () =>
    Effect.gen(function* () {
      const text = Array.from({ length: 250 }, (_, index) => `Sentence number ${index} here.\n`).join("\n")
      const { exit, record } = yield* run(url, { files: { [`${VSCODE}:docs/a.md`]: text } }, ["a"])

      expect(Exit.isSuccess(exit)).toBe(true)
      expect(record.calls.map((call) => call.ids.length)).toStrictEqual([120, 120, 10])
    })
  )

  it.effect("送る単位の1つでモデルを呼べなくても、ほかの単位の訳は採り、呼べなかった断片だけを次のモデルへ回す", () =>
    Effect.gen(function* () {
      const text = Array.from({ length: 250 }, (_, index) => `Sentence number ${index} here.\n`).join("\n")

      const lastBatchDown = (spec: string, segments: ReadonlyArray<Segment>) =>
        spec === "a" && segments.length === 10
          ? Effect.fail(new ModelRequestFailed({ spec, status: 503, detail: "overloaded" }))
          : Effect.succeed(fakeTranslation(segments))

      const { exit, record } = yield* run(url, { files: { [`${VSCODE}:docs/a.md`]: text }, translate: lastBatchDown }, ["a", "b"])
      const written = [...record.written.values()][0]

      expect(Exit.isSuccess(exit) ? exit.value : undefined).toMatchObject({
        segments: 250,
        segmentsByModel: { a: 240, b: 10 },
        untranslated: 0
      })
      expect(record.calls.map((call) => [call.spec, call.ids.length])).toStrictEqual([
        ["a", 120],
        ["a", 120],
        ["a", 10],
        ["b", 10]
      ])
      expect((yield* decodeRecord(written?.record ?? "")).steps?.[0]).toMatchObject({
        spec: "a",
        sent: 250,
        failed: Array.from({ length: 10 }, (_, index) => ({ id: 241 + index, errors: ["request"] })),
        finishReason: "STOP",
        error: "request: HTTP 503"
      })
    })
  )

  it.effect("未訳の断片が5%を超えたページは書かない。障害が原因なら、やり直せる失敗にする", () =>
    Effect.gen(function* () {
      const down = (spec: string) => Effect.fail(new ModelRequestFailed({ spec, status: 503, detail: "overloaded" }))
      const { exit, record } = yield* run(url, { files, translate: down })

      expect(failureOf(exit)).toStrictEqual(new PageNotPublishable({ reason: "2 of 2 segments untranslated", retry: true }))
      expect(record.written.size).toBe(0)
      expect(record.calls).toHaveLength(3)
    })
  )

  it.effect("モデルの出力が原因なら、やり直さない失敗にする", () =>
    Effect.gen(function* () {
      const { exit } = yield* run(url, { files, translate: constant("> 引用になる訳") })

      expect(failureOf(exit)).toStrictEqual(new PageNotPublishable({ reason: "2 of 2 segments untranslated", retry: false }))
    })
  )

  it.effect("Googleが1日の上限を返したら、上限を理由にする", () =>
    Effect.gen(function* () {
      const quota = (spec: string) => Effect.fail(new QuotaExceeded({ spec, detail: "PerDay" }))
      const { exit } = yield* run(url, { files, translate: quota })

      expect(failureOf(exit)).toStrictEqual(new PageNotPublishable({ reason: "quota", retry: true }))
    })
  )

  it.effect("自分で数えた1日の上限に達したモデルは呼ばず、次の指定のモデルで訳す", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run(url, { files, budget: { "gemini-3.5-flash-lite": 0 } })
      const written = record.written.get("code.visualstudio.com/docs/a/gemini-3.8-flash")

      expect(Exit.isSuccess(exit)).toBe(true)
      expect(record.calls.map((call) => call.spec)).toStrictEqual(["gemini-3.8-flash@low"])
      expect((yield* decodeRecord(written?.record ?? "")).steps?.map((step) => step.error)).toStrictEqual(["quota", "quota", undefined])
    })
  )

  it.effect("少しの断片が訳せなくても、5%以下なら原文のまま残して書く", () =>
    Effect.gen(function* () {
      const text = Array.from({ length: 40 }, (_, index) => `Sentence number ${index} here.\n`).join("\n")

      const translate = (_spec: string, segments: ReadonlyArray<Segment>) =>
        Effect.succeed({
          ...fakeTranslation(segments),
          translations: new Map([...fakeTranslation(segments).translations].filter(([id]) => id > 2))
        })

      const { exit } = yield* run(url, { files: { [`${VSCODE}:docs/a.md`]: text }, translate }, ["a"])

      expect(exit).toMatchObject(Exit.succeed({ segments: 40, untranslated: 2 }))
    })
  )
})

describe("translatePage: Mermaidのページ", () => {
  const files = {
    [`${MERMAID}:docs/syntax/flowchart.md`]: [
      "> **Warning**",
      ">",
      "> ## THIS IS AN AUTOGENERATED FILE. DO NOT EDIT.",
      ">",
      "> ## Please edit the corresponding file in [/packages/mermaid/src/docs/syntax/flowchart.md](../../packages/mermaid/src/docs/syntax/flowchart.md).",
      "",
      "# Flowcharts",
      "",
      "> **Note**",
      "> Nodes are boxes.",
      ""
    ].join("\n")
  }

  it.effect("先頭の注記を除き、囲みをアラートにしてから訳す", () =>
    Effect.gen(function* () {
      const { record } = yield* run("https://mermaid.js.org/syntax/flowchart.html", { files })
      const written = record.written.get("mermaid.js.org/syntax/flowchart/gemini-3.5-flash-lite")

      expect(record.reads[0]).toBe(`${MERMAID}:docs/syntax/flowchart.md@c0ffee`)
      expect(written?.markdown).toBe("# 訳Flowcharts\n\n> [!NOTE]\n> 訳Nodes are boxes.\n")
      expect(yield* decodeRecord(written?.record ?? "")).toMatchObject({
        url: "https://mermaid.js.org/syntax/flowchart",
        repo: MERMAID,
        file: "docs/syntax/flowchart.md",
        headings: ["Flowcharts"]
      })
    })
  )
})

describe("translatePage: GitHub Blogの記事", () => {
  const ARTICLE_URL = "https://blog.github.com/api/article/?pathname=%2Fchangelog%2F2026-12-11-sample%2F"

  // 原文のサイトが返す記事のJSONと同じ形の、テスト用の記事。文章はこのテストのために書いたもの。
  const documents = {
    [ARTICLE_URL]: JSON.stringify({
      meta: {
        collection: "changelog",
        title: "Sample release",
        intro: "A sample is out.",
        publishedAt: "2026-12-12T00:36:06.000Z",
        modifiedAt: "2026-12-12T01:00:00.000Z",
        authors: [],
        changeTypes: [{ slug: "new-releases", name: "Release" }],
        labels: [{ slug: "copilot", name: "Copilot" }]
      },
      body: "# Sample release\n\nA sample is out.\n\n> [!CTA]\n> Try it.\n"
    })
  }

  it.effect("記事のJSONを訳し、記録には原文の更新日時を残す", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run("https://github.blog/changelog/2026-12-11-sample/", { documents })
      const written = record.written.get("blog.github.com/changelog/2026-12-11-sample/gemini-3.5-flash-lite")

      expect(Exit.isSuccess(exit)).toBe(true)
      expect(written?.markdown).toBe(
        '---\ntitle: "訳Sample release"\nintro: "訳A sample is out."\ncollection: "changelog"\npublished: "2026-12-12T00:36:06.000Z"\n' +
          'changeType: "Release"\nlabels: "Copilot"\n---\n> 訳Try it.\n'
      )

      const decoded = yield* decodeRecord(written?.record ?? "")

      expect(decoded).toMatchObject({ url: "https://blog.github.com/changelog/2026-12-11-sample/", modifiedAt: "2026-12-12T01:00:00.000Z" })
      expect(decoded.repo).toBeUndefined()
      expect(decoded.file).toBeUndefined()
      expect(decoded.commit).toBeUndefined()
    })
  )

  it.effect("記事が無ければSourceNotFoundで失敗する", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run("https://blog.github.com/changelog/missing/", { documents })

      expect(failureOf(exit)).toStrictEqual(new SourceNotFound({ page: "blog.github.com/changelog/missing" }))
      expect(record.calls).toStrictEqual([])
    })
  )

  it.effect("形の違うJSONはSourceUnavailableで失敗する", () =>
    Effect.gen(function* () {
      const { exit } = yield* run("https://blog.github.com/changelog/2026-12-11-sample/", { documents: { [ARTICLE_URL]: "{}" } })

      expect(failureOf(exit)).toBeInstanceOf(SourceUnavailable)
    })
  )
})

describe("translatePage: Claudeのドキュメント", () => {
  // 原文のサイトが出すMarkdownと同じ形の、テスト用のページ。文章はこのテストのために書いたもの。
  const documents = {
    "https://claude.com/docs/sample.md":
      "---\nagent:\n  instructions: Use search.\n---\n\n> ## Documentation Index\n> Fetch the index.\n\n# Sample\n\n" +
      "See [plugins](https://claude.com/docs/plugins/index.md).\n",
    "https://claude.com/docs/long.md": `# Long\n\n${"Text. ".repeat(70_000)}\n`
  }

  it.effect("ページのMarkdownを、サイトに出ない部分を除いて訳す", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run("https://claude.com/docs/sample", { documents })
      const written = record.written.get("claude.com/docs/sample/gemini-3.5-flash-lite")

      expect(Exit.isSuccess(exit)).toBe(true)
      expect(written?.markdown).toBe("# 訳Sample\n\n訳See [plugins](https://claude.com/docs/plugins).\n")
    })
  )

  it.effect("原文が長すぎるページは、訳さずに、列に戻さない失敗にする", () =>
    Effect.gen(function* () {
      const { exit, record } = yield* run("https://claude.com/docs/long", { documents })

      expect(failureOf(exit)).toStrictEqual(new PageNotPublishable({ reason: "the source is too long", retry: false }))
      expect(record.calls).toStrictEqual([])
    })
  )
})

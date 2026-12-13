import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { TestRecorder, testLayer, type TestOptions } from "../layers/test/index.ts"
import { RequestQueue } from "./ports.ts"
import { dispatchIfQueued, requestStatus, requestTranslation, resolvePage } from "./request.ts"

const VSCODE = "microsoft/vscode-docs"
const files = { [`${VSCODE}:docs/a.md`]: "Text.\n" }
const PAGE = "code.visualstudio.com/docs/a"
const request = { page: `https://${PAGE}`, token: "token", ip: "203.0.113.1" }

const run = <A, E>(
  options: TestOptions,
  effect: Effect.Effect<A, E, RequestQueue | TestRecorder | Effect.Services<ReturnType<typeof requestTranslation>>>
) =>
  Effect.gen(function* () {
    const result = yield* effect

    return { result, record: yield* (yield* TestRecorder).read, status: Option.getOrUndefined(yield* (yield* RequestQueue).status(PAGE)) }
  }).pipe(Effect.provide(testLayer({ files, ...options })))

describe("requestTranslation", () => {
  it.effect("列に入れ、翻訳のワークフローを起動し、順番を返す", () =>
    Effect.gen(function* () {
      const { result, record, status } = yield* run({}, requestTranslation(request))

      expect(result).toStrictEqual({ kind: "accepted", reply: { state: "queued", position: 1, published: false } })
      expect(status).toStrictEqual({ state: "queued", position: 1 })
      expect(record.dispatches).toBe(1)
    })
  )

  it.effect("表記の違うURLも、同じページとして数える", () =>
    Effect.gen(function* () {
      const { result } = yield* run(
        {},
        requestTranslation(request).pipe(
          Effect.andThen(requestTranslation({ ...request, page: "https%3A%2F%2Fcode.visualstudio.com%2Fdocs%2Fa%2F" }))
        )
      )

      expect(result).toStrictEqual({ kind: "accepted", reply: { state: "queued", position: 1, published: false } })
    })
  )

  it.effect("前にリクエストされたページは、原文があるかを確かめ直さない", () =>
    Effect.gen(function* () {
      const { record } = yield* run({}, requestTranslation(request).pipe(Effect.andThen(requestTranslation(request))))

      expect(record.reads).toStrictEqual([`${VSCODE}:docs/a.md@main`])
      expect(record.dispatches).toBe(2)
    })
  )

  it.effect("GitHub Blogの記事は、記事のJSONがあれば列に入れる。無ければ受け付けない", () =>
    Effect.gen(function* () {
      const documents = { "https://blog.github.com/api/article/?pathname=%2Fchangelog%2Fx%2F": "{}" }
      const known = yield* run({ documents }, requestTranslation({ ...request, page: "https://github.blog/changelog/x/" }))
      const missing = yield* run({ documents }, requestTranslation({ ...request, page: "https://github.blog/changelog/y/" }))

      expect(known.result).toMatchObject({ kind: "accepted" })
      expect(missing.result).toStrictEqual({ kind: "rejected", reason: "source-not-found" })
    })
  )

  it.effect("原文が長すぎるページは受け付けない", () =>
    Effect.gen(function* () {
      const documents = { "https://claude.com/docs/long.md": "a".repeat(400_001) }
      const { result, record } = yield* run({ documents }, requestTranslation({ ...request, page: "https://claude.com/docs/long" }))

      expect(result).toStrictEqual({ kind: "rejected", reason: "too-large" })
      expect(record.dispatches).toBe(0)
    })
  )

  it.effect("訳がもう公開されていれば、列に入れずにそう答える", () =>
    Effect.gen(function* () {
      const { result, status, record } = yield* run({ published: [PAGE] }, requestTranslation(request))

      expect(result).toStrictEqual({ kind: "accepted", reply: { state: "done", published: true } })
      expect(status).toBeUndefined()
      expect(record.dispatches).toBe(0)
    })
  )

  it.effect.each([
    ["回数の制限にかかった", { rateLimited: true }, request, "rate-limited"],
    ["対象外のURL", {}, { ...request, page: "https://example.com/x" }, "unsupported"],
    ["bot判定の秘密鍵が無い", { human: "not-configured" }, request, "not-ready"],
    ["bot判定に通らなかった", { human: false }, request, "bot-check-failed"],
    ["原文のリポジトリに無いページ", {}, { ...request, page: "code.visualstudio.com/docs/typo" }, "source-not-found"]
  ] as const)("%sリクエストは受け付けず、列に入れない", ([, options, input, reason]) =>
    Effect.gen(function* () {
      const { result, record } = yield* run(options, requestTranslation(input))

      expect(result).toStrictEqual({ kind: "rejected", reason })
      expect(record.dispatches).toBe(0)
    })
  )

  it.effect("対象外のURLは、bot判定より先に断る", () =>
    Effect.gen(function* () {
      const { result } = yield* run({ human: "not-configured" }, requestTranslation({ ...request, page: "https://example.com/x" }))

      expect(result).toStrictEqual({ kind: "rejected", reason: "unsupported" })
    })
  )

  it.effect("1日に受け付ける新しいページの数を超えたら断る", () =>
    Effect.gen(function* () {
      const fill = Effect.gen(function* () {
        const queue = yield* RequestQueue
        yield* Effect.forEach(
          Array.from({ length: 200 }, (_, index) => `code.visualstudio.com/docs/p${index}`),
          (page) => queue.add(page),
          { discard: true }
        )

        return yield* requestTranslation(request)
      })

      const { result } = yield* run({}, fill)

      expect(result).toStrictEqual({ kind: "rejected", reason: "daily-limit" })
    })
  )
})

describe("requestStatus", () => {
  it.effect("リクエストされたことが無いページは、公開されているかだけを答える", () =>
    Effect.gen(function* () {
      const { result } = yield* run({}, requestStatus(PAGE))

      expect(result).toStrictEqual(Option.some({ published: false }))
    })
  )

  it.effect("リクエストしたページの状態と順番を答える", () =>
    Effect.gen(function* () {
      const { result } = yield* run({}, requestTranslation(request).pipe(Effect.andThen(requestStatus(`https://${PAGE}/`))))

      expect(result).toStrictEqual(Option.some({ state: "queued", position: 1, published: false }))
    })
  )

  it.effect("対象外のURLには答えない", () =>
    Effect.gen(function* () {
      const { result } = yield* run({}, requestStatus("https://example.com/x"))

      expect(result).toStrictEqual(Option.none())
    })
  )
})

describe("resolvePage", () => {
  const resolve = (pathname: string, documents: TestOptions["documents"] = {}) =>
    resolvePage(pathname).pipe(Effect.provide(testLayer({ files, documents })))

  it.effect("正規の形のURLには、翻訳をリクエストする画面を返す", () =>
    Effect.gen(function* () {
      expect(yield* resolve(`/${PAGE}`)).toStrictEqual({ kind: "untranslated", page: PAGE })
    })
  )

  it.effect.each([
    `/https://${PAGE}`,
    `/https:/${PAGE}`,
    `/${PAGE}/`,
    "/https%3A%2F%2Fcode.visualstudio.com%2Fdocs%2Fa",
    "/code.visualstudio.com/docs/a.md"
  ])("%sは正規の形へ移す", (pathname) =>
    Effect.gen(function* () {
      expect(yield* resolve(pathname)).toStrictEqual({ kind: "redirect", location: `/${PAGE}` })
    })
  )

  it.effect("対象外のURLは見つからないと答える", () =>
    Effect.gen(function* () {
      expect(yield* resolve("/favicon.ico")).toStrictEqual({ kind: "not-found" })
      expect(yield* resolve("/docs.github.com/en/enterprise-server@3.10/x")).toStrictEqual({ kind: "not-found" })
    })
  )

  it.effect("Claude APIのドキュメントは、公式の日本語版があればそこへ移し、無ければ翻訳をリクエストする画面を返す", () =>
    Effect.gen(function* () {
      const documents = {
        "https://platform.claude.com/docs/ja/x.md": "---\nurl: https://platform.claude.com/docs/ja/x\n---\n",
        "https://platform.claude.com/docs/ja/y.md": "---\nurl: https://platform.claude.com/docs/en/y\n---\n"
      }

      expect(yield* resolve("/platform.claude.com/docs/en/x", documents)).toStrictEqual({
        kind: "official",
        location: "https://platform.claude.com/docs/ja/x"
      })
      expect(yield* resolve("/platform.claude.com/docs/en/y", documents)).toStrictEqual({
        kind: "untranslated",
        page: "platform.claude.com/docs/en/y"
      })
    })
  )

  it.effect("Claude Codeのドキュメントとヘルプセンターは、訳さずに公式の日本語版へ移す", () =>
    Effect.gen(function* () {
      expect(yield* resolve("/code.claude.com/docs/en/hooks")).toStrictEqual({
        kind: "official",
        location: "https://code.claude.com/docs/ja/hooks"
      })
      expect(yield* resolve("/support.claude.com/en/articles/123-x")).toStrictEqual({
        kind: "official",
        location: "https://support.claude.com/ja/articles/123-x"
      })
    })
  )
})

describe("dispatchIfQueued", () => {
  it.effect("順番待ちのページがあれば、翻訳のワークフローを起動する", () =>
    Effect.gen(function* () {
      yield* (yield* RequestQueue).add(PAGE)
      const queued = yield* dispatchIfQueued()

      expect(queued).toBe(1)
      expect((yield* (yield* TestRecorder).read).dispatches).toBe(1)
    }).pipe(Effect.provide(testLayer({ files })))
  )

  it.effect("順番待ちが無ければ起動しない", () =>
    Effect.gen(function* () {
      yield* (yield* RequestQueue).add(PAGE)
      yield* (yield* RequestQueue).takeNext(5)
      const queued = yield* dispatchIfQueued()

      expect(queued).toBe(0)
      expect((yield* (yield* TestRecorder).read).dispatches).toBe(0)
    }).pipe(Effect.provide(testLayer({ files })))
  )
})

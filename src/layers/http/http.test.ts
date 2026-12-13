import { describe, expect, it } from "@effect/vitest"
import { Effect, Logger, Option, Schema } from "effect"
import { passTime } from "../test/time.ts"
import { BotCheckNotConfigured, ModelRequestFailed, QueueUnavailable, QuotaExceeded, SourceUnavailable } from "../../services/errors.ts"
import {
  BotCheck,
  SourceDocuments,
  SourceFeeds,
  SourceRepository,
  SourceSite,
  Translator,
  WorkflowDispatcher
} from "../../services/ports.ts"
import { d1RestClient } from "./d1-rest.ts"
import type { Fetch } from "./fetch.ts"
import { geminiTranslatorLayer } from "./gemini.ts"
import { sourceDocumentsLayer } from "./source-documents.ts"
import { sourceFeedsLayer } from "./source-feeds.ts"
import { sourceRepositoryLayer, type SourceRepositoryOptions } from "./source-repository.ts"
import { sourceSiteLayer } from "./source-site.ts"
import { turnstileLayer } from "./turnstile.ts"
import { probeDispatchToken, workflowDispatcherLayer } from "./workflow-dispatcher.ts"

interface Sent {
  readonly url: string
  readonly init: RequestInit | undefined
}

// 決めた応答を順に返し、送られた要求を覚えておく偽のfetch。応答を使い切ったら、最後の応答を返し続ける。
interface FakeFetch {
  readonly fetch: Fetch
  readonly sent: Sent[]
}

const fakeFetch = (...responses: ReadonlyArray<() => Response>): FakeFetch => {
  const sent: Sent[] = []

  return {
    sent,
    fetch: (url, init) => {
      sent.push({ url, init })
      const next = responses[Math.min(sent.length, responses.length) - 1]

      return next === undefined ? Promise.reject(new Error("network down")) : Promise.resolve(next())
    }
  }
}

const text =
  (body: string, status = 200) =>
  () =>
    new Response(body, { status })

const json = (body: Schema.Json, status = 200) => text(JSON.stringify(body), status)
const headerOf = (sent: Sent | undefined, name: string): string | null => new Headers(sent?.init?.headers).get(name)

const repositoryOf = (options: SourceRepositoryOptions) =>
  SourceRepository.use((repository) => Effect.succeed(repository)).pipe(Effect.provide(sourceRepositoryLayer(options)))

describe("sourceRepositoryLayer", () => {
  it.effect("ファイルの中身を返す。ファイルが無ければNone", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text("# Title\n"), text("Not Found", 404))
      const repository = yield* repositoryOf({ fetch })

      expect(yield* repository.read("github/docs", "abc", "content/x.md")).toStrictEqual(Option.some("# Title\n"))
      expect(yield* repository.read("github/docs", "abc", "content/y.md")).toStrictEqual(Option.none())
      expect(sent[0]?.url).toBe("https://raw.githubusercontent.com/github/docs/abc/content/x.md")
    })
  )

  it.effect("404以外の失敗と、応答が無いことは、SourceUnavailableにする", () =>
    Effect.gen(function* () {
      const failing = yield* repositoryOf({ fetch: fakeFetch(text("oops", 500)).fetch })
      const offline = yield* repositoryOf({ fetch: fakeFetch().fetch })

      expect(yield* Effect.flip(failing.read("github/docs", "main", "x.md"))).toStrictEqual(
        new SourceUnavailable({ url: "https://raw.githubusercontent.com/github/docs/main/x.md", detail: "HTTP 500" })
      )
      expect(yield* Effect.flip(offline.read("github/docs", "main", "x.md"))).toBeInstanceOf(SourceUnavailable)
    })
  )

  it.effect("ディレクトリの直下のファイルの名前を、contents APIから取得する", () =>
    Effect.gen(function* () {
      const entries = [
        { name: "v1_147.md", type: "file" },
        { name: "images", type: "dir" }
      ]

      const { fetch, sent } = fakeFetch(json(entries))
      const repository = yield* repositoryOf({ fetch })

      expect(yield* repository.list("microsoft/vscode-docs", "main", "release-notes")).toStrictEqual(["v1_147.md"])
      expect(sent[0]?.url).toBe("https://api.github.com/repos/microsoft/vscode-docs/contents/release-notes?ref=main")
    })
  )

  it.effect("ディレクトリを取得できないときと、応答が決まった形でないときは、SourceUnavailableにする", () =>
    Effect.gen(function* () {
      const failing = yield* repositoryOf({ fetch: fakeFetch(json({ message: "Not Found" }, 404)).fetch })
      const malformed = yield* repositoryOf({ fetch: fakeFetch(json({ name: "v1_147.md" })).fetch })

      expect(yield* Effect.flip(failing.list("microsoft/vscode-docs", "main", "release-notes"))).toMatchObject({ detail: "HTTP 404" })
      expect(yield* Effect.flip(malformed.list("microsoft/vscode-docs", "main", "release-notes"))).toBeInstanceOf(SourceUnavailable)
    })
  )

  it.effect("ブランチの最新のコミットを、トークンを付けて取得する", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(json({ sha: "abc123", commit: {} }))
      const repository = yield* repositoryOf({ fetch, githubToken: "token" })

      expect(yield* repository.latestCommit("github/docs", "main")).toStrictEqual(Option.some("abc123"))
      expect(sent[0]?.url).toBe("https://api.github.com/repos/github/docs/commits/main")
      expect(headerOf(sent[0], "authorization")).toBe("Bearer token")
    })
  )

  it.effect("コミットを取得できなければNone。トークンが無ければ認証のヘッダーを付けない", () =>
    Effect.gen(function* () {
      const limited = fakeFetch(json({ message: "rate limited" }, 403))
      const repository = yield* repositoryOf({ fetch: limited.fetch })
      const offline = yield* repositoryOf({ fetch: fakeFetch().fetch })
      const odd = yield* repositoryOf({ fetch: fakeFetch(json({ sha: 1 })).fetch })

      expect(yield* repository.latestCommit("github/docs", "main")).toStrictEqual(Option.none())
      expect(headerOf(limited.sent[0], "authorization")).toBeNull()
      expect(yield* offline.latestCommit("github/docs", "main")).toStrictEqual(Option.none())
      expect(yield* odd.latestCommit("github/docs", "main")).toStrictEqual(Option.none())
    })
  )
})

const documentsOf = (fetch: Fetch) =>
  SourceDocuments.use((documents) => Effect.succeed(documents)).pipe(Effect.provide(sourceDocumentsLayer(fetch)))

describe("sourceDocumentsLayer", () => {
  const URL = "https://blog.github.com/api/article/?pathname=%2Fx%2F"
  const MARKDOWN = "https://platform.claude.com/docs/ja/x.md"

  it.effect("ファイルの中身を返す。ファイルが無ければNone", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text('{"meta":{}}'), text("Not Found", 404))
      const documents = yield* documentsOf(fetch)

      expect(yield* documents.read(URL)).toStrictEqual(Option.some('{"meta":{}}'))
      expect(yield* documents.read(URL)).toStrictEqual(Option.none())
      expect(headerOf(sent[0], "accept")).toBe("application/json, text/markdown")
    })
  )

  it.effect("404以外の失敗と、応答が無いことは、SourceUnavailableにする", () =>
    Effect.gen(function* () {
      const failing = yield* documentsOf(fakeFetch(text("oops", 503)).fetch)
      const offline = yield* documentsOf(fakeFetch().fetch)

      expect(yield* Effect.flip(failing.read(URL))).toStrictEqual(new SourceUnavailable({ url: URL, detail: "HTTP 503" }))
      expect(yield* Effect.flip(offline.read(URL))).toBeInstanceOf(SourceUnavailable)
    })
  )

  it.effect("先頭だけを読むときは、4096バイトまでで読むのをやめ、転送は追わない", () =>
    Effect.gen(function* () {
      // 1000バイトずつ100回に分けて届く本文。
      let pulled = 0

      const chunks = () =>
        new Response(
          new ReadableStream<Uint8Array>({
            pull: (controller) => {
              pulled += 1
              controller.enqueue(new TextEncoder().encode("a".repeat(1000)))

              if (pulled === 100) {
                controller.close()
              }
            }
          })
        )

      const { fetch, sent } = fakeFetch(chunks, text("", 308), text("Not Found", 404))
      const documents = yield* documentsOf(fetch)

      expect(yield* documents.readStart(MARKDOWN)).toStrictEqual(Option.some("a".repeat(5000)))
      expect(yield* documents.readStart(MARKDOWN)).toStrictEqual(Option.none())
      expect(yield* documents.readStart(MARKDOWN)).toStrictEqual(Option.none())
      expect(sent[0]?.init?.redirect).toBe("manual")
    })
  )

  it.effect("先頭だけを読むときも、404と転送以外の失敗は、SourceUnavailableにする", () =>
    Effect.gen(function* () {
      const failing = yield* documentsOf(fakeFetch(text("oops", 503)).fetch)

      expect(yield* Effect.flip(failing.readStart(MARKDOWN))).toStrictEqual(new SourceUnavailable({ url: MARKDOWN, detail: "HTTP 503" }))
    })
  )
})

const feedsOf = (fetch: Fetch) => SourceFeeds.use((feeds) => Effect.succeed(feeds)).pipe(Effect.provide(sourceFeedsLayer(fetch)))

describe("sourceFeedsLayer", () => {
  const URL = "https://blog.github.com/changelog/feed/"

  it.effect("フィードの本文を返す。フィードが無いことも、ほかの失敗と同じくSourceUnavailableにする", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text("<rss/>"), text("Not Found", 404), text("oops", 503))
      const feeds = yield* feedsOf(fetch)

      expect(yield* feeds.read(URL)).toBe("<rss/>")
      expect(headerOf(sent[0], "accept")).toContain("application/rss+xml")
      expect(yield* Effect.flip(feeds.read(URL))).toStrictEqual(new SourceUnavailable({ url: URL, detail: "HTTP 404" }))
      expect(yield* Effect.flip(feeds.read(URL))).toStrictEqual(new SourceUnavailable({ url: URL, detail: "HTTP 503" }))
    })
  )
})

describe("geminiTranslatorLayer", () => {
  const reply = json({
    candidates: [{ content: { parts: [{ text: JSON.stringify({ translations: [{ id: 1, text: "訳" }] }) }] }, finishReason: "STOP" }]
  })

  const translate = (fetch: Fetch) =>
    passTime(Translator.use((translator) => translator.translate("gemini-3.5-flash-lite", [{ id: 1, text: "Text" }], {}))).pipe(
      Effect.provide(geminiTranslatorLayer({ apiKey: "key", fetch }))
    )

  it.effect("APIキーをヘッダーで送り、訳を返す", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(reply)
      const output = yield* translate(fetch)

      expect([...output.translations]).toStrictEqual([[1, "訳"]])
      expect(sent[0]?.url).toBe("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent")
      expect(headerOf(sent[0], "x-goog-api-key")).toBe("key")
      expect(sent[0]?.url).not.toContain("key=")
    })
  )

  it.effect("1分の上限と一時的な障害は、待ってやり直す", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text('{"retryDelay": "5s"}', 429), text("overloaded", 503), reply)
      const output = yield* translate(fetch)

      expect(output.translations.size).toBe(1)
      expect(sent).toHaveLength(3)
    })
  )

  it.effect("4回試しても通らなければ、状態コードを付けて失敗する", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text("overloaded", 503))
      const error = yield* Effect.flip(translate(fetch))

      expect(error).toStrictEqual(new ModelRequestFailed({ spec: "gemini-3.5-flash-lite", status: 503, detail: "HTTP 503: overloaded" }))
      expect(sent).toHaveLength(4)
    })
  )

  it.effect("1日の上限は、やり直さずにQuotaExceededにする", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text('{"quotaId":"GenerateRequestsPerDayPerProjectPerModel-FreeTier"}', 429))

      expect(yield* Effect.flip(translate(fetch))).toBeInstanceOf(QuotaExceeded)
      expect(sent).toHaveLength(1)
    })
  )

  it.effect("要求の誤りと、応答が無いことは、やり直さずに失敗する", () =>
    Effect.gen(function* () {
      const rejected = fakeFetch(text("too large", 400))

      const refused = yield* Effect.flip(translate(rejected.fetch))
      const unanswered = yield* Effect.flip(translate(fakeFetch().fetch))

      expect(refused).toBeInstanceOf(ModelRequestFailed)
      expect(refused).toMatchObject({ status: 400 })
      expect(rejected.sent).toHaveLength(1)
      expect(unanswered).toBeInstanceOf(ModelRequestFailed)
      expect(unanswered).toMatchObject({ status: undefined })
    })
  )
})

describe("sourceSiteLayer", () => {
  const siteOf = (fetch: Fetch) => SourceSite.use((site) => Effect.succeed(site)).pipe(Effect.provide(sourceSiteLayer(fetch)))

  const redirectTo =
    (location: string, status = 301) =>
    () =>
      new Response(null, { status, headers: { location } })

  it.effect("転送されるページは転送先のパスを返し、転送を追わない", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(redirectTo("/en/copilot/concepts/customizations/plugins"))
      const site = yield* siteOf(fetch)

      expect(yield* site.redirect("https://docs.github.com/en/copilot/concepts/agents/about-plugins")).toStrictEqual(
        Option.some("/en/copilot/concepts/customizations/plugins")
      )
      expect(sent[0]?.init?.redirect).toBe("manual")
      expect(sent[0]?.init?.method).toBe("HEAD")
    })
  )

  it.effect("転送されなければNone、サーバーの障害と応答が無いことはSourceUnavailable", () =>
    Effect.gen(function* () {
      const url = "https://docs.github.com/en/x"

      expect(yield* (yield* siteOf(fakeFetch(text("", 404)).fetch)).redirect(url)).toStrictEqual(Option.none())
      expect(yield* (yield* siteOf(fakeFetch(text("", 200)).fetch)).redirect(url)).toStrictEqual(Option.none())
      expect(yield* Effect.flip((yield* siteOf(fakeFetch(text("", 503)).fetch)).redirect(url))).toStrictEqual(
        new SourceUnavailable({ url, detail: "HTTP 503" })
      )
      expect((yield* Effect.flip((yield* siteOf(fakeFetch().fetch)).redirect(url)))._tag).toBe("SourceUnavailable")
    })
  )
})

describe("turnstileLayer", () => {
  const verify = (fetch: Fetch, secret?: string) =>
    BotCheck.use((check) => check.verify("token", "203.0.113.1")).pipe(Effect.provide(turnstileLayer({ fetch, secret })))

  it.effect("トークン、秘密鍵、IPアドレスを送り、判定を返す", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(json({ success: true }))

      expect(yield* verify(fetch, "secret")).toBe(true)
      expect(sent[0]?.url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify")
      expect(sent[0]?.init?.body).toStrictEqual(new URLSearchParams({ secret: "secret", response: "token", remoteip: "203.0.113.1" }))
    })
  )

  it.effect("通らなかったとき、確かめられなかったときは、通さない", () =>
    Effect.gen(function* () {
      expect(yield* verify(fakeFetch(json({ success: false })).fetch, "secret")).toBe(false)
      expect(yield* verify(fakeFetch(json({})).fetch, "secret")).toBe(false)
      expect(yield* verify(fakeFetch(text("<html>", 500)).fetch, "secret")).toBe(false)
      expect(yield* verify(fakeFetch().fetch, "secret")).toBe(false)
    })
  )

  it.effect("秘密鍵が登録されていなければ、判定せずにBotCheckNotConfiguredで失敗する", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(json({ success: true }))

      expect(yield* Effect.flip(verify(fetch))).toBeInstanceOf(BotCheckNotConfigured)
      expect(yield* Effect.flip(verify(fetch, ""))).toBeInstanceOf(BotCheckNotConfigured)
      expect(sent).toHaveLength(0)
    })
  )
})

describe("workflowDispatcherLayer", () => {
  const options = { repo: "kkun84/ja-dev-docs", workflow: "translate.yml", ref: "main" }

  const dispatch = (fetch: Fetch, token?: string) =>
    WorkflowDispatcher.use((dispatcher) => dispatcher.dispatch).pipe(Effect.provide(workflowDispatcherLayer({ ...options, fetch, token })))

  it.effect("ワークフローを、決めたブランチで起動する", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text("", 204))
      yield* dispatch(fetch, "token")

      expect(sent[0]?.url).toBe("https://api.github.com/repos/kkun84/ja-dev-docs/actions/workflows/translate.yml/dispatches")
      expect(sent[0]?.init?.body).toBe('{"ref":"main"}')
      expect(headerOf(sent[0], "authorization")).toBe("Bearer token")
    })
  )

  it.effect("トークンが登録されていなければ起動しない", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(text("", 204))
      yield* dispatch(fetch)

      expect(sent).toHaveLength(0)
    })
  )

  it.effect("起動できなかったら、GitHubが答えた理由をログに残す", () =>
    Effect.gen(function* () {
      const logged: unknown[] = []
      const capture = Logger.layer([Logger.make(({ message }) => logged.push(message))])
      yield* dispatch(fakeFetch(text('{"message":"Bad credentials"}', 401)).fetch, "token").pipe(Effect.provide(capture))

      expect(logged).toStrictEqual([['workflow dispatch failed: HTTP 401 {"message":"Bad credentials"}']])
    })
  )

  it.effect("トークンが拒まれたときはエラー、それ以外の失敗は警告として残す", () =>
    Effect.gen(function* () {
      const levels: string[] = []
      const capture = Logger.layer([Logger.make(({ logLevel }) => levels.push(logLevel))])

      for (const status of [401, 403, 500]) {
        yield* dispatch(fakeFetch(text("", status)).fetch, "token").pipe(Effect.provide(capture))
      }

      expect(levels).toStrictEqual(["Error", "Error", "Warn"])
    })
  )

  it.effect("起動できなくても失敗にしない", () =>
    Effect.gen(function* () {
      yield* dispatch(fakeFetch(text("forbidden", 403)).fetch, "token")
      yield* dispatch(fakeFetch().fetch, "token")
    })
  )
})

describe("probeDispatchToken", () => {
  const options = { repo: "kkun84/ja-dev-docs", workflow: "translate.yml", ref: "main" }

  it.effect("トークンを付けてワークフローを読み、状態コードと期限のヘッダーを返す", () =>
    Effect.gen(function* () {
      const expiring = () =>
        new Response("{}", { status: 200, headers: { "github-authentication-token-expiration": "2026-11-23 17:12:42 UTC" } })

      const { fetch, sent } = fakeFetch(expiring)
      const probe = yield* probeDispatchToken({ ...options, fetch, token: "token" })

      expect(probe).toStrictEqual(Option.some({ status: 200, expiration: "2026-11-23 17:12:42 UTC" }))
      expect(sent[0]?.url).toBe("https://api.github.com/repos/kkun84/ja-dev-docs/actions/workflows/translate.yml")
      expect(headerOf(sent[0], "authorization")).toBe("Bearer token")
    })
  )

  it.effect("期限の無いトークンにはヘッダーが無い。応答が無ければNone", () =>
    Effect.gen(function* () {
      expect(yield* probeDispatchToken({ ...options, fetch: fakeFetch(text("{}", 401)).fetch, token: "token" })).toStrictEqual(
        Option.some({ status: 401, expiration: undefined })
      )
      expect(yield* probeDispatchToken({ ...options, fetch: fakeFetch().fetch, token: "token" })).toStrictEqual(Option.none())
    })
  )
})

describe("d1RestClient", () => {
  const DATABASES = json({ success: true, errors: [], result: [{ uuid: "db-1", name: "ja-dev-docs" }] })
  const options = (fetch: Fetch) => ({ fetch, accountId: "acct", apiToken: "token", database: "ja-dev-docs" })

  it.effect("名前からIDを1回だけ引き、値を埋め込んだSQLを送って、行を返す", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(DATABASES, json({ success: true, errors: [], result: [{ results: [{ page: "a" }] }] }))
      const client = yield* d1RestClient(options(fetch))

      expect(yield* client.query("SELECT * FROM q WHERE page = ?1 AND n > ?2", ["it's", 3])).toStrictEqual([{ page: "a" }])
      expect(yield* client.query("SELECT 1", [])).toStrictEqual([{ page: "a" }])
      expect(sent.map((request) => request.url)).toStrictEqual([
        "https://api.cloudflare.com/client/v4/accounts/acct/d1/database?name=ja-dev-docs",
        "https://api.cloudflare.com/client/v4/accounts/acct/d1/database/db-1/query",
        "https://api.cloudflare.com/client/v4/accounts/acct/d1/database/db-1/query"
      ])
      expect(sent[1]?.init?.body).toBe(JSON.stringify({ sql: "SELECT * FROM q WHERE page = 'it''s' AND n > 3" }))
      expect(headerOf(sent[1], "authorization")).toBe("Bearer token")
    })
  )

  it.effect("データベースが無いとき、APIが失敗を返したとき、形の違う応答のときは、QueueUnavailable", () =>
    Effect.gen(function* () {
      const missing = yield* d1RestClient(options(fakeFetch(json({ success: true, errors: [], result: [] })).fetch))

      const refused = yield* d1RestClient(
        options(fakeFetch(DATABASES, json({ success: false, errors: [{ code: 7500, message: "no such table: q" }] })).fetch)
      )

      const garbled = yield* d1RestClient(options(fakeFetch(DATABASES, text("<html>")).fetch))
      const offline = yield* d1RestClient(options(fakeFetch().fetch))

      expect(yield* Effect.flip(missing.query("SELECT 1", []))).toBeInstanceOf(QueueUnavailable)
      expect((yield* Effect.flip(refused.query("SELECT 1", []))).detail).toContain("no such table: q")
      expect(yield* Effect.flip(garbled.query("SELECT 1", []))).toBeInstanceOf(QueueUnavailable)
      expect(yield* Effect.flip(offline.query("SELECT 1", []))).toBeInstanceOf(QueueUnavailable)
    })
  )
})

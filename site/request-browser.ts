// ブラウザでの、翻訳のリクエストのAPIとTurnstile。島(site/islands/request.ts)が使う。
import { Effect, Layer, Queue, Schema, Stream } from "effect"
import { RequestApi, StatusReplySchema, Turnstile, type StatusReply } from "./islands/request.ts"

// 訳ができるまで、この間隔で状況を確かめる。
const POLL_INTERVAL = "15 seconds"
const FAILED_SEND: StatusReply = { error: "送信に失敗しました" }

const decodeReply = Schema.decodeUnknownEffect(Schema.fromJsonString(StatusReplySchema))

// 答えの本文を読む。読めないか、決めた形でなければ`fallback`。
const readReply = (response: Response, fallback: StatusReply) =>
  Effect.tryPromise(() => response.text()).pipe(
    Effect.flatMap((body) => decodeReply(body)),
    Effect.orElseSucceed(() => fallback)
  )

const send = (url: string, init?: RequestInit) =>
  Effect.tryPromise(() => fetch(url, init)).pipe(
    Effect.flatMap((response) => readReply(response, FAILED_SEND).pipe(Effect.map((reply) => ({ ok: response.ok, reply })))),
    Effect.orElseSucceed(() => ({ ok: false, reply: FAILED_SEND }))
  )

export const browserRequestApi = Layer.succeed(RequestApi, {
  request: (page, token) =>
    send("/api/request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ page, token }) }),
  status: (page, wait) =>
    (wait ? Effect.sleep(POLL_INTERVAL) : Effect.void).pipe(
      Effect.andThen(send(`/api/status?page=${encodeURIComponent(page)}`)),
      // 確かめられなかったときは、状況が分からないまま確かめ続ける。
      Effect.map(({ ok, reply }) => (ok ? reply : { state: "queued" as const }))
    ),
  reload: Effect.sync(() => {
    globalThis.location.reload()
  })
})

// TurnstileのスクリプトはCloudflareから読む。読み込んだら`turnstile`が置かれる。
const TURNSTILE_SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

interface TurnstileApi {
  // 返り値は部品のID。使わない。
  readonly render: (
    node: HTMLElement,
    options: { readonly sitekey: string; readonly callback: (token: string) => void }
  ) => string | undefined
  readonly reset: () => void
}

declare global {
  // Turnstileのスクリプトが置く。読み込む前は無い。
  var turnstile: unknown
}

const isTurnstile = (value: unknown): value is TurnstileApi =>
  typeof value === "object" && value !== null && "render" in value && typeof value.render === "function" && "reset" in value

const currentTurnstile = (): TurnstileApi | undefined => {
  const value = globalThis.turnstile

  return isTurnstile(value) ? value : undefined
}

const loadTurnstile = Effect.callback<TurnstileApi>((resume) => {
  const loaded = currentTurnstile()

  if (loaded !== undefined) {
    resume(Effect.succeed(loaded))

    return
  }

  const script = document.createElement("script")
  script.src = TURNSTILE_SCRIPT
  script.async = true
  script.addEventListener("load", () => {
    const api = currentTurnstile()
    resume(api === undefined ? Effect.never : Effect.succeed(api))
  })
  document.head.append(script)
}).pipe(Effect.cached)

export const browserTurnstile = Layer.effect(
  Turnstile,
  Effect.gen(function* () {
    const turnstile = yield* loadTurnstile

    return {
      tokens: (node, siteKey) =>
        Stream.callback<string>((queue) =>
          turnstile.pipe(
            Effect.flatMap((api) =>
              Effect.sync(() => {
                api.render(node, {
                  sitekey: siteKey,
                  callback: (token) => {
                    Queue.offerUnsafe(queue, token)
                  }
                })
              })
            )
          )
        ),
      reset: turnstile.pipe(
        Effect.flatMap((api) =>
          Effect.sync(() => {
            api.reset()
          })
        )
      )
    }
  })
)

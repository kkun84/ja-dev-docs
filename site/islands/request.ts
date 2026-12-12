// 訳がまだ無いページの、翻訳をリクエストする部分。bot判定(Turnstile)のトークンを受け取ってからリクエストを送り、
// 訳ができるまで状況を確かめ続ける。できたらページを読み込み直して、日本語訳に切り替える。
//
// 画面はビルドのときに1つだけ作り、どのページかとTurnstileのサイトキーはWorkerが埋める。
import { Context, Effect, Schema, Stream } from "effect"
import { Command, Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

/** 列の状況の答え(`/api/status`、`/api/request`)。読者のブラウザに外から入る値なので、使う前にdecodeする。 */
export const StatusReplySchema = Schema.Struct({
  state: Schema.optional(Schema.Literals(["queued", "translating", "translated", "done", "failed"])),
  position: Schema.optional(Schema.Finite),
  published: Schema.optional(Schema.Boolean),
  error: Schema.optional(Schema.String)
})

export type StatusReply = typeof StatusReplySchema.Type

/** 翻訳のリクエストと状況のAPI。 */
export class RequestApi extends Context.Service<
  RequestApi,
  {
    /** リクエストを送る。`ok`は受け付けられたか。 */
    readonly request: (page: string, token: string) => Effect.Effect<{ readonly ok: boolean; readonly reply: StatusReply }>
    /** 状況を確かめる。`wait`なら、少し待ってから確かめる。 */
    readonly status: (page: string, wait: boolean) => Effect.Effect<StatusReply>
    /** ページを読み込み直す。訳ができたときに使う。 */
    readonly reload: Effect.Effect<void>
  }
>()("ja-dev-docs/RequestApi") {}

/** Turnstileの部品。 */
export class Turnstile extends Context.Service<
  Turnstile,
  {
    /** 要素にTurnstileを出し、トークンができるたびに流す。 */
    readonly tokens: (node: HTMLElement, siteKey: string) => Stream.Stream<string>
    /** 使ったトークンを捨て、新しいトークンを作らせる。 */
    readonly reset: Effect.Effect<void>
  }
>()("ja-dev-docs/Turnstile") {}

const RequestMessage = UiSchema.TaggedEnum({
  GotToken: { token: Schema.String },
  ClickedRequest: {},
  Replied: { ok: Schema.Boolean, reply: StatusReplySchema },
  Done: {}
})

class SendRequest extends Command.Service<SendRequest>()("site/SendRequest", {
  args: { page: Schema.String, token: Schema.String },
  success: RequestMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* RequestApi
      const turnstile = yield* Turnstile

      return ({ page, token }) =>
        api.request(page, token).pipe(
          // 断られたら、使ったトークンでは送り直せないので、新しいトークンを作らせる。
          Effect.tap(({ ok }) => (ok ? Effect.void : turnstile.reset)),
          Effect.map(({ ok, reply }) => RequestMessage.Replied({ ok, reply }))
        )
    })
  )
}

class CheckStatus extends Command.Service<CheckStatus>()("site/CheckStatus", {
  args: { page: Schema.String, wait: Schema.Boolean },
  success: RequestMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* RequestApi

      return ({ page, wait }) => api.status(page, wait).pipe(Effect.map((reply) => RequestMessage.Replied({ ok: true, reply })))
    })
  )
}

class ReloadPage extends Command.Service<ReloadPage>()("site/ReloadPage", { args: {}, success: RequestMessage }) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const api = yield* RequestApi

      return () => api.reload.pipe(Effect.as(RequestMessage.Done()))
    })
  )
}

/** 開いたときの状況。前にリクエストしたページなら、続きから見せる。 */
export const InitialStatus = Mount.make("InitialStatus", { args: { page: Schema.String } }, (_node: HTMLElement, { page }) =>
  RequestApi.use((api) => api.status(page, false))
)

/** Turnstileのトークン。期限が切れて作り直されるたびに届く。 */
export const TurnstileToken = Mount.makeStream("TurnstileToken", { args: { siteKey: Schema.String } }, (node: HTMLElement, { siteKey }) =>
  Stream.unwrap(Turnstile.use((turnstile) => Effect.succeed(turnstile.tokens(node, siteKey))))
)

const Phase = Schema.Literals(["idle", "sending", "waiting", "published"])

const STATE_TEXT: Readonly<Record<Exclude<NonNullable<StatusReply["state"]>, "queued"> | "none", string>> = {
  translating: "翻訳中です。ページを閉じても翻訳は続きます。",
  translated: "公開の準備をしています。",
  done: "公開の準備をしています。",
  failed: "翻訳に失敗しました。もう一度リクエストできます。",
  none: ""
}

/** 状況の答えを、読者に見せる文にする。 */
export const describeReply = (reply: StatusReply): string => {
  if (reply.published === true) {
    return "日本語訳ができました。表示を切り替えます。"
  }

  if (reply.error !== undefined) {
    return reply.error
  }

  return reply.state === "queued"
    ? `順番待ちです(${reply.position ?? 1}番目)。ページを閉じても翻訳は続きます。`
    : STATE_TEXT[reply.state ?? "none"]
}

/** 翻訳の進み具合の段。画面に、順番待ち、翻訳、公開の3つの段として並べる。 */
const STAGES = ["順番待ち", "翻訳", "公開"] as const

/** 状況ごとの段。失敗したときと、まだ列に入っていないときは、どの段にもいない。 */
const STAGE_OF: Record<NonNullable<StatusReply["state"]>, number> = { queued: 0, translating: 1, translated: 2, done: 2, failed: -1 }

/** 状況の答えが、何番目の段にいるか。まだ列に入っていなければ-1、公開が済んでいれば段の数。 */
const stageOf = (reply: StatusReply): number => {
  if (reply.published === true) {
    return STAGES.length
  }

  return reply.state === undefined ? -1 : STAGE_OF[reply.state]
}

// 前にリクエストしていないか、失敗したページを開いたときは、何も見せずにボタンを押せるままにする。
const resumable = (reply: StatusReply): boolean => reply.published === true || (reply.state !== undefined && reply.state !== "failed")

const RequestPanelNoDeps = Html.component({
  name: "RequestPanel",
  props: Schema.Struct({ page: Schema.String, siteKey: Schema.String }),
  model: Schema.Struct({ token: Schema.String, phase: Phase, message: Schema.String, stage: Schema.Finite }),
  message: RequestMessage
}).make({
  init: () => ({ token: "", phase: "idle" as const, message: "", stage: -1 }),
  update: {
    GotToken: ($, { token }) => $.evolve({ token }),
    ClickedRequest: ($) =>
      $.model.token === "" || $.model.phase !== "idle"
        ? $.model
        : $.evolve({ phase: "sending", token: "", message: "" }).run(SendRequest.make({ page: $.props.page, token: $.model.token })),
    // 訳ができたら読み込み直し、失敗や断られたときは止める。それ以外は、少し待って確かめ続ける。
    Replied: ($, { ok, reply }) => {
      const message = describeReply(reply)
      const stage = stageOf(reply)

      if (reply.published === true) {
        return $.evolve({ phase: "published", message, stage }).run(ReloadPage.make({}))
      }

      return !ok || reply.state === "failed" || reply.error !== undefined
        ? $.evolve({ phase: "idle", message, stage: -1 })
        : $.evolve({ phase: "waiting", message, stage }).run(CheckStatus.make({ page: $.props.page, wait: true }))
    },
    Done: ($) => $.model
  },
  view: (h, model) => {
    const requested = model.phase === "waiting" || model.phase === "published"

    return h.div
      .class("request-panel card")
      .attr("data-phase", model.phase)
      .onMount(
        InitialStatus({ page: h.props.page }).pipe(
          Mount.map((reply) => (resumable(reply) ? RequestMessage.Replied({ ok: true, reply }) : RequestMessage.Done()))
        )
      )
      .children(
        h.p
          .class("request-source")
          .children(h.a.attr("href", `https://${h.props.page}`).children(`https://${h.props.page}`), " の日本語訳は、まだありません。"),
        h.p.children(
          "翻訳をリクエストすると、順番に機械翻訳します。ふつうは数分、混んでいるときは数時間かかります。このページを開いていれば、訳ができたときに自動で日本語訳に切り替わります。閉じても翻訳は続くので、後で開き直せば日本語訳を読めます。"
        ),
        h.ol.class("stages").children(
          STAGES.map((name, index) =>
            h.li
              .key(name)
              .class(model.stage > index ? "stage stage-done" : model.stage === index ? "stage stage-current" : "stage")
              .attr("aria-current", model.stage === index ? "step" : undefined)
              .children(
                h.span.class("stage-lamp").attr("aria-hidden", "true"),
                name,
                // 段の状態は、色だけでなく字でも示す。
                model.stage > index
                  ? h.span.class("stage-state").children("(済み)")
                  : model.stage === index
                    ? h.span.class("stage-state").children("(いまここ)")
                    : null
              )
          )
        ),
        h.div
          .class("turnstile")
          .onMount(TurnstileToken({ siteKey: h.props.siteKey }).pipe(Mount.map((token) => RequestMessage.GotToken({ token })))),
        h.div.class("request-actions").children(
          requested
            ? null
            : h.button
                .class("button button-primary")
                .attr("type", "button")
                .attr("disabled", model.token === "" || model.phase !== "idle" ? "" : undefined)
                .on("click", RequestMessage.ClickedRequest())
                .children("翻訳をリクエストする"),
          h.a.class("button").attr("href", `https://${h.props.page}`).children("原文(英語)を読む")
        ),
        h.p.class("request-status").attr("role", "status").attr("aria-live", "polite").children(model.message)
      )
  }
})

/** 翻訳をリクエストする部分。 */
export const RequestPanel = RequestPanelNoDeps.pipe(
  Component.provide(SendRequest.layer),
  Component.provide(CheckStatus.layer),
  Component.provide(ReloadPage.layer)
)

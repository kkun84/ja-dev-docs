// Cloudflare Workerの入口。訳があるページは静的ファイルとして先に配信されるので、ここに来るのはそれ以外のURLだけ。
//
// - 原文のURLの書き方の揺れ(https://付き、URLエンコード)を、正規の形へリダイレクトする。
// - 訳がまだ無いページでは、翻訳をリクエストする画面(サイトのビルドが作った静的ファイル)を返す。
// - /api/request: bot判定で確かめてから、順番待ちの列に入れ、翻訳のワークフローを起動する。
// - /api/status: リクエストしたページの状態を返す。
// - 定期実行: 順番待ちのページが残っていれば、翻訳のワークフローを起動する。
//
// 訳文やサイトの部品、Markdownの解析は読み込まない。Workerを小さく保ち、ページが増えてもデプロイの上限に届かないようにする。
import { Effect, Option, Schema } from "effect"
import { fillRequestPage, NOT_FOUND_PAGE_DIRECTORY, REQUEST_PAGE_DIRECTORY } from "../../core/request-page.ts"
import type { Env } from "../../layers/cloudflare/bindings.ts"
import type { Fetch } from "../../layers/http/fetch.ts"
import { describeCause } from "../../services/errors.ts"
import { dispatchIfQueued, requestStatus, requestTranslation, resolvePage } from "../../services/request.ts"
import { layerFor, scheduledLayerFor } from "./layer.ts"
import { apiNotFound, json, notFound, officialRedirect, redirect, rejection, requestPage, unexpected } from "./response.ts"

// リクエストの本文。読者のブラウザから来るので、形を確かめてから使う。
const RequestBody = Schema.Struct({ page: Schema.optional(Schema.String), token: Schema.optional(Schema.String) })
const decodeBody = Schema.decodeUnknownOption(RequestBody)

const handleRequest = Effect.fn("handleRequest")(function* (request: Request) {
  // JSONとして読めない本文は、空の本文として扱う。対象外のURLとして断る。
  const raw: unknown = yield* Effect.tryPromise(() => request.json()).pipe(Effect.orElseSucceed(() => ({})))
  const body = Option.getOrElse(decodeBody(raw), () => ({ page: undefined, token: undefined }))

  const reply = yield* requestTranslation({
    page: body.page ?? "",
    token: body.token ?? "",
    ip: request.headers.get("cf-connecting-ip") ?? ""
  })

  return reply.kind === "accepted" ? json(reply.reply) : rejection(reply.reason)
})

const handleStatus = Effect.fn("handleStatus")(function* (url: URL) {
  const reply = yield* requestStatus(url.searchParams.get("page") ?? "")

  return Option.match(reply, { onNone: () => rejection("unsupported"), onSome: (status) => json(status) })
})

// Cloudflareがcronの起動で渡すもの。使わない。
interface ScheduledController {
  readonly scheduledTime: number
  readonly cron: string
}

/** 訳がまだ無いページの画面が、サイトのビルドに無かった。 */
class RequestPageMissing extends Schema.TaggedError<RequestPageMissing, { readonly brand: unique symbol }>()("RequestPageMissing", {
  status: Schema.Finite
}) {}

// 画面はサイトのビルドが静的ファイルとして作る。どのページかとサイトキーだけを埋めて返す。
const untranslatedPage = Effect.fn("untranslatedPage")(function* (url: URL, page: string, env: Env) {
  const response = yield* Effect.promise(() => env.ASSETS.fetch(new URL(`/${REQUEST_PAGE_DIRECTORY}/`, url).toString()))
  const html = response.ok ? fillRequestPage(yield* Effect.promise(() => response.text()), page, env.TURNSTILE_SITE_KEY) : undefined

  if (html === undefined) {
    return yield* new RequestPageMissing({ status: response.status })
  }

  return requestPage(html)
})

// 開けないURLの画面も、サイトのビルドが作った静的ファイル。読めなければ、文字だけで答える。
const notFoundPage = Effect.fn("notFoundPage")(function* (url: URL, env: Env) {
  const response = yield* Effect.promise(() => env.ASSETS.fetch(new URL(`/${NOT_FOUND_PAGE_DIRECTORY}/`, url).toString()))

  return notFound(response.ok ? yield* Effect.promise(() => response.text()) : undefined)
})

// 画面として開かれたか。画像やスクリプトとして読まれた、無いファイルには、画面を返さない。
const wantsHtml = (request: Request): boolean => (request.headers.get("accept") ?? "").includes("text/html")

const handlePage = Effect.fn("handlePage")(function* (request: Request, url: URL, env: Env) {
  const reply = yield* resolvePage(url.pathname)

  if (reply.kind === "redirect") {
    return redirect(reply.location)
  }

  if (reply.kind === "official") {
    return officialRedirect(reply.location)
  }

  if (reply.kind === "untranslated") {
    return yield* untranslatedPage(url, reply.page, env)
  }

  return wantsHtml(request) ? yield* notFoundPage(url, env) : notFound()
})

const route = Effect.fn("route")(function* (request: Request, env: Env) {
  const url = new URL(request.url)

  if (url.pathname === "/api/request" && request.method === "POST") {
    return yield* handleRequest(request)
  }

  if (url.pathname === "/api/status" && request.method === "GET") {
    return yield* handleStatus(url)
  }

  return url.pathname.startsWith("/api/") ? apiNotFound() : yield* handlePage(request, url, env)
})

/** Workerを作る。`fetch`は、原文のリポジトリ、bot判定、ワークフローの起動に使う。 */
export const createWorker = (fetch: Fetch) => ({
  fetch: (request: Request, env: Env): Promise<Response> =>
    Effect.runPromise(
      route(request, env).pipe(
        Effect.provide(layerFor(request, env, fetch)),
        // 型付きのエラー(D1の障害など)も想定外の欠陥も、詳細はログにだけ残し、一般的な文言で答える。
        Effect.catchCause((cause) => Effect.logError("request failed", describeCause(cause)).pipe(Effect.as(unexpected())))
      )
    ),
  scheduled: (_controller: ScheduledController, env: Env): Promise<void> =>
    Effect.runPromise(
      dispatchIfQueued().pipe(
        Effect.flatMap((queued) => Effect.logInfo(`scheduled: ${queued} queued`)),
        Effect.provide(scheduledLayerFor(env, fetch)),
        Effect.catchCause((cause) => Effect.logError("scheduled failed", describeCause(cause)))
      )
    )
})

// Workerの`fetch`は、`globalThis`以外を`this`にして呼ぶと「Illegal invocation」で失敗する。
// 層は`options.fetch(...)`の形で呼ぶので、そのまま渡さず、`this`を持たない関数に包む。
export default createWorker((url, init) => fetch(url, init))

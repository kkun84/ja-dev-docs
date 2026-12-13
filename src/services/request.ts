import { Effect, Option } from "effect"
import { PUBLISHED_REPLY, statusReply, type Rejection, type StatusReply } from "../core/reply.ts"
import { isTooLong, japaneseOf, officialPageOfSitePath, pageId, parsePageUrl, parseSitePath, type PageRef } from "../core/source.ts"
import { BotCheck, PublishedPages, RateLimiter, RequestQueue, SourceDocuments, WorkflowDispatcher } from "./ports.ts"
import { readSourceFile } from "./source-file.ts"

/** 翻訳リクエストの入力。読者のブラウザから来るので、どれも信用しない。 */
interface TranslationRequest {
  /** 原文のURLか、このサイトでのページの場所。 */
  readonly page: string
  /** bot判定のトークン。 */
  readonly token: string
  /** 読者のIPアドレス。 */
  readonly ip: string
}

/** リクエストへの答え。受け付けなかったときは、その理由。 */
type RequestReply = { readonly kind: "accepted"; readonly reply: StatusReply } | { readonly kind: "rejected"; readonly reason: Rejection }

const idOf = (ref: PageRef): string => pageId(ref.source.host, ref.path)

const rejected = (reason: Rejection): RequestReply => ({ kind: "rejected", reason })

const currentStatus = (page: string) => RequestQueue.use((queue) => queue.status(page)).pipe(Effect.map(Option.getOrUndefined))

// 列に入れてはいけないページなら、その理由。打ち間違いなどで原文が無いページと、原文が長すぎるページは列に入れない。
const sourceProblem = Effect.fn("sourceProblem")(function* (ref: PageRef) {
  const text = yield* readSourceFile(ref)

  if (Option.isNone(text)) {
    return "source-not-found" as const
  }

  return isTooLong(text.value) ? ("too-large" as const) : undefined
})

const enqueue = Effect.fn("enqueue")(function* (ref: PageRef) {
  const page = idOf(ref)

  if (yield* (yield* PublishedPages).has(page)) {
    return { kind: "accepted", reply: PUBLISHED_REPLY } satisfies RequestReply
  }

  // 前にリクエストされたページは、そのときに確かめてあるので、確かめ直さない。
  const problem = (yield* currentStatus(page)) === undefined ? yield* sourceProblem(ref) : undefined

  if (problem !== undefined) {
    return rejected(problem)
  }

  if (!(yield* (yield* RequestQueue).add(page))) {
    return rejected("daily-limit")
  }

  // 記録と同時に、翻訳のワークフローを毎回起動する。実行中かどうかは判定しない。
  yield* (yield* WorkflowDispatcher).dispatch

  return { kind: "accepted", reply: statusReply(yield* currentStatus(page), false) } satisfies RequestReply
})

/**
 * 翻訳リクエストを受け付ける。
 *
 * 回数の制限、URLの正規化、bot判定を通ったものだけを列に入れ、翻訳のワークフローを起動する。
 */
export const requestTranslation = Effect.fn("requestTranslation")(function* (request: TranslationRequest) {
  if (!(yield* (yield* RateLimiter).allow(request.ip))) {
    return rejected("rate-limited")
  }

  const ref = parsePageUrl(request.page)

  if (ref === undefined) {
    return rejected("unsupported")
  }

  const human = yield* (yield* BotCheck).verify(request.token, request.ip).pipe(Effect.option)

  if (Option.isNone(human)) {
    return rejected("not-ready")
  }

  return human.value ? yield* enqueue(ref) : rejected("bot-check-failed")
})

/** リクエストしたページの状況。対象外のURLは`None`。 */
export const requestStatus = Effect.fn("requestStatus")(function* (page: string) {
  const ref = parsePageUrl(page)

  if (ref === undefined) {
    return Option.none<StatusReply>()
  }

  const id = idOf(ref)

  return Option.some(statusReply(yield* currentStatus(id), yield* (yield* PublishedPages).has(id)))
})

/** 訳が無いページのURLへの答え。 */
type PageReply =
  /** 対象外のURL。 */
  | { readonly kind: "not-found" }
  /** 正規の形(`https://`なし)以外で来た。正規の形へ移す。訳があれば静的ファイルが返る。 */
  | { readonly kind: "redirect"; readonly location: string }
  /** まだ訳が無い。翻訳をリクエストする画面を返す。 */
  | { readonly kind: "untranslated"; readonly page: string }
  /** 原文のサイトに公式の日本語版がある。そこへ移す。 */
  | { readonly kind: "official"; readonly location: string }

// 原文のページに公式の日本語版があれば、その案内先。日本語版の有無は、日本語版のファイルの先頭を読んで確かめる。
const officialPageOfRef = Effect.fn("officialPageOfRef")(function* (ref: PageRef) {
  const japanese = japaneseOf(ref)
  const start = japanese === undefined ? Option.none<string>() : yield* (yield* SourceDocuments).readStart(japanese.check)

  return japanese !== undefined && Option.isSome(start) && japanese.isJapanese(start.value) ? japanese.page : undefined
})

/** このサイトのURLのパスから、どう答えるかを決める。訳があるページは静的ファイルとして先に配信されるので、ここには来ない。 */
export const resolvePage = Effect.fn("resolvePage")(function* (pathname: string) {
  const ref = parseSitePath(pathname)

  if (ref === undefined) {
    const official = officialPageOfSitePath(pathname)

    return (official === undefined ? { kind: "not-found" } : { kind: "official", location: official }) satisfies PageReply
  }

  const page = idOf(ref)

  if (pathname !== `/${page}`) {
    return { kind: "redirect", location: `/${page}` } satisfies PageReply
  }

  const official = yield* officialPageOfRef(ref)

  return (official === undefined ? { kind: "untranslated", page } : { kind: "official", location: official }) satisfies PageReply
})

/**
 * 順番待ちのページが残っていれば、翻訳のワークフローを起動する。Workerの定期実行から呼ぶ。
 *
 * リクエストのたびの起動が失敗したときや、GitHub Actionsの定期実行が遅れたときにも、列が止まらないようにする。
 */
export const dispatchIfQueued = Effect.fn("dispatchIfQueued")(function* () {
  const queued = yield* (yield* RequestQueue).countQueued

  if (queued > 0) {
    yield* (yield* WorkflowDispatcher).dispatch
  }

  return queued
})

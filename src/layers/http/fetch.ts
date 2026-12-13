import { Effect, Option } from "effect"
import { SourceUnavailable } from "../../services/errors.ts"

/** HTTPの要求を送る関数。Node.jsとWorkerの`fetch`を、そのまま渡せる。 */
export type Fetch = (url: string, init?: RequestInit) => Promise<Response>

/** 応答を待つ時間の上限を付ける。 */
export const withTimeout = (init: RequestInit, millis: number): RequestInit => ({ ...init, signal: AbortSignal.timeout(millis) })

/** 原文が無いことを示す応答の状態。 */
export const NOT_FOUND = 404

/**
 * 応答の本文を`read`で読む。`read`が`None`を返した応答は、`absent`が受け入れる状態なら原文が無いとして`None`にし、
 * ほかはSourceUnavailableにする。
 */
export const readOptional = (
  fetch: Fetch,
  url: string,
  init: RequestInit,
  read: (response: Response) => Promise<Option.Option<string>>,
  absent: (status: number) => boolean
) =>
  Effect.tryPromise({
    try: async () => {
      const response = await fetch(url, init)

      return { status: response.status, body: await read(response) }
    },
    catch: (error) => new SourceUnavailable({ url, detail: String(error) })
  }).pipe(
    Effect.flatMap(({ status, body }) =>
      Option.isSome(body) || absent(status) ? Effect.succeed(body) : Effect.fail(new SourceUnavailable({ url, detail: `HTTP ${status}` }))
    )
  )

/** 本文を文字列で読む。404は`None`にし、ほかの失敗はSourceUnavailableにする。 */
export const readOptionalText = (fetch: Fetch, url: string, init: RequestInit) =>
  readOptional(
    fetch,
    url,
    init,
    async (response) => (response.ok ? Option.some(await response.text()) : Option.none()),
    (status) => status === NOT_FOUND
  )

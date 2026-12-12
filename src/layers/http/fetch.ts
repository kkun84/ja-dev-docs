import { Effect, Option } from "effect"
import { SourceUnavailable } from "../../services/errors.ts"

/** HTTPの要求を送る関数。Node.jsとWorkerの`fetch`を、そのまま渡せる。 */
export type Fetch = (url: string, init?: RequestInit) => Promise<Response>

/** 応答を待つ時間の上限を付ける。 */
export const withTimeout = (init: RequestInit, millis: number): RequestInit => ({ ...init, signal: AbortSignal.timeout(millis) })

const NOT_FOUND = 404

/** 本文を文字列で読む。404は`None`にし、ほかの失敗はSourceUnavailableにする。 */
export const readOptionalText = (fetch: Fetch, url: string, init: RequestInit) =>
  Effect.tryPromise({
    try: async () => {
      const response = await fetch(url, init)

      return { status: response.status, body: response.ok ? Option.some(await response.text()) : Option.none<string>() }
    },
    catch: (error) => new SourceUnavailable({ url, detail: String(error) })
  }).pipe(
    Effect.flatMap(({ status, body }) => {
      if (status === NOT_FOUND) {
        return Effect.succeed(Option.none<string>())
      }

      return Option.isSome(body) ? Effect.succeed(body) : Effect.fail(new SourceUnavailable({ url, detail: `HTTP ${status}` }))
    })
  )

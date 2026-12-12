import { Effect, Schema } from "effect"
import { QueueUnavailable } from "../../services/errors.ts"
import type { D1Client } from "../d1/client.ts"
import { inlineParams } from "../d1/literal.ts"
import { withTimeout, type Fetch } from "./fetch.ts"

const API = "https://api.cloudflare.com/client/v4"
const TIMEOUT_MILLIS = 30_000

const Failure = Schema.Array(Schema.Struct({ message: Schema.String }))

const DatabaseList = Schema.Struct({
  success: Schema.Boolean,
  errors: Failure,
  result: Schema.optional(Schema.Array(Schema.Struct({ uuid: Schema.String, name: Schema.String })))
})

// 文ごとの結果の配列。1つの要求で1つの文しか送らない。
const QueryResult = Schema.Struct({
  success: Schema.Boolean,
  errors: Failure,
  result: Schema.optional(Schema.Array(Schema.Struct({ results: Schema.optional(Schema.Array(Schema.Unknown)) })))
})

const unavailable = (detail: string) => new QueueUnavailable({ detail })

const failed = (path: string, errors: ReadonlyArray<{ readonly message: string }>) =>
  unavailable(`D1 ${path}: ${errors.map((error) => error.message).join("; ") || "unsuccessful"}`)

interface D1RestOptions {
  readonly fetch: Fetch
  readonly accountId: string
  /** D1の読み書きの権限を持つAPIトークン。 */
  readonly apiToken: string
  /** データベースの名前。IDは名前から引く。 */
  readonly database: string
}

/**
 * GitHub ActionsからD1を、CloudflareのREST APIで読み書きする。
 *
 * Workerに列を操作するAPIを置かないので、共有の秘密が要らない。認証はAPIトークンだけで済む。
 */
export const d1RestClient = (options: D1RestOptions): Effect.Effect<D1Client> =>
  Effect.gen(function* () {
    const { fetch } = options

    const call = <S extends Schema.Top>(schema: S, path: string, init: RequestInit = {}) =>
      Effect.tryPromise({
        try: async () => {
          const response = await fetch(
            `${API}/accounts/${options.accountId}${path}`,
            withTimeout(
              { ...init, headers: { authorization: `Bearer ${options.apiToken}`, "content-type": "application/json" } },
              TIMEOUT_MILLIS
            )
          )

          const body: unknown = await response.json()

          return body
        },
        catch: (error) => unavailable(`D1 ${path}: ${String(error)}`)
      }).pipe(
        Effect.flatMap((body) =>
          Schema.decodeUnknownEffect(schema)(body).pipe(Effect.mapError((issue) => unavailable(`D1 ${path}: ${String(issue)}`)))
        )
      )

    // データベースのIDは、最初に使うときに1回だけ引く。
    const databaseId = yield* Effect.cached(
      call(DatabaseList, `/d1/database?name=${encodeURIComponent(options.database)}`).pipe(
        Effect.flatMap((list) => {
          const found = list.result?.find((database) => database.name === options.database)

          return list.success && found !== undefined ? Effect.succeed(found.uuid) : Effect.fail(failed("/d1/database", list.errors))
        })
      )
    )

    return {
      query: (sql, params) =>
        databaseId.pipe(
          Effect.flatMap((id) => {
            const path = `/d1/database/${id}/query`

            return call(QueryResult, path, { method: "POST", body: JSON.stringify({ sql: inlineParams(sql, params) }) }).pipe(
              Effect.flatMap((reply) =>
                reply.success ? Effect.succeed(reply.result?.[0]?.results ?? []) : Effect.fail(failed(path, reply.errors))
              )
            )
          })
        )
    } satisfies D1Client
  })

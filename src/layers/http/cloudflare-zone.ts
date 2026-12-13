import { Effect, Schema } from "effect"
import { ZoneUpdateFailed } from "../../services/errors.ts"
import { callCloudflareApi } from "./cloudflare-api.ts"
import type { Fetch } from "./fetch.ts"

/** CloudflareのAPIの応答の`errors`。 */
export const Failure = Schema.Array(Schema.Struct({ message: Schema.String }))

const Done = Schema.Struct({ success: Schema.Boolean, errors: Failure })

// CloudflareのAPIの応答は、どれも`success`と`errors`と`result`を持つ包みで返る。
const ZoneList = Schema.Struct({
  success: Schema.Boolean,
  errors: Failure,
  result: Schema.optional(Schema.NullOr(Schema.Array(Schema.Struct({ id: Schema.String, name: Schema.String }))))
})

export const failed = (detail: string) => new ZoneUpdateFailed({ detail })

export const refused = (path: string, errors: ReadonlyArray<{ readonly message: string }>) => {
  const reasons = errors.map((error) => error.message).join("; ")

  return failed(`${path}: ${reasons === "" ? "unsuccessful" : reasons}`)
}

interface ZoneApiOptions {
  readonly fetch: Fetch
  /** ゾーンを読む権限と、変える項目を編集する権限を持つAPIトークン。 */
  readonly apiToken: string
}

/**
 * ゾーンのAPIを呼ぶ関数。`call`は応答をSchemaでdecodeして、HTTPの状態と一緒に返す。
 * `change`は書き込みを送り、`success`でなければ失敗にする。
 */
export const zoneApi = (options: ZoneApiOptions) => {
  const call = <S extends Schema.Top>(schema: S, path: string, init: RequestInit = {}) =>
    Effect.tryPromise({
      try: () => callCloudflareApi(options.fetch, options.apiToken, path, init),
      catch: (error) => failed(`${path}: ${String(error)}`)
    }).pipe(
      Effect.flatMap(({ status, body }) =>
        Schema.decodeUnknownEffect(schema)(body).pipe(
          Effect.map((reply) => ({ status, reply })),
          Effect.mapError((issue) => failed(`${path}: ${String(issue)}`))
        )
      )
    )

  const change = (path: string, init: RequestInit) =>
    call(Done, path, init).pipe(Effect.flatMap(({ reply }) => (reply.success ? Effect.void : Effect.fail(refused(path, reply.errors)))))

  return { call, change }
}

export type ZoneApi = ReturnType<typeof zoneApi>

/** ゾーンの名前からIDを引く。 */
export const findZoneId = Effect.fn("findZoneId")(function* (api: ZoneApi, zone: string) {
  const path = `/zones?name=${encodeURIComponent(zone)}`
  const { reply } = yield* api.call(ZoneList, path)

  if (!reply.success) {
    return yield* refused(path, reply.errors)
  }

  const found = reply.result?.find((candidate) => candidate.name === zone)

  if (found === undefined) {
    return yield* failed(`zone ${zone} is not found`)
  }

  return found.id
})

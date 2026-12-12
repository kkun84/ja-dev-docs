import { Effect, Schema } from "effect"
import { planRuleChanges, type FirewallRule, type RuleChanges } from "../../core/firewall.ts"
import { FirewallUpdateFailed } from "../../services/errors.ts"
import { callCloudflareApi } from "./cloudflare-api.ts"
import type { Fetch } from "./fetch.ts"

const PHASE = "http_request_firewall_custom"

const Failure = Schema.Array(Schema.Struct({ message: Schema.String }))

// CloudflareのAPIの応答は、どれも`success`と`errors`と`result`を持つ包みで返る。
const ZoneList = Schema.Struct({
  success: Schema.Boolean,
  errors: Failure,
  result: Schema.optional(Schema.NullOr(Schema.Array(Schema.Struct({ id: Schema.String, name: Schema.String }))))
})

const RulesetReply = Schema.Struct({
  success: Schema.Boolean,
  errors: Failure,
  result: Schema.optional(
    Schema.NullOr(
      Schema.Struct({
        id: Schema.String,
        rules: Schema.optional(
          Schema.Array(
            Schema.Struct({
              id: Schema.String,
              ref: Schema.optional(Schema.String),
              description: Schema.optional(Schema.String),
              expression: Schema.String,
              action: Schema.String,
              enabled: Schema.optional(Schema.Boolean)
            })
          )
        )
      })
    )
  )
})

const Done = Schema.Struct({ success: Schema.Boolean, errors: Failure })

const failed = (detail: string) => new FirewallUpdateFailed({ detail })

const refused = (path: string, errors: ReadonlyArray<{ readonly message: string }>) => {
  const reasons = errors.map((error) => error.message).join("; ")

  return failed(`${path}: ${reasons === "" ? "unsuccessful" : reasons}`)
}

interface RulesetsOptions {
  readonly fetch: Fetch
  /** ゾーンを読む権限と、ゾーンのWAFを編集する権限を持つAPIトークン。 */
  readonly apiToken: string
  /** ゾーンの名前。IDは名前から引く。 */
  readonly zone: string
  readonly rules: ReadonlyArray<FirewallRule>
}

const ruleBody = (rule: FirewallRule) => JSON.stringify({ ...rule, enabled: true })

/**
 * ゾーンのWAFカスタムルールを、決めたルールに合わせる。
 *
 * ルールを1つずつ足し、直し、消すので、ゾーンにあるほかのルールはそのまま残る。行った変更を返す。
 */
export const syncFirewallRules = Effect.fn("syncFirewallRules")(function* (options: RulesetsOptions) {
  const { fetch } = options

  const call = <S extends Schema.Top>(schema: S, path: string, init: RequestInit = {}) =>
    Effect.tryPromise({
      try: () => callCloudflareApi(fetch, options.apiToken, path, init),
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

  const zonesPath = `/zones?name=${encodeURIComponent(options.zone)}`
  const zones = yield* call(ZoneList, zonesPath)

  if (!zones.reply.success) {
    return yield* refused(zonesPath, zones.reply.errors)
  }

  const zone = zones.reply.result?.find((found) => found.name === options.zone)

  if (zone === undefined) {
    return yield* failed(`zone ${options.zone} is not found`)
  }

  const entrypoint = `/zones/${zone.id}/rulesets/phases/${PHASE}/entrypoint`
  const current = yield* call(RulesetReply, entrypoint)

  // ゾーンにまだカスタムルールが1つも無いと、ルールセットが無く404が返る。ルールセットを作って、ルールをまとめて置く。
  if (current.status === 404) {
    yield* change(entrypoint, {
      method: "PUT",
      body: JSON.stringify({ rules: options.rules.map((rule) => ({ ...rule, enabled: true })) })
    })

    return { create: options.rules, update: [], remove: [] } satisfies RuleChanges
  }

  const ruleset = current.reply.result

  if (!current.reply.success || ruleset === undefined || ruleset === null) {
    return yield* refused(entrypoint, current.reply.errors)
  }

  const changes = planRuleChanges(ruleset.rules ?? [], options.rules)
  const rulesPath = `/zones/${zone.id}/rulesets/${ruleset.id}/rules`

  for (const rule of changes.create) {
    yield* change(rulesPath, { method: "POST", body: ruleBody(rule) })
  }

  for (const { id, rule } of changes.update) {
    yield* change(`${rulesPath}/${id}`, { method: "PATCH", body: ruleBody(rule) })
  }

  for (const id of changes.remove) {
    yield* change(`${rulesPath}/${id}`, { method: "DELETE" })
  }

  return changes
})

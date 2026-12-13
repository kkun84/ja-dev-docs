import { Effect, Schema } from "effect"
import { planRuleChanges, type FirewallRule, type RuleChanges } from "../../core/firewall.ts"
import { Failure, refused, type ZoneApi } from "./cloudflare-zone.ts"

const PHASE = "http_request_firewall_custom"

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

interface RulesetsOptions {
  /** ゾーンのWAFを編集する権限を持つAPIトークンで呼ぶ。 */
  readonly api: ZoneApi
  readonly zoneId: string
  readonly rules: ReadonlyArray<FirewallRule>
}

const ruleBody = (rule: FirewallRule) => JSON.stringify({ ...rule, enabled: true })

/**
 * ゾーンのWAFカスタムルールを、決めたルールに合わせる。
 *
 * ルールを1つずつ足し、直し、消すので、ゾーンにあるほかのルールはそのまま残る。行った変更を返す。
 */
export const syncFirewallRules = Effect.fn("syncFirewallRules")(function* (options: RulesetsOptions) {
  const { api } = options

  const entrypoint = `/zones/${options.zoneId}/rulesets/phases/${PHASE}/entrypoint`
  const current = yield* api.call(RulesetReply, entrypoint)

  // ゾーンにまだカスタムルールが1つも無いと、ルールセットが無く404が返る。ルールセットを作って、ルールをまとめて置く。
  if (current.status === 404) {
    yield* api.change(entrypoint, {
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
  const rulesPath = `/zones/${options.zoneId}/rulesets/${ruleset.id}/rules`

  for (const rule of changes.create) {
    yield* api.change(rulesPath, { method: "POST", body: ruleBody(rule) })
  }

  for (const { id, rule } of changes.update) {
    yield* api.change(`${rulesPath}/${id}`, { method: "PATCH", body: ruleBody(rule) })
  }

  for (const id of changes.remove) {
    yield* api.change(`${rulesPath}/${id}`, { method: "DELETE" })
  }

  return changes
})

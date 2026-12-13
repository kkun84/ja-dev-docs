import { Effect, Schema } from "effect"
import { planSettingChanges, type ZoneSetting } from "../../core/zone-settings.ts"
import { Failure, refused, type ZoneApi } from "./cloudflare-zone.ts"

const SettingReply = Schema.Struct({
  success: Schema.Boolean,
  errors: Failure,
  result: Schema.optional(Schema.NullOr(Schema.Struct({ id: Schema.String, value: Schema.Json })))
})

interface ZoneSettingsOptions {
  /** ゾーンの設定を編集する権限(Zone Settings Edit)を持つAPIトークンで呼ぶ。 */
  readonly api: ZoneApi
  readonly zoneId: string
  readonly settings: ReadonlyArray<ZoneSetting>
}

/**
 * ゾーンの設定を、決めた値に合わせる。
 *
 * 決めた項目だけを1つずつ読み、違う項目だけを書く。ほかの項目には触れない。変えた項目を返す。
 */
export const syncZoneSettings = Effect.fn("syncZoneSettings")(function* (options: ZoneSettingsOptions) {
  const { api } = options
  const current = new Map<string, Schema.Json>()

  for (const setting of options.settings) {
    const path = `/zones/${options.zoneId}/settings/${setting.id}`
    const { reply } = yield* api.call(SettingReply, path)

    if (!reply.success || reply.result === undefined || reply.result === null) {
      return yield* refused(path, reply.errors)
    }

    current.set(setting.id, reply.result.value)
  }

  const changes = planSettingChanges(current, options.settings)

  for (const setting of changes) {
    yield* api.change(`/zones/${options.zoneId}/settings/${setting.id}`, {
      method: "PATCH",
      body: JSON.stringify({ value: setting.value })
    })
  }

  return changes
})

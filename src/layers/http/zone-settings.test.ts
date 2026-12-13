import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import type { ZoneSetting } from "../../core/zone-settings.ts"
import { ZoneUpdateFailed } from "../../services/errors.ts"
import { zoneApi } from "./cloudflare-zone.ts"
import type { Fetch } from "./fetch.ts"
import { syncZoneSettings } from "./zone-settings.ts"

// 決めた応答を順に返し、送られた要求を覚えておく偽のfetch。
const fakeFetch = (...responses: ReadonlyArray<() => Response>) => {
  const sent: Array<{ readonly url: string; readonly method: string; readonly body: unknown }> = []

  const fetch: Fetch = (url, init) => {
    sent.push({ url, method: init?.method ?? "GET", body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined })

    const next = responses[sent.length - 1]

    return next === undefined ? Promise.reject(new Error("network down")) : Promise.resolve(next())
  }

  return { fetch, sent }
}

const json =
  (body: Schema.Json, status = 200) =>
  () =>
    new Response(JSON.stringify(body), { status })

const ok = (result: Schema.Json) => json({ success: true, errors: [], result })
const SETTINGS = "https://api.cloudflare.com/client/v4/zones/zone-1/settings"

const settings: ReadonlyArray<ZoneSetting> = [
  { id: "min_tls_version", value: "1.2" },
  { id: "security_header", value: { strict_transport_security: { enabled: true } } }
]

const options = (fetch: Fetch) => ({ api: zoneApi({ fetch, apiToken: "token" }), zoneId: "zone-1", settings })

describe("syncZoneSettings", () => {
  it.effect("決めた項目を読み、値が違う項目だけを書く", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(
        ok({ id: "min_tls_version", value: "1.0" }),
        ok({ id: "security_header", value: { strict_transport_security: { enabled: true } } }),
        ok({ id: "min_tls_version", value: "1.2" })
      )

      const changes = yield* syncZoneSettings(options(fetch))

      expect(changes).toStrictEqual([settings[0]])
      expect(sent).toStrictEqual([
        { url: `${SETTINGS}/min_tls_version`, method: "GET", body: undefined },
        { url: `${SETTINGS}/security_header`, method: "GET", body: undefined },
        { url: `${SETTINGS}/min_tls_version`, method: "PATCH", body: { value: "1.2" } }
      ])
    })
  )

  it.effect("読めないとき、書くのを断られたときは、ZoneUpdateFailed", () =>
    Effect.gen(function* () {
      const attempt = (...responses: ReadonlyArray<() => Response>) => Effect.flip(syncZoneSettings(options(fakeFetch(...responses).fetch)))

      const unreadable = yield* attempt(json({ success: false, errors: [{ message: "Authentication error" }], result: null }, 403))

      const unwritable = yield* attempt(
        ok({ id: "min_tls_version", value: "1.0" }),
        ok({ id: "security_header", value: {} }),
        json({ success: false, errors: [{ message: "Unauthorized to access requested resource" }] }, 403)
      )

      expect(unreadable).toBeInstanceOf(ZoneUpdateFailed)
      expect(unreadable.detail).toContain("Authentication error")
      expect(unwritable.detail).toContain("min_tls_version: Unauthorized")
    })
  )
})

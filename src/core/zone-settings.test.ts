import type { Schema } from "effect"
import { describe, expect, it } from "vitest"
import { ZONE_SETTINGS, planSettingChanges, type ZoneSetting } from "./zone-settings.ts"

describe("ZONE_SETTINGS", () => {
  it("TLSは1.2から受け、HSTSは12か月でサブドメインにも掛け、preloadは付けず、nosniffを付ける", () => {
    expect(ZONE_SETTINGS).toStrictEqual([
      { id: "min_tls_version", value: "1.2" },
      {
        id: "security_header",
        value: {
          strict_transport_security: { enabled: true, max_age: 31_536_000, include_subdomains: true, preload: false, nosniff: true }
        }
      }
    ])
  })
})

describe("planSettingChanges", () => {
  const settings: ReadonlyArray<ZoneSetting> = [
    { id: "min_tls_version", value: "1.2" },
    { id: "security_header", value: { strict_transport_security: { enabled: true, max_age: 10 } } }
  ]

  it("値が違う項目と、読めなかった項目だけを返す", () => {
    expect(planSettingChanges(new Map([["min_tls_version", "1.0"]]), settings)).toStrictEqual(settings)
  })

  it("オブジェクトのキーの並び順が違うだけなら、同じとみなす", () => {
    const current = new Map<string, Schema.Json>([
      ["min_tls_version", "1.2"],
      ["security_header", { strict_transport_security: { max_age: 10, enabled: true } }]
    ])

    expect(planSettingChanges(current, settings)).toStrictEqual([])
  })

  it("入れ子の値が違えば、変える", () => {
    const current = new Map<string, Schema.Json>([
      ["min_tls_version", "1.2"],
      ["security_header", { strict_transport_security: { enabled: false, max_age: 10 } }]
    ])

    expect(planSettingChanges(current, settings)).toStrictEqual([settings[1]])
  })
})

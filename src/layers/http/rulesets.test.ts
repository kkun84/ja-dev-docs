import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import type { FirewallRule } from "../../core/firewall.ts"
import { ZoneUpdateFailed } from "../../services/errors.ts"
import { zoneApi } from "./cloudflare-zone.ts"
import type { Fetch } from "./fetch.ts"
import { syncFirewallRules } from "./rulesets.ts"

interface Sent {
  readonly url: string
  readonly method: string
  readonly body: unknown
  readonly authorization: string | null
}

// 決めた応答を順に返し、送られた要求を覚えておく偽のfetch。
const fakeFetch = (...responses: ReadonlyArray<() => Response>) => {
  const sent: Sent[] = []

  const fetch: Fetch = (url, init) => {
    sent.push({
      url,
      method: init?.method ?? "GET",
      body: typeof init?.body === "string" ? JSON.parse(init.body) : undefined,
      authorization: new Headers(init?.headers).get("authorization")
    })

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
const ENTRYPOINT = "https://api.cloudflare.com/client/v4/zones/zone-1/rulesets/phases/http_request_firewall_custom/entrypoint"
const RULES = "https://api.cloudflare.com/client/v4/zones/zone-1/rulesets/rs-1/rules"

const rule = (name: string, expression = name): FirewallRule => ({
  ref: `ja-dev-docs-${name}`,
  description: name,
  expression,
  action: "block"
})

const options = (fetch: Fetch, rules: ReadonlyArray<FirewallRule>) => ({
  api: zoneApi({ fetch, apiToken: "token" }),
  zoneId: "zone-1",
  rules
})

describe("syncFirewallRules", () => {
  it.effect("カスタムルールのルールセットが無ければ、作ってルールをまとめて置く", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(
        json({ success: false, errors: [{ code: 10003, message: "could not find entrypoint ruleset" }], result: null }, 404),
        ok({ id: "rs-1", rules: [] })
      )

      const changes = yield* syncFirewallRules(options(fetch, [rule("a")]))

      expect(changes).toStrictEqual({ create: [rule("a")], update: [], remove: [] })
      expect(sent.map(({ method, url }) => `${method} ${url}`)).toStrictEqual([`GET ${ENTRYPOINT}`, `PUT ${ENTRYPOINT}`])
      expect(sent[1]?.body).toStrictEqual({ rules: [{ ...rule("a"), enabled: true }] })
      expect(sent[0]?.authorization).toBe("Bearer token")
    })
  )

  it.effect("ルールを1つずつ足し、直し、消して、ほかのルールには触れない", () =>
    Effect.gen(function* () {
      const deployed = [
        { id: "r-a", ...rule("a"), enabled: true },
        { id: "r-b", ...rule("b", "old") },
        { id: "r-old", ...rule("old") },
        { id: "r-other", ref: "other", expression: "x", action: "block" }
      ]

      const { fetch, sent } = fakeFetch(ok({ id: "rs-1", rules: deployed }), ok({}), ok({}), ok({}))

      const changes = yield* syncFirewallRules(options(fetch, [rule("a"), rule("b"), rule("c")]))

      expect(changes).toStrictEqual({ create: [rule("c")], update: [{ id: "r-b", rule: rule("b") }], remove: ["r-old"] })
      expect(sent.slice(1).map(({ method, url, body }) => [method, url, body])).toStrictEqual([
        ["POST", RULES, { ...rule("c"), enabled: true }],
        ["PATCH", `${RULES}/r-b`, { ...rule("b"), enabled: true }],
        ["DELETE", `${RULES}/r-old`, undefined]
      ])
    })
  )

  it.effect("APIが失敗を返したとき、形の違う応答のとき、つながらないときは、ZoneUpdateFailed", () =>
    Effect.gen(function* () {
      const attempt = (...responses: ReadonlyArray<() => Response>) =>
        Effect.flip(syncFirewallRules(options(fakeFetch(...responses).fetch, [rule("a")])))

      const refused = yield* attempt(json({ success: false, errors: [{ message: "Authentication error" }] }, 403))
      const rejected = yield* attempt(ok({ id: "rs-1", rules: [] }), json({ success: false, errors: [{ message: "bad expression" }] }, 400))
      const garbled = yield* attempt(() => new Response("<html>"))
      const unexpected = yield* attempt(json({ rules: "none" }))
      const offline = yield* attempt()

      expect(refused.detail).toContain("Authentication error")
      expect(rejected.detail).toContain("bad expression")
      expect(garbled).toBeInstanceOf(ZoneUpdateFailed)
      expect(unexpected).toBeInstanceOf(ZoneUpdateFailed)
      expect(offline).toBeInstanceOf(ZoneUpdateFailed)
    })
  )
})

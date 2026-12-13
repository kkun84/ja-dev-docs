import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { ZoneUpdateFailed } from "../../services/errors.ts"
import { findZoneId, zoneApi } from "./cloudflare-zone.ts"
import type { Fetch } from "./fetch.ts"

// 決めた応答を順に返し、送られた要求のURLと認証を覚えておく偽のfetch。
const fakeFetch = (...responses: ReadonlyArray<() => Response>) => {
  const sent: Array<{ readonly url: string; readonly authorization: string | null }> = []

  const fetch: Fetch = (url, init) => {
    sent.push({ url, authorization: new Headers(init?.headers).get("authorization") })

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

describe("findZoneId", () => {
  it.effect("ゾーンの名前で引き、名前が一致するゾーンのIDを返す", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(
        ok([
          { id: "zone-0", name: "sub.keke.works" },
          { id: "zone-1", name: "keke.works" }
        ])
      )

      const id = yield* findZoneId(zoneApi({ fetch, apiToken: "token" }), "keke.works")

      expect(id).toBe("zone-1")
      expect(sent).toStrictEqual([{ url: "https://api.cloudflare.com/client/v4/zones?name=keke.works", authorization: "Bearer token" }])
    })
  )

  it.effect("ゾーンが無いとき、APIが失敗を返したとき、形の違う応答のとき、つながらないときは、ZoneUpdateFailed", () =>
    Effect.gen(function* () {
      const attempt = (...responses: ReadonlyArray<() => Response>) =>
        Effect.flip(findZoneId(zoneApi({ fetch: fakeFetch(...responses).fetch, apiToken: "token" }), "keke.works"))

      const missing = yield* attempt(ok([]))
      const noAccess = yield* attempt(json({ success: false, errors: [{ message: "Invalid access token" }] }, 403))
      const unexplained = yield* attempt(json({ success: false, errors: [] }, 500))
      const garbled = yield* attempt(() => new Response("<html>"))
      const offline = yield* attempt()

      expect(missing).toBeInstanceOf(ZoneUpdateFailed)
      expect(missing.detail).toContain("keke.works")
      expect(noAccess.detail).toContain("Invalid access token")
      expect(unexplained.detail).toContain("unsuccessful")
      expect(garbled).toBeInstanceOf(ZoneUpdateFailed)
      expect(offline).toBeInstanceOf(ZoneUpdateFailed)
    })
  )
})

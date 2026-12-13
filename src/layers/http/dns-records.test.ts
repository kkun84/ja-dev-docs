import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import type { MailRecord } from "../../core/mail-dns.ts"
import { ZoneUpdateFailed } from "../../services/errors.ts"
import { zoneApi } from "./cloudflare-zone.ts"
import { syncMailRecords } from "./dns-records.ts"
import type { Fetch } from "./fetch.ts"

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

const list = (result: Schema.Json, totalPages = 1) => json({ success: true, errors: [], result, result_info: { total_pages: totalPages } })

const RECORDS = "https://api.cloudflare.com/client/v4/zones/zone-1/dns_records"

const spf: MailRecord = { type: "TXT", name: "keke.works", content: '"v=spf1 -all"', comment: "ja-dev-docs: SPF" }
const mx: MailRecord = { type: "MX", name: "keke.works", content: ".", priority: 0, comment: "ja-dev-docs: MX" }

const options = (fetch: Fetch) => ({ api: zoneApi({ fetch, apiToken: "token" }), zoneId: "zone-1", records: [spf, mx] })

describe("syncMailRecords", () => {
  it.effect("TXTとMXを読み、足し、直し、消す変更を1回のバッチで送る", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(
        list([
          { id: "t1", type: "TXT", name: "keke.works", content: '"v=spf1 ~all"', comment: "ja-dev-docs: SPF" },
          { id: "t2", type: "TXT", name: "old.keke.works", content: '"v=spf1 -all"', comment: "ja-dev-docs: SPF" }
        ]),
        list([]),
        json({ success: true, errors: [], result: {} })
      )

      const changes = yield* syncMailRecords(options(fetch))

      expect(changes).toStrictEqual({ create: [mx], update: [{ id: "t1", record: spf }], remove: ["t2"] })
      expect(sent).toStrictEqual([
        { url: `${RECORDS}?type=TXT&per_page=5000`, method: "GET", body: undefined },
        { url: `${RECORDS}?type=MX&per_page=5000`, method: "GET", body: undefined },
        {
          url: `${RECORDS}/batch`,
          method: "POST",
          body: { deletes: [{ id: "t2" }], patches: [{ id: "t1", ...spf, ttl: 1 }], posts: [{ ...mx, ttl: 1 }] }
        }
      ])
    })
  )

  it.effect("変えるものが無ければ、書かない", () =>
    Effect.gen(function* () {
      const { fetch, sent } = fakeFetch(
        list([{ id: "t1", type: "TXT", name: "keke.works", content: '"v=spf1 -all"', comment: "ja-dev-docs: SPF" }]),
        list([{ id: "m1", type: "MX", name: "keke.works", content: ".", priority: 0, comment: "ja-dev-docs: MX" }])
      )

      const changes = yield* syncMailRecords(options(fetch))

      expect(changes).toStrictEqual({ create: [], update: [], remove: [] })
      expect(sent).toHaveLength(2)
    })
  )

  it.effect("ほかのSPFやMXがあるとき、読み切れないとき、断られたときは、何も書かずにZoneUpdateFailed", () =>
    Effect.gen(function* () {
      const attempt = (...responses: ReadonlyArray<() => Response>) => {
        const fake = fakeFetch(...responses)

        return Effect.flip(syncMailRecords(options(fake.fetch))).pipe(Effect.map((error) => ({ error, sent: fake.sent })))
      }

      const inTheWay = yield* attempt(
        list([]),
        list([{ id: "m9", type: "MX", name: "keke.works", content: "mail.example.net", priority: 10 }])
      )

      const tooMany = yield* attempt(list([], 2))
      const refused = yield* attempt(json({ success: false, errors: [{ message: "Authentication error" }], result: null }, 403))

      const rejected = yield* attempt(
        list([]),
        list([]),
        json({ success: false, errors: [{ message: "Content for MX record is invalid" }] }, 400)
      )

      expect(inTheWay.error).toBeInstanceOf(ZoneUpdateFailed)
      expect(inTheWay.error.detail).toContain("MX keke.works mail.example.net")
      expect(inTheWay.sent).toHaveLength(2)
      expect(tooMany.error.detail).toContain("more than 5000 records")
      expect(refused.error.detail).toContain("Authentication error")
      expect(rejected.error.detail).toContain("Content for MX record is invalid")
    })
  )
})

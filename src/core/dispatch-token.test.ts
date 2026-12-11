import { describe, expect, it } from "@effect/vitest"
import { describeVerdict, judgeDispatchToken, needsAttention, parseExpiration } from "./dispatch-token.ts"

const NOW = new Date("2026-12-11T09:00:00Z")
const ok = (expiration?: string) => ({ status: 200, expiration })

describe("parseExpiration", () => {
  it("GitHubの書き方の期限を読む。UTCと時差の両方", () => {
    expect(parseExpiration("2026-11-23 17:12:42 UTC")?.toISOString()).toBe("2026-11-23T17:12:42.000Z")
    expect(parseExpiration("2026-11-23 09:12:42 -0800")?.toISOString()).toBe("2026-11-23T17:12:42.000Z")
    expect(parseExpiration("2026-11-24 02:12:42 +0900")?.toISOString()).toBe("2026-11-23T17:12:42.000Z")
  })

  it("決めた形でなければundefined", () => {
    expect(parseExpiration("")).toBeUndefined()
    expect(parseExpiration("2026-11-23")).toBeUndefined()
    expect(parseExpiration("2026-13-45 99:00:00 UTC")).toBeUndefined()
  })
})

describe("judgeDispatchToken", () => {
  it("2026-11-23に期限が切れて401を返すトークンは、作り直すよう知らせる", () => {
    const verdict = judgeDispatchToken("token", { status: 401, expiration: undefined }, NOW)

    expect(verdict).toStrictEqual({ kind: "rejected", status: 401 })
    expect(needsAttention(verdict)).toBe(true)
    expect(describeVerdict(verdict)).toContain("HTTP 401")
  })

  it("権限の足りないトークンの403も知らせる", () => {
    expect(judgeDispatchToken("token", { status: 403, expiration: undefined }, NOW)).toStrictEqual({ kind: "rejected", status: 403 })
  })

  it("登録されていないか、問い合わせられなければ知らせる", () => {
    expect(judgeDispatchToken(undefined, ok(), NOW)).toStrictEqual({ kind: "missing" })
    expect(judgeDispatchToken("", ok(), NOW)).toStrictEqual({ kind: "missing" })
    expect(judgeDispatchToken("token", undefined, NOW)).toStrictEqual({ kind: "missing" })
  })

  it("期限が14日より近ければ、切れる前に知らせる", () => {
    const verdict = judgeDispatchToken("token", ok("2026-12-18 09:00:00 UTC"), NOW)

    expect(verdict).toStrictEqual({ kind: "expiring", expiresAt: new Date("2026-12-18T09:00:00Z") })
    expect(needsAttention(verdict)).toBe(true)
    expect(needsAttention(judgeDispatchToken("token", ok("2026-12-25 08:59:59 UTC"), NOW))).toBe(true)
  })

  it("期限が14日以上先か、期限が無ければ、そのまま使える", () => {
    expect(judgeDispatchToken("token", ok("2026-12-25 09:00:00 UTC"), NOW)).toStrictEqual({
      kind: "ok",
      expiresAt: new Date("2026-12-25T09:00:00Z")
    })
    const forever = judgeDispatchToken("token", ok(), NOW)
    expect(forever).toStrictEqual({ kind: "ok", expiresAt: undefined })
    expect(needsAttention(forever)).toBe(false)
    expect(describeVerdict(forever)).toContain("no expiration")
  })

  it("期限のヘッダーが読めなければ知らせる", () => {
    const verdict = judgeDispatchToken("token", ok("next week"), NOW)

    expect(verdict).toStrictEqual({ kind: "unreadable-expiration", value: "next week" })
    expect(needsAttention(verdict)).toBe(true)
  })
})

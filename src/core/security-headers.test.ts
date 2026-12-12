import { describe, expect, it } from "vitest"
import { SECURITY_HEADERS } from "./security-headers.ts"

describe("SECURITY_HEADERS", () => {
  it("Turnstile以外の外部のスクリプトを許さない。WebAssemblyは検索(Pagefind)のために許す", () => {
    expect(SECURITY_HEADERS["content-security-policy"]).toContain(
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com;"
    )
    expect(SECURITY_HEADERS["x-content-type-options"]).toBe("nosniff")
  })

  it("ほかのサイトへ送るRefererを、オリジンだけにする", () => {
    expect(SECURITY_HEADERS["referrer-policy"]).toBe("strict-origin-when-cross-origin")
  })

  it("どのページも検索エンジンに載せない", () => {
    expect(SECURITY_HEADERS["x-robots-tag"]).toBe("noindex, nofollow")
  })
})

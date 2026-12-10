import { describe, expect, it } from "vitest"
import { fillRequestPage, SECURITY_HEADERS } from "./request-page.ts"

describe("fillRequestPage", () => {
  const template = '<main><h1>まだ日本語訳がありません</h1><div class="island" data-island="request"></div></main>'

  it("翻訳をリクエストする場所に、どのページかとサイトキーを埋める", () => {
    expect(fillRequestPage(template, "code.visualstudio.com/docs/a", "site-key")).toContain(
      'data-island="request" data-page="code.visualstudio.com/docs/a" data-site-key="site-key"'
    )
  })

  it("ページの場所とサイトキーを、HTMLとして解釈させない", () => {
    const html = fillRequestPage(template, 'x"><script>alert(1)</script>', "k'&")

    expect(html).not.toContain("<script>alert(1)</script>")
    expect(html).toContain('data-page="x&#34;&#62;&#60;script&#62;alert(1)&#60;/script&#62;"')
    expect(html).toContain('data-site-key="k&#39;&#38;"')
  })

  it("リクエストする場所の無い画面には埋めない", () => {
    expect(fillRequestPage("<main></main>", "code.visualstudio.com/docs/a", "site-key")).toBeUndefined()
  })
})

describe("SECURITY_HEADERS", () => {
  it("Turnstile以外の外部のスクリプトを許さない。WebAssemblyは検索(Pagefind)のために許す", () => {
    expect(SECURITY_HEADERS["content-security-policy"]).toContain(
      "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com;"
    )
    expect(SECURITY_HEADERS["x-content-type-options"]).toBe("nosniff")
  })
})

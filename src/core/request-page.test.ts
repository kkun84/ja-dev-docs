import { describe, expect, it } from "vitest"
import { fillRequestPage } from "./request-page.ts"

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

  it("値の中の$&などを、置き換えの記法として解釈しない", () => {
    expect(fillRequestPage(template, "a$&b$'c$`d$$e", "$1")).toContain('data-page="a$&#38;b$&#39;c$`d$$e" data-site-key="$1"')
  })

  it("CRを文字参照にし、HTMLとして読んでも改行に揃えられないようにする", () => {
    expect(fillRequestPage(template, "a\r\nb", "k")).toContain('data-page="a&#13;\nb"')
  })

  it("リクエストする場所の無い画面には埋めない", () => {
    expect(fillRequestPage("<main></main>", "code.visualstudio.com/docs/a", "site-key")).toBeUndefined()
  })
})

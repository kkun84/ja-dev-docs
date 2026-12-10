import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import { Html, HtmlServer } from "effect/ui/html"
import { toHast } from "../src/entrypoints/site/hast.ts"
import { hastView } from "./hast.ts"

const render = (markdown: string, stashIds = false) =>
  Effect.gen(function* () {
    const tree = yield* Effect.promise(() => toHast(markdown))
    const Body = Html.component({ name: "Body", model: Schema.Struct({}), message: Schema.Never }).make({
      init: () => ({}),
      update: ($) => $.model,
      view: (h) => h.div.children(hastView(h, tree.children, { stashIds }))
    })
    return (yield* HtmlServer.renderToHtml(Body, {}, { static: true })).html
  })

describe("hastView", () => {
  it.effect("見出し、強調、コード、表、キーをそのまま組み直す", () =>
    Effect.gen(function* () {
      const html = yield* render("## 見出し {#x}\n\n**強い**と`code`と<kbd>Ctrl</kbd>\n\n| a |\n| - |\n| b |\n")

      expect(html).toContain("<h2>見出し {#x}</h2>")
      expect(html).toContain("<strong>強い</strong>")
      expect(html).toContain("<code>code</code>")
      expect(html).toContain("<kbd>Ctrl</kbd>")
      expect(html).toContain("<td>b</td>")
    })
  )

  it.effect("訳文に混ざったscript、style、iframe、formは中身ごと落とす", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '本文\n\n<script>alert(1)</script>\n\n<style>body{}</style>\n\n<iframe src="https://example.com"></iframe>\n\n<form><input value="x"></form>\n'
      )

      expect(html).not.toMatch(/<script|alert|<style|body\{\}|<iframe|<form|<input/)
      expect(html).toContain("本文")
    })
  )

  it.effect("イベントの属性とjavascript:のリンクを落とす", () =>
    Effect.gen(function* () {
      const html = yield* render('<p><a href="javascript:alert(1)" onclick="alert(2)">押す</a><img src="/a.png" onerror="alert(3)"></p>\n')

      expect(html).not.toMatch(/javascript:|onclick|onerror|alert/)
      expect(html).toContain('<img src="/a.png">')
    })
  )

  it.effect("知らないタグは中身だけを残す", () =>
    Effect.gen(function* () {
      const html = yield* render("<p><custom-tag>中身</custom-tag></p>\n")

      expect(html).toContain("<p>中身</p>")
    })
  )

  it.effect("style属性はコードブロックの中の色の指定だけを通す", () =>
    Effect.gen(function* () {
      const outside = yield* render('<p style="color:red">赤</p>\n')
      const code = yield* render('<pre><code><span style="color:#24292e;--shiki-dark:#e1e4e8">x</span></code></pre>\n')
      const unsafe = yield* render('<pre><code><span style="background:url(https://example.com/x)">x</span></code></pre>\n')

      expect(outside).toContain("<p>赤</p>")
      expect(code).toContain('style="color:#24292e;--shiki-dark:#e1e4e8"')
      expect(unsafe).not.toContain("url(")
    })
  )

  it.effect("既定以外の訳は、見出しのIDをdata-idにしてIDの重複を避ける", () =>
    Effect.gen(function* () {
      const html = yield* render('<h2 id="setup">準備</h2>\n', true)

      expect(html).toContain('<h2 data-id="setup">準備</h2>')
    })
  )
})

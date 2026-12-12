import { describe, expect, it } from "@effect/vitest"
import { Effect, Schema } from "effect"
import type { RootContent } from "hast"
import { Html, HtmlServer } from "effect/ui/html"
import { toHast } from "../src/entrypoints/site/hast.ts"
import type { Flavor, Icon } from "../src/entrypoints/site/markdown.ts"
import { hastView } from "./hast.ts"

interface Options {
  readonly stashIds?: boolean
  readonly flavor?: Flavor
  readonly icons?: ReadonlyMap<string, Icon>
}

const renderNodes = (nodes: ReadonlyArray<RootContent>, options: Options = {}) =>
  Effect.gen(function* () {
    const Body = Html.component({ name: "Body", model: Schema.Struct({}), message: Schema.Never }).make({
      init: () => ({}),
      update: ($) => $.model,
      view: (h) =>
        h.div.children(
          hastView(h, nodes, {
            stashIds: options.stashIds ?? false,
            flavor: options.flavor ?? "github",
            prefix: "v0",
            icons: options.icons ?? new Map()
          })
        )
    })

    return (yield* HtmlServer.renderToHtml(Body, {}, { static: true })).html
  })

const render = (markdown: string, options: Options = {}) =>
  Effect.gen(function* () {
    const tree = yield* Effect.promise(() => toHast(markdown))

    return yield* renderNodes(tree.children, options)
  })

// 色付けの後のコードブロック。言語とcopyの目印はhighlight.tsが書く。
const codeBlock = (language: string, text: string, copy: boolean): RootContent => ({
  type: "element",
  tagName: "pre",
  properties: { dataLang: language, ...(copy ? { dataCopy: "" } : {}) },
  children: [{ type: "element", tagName: "code", properties: {}, children: [{ type: "text", value: text }] }]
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
      // 照合がすぐ終わる。以前の入れ子の繰り返しの正規表現では、繰り返し18回で15秒かかった。
      const long = yield* render(`<pre><code><span style="${"-:\t\t".repeat(30)}!">x</span></code></pre>\n`)

      expect(outside).toContain("<p>赤</p>")
      expect(code).toContain('style="color:#24292e;--shiki-dark:#e1e4e8"')
      expect(long).not.toContain("style=")
      expect(unsafe).not.toContain("url(")
    })
  )

  it.effect("既定以外の訳は、見出しのIDをdata-idにしてIDの重複を避ける", () =>
    Effect.gen(function* () {
      const html = yield* render('<h2 id="setup">準備</h2>\n', { stashIds: true })

      expect(html).toContain('<h2 data-id="setup">準備</h2>')
    })
  )

  it.effect("classは取り決めの目印と描画する側の名前だけを通す", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<div class="ghd-tool mac evil">\n\nMac\n\n</div>\n\n<p><span class="platform-windows header-nav">W</span><span class="tool-nothing">x</span><span class="keybinding">Ctrl</span></p>\n'
      )

      expect(html).toContain('<div class="ghd-tool mac">')
      expect(html).toContain('<span class="platform-windows">W</span>')
      expect(html).toContain("<span>x</span>")
      expect(html).toContain('<span class="keybinding">Ctrl</span>')
      expect(html).not.toMatch(/evil|header-nav|tool-nothing/)
    })
  )

  // 囲みは、src/core/site.tsのalertsToCalloutsがGitHubのアラートから作る形。
  it.effect("GitHubのアラートの囲みは、種類ごとの目印と見出しの目印を付けたまま組み直す", () =>
    Effect.gen(function* () {
      const kinds = ["note", "tip", "important", "warning", "caution"]

      const html = yield* render(
        kinds.map((kind) => `<div class="callout callout-${kind}"><p class="callout-title">見出し</p>\n\n本文\n\n</div>\n`).join("\n")
      )

      for (const kind of kinds) {
        expect(html).toContain(`<div class="callout callout-${kind}"><p class="callout-title">見出し</p>`)
      }
    })
  )

  it.effect("Mermaidの図の置き場所は、図の書き方を文字のまま持つ", () =>
    Effect.gen(function* () {
      const source = 'flowchart LR\n  A["<b>x</b>"] --> B\n'

      const html = yield* renderNodes(
        [
          {
            type: "element",
            tagName: "div",
            properties: { className: ["mermaid-diagram"] },
            children: [
              {
                type: "element",
                tagName: "pre",
                properties: {},
                children: [{ type: "element", tagName: "code", properties: {}, children: [{ type: "text", value: source }] }]
              }
            ]
          }
        ],
        { flavor: "mermaid" }
      )

      expect(html).toContain('<div class="mermaid-diagram" role="img" aria-label="Mermaidの図">')
      expect(html).toContain('<pre class="mermaid-source"><code>flowchart LR\n  A["&lt;b&gt;x&lt;/b&gt;"] --&gt; B</code></pre>')
    })
  )

  it.effect("取り決めに無いdata-の属性を落とし、訳文から島の場所を作らせない", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<div data-island="search" data-island-props="{}" data-x="1">\n\n本文\n\n</div>\n\n<p><span data-octicon-x="a" data-lang="ts">y</span></p>\n'
      )

      expect(html).not.toMatch(/data-island|data-x|data-octicon-x/)
      expect(html).toContain('<span data-lang="ts">y</span>')
    })
  )

  it.effect("scopeとloadingは決めた値だけを通す", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<table><tbody><tr><th scope="row">a</th><th scope="javascript">b</th></tr></tbody></table>\n\n<p><img src="/a.png" loading="lazy"><img src="/b.png" loading="eager"></p>\n'
      )

      expect(html).toContain('<th scope="row">a</th>')
      expect(html).toContain("<th>b</th>")
      expect(html).toContain('<img src="/a.png" loading="lazy">')
      expect(html).toContain('<img src="/b.png">')
    })
  )

  it.effect("部品の中に混ざったscript、イベントの属性、svgも落とす", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<div class="docs-switcher" data-switcher-id="s">\n<div class="docs-switcher-panel" data-label="A" onclick="alert(1)">\n\n<script>alert(2)</script><svg><script>alert(3)</script></svg>本文\n\n</div>\n</div>\n',
        { flavor: "vscode" }
      )

      expect(html).not.toMatch(/alert|onclick|<svg|<script/)
      expect(html).toContain("本文")
    })
  )

  it.effect("VS Codeのタブは、島の場所とタブで結んだ本文の区画にする", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<div class="docs-switcher" data-switcher-id="views">\n<div class="docs-switcher-panel" data-label="Chat view">\n\n一\n\n</div>\n<div class="docs-switcher-panel" data-label="Editor">\n\n二\n\n</div>\n</div>\n',
        { flavor: "vscode" }
      )

      expect(html).toContain('data-island="tabs"')
      expect(html).toContain("&quot;group&quot;:&quot;switcher:views&quot;")
      expect(html).toContain("&quot;value&quot;:&quot;chat-view&quot;")
      expect(html).toContain(
        '<div class="docs-switcher-panel" role="tabpanel" id="v0-docs-switcher-1-panel-0" aria-labelledby="v0-docs-switcher-1-tab-0" data-tab-value="chat-view">'
      )
      expect(html).toContain('id="v0-docs-switcher-1-panel-1" aria-labelledby="v0-docs-switcher-1-tab-1" data-tab-value="editor" hidden')
    })
  )

  it.effect("GitHub Docsのコードのタブは、言語の名前で組をまとめる", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<div class="ghd-codetabs">\n<div class="ghd-codetab" data-lang="typescript">\n\n```ts\na\n```\n\n</div>\n<div class="ghd-codetab" data-lang="python">\n\n```py\nb\n```\n\n</div>\n</div>\n'
      )

      expect(html).toContain("&quot;group&quot;:&quot;codetabs&quot;")
      expect(html).toContain("&quot;label&quot;:&quot;TypeScript&quot;")
      expect(html).toContain('data-lang="python" hidden')
    })
  )

  it.effect("キー割り当ては島の場所にし、3つのOSのキーを島に渡す", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<p><span class="dynamic-keybinding" data-command="workbench.action.chat.open" data-osx="⌃⌘I" data-win="Ctrl+Alt+I" data-linux="Ctrl+Alt+I"><span class="keybinding">⌃⌘I</span> (Windows <span class="keybinding">Ctrl+Alt+I</span>, Linux <span class="keybinding">Ctrl+Alt+I</span>)</span></p>\n',
        { flavor: "vscode" }
      )

      expect(html).toContain('<span class="island island-keybinding" data-island="keybinding"')
      expect(html).toContain("&quot;osx&quot;:&quot;⌃⌘I&quot;")
    })
  )

  it.effect("設定は、VS CodeとInsidersで開くメニューを付ける", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<p><span class="setting" data-setting-id="chat.agent.enabled"><code>chat.agent.enabled</code></span></p>\n',
        {
          flavor: "vscode"
        }
      )

      expect(html).toContain('href="vscode://settings/chat.agent.enabled"')
      expect(html).toContain('href="vscode-insiders://settings/chat.agent.enabled"')
      expect(html).toContain('popovertarget="v0-setting-menu-1"')
      expect(html).toContain('<span class="setting-dropdown-menu" id="v0-setting-menu-1" popover role="menu">')
    })
  )

  it.effect("機能の状態は、印のボタンと説明のポップオーバーにする", () =>
    Effect.gen(function* () {
      const html = yield* render(
        '<p><span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--preview bad" data-feature="x" data-status="preview" data-description="試験中の機能">Preview</span></p>\n',
        { flavor: "vscode" }
      )

      expect(html).toContain('class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--preview"')
      expect(html).toContain('aria-label="Preview: 機能の状態。説明を表示"')
      expect(html).toContain(">試験中の機能</span>")
      expect(html).not.toContain("bad")
    })
  )

  it.effect("action-cardは、題名と本文を持つ札にする", () =>
    Effect.gen(function* () {
      const html = yield* render('<div class="action-card" data-title="はじめに" data-href="/docs/a">\n\n説明\n\n</div>\n', {
        flavor: "vscode"
      })

      expect(html).toContain('<aside class="action-card sidebar-action-card">')
      expect(html).toContain('<p class="sidebar-action-title">はじめに</p>')
      expect(html).toContain("<p>説明</p>")
    })
  )

  it.effect("GitHub Docsのコードブロックは、copyの付いたものにだけ言語名とコピーのボタンを付ける", () =>
    Effect.gen(function* () {
      const copied = yield* renderNodes([codeBlock("shell", "ls\n", true)])
      const plain = yield* renderNodes([codeBlock("shell", "ls\n", false)])

      expect(copied).toContain(
        '<div class="code-example"><div class="code-example-header"><span>Shell</span><span class="island island-copy" data-island="copy"'
      )
      expect(copied).toContain('data-code-block="v0-code-1"')
      expect(plain).not.toContain("code-example")
    })
  )

  it.effect("VS Codeのプロンプトのコードブロックは、チャットで開くリンクを付ける", () =>
    Effect.gen(function* () {
      const html = yield* renderNodes([codeBlock("prompt", "Explain this\n", false)], { flavor: "vscode" })

      expect(html).toContain('<div class="code-block-wrapper"><div class="code-block-actions" role="group"')
      expect(html).toContain("vscode://GitHub.Copilot-Chat/chat?agent=agent%26prompt=Explain%20this")
      expect(html).toContain("vscode-insiders://GitHub.Copilot-Chat/chat?")
    })
  )

  it.effect("Octiconsは、渡した図形のSVGにする。図形が無ければ何も出さない", () =>
    Effect.gen(function* () {
      const icons = new Map<string, Icon>([
        ["gear", { width: 16, height: 16, paths: [{ d: "M0 0h16v16H0z", fillRule: undefined, clipRule: undefined }] }]
      ])

      const html = yield* render(
        '<p><span class="octicon" data-octicon="gear" aria-label="設定"></span>と<span class="octicon" data-octicon="none" aria-label=""></span></p>\n',
        { icons }
      )

      expect(html).toContain(
        '<svg class="octicon octicon-gear" viewBox="0 0 16 16" width="16" height="16" fill="currentColor" role="img" aria-label="設定">'
      )
      expect(html).toContain('<path d="M0 0h16v16H0z"></path>')
      expect(html).not.toContain("octicon-none")
    })
  )

  it.effect("GitHub Docsのプロンプトは、Copilot Chatへのリンクにだけ印を付ける", () =>
    Effect.gen(function* () {
      const icons = new Map<string, Icon>([
        ["copilot", { width: 16, height: 16, paths: [{ d: "M1 1h1", fillRule: undefined, clipRule: undefined }] }]
      ])

      const html = yield* render(
        '<p><code>Explain</code><a class="ghd-prompt" href="https://github.com/copilot?prompt=Explain" aria-label="Run this prompt in Copilot Chat"></a><a class="ghd-prompt" href="https://example.com/" aria-label="x"></a></p>\n',
        { icons }
      )

      expect(html).toContain(
        '<a class="ghd-prompt" href="https://github.com/copilot?prompt=Explain" aria-label="Run this prompt in Copilot Chat"><svg class="octicon octicon-copilot"'
      )
      expect(html).not.toContain("example.com")
    })
  )
})

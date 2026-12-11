// 描画した画面を、1枚のHTML文書にする。ビルド(build-site.ts)と、見本の本文で島を確かめるE2Eテストが使う。
import { fileURLToPath } from "node:url"
import { buildSync } from "esbuild"
import { Effect } from "effect"
import { IslandRenderError, renderIsland, type Island } from "../site/islands/server.ts"

// 描く前に動かすスクリプト(site/head.ts)。読者の設定を<html>に書くので、外のファイルにせず<head>に埋め込む。
const HEAD_SCRIPT = (
  buildSync({
    entryPoints: [fileURLToPath(new URL("../site/head.ts", import.meta.url))],
    bundle: true,
    format: "iife",
    platform: "browser",
    target: "es2022",
    minify: true,
    write: false,
    logLevel: "warning"
  }).outputFiles[0]?.text ?? ""
).trim()

/** サイトの部品(CSSとブラウザのJS)を置く場所。 */
export const ASSETS = "/_site"

/** VS Codeのページで使うCodiconsのCSS。フォントと一緒にASSETSの下へ写す。 */
export const CODICONS = `${ASSETS}/codicons/codicon.css`

/** Mermaidのページで、図を描くスクリプト(site/diagrams.ts)。Mermaidを分けたファイルと一緒に、ASSETSの下に書く。 */
export const DIAGRAMS = `${ASSETS}/diagrams/diagrams.js`

// 部品(site/chrome.tsのislandSlot)が置いた島の場所。訳文からはdata-islandを通さないので、ここに当たるのは部品が置いたものだけ。
const SLOT = /<(div|span) class="island island-[\w-]+" data-island="([\w-]+)"(?: data-island-props="([^"]*)")?><\/\1>/g

const ENTITIES: ReadonlyMap<string, string> = new Map([
  ["&quot;", '"'],
  ["&#39;", "'"],
  ["&lt;", "<"],
  ["&gt;", ">"],
  ["&amp;", "&"]
])

const unescapeAttribute = (value: string): string =>
  value.replaceAll(/&(?:quot|#39|lt|gt|amp);/g, (entity) => ENTITIES.get(entity) ?? entity)

const parseProps = (name: string, value: string) =>
  Effect.try({
    try: () => JSON.parse(unescapeAttribute(value)) as unknown,
    catch: (cause) => new IslandRenderError({ island: name, cause })
  })

const filled = (slot: string, key: string, island: Island): string => {
  const close = slot.lastIndexOf("</")
  return `${slot.slice(0, close)}${island.html}${slot.slice(close)}<script type="application/json" data-island-state="${key}">${island.state}</script>`
}

/**
 * 島の場所に、島の描画結果を入れ、描画の状態を直後に置く。ページに1つの島(検索、モデルの切り替え)は`common`から、
 * 本文の島は場所に書いた値から描く。本文の島は、ページの中で重ならない鍵を付ける。
 */
export const fillIslands = (html: string, common: ReadonlyMap<string, Island>): Effect.Effect<string, IslandRenderError> =>
  Effect.gen(function* () {
    const slots = [...html.matchAll(SLOT)]
    const counts = new Map<string, number>()
    const replacements = yield* Effect.forEach(slots, (match) => {
      const [slot, , name = "", props] = match
      const shared = common.get(name)
      if (shared !== undefined) {
        return Effect.succeed(filled(slot, name, shared))
      }
      if (props === undefined) {
        return Effect.succeed(slot)
      }
      const count = (counts.get(name) ?? 0) + 1
      counts.set(name, count)
      const key = `${name}-${count}`
      return parseProps(name, props).pipe(
        Effect.flatMap((decoded) => renderIsland(name, decoded, key)),
        Effect.map((island) => filled(slot, key, island))
      )
    })
    let result = ""
    let last = 0
    slots.forEach((match, index) => {
      result += html.slice(last, match.index) + (replacements[index] ?? match[0])
      last = match.index + match[0].length
    })
    return result + html.slice(last)
  })

// ページをまたぐ移り変わりを使う宣言。style.cssに置くと、Chromeが開いた先のページでstyle.cssを読み終える前に
// 宣言の有無を決めることがあり、移り変わりが飛ぶ。大きなページほど起きやすい。<head>に直接書けば、必ず先に読む。
const VIEW_TRANSITION_OPT_IN = "@view-transition{navigation:auto}"

/** effect/uiがサーバーで描画した画面。 */
export interface Rendered {
  readonly html: string
  readonly head: string
  readonly htmlAttributes: string
  readonly bodyAttributes: string
}

/** 1枚のHTML文書にする。`styles`と`scripts`は、サイトのCSSとJSのほかに読むもの。 */
export const documentOf = (
  rendered: Rendered,
  common: ReadonlyMap<string, Island>,
  styles: ReadonlyArray<string> = [],
  scripts: ReadonlyArray<string> = []
): Effect.Effect<string, IslandRenderError> =>
  fillIslands(rendered.html, common).pipe(
    Effect.map(
      (body) => `<!doctype html>
<html ${rendered.htmlAttributes}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>${VIEW_TRANSITION_OPT_IN}</style>
<script>${HEAD_SCRIPT}</script>
${rendered.head}
${[...styles, `${ASSETS}/style.css`].map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
${[`${ASSETS}/client.js`, ...scripts].map((src) => `<script type="module" src="${src}"></script>`).join("\n")}
</head>
<body ${rendered.bodyAttributes}>
${body}
</body>
</html>
`
    )
  )

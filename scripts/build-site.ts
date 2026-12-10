import { cp, mkdir, rm, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { Effect } from "effect"
import { HtmlServer } from "effect/ui/html"
import { build } from "esbuild"
import * as pagefind from "pagefind"
import { articleOf, loadSite, pagesByHost, REQUEST_PAGE_DIRECTORY, usageOf } from "../src/entrypoints/site/pages.ts"
import { articlePage } from "../site/article.ts"
import { renderModelSwitch, renderSearch, type Island } from "../site/islands/server.ts"
import { homePage, listPage, requestPage } from "../site/pages.ts"

// サイトを静的なHTMLに書き出す。画面はeffect/uiの部品をサーバーで描画し、
// ブラウザで動かす島(モデルの切り替え、検索)だけを、描画の状態と一緒に埋め込んで引き継がせる。
// 最後にPagefindで検索の索引を作る。
const ROOT = process.cwd()
const OUT = join(ROOT, "dist")
const ASSETS = "/_site"
const SITE_URL = process.env["SITE_URL"] ?? "https://ja-dev-docs.keke.works"

// 部品が置いた島の場所に、島の描画結果を入れ、描画の状態を直後に置く。
const fillIslands = (html: string, islands: ReadonlyMap<string, Island>): string =>
  html.replaceAll(/(<div [^>]*data-island="([\w-]+)"[^>]*>)<\/div>/g, (all, open: string, name: string) => {
    const island = islands.get(name)
    return island === undefined
      ? all
      : `${open}${island.html}</div><script type="application/json" data-island-state="${name}">${island.state}</script>`
  })

const documentOf = (
  rendered: { readonly html: string; readonly head: string; readonly htmlAttributes: string; readonly bodyAttributes: string },
  islands: ReadonlyMap<string, Island>
) =>
  `<!doctype html>
<html ${rendered.htmlAttributes}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${rendered.head}
<link rel="stylesheet" href="${ASSETS}/style.css">
<script type="module" src="${ASSETS}/client.js"></script>
</head>
<body ${rendered.bodyAttributes}>
${fillIslands(rendered.html, islands)}
</body>
</html>
`

const write = async (path: string, html: string): Promise<void> => {
  const file = join(OUT, path, "index.html")
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}

const program = Effect.gen(function* () {
  const site = yield* loadSite
  const search = yield* renderSearch
  const common = new Map([["search", search]])

  for (const page of site.pages) {
    const article = articleOf(site, page)
    const rendered = yield* HtmlServer.renderToHtml(articlePage(article), {}, { static: true })
    const islands = new Map(common)
    if (article.variants.length > 1) {
      const models = article.variants.map(({ model, label }) => ({ model, label }))
      islands.set("model-switch", yield* renderModelSwitch(models))
    }
    yield* Effect.promise(() => write(page.id, documentOf(rendered, islands)))
  }

  const home = yield* HtmlServer.renderToHtml(homePage(usageOf(SITE_URL)), {}, { static: true })
  yield* Effect.promise(() => write("", documentOf(home, common)))
  const hosts = pagesByHost(site.pages).map((host) => ({
    label: host.label,
    pages: host.pages.map((page) => ({ id: page.id, title: page.primary.data.title }))
  }))
  const list = yield* HtmlServer.renderToHtml(listPage(hosts), {}, { static: true })
  yield* Effect.promise(() => write("list", documentOf(list, common)))
  // 訳がまだ無いページの画面。Workerが読んで返す(src/core/request-page.ts)。
  const request = yield* HtmlServer.renderToHtml(requestPage(), {}, { static: true })
  yield* Effect.promise(() => write(REQUEST_PAGE_DIRECTORY, documentOf(request, common)))
  return site.pages.length
})

await rm(OUT, { recursive: true, force: true })
await cp(join(ROOT, "public"), OUT, { recursive: true })
const pages = await Effect.runPromise(program)

await build({
  entryPoints: [join(ROOT, "site/client.ts")],
  outfile: join(OUT, ASSETS, "client.js"),
  bundle: true,
  format: "esm",
  platform: "browser",
  target: "es2022",
  minify: true,
  logLevel: "warning"
})
await cp(join(ROOT, "site/style.css"), join(OUT, ASSETS, "style.css"))

const { index } = await pagefind.createIndex({})
if (index === undefined) {
  throw new Error("Pagefindの索引を作れませんでした")
}
await index.addDirectory({ path: OUT })
await index.writeFiles({ outputPath: join(OUT, "pagefind") })
await pagefind.close()

process.stdout.write(`${pages}ページを書き出しました\n`)

import { cp, mkdir, rm, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { Effect } from "effect"
import { HtmlServer } from "effect/ui/html"
import { articleOf, loadSite, pagesByHost, REQUEST_PAGE_DIRECTORY, usageOf } from "../src/entrypoints/site/pages.ts"
import { articlePage } from "../site/article.ts"
import { renderModelSwitch, renderSearch } from "../site/islands/server.ts"
import { homePage, listPage, requestPage } from "../site/pages.ts"
import { writeAssets } from "./assets.ts"
import { CODICONS, documentOf } from "./document.ts"

// サイトを静的なHTMLに書き出す。画面はeffect/uiの部品をサーバーで描画し、
// ブラウザで動かす島(モデルの切り替え、検索、本文のタブやコピーのボタンなど)だけを、描画の状態と一緒に埋め込んで引き継がせる。
// 最後にPagefindで検索の索引を作る。
const ROOT = process.cwd()
const OUT = join(ROOT, "dist")
const SITE_URL = process.env["SITE_URL"] ?? "https://ja-dev-docs.keke.works"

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
    const styles = article.flavor === "vscode" ? [CODICONS] : []
    const html = yield* documentOf(rendered, islands, styles)
    yield* Effect.promise(() => write(page.id, html))
  }

  const home = yield* HtmlServer.renderToHtml(homePage(usageOf(SITE_URL)), {}, { static: true })
  const homeHtml = yield* documentOf(home, common)
  yield* Effect.promise(() => write("", homeHtml))
  const hosts = pagesByHost(site.pages).map((host) => ({
    label: host.label,
    pages: host.pages.map((page) => ({ id: page.id, title: page.primary.data.title }))
  }))
  const list = yield* HtmlServer.renderToHtml(listPage(hosts), {}, { static: true })
  const listHtml = yield* documentOf(list, common)
  yield* Effect.promise(() => write("list", listHtml))
  // 訳がまだ無いページの画面。Workerが読んで返す(src/core/request-page.ts)。
  const request = yield* HtmlServer.renderToHtml(requestPage(), {}, { static: true })
  const requestHtml = yield* documentOf(request, common)
  yield* Effect.promise(() => write(REQUEST_PAGE_DIRECTORY, requestHtml))
  return site.pages.length
})

await rm(OUT, { recursive: true, force: true })
await cp(join(ROOT, "public"), OUT, { recursive: true })
const pages = await Effect.runPromise(program)

await writeAssets(ROOT, OUT)

process.stdout.write(`${pages}ページを書き出しました\n`)

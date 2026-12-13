import { cp, mkdir, rm, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { Effect } from "effect"
import { HtmlServer } from "effect/ui/html"
import {
  articleOf,
  catalogFor,
  CHANGELOG_DIRECTORY,
  changelogFor,
  loadSite,
  NOT_FOUND_PAGE_DIRECTORY,
  recentFor,
  REQUEST_PAGE_DIRECTORY,
  SITES,
  usageOf
} from "../src/entrypoints/site/pages.ts"
import { articlePage, changelogPage } from "../site/article.ts"
import { renderModelSwitch, type Island } from "../site/islands/server.ts"
import { homePage, listPage, notFoundPage, requestPage, siteListPage, siteListPath } from "../site/pages.ts"
import { writeAssets } from "./assets.ts"
import { CODICONS, DIAGRAMS, documentOf } from "./document.ts"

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
  const common: ReadonlyMap<string, Island> = new Map()

  for (const page of site.pages) {
    const article = articleOf(site, page)
    const rendered = yield* HtmlServer.renderToHtml(articlePage(article), {}, { static: true })
    const islands = new Map(common)

    if (article.variants.length > 1) {
      const models = article.variants.map(({ model, label }) => ({ model, label }))
      islands.set("model-switch", yield* renderModelSwitch(models))
    }

    const styles = article.flavor === "vscode" ? [CODICONS] : []
    const scripts = article.flavor === "mermaid" ? [DIAGRAMS] : []
    const html = yield* documentOf(rendered, islands, styles, scripts)
    yield* Effect.promise(() => write(page.id, html))
  }

  const catalog = catalogFor(site.pages)
  const RECENT = 8

  const home = yield* HtmlServer.renderToHtml(
    homePage({ usage: usageOf(SITE_URL), sites: SITES, catalog, recent: recentFor(site.pages, RECENT) }),
    {},
    { static: true }
  )

  const homeHtml = yield* documentOf(home, common)
  yield* Effect.promise(() => write("", homeHtml))
  const list = yield* HtmlServer.renderToHtml(listPage(catalog), {}, { static: true })
  const listHtml = yield* documentOf(list, common)
  yield* Effect.promise(() => write("list", listHtml))

  // 原文のサイトごとの一覧。ページが増えても、トップと一覧の入口の大きさは変わらない。
  for (const host of catalog) {
    const rendered = yield* HtmlServer.renderToHtml(
      siteListPage(host, SITES.find((entry) => entry.host === host.host)?.home),
      {},
      { static: true }
    )

    const html = yield* documentOf(rendered, common)
    yield* Effect.promise(() => write(siteListPath(host.host).slice(1, -1), html))
  }

  // GitHub Changelogの一覧。原文の一覧のJSONは無いので、訳した記事から作る。
  const changelog = yield* HtmlServer.renderToHtml(changelogPage(changelogFor(site.pages)), {}, { static: true })
  const changelogHtml = yield* documentOf(changelog, common)
  yield* Effect.promise(() => write(CHANGELOG_DIRECTORY, changelogHtml))

  // 訳がまだ無いページの画面。Workerが読んで返す(src/core/request-page.ts)。
  const request = yield* HtmlServer.renderToHtml(requestPage(), {}, { static: true })
  const requestHtml = yield* documentOf(request, common)
  yield* Effect.promise(() => write(REQUEST_PAGE_DIRECTORY, requestHtml))
  // 開けないURLの画面。これもWorkerが読んで返す。
  const notFound = yield* HtmlServer.renderToHtml(notFoundPage(SITES), {}, { static: true })
  const notFoundHtml = yield* documentOf(notFound, common)
  yield* Effect.promise(() => write(NOT_FOUND_PAGE_DIRECTORY, notFoundHtml))

  return site.pages.length
})

await rm(OUT, { recursive: true, force: true })

await cp(join(ROOT, "public"), OUT, { recursive: true })

const pages = await Effect.runPromise(program)

await writeAssets(ROOT, OUT)

process.stdout.write(`${pages}ページを書き出しました\n`)

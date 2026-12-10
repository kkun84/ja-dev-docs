// 本文の部品を確かめる見本のページ。訳文を作る側との取り決めの形で書いた本文を、本物と同じ手順で描画する。
// 見本はビルドしたサイトに入れず、テストの中でWorkerの場所に答えて出す。島のJSとCSSは、ビルドしたサイトのものを読む。
import { Effect } from "effect"
import { HtmlServer } from "effect/ui/html"
import { licenseOf } from "../src/core/site.ts"
import { parsePageUrl } from "../src/core/source.ts"
import { renderMarkdown } from "../src/entrypoints/site/markdown.ts"
import type { Article } from "../src/entrypoints/site/pages.ts"
import { articlePage } from "../site/article.ts"
import { renderSearch } from "../site/islands/server.ts"
import { CODICONS, documentOf } from "../scripts/document.ts"

/** 見本のページの場所。ビルドしたサイトに無い場所にする。 */
export const SAMPLE_PATHS = {
  github: "/docs.github.com/en/e2e-sample/components/",
  vscode: "/code.visualstudio.com/docs/e2e-sample/components/"
} as const

/** 見本の本文を描画した、1枚のHTML文書。 */
export const samplePage = (flavor: keyof typeof SAMPLE_PATHS, markdown: string, defaults?: Article["defaults"]) =>
  Effect.runPromise(
    Effect.gen(function* () {
      const url = `https://${SAMPLE_PATHS[flavor].slice(1, -1)}`
      const origin = parsePageUrl(url)
      if (origin === undefined) {
        return yield* Effect.die(new Error(`見本の場所を読めません: ${url}`))
      }
      const rendered = yield* Effect.promise(() =>
        renderMarkdown(markdown, {
          origin: { page: origin, file: "docs/e2e-sample/components.md" },
          originalHeadings: [],
          translated: new Set()
        })
      )
      const article: Article = {
        id: SAMPLE_PATHS[flavor].slice(1, -1),
        flavor,
        title: "部品の見本",
        shortTitle: undefined,
        description: undefined,
        snippets: { lead: undefined, permissions: undefined, product: undefined },
        defaults: defaults ?? { platform: undefined, tool: undefined },
        release: undefined,
        approved: undefined,
        url,
        nav: { title: "見本", page: undefined, items: [] },
        trail: [],
        variants: [
          {
            model: "e2e",
            label: "E2E",
            rendered,
            attribution: { url, license: licenseOf(url), model: "E2E", date: "2026-12-01", commit: undefined }
          }
        ]
      }
      const page = yield* HtmlServer.renderToHtml(articlePage(article), {}, { static: true })
      const search = yield* renderSearch
      return yield* documentOf(page, new Map([["search", search]]), flavor === "vscode" ? [CODICONS] : [])
    })
  )

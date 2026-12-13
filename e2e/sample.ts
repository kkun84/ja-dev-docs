// 本文の部品を確かめる見本のページ。訳文を作る側との取り決めの形で書いた本文を、本物と同じ手順で描画する。
// 見本はビルドしたサイトに入れず、テストの中でWorkerの場所に答えて出す。島のJSとCSSは、ビルドしたサイトのものを読む。
import { Effect, Match } from "effect"
import { HtmlServer } from "effect/ui/html"
import { childPagesMarkdown } from "../src/core/presentation.ts"
import { changelogMonths, rightsOf, type BlogMeta, type ChangelogEntry, type ChildEntry } from "../src/core/site.ts"
import { parsePageUrl } from "../src/core/source.ts"
import { renderMarkdown } from "../src/entrypoints/site/markdown.ts"
import type { Article } from "../src/entrypoints/site/pages.ts"
import { articlePage, changelogPage } from "../site/article.ts"
import { CODICONS, DIAGRAMS, documentOf } from "../scripts/document.ts"

/** 見本のページの場所。ビルドしたサイトに無い場所にする。 */
export const SAMPLE_PATHS = {
  github: "/docs.github.com/en/e2e-sample/components/",
  vscode: "/code.visualstudio.com/docs/e2e-sample/components/",
  mermaid: "/mermaid.js.org/e2e-sample/components/",
  blog: "/blog.github.com/changelog/e2e-sample/",
  claude: "/claude.com/docs/e2e-sample/components/"
} as const

/** 見本のGitHub Changelogの一覧の場所。ビルドしたサイトに無い場所にする。 */
export const CHANGELOG_SAMPLE_PATH = "/blog.github.com/e2e-sample-changelog/"

/** 見本のページの、本文のほかの値。 */
interface SampleOptions {
  readonly defaults?: Article["defaults"]
  /** 導入文と、「Who can use this feature?」の使える人と製品。Markdownで書く。 */
  readonly lead?: string
  readonly permissions?: string
  readonly product?: string
  /** カテゴリのページの、下のページの一覧。 */
  readonly children?: ReadonlyArray<ChildEntry>
  /** GitHub Blogの記事の、題名の周りに出す情報。 */
  readonly blog?: BlogMeta
}

/** 見本の本文を描画した、1枚のHTML文書。 */
export const samplePage = (flavor: keyof typeof SAMPLE_PATHS, markdown: string, options: SampleOptions = {}) =>
  Effect.runPromise(
    Effect.gen(function* () {
      const url = `https://${SAMPLE_PATHS[flavor].slice(1, -1)}`
      const origin = parsePageUrl(url)

      if (origin === undefined) {
        return yield* Effect.die(new Error(`見本の場所を読めません: ${url}`))
      }

      const render = (text: string | undefined) =>
        text === undefined
          ? undefined
          : renderMarkdown(text, {
              origin: { page: origin, file: "docs/e2e-sample/components.md" },
              originalHeadings: [],
              translated: new Set()
            })

      const childPages = options.children === undefined ? undefined : childPagesMarkdown(options.children)

      const [rendered, lead, permissions, product, children] = yield* Effect.promise(() =>
        Promise.all([render(markdown), render(options.lead), render(options.permissions), render(options.product), render(childPages)])
      )

      if (rendered === undefined) {
        return yield* Effect.die(new Error("見本の本文を描画できません"))
      }

      const article: Article = {
        id: SAMPLE_PATHS[flavor].slice(1, -1),
        flavor,
        source: "見本",
        home: url,
        title: "部品の見本",
        shortTitle: undefined,
        description: undefined,
        snippets: { lead, permissions, product, children },
        defaults: options.defaults ?? { platform: undefined, tool: undefined },
        release: undefined,
        approved: undefined,
        blog: options.blog,
        url,
        nav: { title: "見本", page: undefined, items: [] },
        trail: [],
        variants: [
          {
            model: "e2e",
            label: "E2E",
            rendered,
            attribution: {
              url,
              rights: rightsOf(url),
              model: "E2E",
              date: "2026-12-01",
              version: Match.value(flavor).pipe(
                Match.when("blog", () => ({ label: "原文の更新日" as const, text: "2026-12-01", url: undefined })),
                Match.when("claude", () => ({ label: "原文の取得日" as const, text: "2026-12-01", url: undefined })),
                Match.orElse(() => ({ label: "原文のコミット" as const, text: undefined, url: undefined }))
              )
            }
          }
        ]
      }

      const page = yield* HtmlServer.renderToHtml(articlePage(article), {}, { static: true })

      return yield* documentOf(page, new Map(), flavor === "vscode" ? [CODICONS] : [], flavor === "mermaid" ? [DIAGRAMS] : [])
    })
  )

/** 見本の記事を並べた、GitHub Changelogの一覧の1枚のHTML文書。 */
export const sampleChangelog = (entries: ReadonlyArray<ChangelogEntry>) =>
  Effect.runPromise(
    HtmlServer.renderToHtml(changelogPage(changelogMonths(entries)), {}, { static: true }).pipe(
      Effect.flatMap((page) => documentOf(page, new Map()))
    )
  )

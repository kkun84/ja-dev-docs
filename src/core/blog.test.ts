import { Effect, type Schema } from "effect"
import { describe, expect, it } from "vitest"
import { articleDocument, prepareBlog } from "./blog.ts"

// 原文のサイトが返す記事のJSONと同じ形の、テスト用の記事。文章はこのテストのために書いたもの。
const article = (meta: Readonly<Record<string, Schema.Json>>, body: string) =>
  Effect.runSync(
    articleDocument(
      JSON.stringify({
        meta: {
          collection: "blog",
          slug: "sample",
          url: "https://blog.github.com/news-insights/sample/",
          title: "Sample title",
          intro: "Sample intro.",
          publishedAt: "2026-12-12T00:36:06.000Z",
          modifiedAt: "2026-12-12T01:00:00.000Z",
          ...meta
        },
        body
      })
    )
  )

describe("articleDocument", () => {
  it("題名と導入文をフロントマターに移し、本文の先頭の題名の見出しと導入文の段落を除く", () => {
    const markdown = article(
      {
        authors: [
          { handle: "a", name: "Ada" },
          { handle: "b", name: "Bob" }
        ],
        categories: [{ slug: "news-insights", name: "News & insights", subcategory: { slug: "product", name: "Product" } }]
      },
      "# Sample title\n\nSample intro.\n\nFirst paragraph.\n"
    ).text

    expect(markdown).toBe(
      [
        "---",
        'title: "Sample title"',
        'intro: "Sample intro."',
        'collection: "blog"',
        'published: "2026-12-12T00:36:06.000Z"',
        'author: "Ada, Bob"',
        'category: "News & insights"',
        'subcategory: "Product"',
        "---",
        "First paragraph.\n"
      ].join("\n")
    )
  })

  it("変更履歴の記事は、種類とラベルを訳さないキーにする", () => {
    const markdown = article(
      {
        collection: "changelog",
        intro: null,
        authors: [],
        changeTypes: [{ slug: "new-releases", name: "Release" }],
        labels: [
          { slug: "copilot", name: "Copilot" },
          { slug: "actions", name: "Actions" }
        ]
      },
      "# Sample title\n\nBody.\n"
    ).text

    expect(markdown).toContain('changeType: "Release"\nlabels: "Copilot, Actions"\n---\nBody.\n')
    expect(markdown).not.toContain("intro:")
    expect(markdown).not.toContain("author:")
  })

  it("記事の最後の更新日時を、原文のどの版から訳したかとして返す", () => {
    expect(article({}, "# Sample title\n\nBody.\n").modifiedAt).toBe("2026-12-12T01:00:00.000Z")
  })

  it("導入文が本文の最初の段落と違えば、本文に残す", () => {
    expect(article({}, "# Sample title\n\nAnother start.\n").text).toMatch(/---\nAnother start\.\n$/)
  })
})

describe("prepareBlog", () => {
  it("行動を促す囲みの目印の行を除き、ふつうの引用にする", () => {
    expect(prepareBlog("Text.\n\n> [!CTA]\n> Try it now.\n")).toBe("Text.\n\n> Try it now.\n")
  })

  it("GitHubのアラートと、ふつうの引用は変えない", () => {
    const markdown = "> [!NOTE]\n> Note.\n\n> Quote.\n"

    expect(prepareBlog(markdown)).toBe(markdown)
  })
})

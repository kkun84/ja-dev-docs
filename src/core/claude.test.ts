import { describe, expect, it } from "@effect/vitest"
import { isJapaneseApiDocument, prepareClaudeDocs } from "./claude.ts"

// 原文は、原文のサイトが出すMarkdownと同じ形の、テスト用の文章。

describe("prepareClaudeDocs", () => {
  it("フロントマターは題名と導入文だけを残し、導入文はintroにする", () => {
    const markdown = "---\ntitle: Messages\ndescription: Send a message.\nurl: https://platform.claude.com/docs/en/x\n---\n\nText.\n"

    expect(prepareClaudeDocs(markdown)).toBe("---\ntitle: Messages\nintro: Send a message.\n---\nText.\n")
  })

  it("検索の案内だけのフロントマターと、ページの一覧の場所を知らせる引用を除く", () => {
    const markdown =
      "---\nagent:\n  instructions: Use search.\n  method: GET\n---\n\n> ## Documentation Index\n> Fetch the index.\n> Use it.\n\n# Title\n"

    expect(prepareClaudeDocs(markdown)).toBe("# Title\n")
  })

  it("案内の札の目印を除き、ふつうの引用にする", () => {
    expect(prepareClaudeDocs("> [card] [Build](https://claude.com/docs/build.md)\n>\n> Lay out.\n")).toBe(
      "> [Build](https://claude.com/docs/build)\n>\n> Lay out.\n"
    )
  })

  it.each([
    ["https://claude.com/docs/plugins/build.md", "https://claude.com/docs/plugins/build"],
    ["https://claude.com/docs/connectors/building/index.md", "https://claude.com/docs/connectors/building"],
    [
      "https://platform.claude.com/docs/en/api/messages.md?sdk_languages=http",
      "https://platform.claude.com/docs/en/api/messages?sdk_languages=http"
    ],
    ["https://code.claude.com/docs/en/hooks.md#events", "https://code.claude.com/docs/en/hooks#events"],
    ["https://claude.ai/directory", "https://claude.ai/directory"]
  ])("リンクの%sを、読者が開くページの%sにする", (link, page) => {
    expect(prepareClaudeDocs(`See [it](${link}).\n`)).toBe(`See [it](${page}).\n`)
  })
})

describe("isJapaneseApiDocument", () => {
  it("フロントマターのurlが日本語版を指すときだけ、日本語版とみなす", () => {
    expect(isJapaneseApiDocument("---\ntitle: x\nurl: https://platform.claude.com/docs/ja/api/overview\n---\n")).toBe(true)
    expect(isJapaneseApiDocument("---\ntitle: x\nurl: https://platform.claude.com/docs/en/api/overview\n---\n")).toBe(false)
    expect(isJapaneseApiDocument("url: https://platform.claude.com/docs/ja/x\n")).toBe(false)
  })
})

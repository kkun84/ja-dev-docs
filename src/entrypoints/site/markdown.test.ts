import { describe, expect, it } from "vitest"
import { toString } from "hast-util-to-string"
import { elements } from "./hast.ts"
import { parsePageUrl } from "../../core/source.ts"
import { renderMarkdown } from "./markdown.ts"

const codebasics = parsePageUrl("https://code.visualstudio.com/docs/editing/codebasics")
if (codebasics === undefined) {
  throw new Error("原文のURLを解釈できない")
}
const origin = { page: codebasics, file: "docs/editing/codebasics.md" }
const translated = new Set(["code.visualstudio.com/docs/editing/intellisense"])

const render = (markdown: string, originalHeadings: ReadonlyArray<string> = []) =>
  renderMarkdown(markdown, { origin, originalHeadings, translated })

describe("renderMarkdown", () => {
  // VS Codeの原文のサイトと同じく、見出しのIDの前に_を付ける。
  it("見出しのIDを原文の見出しから作り、2段目の見出しを目次にする", async () => {
    const { tree, toc } = await render("## 準備\n\n### 細部\n\n## 準備\n", ["Set up", "Details", "Set up"])

    expect(toc).toStrictEqual([
      { id: "_set-up", text: "準備" },
      { id: "_set-up-1", text: "準備" }
    ])
    expect(elements(tree).find((element) => element.tagName === "h3")?.properties.id).toBe("_details")
  })

  it("原文の見出しが足りなければ、訳した見出しからIDを作る", async () => {
    const { toc } = await render("## 準備\n", [])

    expect(toc).toStrictEqual([{ id: "_準備", text: "準備" }])
  })

  it("見出しへのリンクには_を付け、脚注へのリンクは描画したIDのまま残す", async () => {
    const { tree } = await render("[保存](#hot-exit)と注[^1]\n\n[^1]: 補足\n")
    const links = elements(tree)
      .filter((element) => element.tagName === "a")
      .map((element) => String(element.properties.href))

    expect(links[0]).toBe("#_hot-exit")
    expect(links.slice(1).every((href) => href.startsWith("#user-content-fn"))).toBe(true)
    expect(links.length).toBeGreaterThan(2)
  })

  it("訳があるページへのリンクはこのサイトへ、画像は原文のサイトの配信元へ書き換える", async () => {
    const { tree } = await render("[補完](intellisense.md) [検索](search.md)\n\n![画像](images/a.png)\n")
    const links = elements(tree)
      .filter((element) => element.tagName === "a")
      .map((element) => element.properties.href)
    const image = elements(tree).find((element) => element.tagName === "img")

    expect(links).toStrictEqual(["/code.visualstudio.com/docs/editing/intellisense", "https://code.visualstudio.com/docs/editing/search"])
    expect(image?.properties.src).toBe("https://code.visualstudio.com/assets/docs/editing/a.png")
  })

  it("言語を書いたコードブロックを色付けし、知らない言語はそのままにする", async () => {
    const { tree } = await render("```ts\nconst a = 1\n```\n\n```nolang\nplain\n```\n")
    const [colored, plain] = elements(tree).filter((element) => element.tagName === "pre")

    expect(JSON.stringify(colored?.properties)).toContain("shiki")
    expect(toString(colored ?? { type: "root", children: [] })).toBe("const a = 1")
    expect(plain?.properties.className).toBeUndefined()
  })

  it("コードブロックは、色付けの有無によらずキーボードで選べる", async () => {
    const { tree } = await render("```ts\nconst a = 1\n```\n\n```\nplain\n```\n")

    expect(elements(tree).flatMap((element) => (element.tagName === "pre" ? [element.properties.tabIndex] : []))).toStrictEqual([0, 0])
  })
})

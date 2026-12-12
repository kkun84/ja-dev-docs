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

    expect(colored?.properties.className).toContain("shiki")
    expect(toString(colored ?? { type: "root", children: [] })).toBe("const a = 1")
    expect(plain?.properties.className).toBeUndefined()
  })

  // 色は配色ごとのCSS変数だけにし、どちらの色を使うかはCSSに選ばせる。変数でない色があると、暗い配色でも明るい色のまま出る。
  it("色付けした色は、明るい配色と暗い配色の変数だけで書く", async () => {
    const { tree } = await render('```json\n{ "a": 1 }\n```\n')

    const styles = elements(tree).flatMap((element) => {
      const style = element.properties.style

      return typeof style === "string" ? [style] : []
    })

    const names = styles.flatMap((style) => style.split(";").map((declaration) => declaration.split(":")[0]?.trim() ?? ""))

    expect(styles.length).toBeGreaterThan(1)
    expect(new Set(names.filter((name) => name !== ""))).toStrictEqual(
      new Set(["--shiki-light", "--shiki-dark", "--shiki-light-bg", "--shiki-dark-bg"])
    )
  })

  it("コードブロックは、色付けの有無によらずキーボードで選べる", async () => {
    const { tree } = await render("```ts\nconst a = 1\n```\n\n```\nplain\n```\n")

    expect(elements(tree).flatMap((element) => (element.tagName === "pre" ? [element.properties.tabIndex] : []))).toStrictEqual([0, 0])
  })
})

describe("Mermaidのページ", () => {
  const flowchart = parsePageUrl("https://mermaid.js.org/syntax/flowchart.html")

  if (flowchart === undefined) {
    throw new Error("原文のURLを解釈できない")
  }

  const renderMermaid = (markdown: string, originalHeadings: ReadonlyArray<string> = []) =>
    renderMarkdown(markdown, { origin: { page: flowchart, file: "docs/syntax/flowchart.md" }, originalHeadings, translated: new Set() })

  const diagram = "flowchart LR\n  A --> B"

  it("図の書き方を図の置き場所にし、直後の同じ見本はその前に出す", async () => {
    const { tree } = await renderMermaid(`\`\`\`mermaid\n${diagram}\n\`\`\`\n\n\`\`\`mermaid-example\n${diagram}\n\`\`\`\n`)
    const blocks = tree.children.filter((node) => node.type === "element")

    expect(blocks.map((block) => block.tagName)).toStrictEqual(["pre", "div"])
    expect(JSON.stringify(blocks[0]?.properties)).toContain("shiki")
    expect(blocks[1]?.properties.className).toStrictEqual(["mermaid-diagram"])
    expect(blocks.map((block) => toString(block).trim())).toStrictEqual([diagram, diagram])
  })

  it("見本の無い図も、図の置き場所にする", async () => {
    const { tree } = await renderMermaid(`- item\n\n  \`\`\`mermaid\n  ${diagram.replaceAll("\n", "\n  ")}\n  \`\`\`\n`)

    expect(
      elements(tree)
        .filter((element) => element.tagName === "div")
        .map((element) => toString(element).trim())
    ).toStrictEqual([diagram])
  })

  it("見出しのIDは、原文のサイト(VitePress)と同じ作り方にする", async () => {
    const { toc } = await renderMermaid("## 1. はじめに\n", ["1. Getting Started"])

    expect(toc).toStrictEqual([{ id: "_1-getting-started", text: "1. はじめに" }])
  })
})

describe("VS Codeのリリースノート", () => {
  const release = parsePageUrl("https://code.visualstudio.com/updates/v1_146")

  if (release === undefined) {
    throw new Error("原文のURLを解釈できない")
  }

  const renderRelease = (markdown: string) =>
    renderMarkdown(markdown, { origin: { page: release, file: "release-notes/v1_146.md" }, originalHeadings: [], translated: new Set() })

  it("原文の末尾にある、先頭へ戻るボタンを出さない", async () => {
    const { tree } = await renderRelease(
      '## Agents\n\n本文\n\n<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>\n<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>\n'
    )

    expect(elements(tree).filter((element) => element.tagName === "a" && element.properties.id === "scroll-to-top")).toStrictEqual([])
    expect(elements(tree).filter((element) => element.tagName === "p" && toString(element).trim() === "")).toStrictEqual([])
    expect(toString(tree)).toContain("本文")
  })
})

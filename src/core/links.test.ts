import { describe, expect, it } from "vitest"
import { rewriteLink } from "./links.ts"

const vscode = { url: "https://code.visualstudio.com/docs/agents/overview", file: "docs/agents/overview.md" }
const notes = { url: "https://code.visualstudio.com/updates/v1_147", file: "release-notes/v1_147.md" }
const github = { url: "https://docs.github.com/en/copilot/x", file: "content/copilot/x.md" }
const translated = new Set([
  "code.visualstudio.com/docs/agents/quickstart",
  "code.visualstudio.com/updates/v1_146",
  "docs.github.com/en/copilot/y"
])

const page = (href: string, origin = vscode): string => rewriteLink(href, origin, translated, false)
const media = (src: string, origin = vscode): string => rewriteLink(src, origin, translated, true)

describe("rewriteLink", () => {
  it("訳があるページはこのサイトへ、無いページは原文のサイトへ", () => {
    expect(page("/docs/agents/quickstart.md#x")).toBe("/code.visualstudio.com/docs/agents/quickstart#x")
    expect(page("../editing/codebasics.md")).toBe("https://code.visualstudio.com/docs/editing/codebasics")
    expect(page("/copilot/y", github)).toBe("/docs.github.com/en/copilot/y")
    expect(page("/copilot/z#k", github)).toBe("https://docs.github.com/en/copilot/z#k")
  })

  it("リリースノートとindexは、サイトのURLの形にする", () => {
    expect(page("v1_146.md", notes)).toBe("/code.visualstudio.com/updates/v1_146")
    expect(page("/docs/setup/index.md", notes)).toBe("https://code.visualstudio.com/docs/setup")
  })

  it("画像と動画は原文のサイトの配信元から読む", () => {
    expect(media("images/a/b.png")).toBe("https://code.visualstudio.com/assets/docs/agents/a/b.png")
    expect(media("images/v.mp4")).toBe("https://code.visualstudio.com/assets/docs/agents/v.mp4")
    expect(media("images/1_147/g.png", notes)).toBe("https://code.visualstudio.com/assets/updates/1_147/g.png")
    expect(media("/assets/images/a.png", github)).toBe("https://docs.github.com/assets/images/a.png")
    expect(page("/docs/files/sample.zip")).toBe("https://code.visualstudio.com/docs/files/sample.zip")
  })

  it("ページ内のリンクと、http以外のスキームは書き換えない", () => {
    expect(page("vscode:extension/ms-python.python")).toBe("vscode:extension/ms-python.python")
    expect(page("#top")).toBe("#top")
    expect(page("")).toBe("")
    expect(page("//example.com/x")).toBe("https://example.com/x")
  })

  it("原文のサイトへの絶対URLも、訳があれば書き換える", () => {
    expect(page("https://code.visualstudio.com/docs/agents/quickstart")).toBe("/code.visualstudio.com/docs/agents/quickstart")
    expect(page('https://example.com/?a=1&b="x"')).toBe('https://example.com/?a=1&b="x"')
  })

  it("GitHub Docsの相対リンクと、対象外のサイトのページのリンクはそのまま", () => {
    expect(page("relative/path", github)).toBe("relative/path")
    expect(page("/x", { url: "https://example.com/a", file: "a.md" })).toBe("/x")
  })
})

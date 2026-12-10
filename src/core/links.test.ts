import { describe, expect, it } from "vitest"
import { rewriteLink, type LinkOrigin } from "./links.ts"
import { parsePageUrl } from "./source.ts"

const at = (url: string, file: string): LinkOrigin => {
  const page = parsePageUrl(url)
  if (page === undefined) {
    throw new Error(`解釈できない原文のURL: ${url}`)
  }
  return { page, file }
}

const vscode = at("https://code.visualstudio.com/docs/agents/overview", "docs/agents/overview.md")
const notes = at("https://code.visualstudio.com/updates/v1_147", "release-notes/v1_147.md")
const github = at("https://docs.github.com/en/copilot/x", "content/copilot/x.md")
const translated = new Set([
  "code.visualstudio.com/docs/agents/quickstart",
  "code.visualstudio.com/updates/v1_146",
  "docs.github.com/en/copilot/y"
])

const page = (href: string, origin = vscode): string => rewriteLink(href, origin, translated, false)
const media = (src: string, origin = vscode): string => rewriteLink(src, origin, translated, true)

describe("rewriteLink", () => {
  it("訳があるページはこのサイトへ、無いページは原文のサイトへ", () => {
    expect(page("/docs/agents/quickstart.md#x")).toBe("/code.visualstudio.com/docs/agents/quickstart#_x")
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
    expect(page("#top", github)).toBe("#top")
    expect(page("")).toBe("")
    expect(page("//example.com/x")).toBe("https://example.com/x")
  })

  it("原文のサイトへの絶対URLも、訳があれば書き換える", () => {
    expect(page("https://code.visualstudio.com/docs/agents/quickstart")).toBe("/code.visualstudio.com/docs/agents/quickstart")
    expect(page('https://example.com/?a=1&b="x"')).toBe('https://example.com/?a=1&b="x"')
  })

  it("GitHub Docsの相対リンクは、原文のページのURLを起点に解決する", () => {
    expect(page("y", github)).toBe("/docs.github.com/en/copilot/y")
    expect(page("../get-started#k", github)).toBe("https://docs.github.com/en/get-started#k")
  })

  it("言語の無い、または版の付いたGitHub Docsの絶対URLも、原文のURLと同じ規則でまとめる", () => {
    expect(page("https://docs.github.com/copilot/y#k")).toBe("/docs.github.com/en/copilot/y#k")
    expect(page("https://docs.github.com/en/free-pro-team@latest/copilot/y")).toBe("/docs.github.com/en/copilot/y")
    expect(page("HTTPS://code.visualstudio.com/docs/agents/quickstart")).toBe("/code.visualstudio.com/docs/agents/quickstart")
  })

  it("画像とファイルへのリンクも、#の後ろとクエリを保つ", () => {
    expect(media("images/v.mp4#t=5")).toBe("https://code.visualstudio.com/assets/docs/agents/v.mp4#t=5")
    expect(page("/docs/files/sample.zip?raw=1#x")).toBe("https://code.visualstudio.com/docs/files/sample.zip?raw=1#x")
    expect(media("/assets/images/a.png#dark", github)).toBe("https://docs.github.com/assets/images/a.png#dark")
  })

  it("VS Codeの相対リンクにクエリがあっても、.mdを外して解決する", () => {
    expect(page("../editing/codebasics.md?view=1#x")).toBe("https://code.visualstudio.com/docs/editing/codebasics?view=1#_x")
    expect(page("quickstart.md?view=1#x")).toBe("/code.visualstudio.com/docs/agents/quickstart#_x")
  })

  // 原文のサイト(code.visualstudio.com/docs/editing/codebasics)は、原文のMarkdownの#hot-exitを#_hot-exitにして出す。
  it("VS Codeのページの見出しへのリンクは、原文のサイトと同じく#の後ろに_を付ける", () => {
    expect(page("#hot-exit")).toBe("#_hot-exit")
    expect(page("#_hot-exit")).toBe("#_hot-exit")
    expect(page("#")).toBe("#")
    expect(page("/docs/editing/codebasics.md#hot-exit")).toBe("https://code.visualstudio.com/docs/editing/codebasics#_hot-exit")
    expect(page("https://code.visualstudio.com/docs/editing/codebasics#hot-exit")).toBe(
      "https://code.visualstudio.com/docs/editing/codebasics#hot-exit"
    )
  })

  it("このサイトへ向けるときは、クエリのplatformとtoolだけを残す", () => {
    expect(page("/copilot/y?platform=mac#usage", github)).toBe("/docs.github.com/en/copilot/y?platform=mac#usage")
    expect(page("/copilot/y?view=all&tool=cli&platform=linux", github)).toBe("/docs.github.com/en/copilot/y?tool=cli&platform=linux")
    expect(page("/copilot/y?toolbar=1", github)).toBe("/docs.github.com/en/copilot/y")
    expect(page("/copilot/x?platform=mac", github)).toBe("https://docs.github.com/en/copilot/x?platform=mac")
  })
})

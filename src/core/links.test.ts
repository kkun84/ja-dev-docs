import { describe, expect, it } from "vitest"
import { rewriteLink, type LinkOrigin } from "./links.ts"
import { parsePageUrl } from "./source.ts"

const at = (url: string, file?: string): LinkOrigin => {
  const page = parsePageUrl(url)

  if (page === undefined) {
    throw new Error(`解釈できない原文のURL: ${url}`)
  }

  return { page, file }
}

const vscode = at("https://code.visualstudio.com/docs/agents/overview", "docs/agents/overview.md")
const notes = at("https://code.visualstudio.com/updates/v1_147", "release-notes/v1_147.md")
const github = at("https://docs.github.com/en/copilot/x", "content/copilot/x.md")
const mermaid = at("https://mermaid.js.org/syntax/flowchart.html", "docs/syntax/flowchart.md")
const blog = at("https://blog.github.com/ai-and-ml/github-copilot/x/")
const claude = at("https://claude.com/docs/connectors/overview")
const api = at("https://platform.claude.com/docs/en/build-with-claude/overview")

const translated = new Set([
  "mermaid.js.org/syntax/gantt",
  "code.visualstudio.com/docs/agents/quickstart",
  "code.visualstudio.com/updates/v1_146",
  "docs.github.com/en/copilot/y",
  "blog.github.com/changelog/2026-12-11-y",
  "claude.com/docs/plugins",
  "platform.claude.com/docs/en/api/messages"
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

  it("Mermaidの相対リンクは、訳があればこのサイトへ、無ければ原文のサイトの.htmlのURLへ", () => {
    expect(page("../syntax/gantt.md#syntax", mermaid)).toBe("/mermaid.js.org/syntax/gantt#syntax")
    expect(page("../config/theming.md#per-diagram-defaults", mermaid)).toBe(
      "https://mermaid.js.org/config/theming.html#per-diagram-defaults"
    )
    expect(page("../intro/index.md", mermaid)).toBe("https://mermaid.js.org/intro/")
    expect(page("../index.md", mermaid)).toBe("https://mermaid.js.org/")
  })

  it("Mermaidの画像はリポジトリから読み、docs/の外はリポジトリのファイルへ、/始まりは原文のサイトへ", () => {
    expect(media("img/flowchart.png", mermaid)).toBe(
      "https://raw.githubusercontent.com/mermaid-js/mermaid/master/docs/syntax/img/flowchart.png"
    )
    expect(page("../../packages/mermaid/src/docs/syntax/flowchart.md", mermaid)).toBe(
      "https://github.com/mermaid-js/mermaid/blob/master/packages/mermaid/src/docs/syntax/flowchart.md"
    )
    expect(media("/header.png", mermaid)).toBe("https://mermaid.js.org/header.png")
  })

  it("GitHub Blogのリンクは、訳があればこのサイトへ、無ければ原文の記事の/で終わるURLへ", () => {
    expect(page("/changelog/2026-12-11-y/", blog)).toBe("/blog.github.com/changelog/2026-12-11-y")
    expect(page("https://github.blog/changelog/2026-12-11-y/", blog)).toBe("/blog.github.com/changelog/2026-12-11-y")
    expect(page("/news-insights/z/#k", blog)).toBe("https://blog.github.com/news-insights/z/#k")
    expect(page("../other/", blog)).toBe("https://blog.github.com/ai-and-ml/github-copilot/other/")
    expect(page("/", blog)).toBe("https://blog.github.com/")
    expect(media("/images/a.png", blog)).toBe("https://blog.github.com/images/a.png")
    expect(page("/wp-content/uploads/2026/12/a.png", blog)).toBe("https://blog.github.com/wp-content/uploads/2026/12/a.png")
  })

  it("Claudeのドキュメントのリンクは、訳があればこのサイトへ、無ければ原文のページのURLへ", () => {
    expect(page("https://claude.com/docs/plugins#k", claude)).toBe("/claude.com/docs/plugins#k")
    expect(page("/docs/plugins.md", claude)).toBe("/claude.com/docs/plugins")
    expect(page("../plugins", claude)).toBe("/claude.com/docs/plugins")
    expect(page("slack.md#k", claude)).toBe("https://claude.com/docs/connectors/slack#k")
    expect(page("/docs/index.md", claude)).toBe("https://claude.com/docs")
    expect(page("https://claude.com/pricing", claude)).toBe("https://claude.com/pricing")
  })

  it("Claude APIのドキュメントのリンクは、言語をenにまとめ、このサイトへ向けるときはplatformとtool以外のクエリを外す", () => {
    expect(page("https://platform.claude.com/docs/en/api/messages?sdk_languages=http#body", api)).toBe(
      "/platform.claude.com/docs/en/api/messages#body"
    )
    expect(page("https://platform.claude.com/docs/ja/api/messages.md")).toBe("/platform.claude.com/docs/en/api/messages")
    expect(page("../api/messages", api)).toBe("/platform.claude.com/docs/en/api/messages")
    expect(page("/docs/en/about-claude/models", api)).toBe("https://platform.claude.com/docs/en/about-claude/models")
    expect(page("/docs", api)).toBe("https://platform.claude.com/docs/en/home")
  })

  it("Claudeのドキュメントの画像とドキュメントの外のパスは、解決したパスのまま原文のサイトへ", () => {
    expect(media("/images/install.png", claude)).toBe("https://claude.com/images/install.png")
    expect(page("../files/sample.zip?raw=1", api)).toBe("https://platform.claude.com/docs/en/files/sample.zip?raw=1")
    expect(page("/pricing", api)).toBe("https://platform.claude.com/pricing")
    expect(media("/docs/plugins", claude)).toBe("https://claude.com/docs/plugins")
  })
})

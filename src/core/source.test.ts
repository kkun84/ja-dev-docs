import { describe, expect, it } from "vitest"
import {
  githubContentPath,
  latestReleaseNotes,
  lookupOf,
  pageId,
  pageUrl,
  parsePageUrl,
  parseSitePath,
  rawUrl,
  sourceOf
} from "./source.ts"

describe("parsePageUrl", () => {
  it.each([
    ["https://code.visualstudio.com/docs/agents/overview", "code.visualstudio.com", "docs/agents/overview", "docs/agents/overview.md"],
    ["code.visualstudio.com/docs/agents/overview/", "code.visualstudio.com", "docs/agents/overview", "docs/agents/overview.md"],
    ["https%3A%2F%2Fcode.visualstudio.com%2Fupdates%2Fv1_147", "code.visualstudio.com", "updates/v1_147", "release-notes/v1_147.md"],
    [
      "https://docs.github.com/en/get-started/learning-about-github/access-permissions-on-github",
      "docs.github.com",
      "en/get-started/learning-about-github/access-permissions-on-github",
      "content/get-started/learning-about-github/access-permissions-on-github.md"
    ],
    ["docs.github.com/free-pro-team@latest/copilot", "docs.github.com", "en/copilot", "content/copilot.md"],
    ["docs.github.com/copilot/", "docs.github.com", "en/copilot", "content/copilot.md"],
    ["docs.github.com", "docs.github.com", "en", "content/index.md"],
    ["code.visualstudio.com/release-notes/v1_147", "code.visualstudio.com", "updates/v1_147", "release-notes/v1_147.md"],
    ["https://mermaid.js.org/syntax/flowchart.html", "mermaid.js.org", "syntax/flowchart", "docs/syntax/flowchart.md"],
    ["mermaid.js.org/syntax/flowchart", "mermaid.js.org", "syntax/flowchart", "docs/syntax/flowchart.md"],
    ["https://mermaid.js.org/intro/", "mermaid.js.org", "intro", "docs/intro.md"],
    ["https://mermaid.js.org/config/setup/README.html", "mermaid.js.org", "config/setup/README", "docs/config/setup/README.md"]
  ])("%sを正規化する", (input, host, path, file) => {
    const ref = parsePageUrl(input)

    expect(ref?.source.host).toBe(host)
    expect(ref?.path).toBe(path)
    expect(ref?.source.candidates(path)[0]).toBe(file)
  })

  it.each([
    ["対象外のサイト", "https://example.com/docs"],
    ["Enterpriseの版", "docs.github.com/en/enterprise-server@9.9.9.9/copilot/x"],
    ["リポジトリの外を指すパス", "code.visualstudio.com/docs%2F..%2F..%2Fowner%2Frepo%2Fmain%2Ffile"],
    ["使えない文字", "code.visualstudio.com/docs/a b"],
    ["不正なURLエンコード", "code.visualstudio.com/docs/%E0%A4%A"],
    ["不正なURLエンコードで始まるURL", "https%3A%E0%A4%A"],
    ["長すぎるパス", `code.visualstudio.com/${"a".repeat(301)}`],
    ["Mermaidの表紙", "https://mermaid.js.org/"],
    ["Mermaidの表紙のindex.html", "https://mermaid.js.org/index.html"]
  ])("%sは受け付けない", (_name, input) => {
    expect(parsePageUrl(input)).toBeUndefined()
  })
})

describe("lookupOf", () => {
  it.each([
    ["https://code.visualstudio.com/docs/agents/overview", "code.visualstudio.com/docs/agents/overview"],
    ["  docs.github.com/copilot/  ", "docs.github.com/en/copilot"],
    ["https%3A%2F%2Fcode.visualstudio.com%2Fupdates%2Fv1_147", "code.visualstudio.com/updates/v1_147"],
    ["docs.github.com", "docs.github.com/en"],
    ["https://code.visualstudio.com/docs/editing/codebasics#_hot-exit", "code.visualstudio.com/docs/editing/codebasics"]
  ])("対象のサイトのURL %s は、開くページにする", (input, page) => {
    expect(lookupOf(input)).toStrictEqual({ kind: "page", page })
  })

  it("対象外のサイトのURLは、ホスト名と一緒にそう伝える", () => {
    expect(lookupOf("https://example.com/docs")).toStrictEqual({ kind: "unsupported-site", host: "example.com" })
    expect(lookupOf("react.dev/learn")).toStrictEqual({ kind: "unsupported-site", host: "react.dev" })
  })

  it("対象のサイトでも受け付けないURLは、そう伝える", () => {
    expect(lookupOf("docs.github.com/en/enterprise-server@9.9/copilot")).toStrictEqual({
      kind: "unsupported-page",
      host: "docs.github.com"
    })
  })

  it.each(["アクセス権限", "multi cursor", "", "  ", "v1.147", "settings.json", "https://", "https://exa mple.com"])(
    "URLの形でない「%s」は、探す言葉にする",
    (input) => {
      expect(lookupOf(input)).toStrictEqual({ kind: "words" })
    }
  )
})

describe("parseSitePath", () => {
  it("ブラウザが//を1つにまとめた形も受け付ける", () => {
    expect(parseSitePath("/https:/code.visualstudio.com/docs/a")?.path).toBe("docs/a")
    expect(parseSitePath("/https://code.visualstudio.com/docs/a")?.path).toBe("docs/a")
    expect(parseSitePath("/code.visualstudio.com/docs/a")?.path).toBe("docs/a")
    expect(parseSitePath("/favicon.ico")).toBeUndefined()
  })
})

describe("ページの名前とURL", () => {
  it("ページの場所は、原文のURLからhttps://を除いたもの", () => {
    expect(pageId("docs.github.com", "en/copilot")).toBe("docs.github.com/en/copilot")
    expect(pageId("docs.github.com", "")).toBe("docs.github.com")
  })

  it("原文のURLと、リポジトリのファイルのURLを作る", () => {
    const ref = parsePageUrl("code.visualstudio.com/docs/a")

    expect(ref === undefined ? "" : pageUrl(ref)).toBe("https://code.visualstudio.com/docs/a")
    expect(rawUrl("microsoft/vscode-docs", "abc", "docs/a.md")).toBe(
      "https://raw.githubusercontent.com/microsoft/vscode-docs/abc/docs/a.md"
    )
    expect(sourceOf("code.visualstudio.com")?.candidates("docs/a")).toStrictEqual(["docs/a.md", "docs/a/index.md"])
    expect(sourceOf("mermaid.js.org")?.candidates("intro")).toStrictEqual(["docs/intro.md", "docs/intro/index.md", "docs/intro/README.md"])
    expect(sourceOf("example.com")).toBeUndefined()
  })
})

describe("latestReleaseNotes", () => {
  it("版を数として比べ、いちばん新しいリリースノートのページを選ぶ", () => {
    const latest = latestReleaseNotes(["v1_99.md", "v1_147.md", "v1_100.md", "README.md", "images"])

    expect(latest === undefined ? undefined : pageUrl(latest)).toBe("https://code.visualstudio.com/updates/v1_147")
  })

  it("メジャーの版が上がれば、マイナーの版が小さくても新しい", () => {
    const latest = latestReleaseNotes(["v1_200.md", "v2_0.md"])

    expect(latest?.path).toBe("updates/v2_0")
  })

  it("リリースノートが無ければundefined", () => {
    expect(latestReleaseNotes(["README.md", "v1_147.txt"])).toBeUndefined()
  })
})

describe("githubContentPath", () => {
  it("言語と版を除いた、原文のリポジトリでのパスにする", () => {
    expect(githubContentPath("/en/get-started/start-your-journey/")).toBe("get-started/start-your-journey")
    expect(githubContentPath("/enterprise-cloud@latest/admin/overview")).toBe("admin/overview")
    expect(githubContentPath("/en/enterprise-server@3.18/admin")).toBe("admin")
    expect(githubContentPath("/free-pro-team@latest")).toBe("")
  })
})

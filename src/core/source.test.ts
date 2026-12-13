import { describe, expect, it } from "vitest"
import {
  githubContentPath,
  isTooLong,
  japaneseOf,
  lookupOf,
  officialPageOf,
  officialPageOfSitePath,
  pageId,
  pageUrl,
  parsePageUrl,
  parseSitePath,
  rawUrl,
  repositorySourceOf,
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
    expect(ref?.source.kind === "repository" ? ref.source.candidates(path)[0] : undefined).toBe(file)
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

describe("GitHub Blog", () => {
  it.each([
    ["https://blog.github.com/ai-and-ml/github-copilot/sample-post/", "ai-and-ml/github-copilot/sample-post"],
    ["https://github.blog/changelog/2026-12-11-sample/", "changelog/2026-12-11-sample"],
    ["github.blog/News-Insights/Sample", "news-insights/sample"]
  ])("%sを記事のページにする", (input, path) => {
    const ref = parsePageUrl(input)

    expect(ref?.source.host).toBe("blog.github.com")
    expect(ref?.path).toBe(path)
  })

  it.each(["https://blog.github.com/", "https://blog.github.com/api/article/", "github.blog/api"])(
    "トップページと記事のAPIの%sは受け付けない",
    (input) => {
      expect(parsePageUrl(input)).toBeUndefined()
    }
  )

  it("記事のURLは/で終え、記事のJSONは/で囲んだパスで引く", () => {
    const ref = parsePageUrl("github.blog/changelog/2026-12-11-sample")

    expect(ref === undefined ? "" : pageUrl(ref)).toBe("https://blog.github.com/changelog/2026-12-11-sample/")
    expect(ref?.source.kind === "document" ? ref.source.documentUrl(ref.path) : undefined).toBe(
      "https://blog.github.com/api/article/?pathname=%2Fchangelog%2F2026-12-11-sample%2F"
    )
    expect(lookupOf("https://github.blog/changelog/2026-12-11-sample/")).toStrictEqual({
      kind: "page",
      page: "blog.github.com/changelog/2026-12-11-sample"
    })
    expect(repositorySourceOf("blog.github.com")).toBeUndefined()
  })
})

describe("Claudeのドキュメント", () => {
  it.each([
    ["https://claude.com/docs/plugins/build", "claude.com/docs/plugins/build", "https://claude.com/docs/plugins/build.md"],
    ["claude.com/docs/plugins/build.md", "claude.com/docs/plugins/build", "https://claude.com/docs/plugins/build.md"],
    [
      "https://claude.com/docs/connectors/building/index.md",
      "claude.com/docs/connectors/building",
      "https://claude.com/docs/connectors/building.md"
    ],
    ["https://claude.com/docs", "claude.com/docs", "https://claude.com/docs/index.md"],
    [
      "https://platform.claude.com/docs/en/api/messages/create",
      "platform.claude.com/docs/en/api/messages/create",
      "https://platform.claude.com/docs/en/api/messages/create.md"
    ],
    [
      "platform.claude.com/docs/ja/api/overview.md",
      "platform.claude.com/docs/en/api/overview",
      "https://platform.claude.com/docs/en/api/overview.md"
    ],
    [
      "platform.claude.com/docs/zh-TW/build-with-claude",
      "platform.claude.com/docs/en/build-with-claude",
      "https://platform.claude.com/docs/en/build-with-claude.md"
    ],
    ["platform.claude.com/docs", "platform.claude.com/docs/en/home", "https://platform.claude.com/docs/en/home.md"],
    ["platform.claude.com/docs/ja", "platform.claude.com/docs/en/home", "https://platform.claude.com/docs/en/home.md"]
  ])("%sは%sのページで、原文は%s", (input, page, document) => {
    const ref = parsePageUrl(input)

    expect(ref === undefined ? undefined : pageId(ref.source.host, ref.path)).toBe(page)
    expect(ref?.source.kind === "document" ? ref.source.documentUrl(ref.path) : undefined).toBe(document)
    expect(ref === undefined ? undefined : pageUrl(ref)).toBe(`https://${page}`)
  })

  it.each(["https://claude.com/pricing", "https://claude.com/blog/x", "https://platform.claude.com/settings/keys"])(
    "ドキュメントではない%sは受け付けない",
    (input) => {
      expect(parsePageUrl(input)).toBeUndefined()
    }
  )

  it("Claude APIのドキュメントだけ、公式の日本語版を確かめる", () => {
    const api = parsePageUrl("https://platform.claude.com/docs/en/api/overview")
    const app = parsePageUrl("https://claude.com/docs/plugins/build")
    const japanese = api === undefined ? undefined : japaneseOf(api)

    expect(japanese?.page).toBe("https://platform.claude.com/docs/ja/api/overview")
    expect(japanese?.check).toBe("https://platform.claude.com/docs/ja/api/overview.md")
    expect(app === undefined ? "" : japaneseOf(app)).toBeUndefined()
  })
})

describe("公式の日本語版へ案内するだけのサイト", () => {
  it.each([
    ["https://code.claude.com/docs/en/hooks", "https://code.claude.com/docs/ja/hooks"],
    ["code.claude.com/docs/hooks.md", "https://code.claude.com/docs/ja/hooks"],
    ["https://code.claude.com/docs/en", "https://code.claude.com/docs/ja"],
    ["https://code.claude.com/docs", "https://code.claude.com/docs/ja"],
    ["https://support.claude.com/en/articles/123-sample", "https://support.claude.com/ja/articles/123-sample"],
    ["https://support.claude.com/en", "https://support.claude.com/ja"]
  ])("%sは%sへ案内する", (input, official) => {
    expect(officialPageOf(input)).toBe(official)
    expect(lookupOf(input)).toMatchObject({ kind: "page" })
  })

  it.each(["https://code.claude.com/docs/en/changelog", "https://code.claude.com/", "https://support.claude.com/"])(
    "日本語版の無い%sは案内しない",
    (input) => {
      expect(officialPageOf(input)).toBeUndefined()
    }
  )

  it("このサイトの同じ場所を開くと、日本語版へ案内する", () => {
    const lookup = lookupOf("https://code.claude.com/docs/en/hooks")

    expect(lookup).toStrictEqual({ kind: "page", page: "code.claude.com/docs/en/hooks" })
    expect(officialPageOfSitePath("/code.claude.com/docs/en/hooks")).toBe("https://code.claude.com/docs/ja/hooks")
    expect(officialPageOfSitePath("/https:/support.claude.com/en/articles/1")).toBe("https://support.claude.com/ja/articles/1")
  })
})

describe("isTooLong", () => {
  it("40万文字を超える原文を、長すぎるとみなす", () => {
    expect(isTooLong("a".repeat(400_000))).toBe(false)
    expect(isTooLong("a".repeat(400_001))).toBe(true)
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
    expect(repositorySourceOf("code.visualstudio.com")?.candidates("docs/a")).toStrictEqual(["docs/a.md", "docs/a/index.md"])
    expect(repositorySourceOf("mermaid.js.org")?.candidates("intro")).toStrictEqual([
      "docs/intro.md",
      "docs/intro/index.md",
      "docs/intro/README.md"
    ])
    expect(sourceOf("example.com")).toBeUndefined()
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

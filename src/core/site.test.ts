import { describe, expect, it } from "vitest"
import {
  alertsToCallouts,
  changelogMonths,
  type ChangelogEntry,
  bookmarklet,
  catalogOf,
  displayPage,
  groupPages,
  headingIds,
  hostLabel,
  hostOf,
  rightsOf,
  recentOf,
  releaseDate,
  sectionOf,
  sourceFileUrl,
  type VariantLike
} from "./site.ts"

const variant = (page: string, model: string, untranslated: ReadonlyArray<number> = []): VariantLike => ({
  page,
  record: { model, untranslated }
})

describe("groupPages", () => {
  it("ページごとにまとめ、訳せなかった断片が少ない訳を既定にする", () => {
    const pages = groupPages(
      [variant("a", "gemini-3.5-flash-lite", [1]), variant("b", "gemini-3.5-flash-lite"), variant("a", "gemini-3.8-flash")],
      (each) => each
    )

    expect(pages.map((page) => page.id)).toStrictEqual(["a", "b"])
    expect(pages[0]?.primary.record.model).toBe("gemini-3.8-flash")
    expect(pages[0]?.variants).toHaveLength(2)
  })

  it("同じなら、決めた順のモデルを既定にする。知らないモデルは最後", () => {
    const pages = groupPages(
      [variant("a", "unknown"), variant("a", "gemini-3.8-flash"), variant("a", "gemini-3.5-flash-lite")],
      (each) => each
    )

    expect(pages[0]?.variants.map((each) => each.record.model)).toStrictEqual(["gemini-3.5-flash-lite", "gemini-3.8-flash", "unknown"])
  })
})

describe("節とホスト", () => {
  it("節とホストの名前", () => {
    expect(sectionOf("docs.github.com/en/copilot/how-tos/x")).toBe("docs.github.com/en/copilot")
    expect(sectionOf("mermaid.js.org/syntax/flowchart")).toBe("mermaid.js.org/syntax")
    expect(hostOf("docs.github.com/en")).toBe("docs.github.com")
    expect(hostLabel("docs.github.com")).toBe("GitHub Docs")
    expect(hostLabel("mermaid.js.org")).toBe("Mermaid")
    expect(hostLabel("example.com")).toBe("example.com")
  })
})

describe("一覧", () => {
  const entries = [
    { id: "docs.github.com/en/copilot/b", title: "B", translatedAt: "2026-12-02T00:00:00Z" },
    { id: "code.visualstudio.com/docs/editing/a", title: "A", translatedAt: "2026-12-01T00:00:00Z" },
    { id: "docs.github.com/en/copilot/a", title: "A2", translatedAt: "2026-12-02T00:00:00Z" },
    { id: "docs.github.com/en/get-started/c", title: "C", translatedAt: "2026-12-03T00:00:00Z" }
  ]

  it("原文のサイトごと、節ごとにまとめ、場所の順に並べる", () => {
    const [vscode, github] = catalogOf(entries)

    expect([vscode?.label, vscode?.count, github?.label, github?.count]).toStrictEqual(["VS Code", 1, "GitHub Docs", 3])
    expect(github?.sections.map((section) => [section.name, section.pages.map((page) => page.title)])).toStrictEqual([
      ["en/copilot", ["A2", "B"]],
      ["en/get-started", ["C"]]
    ])
  })

  it("訳したページが無い対象のサイトも載せ、対象に無いサイトのページは後ろに載せる", () => {
    const catalog = catalogOf([{ id: "example.com/docs/x", title: "X", translatedAt: "" }])

    expect(catalog.map((host) => [host.host, host.count])).toStrictEqual([
      ["code.visualstudio.com", 0],
      ["docs.github.com", 0],
      ["mermaid.js.org", 0],
      ["blog.github.com", 0],
      ["claude.com", 0],
      ["platform.claude.com", 0],
      ["example.com", 1]
    ])
  })

  it("最近訳したページは、新しい順に、同じ日時なら場所の順に選ぶ", () => {
    expect(recentOf(entries, 3).map((entry) => entry.title)).toStrictEqual(["C", "A2", "B"])
  })
})

describe("alertsToCallouts", () => {
  it("アラートを囲みにし、中身はMarkdownのまま残す", () => {
    expect(alertsToCallouts("before\n> [!NOTE]\n> first **bold**\n>\n> second\n\nafter")).toBe(
      [
        "before",
        '<div class="callout callout-note"><p class="callout-title">メモ</p>',
        "",
        "first **bold**",
        "",
        "second",
        "",
        "</div>",
        "",
        "after"
      ].join("\n")
    )
  })

  it("リストの中のアラートは、字下げを保つ", () => {
    expect(alertsToCallouts("1. step\n   > [!WARNING]\n   > careful\n2. next").split("\n")).toStrictEqual([
      "1. step",
      '   <div class="callout callout-warning"><p class="callout-title">警告</p>',
      "",
      "   careful",
      "",
      "   </div>",
      "2. next"
    ])
  })

  it("ふつうの引用はそのまま", () => {
    expect(alertsToCallouts("> quoted\n> text")).toBe("> quoted\n> text")
  })
})

describe("releaseDate", () => {
  it("原文のサイトと同じ英語の書き方にする", () => {
    expect(releaseDate("2026-01-05")).toBe("January 5, 2026")
    expect(releaseDate("2026-12-31")).toBe("December 31, 2026")
  })

  it("読めない日付は書かれたまま返す", () => {
    expect(releaseDate("2026-13-01")).toBe("2026-13-01")
    expect(releaseDate("2026-00-01")).toBe("2026-00-01")
    expect(releaseDate("next week")).toBe("next week")
  })
})

describe("displayPage", () => {
  it("フロントマターの題名と説明を使う", () => {
    const page = displayPage("---\ntitle: \"題名\"\nintro: 'It''s here'\nversions:\n  fpt: \"*\"\n---\n## 節\n\n本文\n", ["Section"])

    expect(page).toStrictEqual({
      title: "題名",
      description: "It's here",
      release: undefined,
      approved: undefined,
      shortTitle: undefined,
      markdown: "## 節\n\n本文\n",
      headings: ["Section"]
    })
  })

  it("題名が無ければ先頭の見出しを題名にし、本文と見出しの一覧から除く", () => {
    const page = displayPage("---\nOrder: 1\nMetaDescription: 説明\n---\n# 題名 <!-- note -->\n\n## 節\n", ["Title", "Section"])

    expect(page).toStrictEqual({
      title: "題名",
      description: "説明",
      release: undefined,
      approved: undefined,
      shortTitle: undefined,
      markdown: "\n## 節\n",
      headings: ["Section"]
    })
  })

  it("VS Codeのリリースノートの日付、エディション、版と、文書の日付を読む", () => {
    const page = displayPage(
      "---\nDate: 2026-11-11\nDownloadVersion: 1.146.0\nProductEdition: Stable\nDateApproved: 11/11/2026\n---\n# 1.146\n",
      []
    )

    expect(page.release).toStrictEqual({ date: "November 11, 2026", edition: "Stable", version: "1.146.0" })
    expect(page.approved).toBe("11/11/2026")
  })

  it("GitHub Docsの短い題名を読む", () => {
    expect(displayPage("---\nshortTitle: 短い題名\n---\n本文\n", []).shortTitle).toBe("短い題名")
  })

  it("題名にする見出しから、入れ子や閉じていないHTMLコメントも除く", () => {
    expect(displayPage("# A <!<!-- x -->-- y --> B <!-- open\n", []).title).toBe("A  B  open")
  })

  it("フロントマターも見出しも無ければ、題名は無い", () => {
    expect(displayPage("本文\n", []).title).toBeUndefined()
  })

  it("JSONとして読めない値は、書かれたまま使う", () => {
    expect(displayPage('---\ntitle: "broken\nPageTitle: 予備\n---\n', []).title).toBe('"broken')
    expect(displayPage('---\ntitle: "\\u3042"\n---\n', []).title).toBe("あ")
  })

  it("GitHub Docsの既定のツール、使える人と製品、下のページの一覧を読む", () => {
    const children = JSON.stringify("* [概要](/a/b)\n\n  **導入**の文。\n  2行目。\n* [手順](/a/c)\n* 文だけの項目")

    const page = displayPage(
      `---\ndefaultTool: cli\ndefaultPlatform: mac\npermissions: "管理者"\nproduct: "[Pro](/plans)"\nchildPages: ${children}\n---\n本文\n`,
      []
    )

    expect(page).toMatchObject({
      defaultTool: "cli",
      defaultPlatform: "mac",
      permissions: "管理者",
      product: "[Pro](/plans)",
      children: [
        { path: "/a/b", title: "概要", intro: "**導入**の文。\n2行目。" },
        { path: "/a/c", title: "手順", intro: undefined }
      ]
    })
  })

  it("リストの無い下のページの一覧は空にする", () => {
    expect(displayPage('---\nchildPages: "文だけ"\n---\n', []).children).toStrictEqual([])
  })

  it("GitHub Blogの記事の情報を読み、公開日は原文のサイトと同じく米国太平洋時間の英語で書く", () => {
    const page = displayPage(
      '---\ntitle: "題名"\ncollection: "changelog"\npublished: "2026-12-12T00:36:06.000Z"\nchangeType: "Release"\nlabels: "Copilot, Actions"\n---\n本文\n',
      []
    )

    expect(page.blog).toStrictEqual({
      changelog: true,
      published: "December 11, 2026",
      publishedAt: "2026-12-12T00:36:06.000Z",
      authors: [],
      category: undefined,
      subcategory: undefined,
      changeType: "Release",
      labels: ["Copilot", "Actions"]
    })
  })

  it("GitHub Blogの記事の分類と著者を読む", () => {
    const page = displayPage('---\ncollection: "blog"\nauthor: "Ada, Bob"\ncategory: "AI & ML"\nsubcategory: "GitHub Copilot"\n---\n', [])

    expect(page.blog).toMatchObject({ changelog: false, authors: ["Ada", "Bob"], category: "AI & ML", subcategory: "GitHub Copilot" })
  })
})

describe("見出しのID", () => {
  it("原文の見出しから、重複には番号を付けて作る", () => {
    expect(headingIds(["Overview", "Overview", "Set up `code`", ""], "docs.github.com")).toStrictEqual([
      "overview",
      "overview-1",
      "set-up-code",
      ""
    ])
  })

  // 期待するIDは、原文のサイト(code.visualstudio.com/docs/editing/codebasics)のHTMLにあるもの。
  it("VS Codeの見出しは、原文のサイトと同じく前に_を付け、続くハイフンを1つにまとめる", () => {
    expect(
      headingIds(
        [
          "Multi-cursor modifier",
          "Save / Auto Save",
          "Shrink/expand selection",
          "Troubleshoot search performance and excessive ripgrep processes"
        ],
        "code.visualstudio.com"
      )
    ).toStrictEqual([
      "_multi-cursor-modifier",
      "_save-auto-save",
      "_shrinkexpand-selection",
      "_troubleshoot-search-performance-and-excessive-ripgrep-processes"
    ])
  })

  // 期待するIDは、Mermaidの文書の中のリンクが指しているもの。
  it("Mermaidの見出しは、VitePressと同じく記号をハイフンにし、数字で始まれば前に_を付ける", () => {
    expect(
      headingIds(
        ["1. Using the Mermaid Live Editor", "Bottom to Top (`BT:`) (v11.0.0+)", "AI Agent Skills for Mermaid v13", "Classes", "Classes"],
        "mermaid.js.org"
      )
    ).toStrictEqual([
      "_1-using-the-mermaid-live-editor",
      "bottom-to-top-bt-v11-0-0",
      "ai-agent-skills-for-mermaid-v13",
      "classes",
      "classes-1"
    ])
  })
})

describe("帰属表示", () => {
  it("原文のサイトごとのライセンスを返す", () => {
    expect(rightsOf("https://docs.github.com/en/x").license?.name).toBe("CC BY 4.0")
    expect(rightsOf("https://code.visualstudio.com/docs/x").license?.name).toBe("CC BY 3.0 US")
    expect(rightsOf("https://mermaid.js.org/syntax/flowchart.html").license?.name).toBe("MIT License")
    expect(rightsOf("https://blog.github.com/changelog/x/")).toStrictEqual({ author: "GitHub, Inc.", license: undefined })
    expect(rightsOf("https://claude.com/docs/plugins")).toStrictEqual({ author: "Anthropic PBC", license: undefined })
    expect(rightsOf("https://platform.claude.com/docs/en/api/messages")).toStrictEqual({ author: "Anthropic PBC", license: undefined })
  })

  it("原文のコミットの時点のファイルのURLを作る", () => {
    expect(sourceFileUrl({ repo: "github/docs", file: "content/x.md", commit: "abc" })).toBe(
      "https://github.com/github/docs/blob/abc/content/x.md"
    )
    expect(sourceFileUrl({ repo: "github/docs", file: "content/x.md", commit: undefined })).toBeUndefined()
    expect(sourceFileUrl({ repo: undefined, file: undefined, commit: undefined })).toBeUndefined()
  })

  it("ブックマークレットは、開いているページのURLをこのサイトの後ろに付ける", () => {
    expect(bookmarklet("https://ja-dev-docs.keke.works")).toBe(
      String.raw`javascript:location.href='https://ja-dev-docs.keke.works/'+location.href.replace(/^https?:\/\//,'')`
    )
  })
})

const changelogEntry = (slug: string, publishedAt?: string): ChangelogEntry => ({
  id: `blog.github.com/changelog/${slug}`,
  title: slug,
  publishedAt,
  changeType: "Release",
  labels: []
})

describe("changelogMonths", () => {
  it("米国太平洋時間の月ごとに、新しい順に並べ、日付を原文のサイトと同じく書く", () => {
    const months = changelogMonths([
      changelogEntry("2026-11-30-a", "2026-11-30T18:00:00.000Z"),
      // UTCでは12月1日だが、太平洋時間では11月30日。
      changelogEntry("2026-11-30-b", "2026-12-01T03:00:00.000Z"),
      changelogEntry("2026-12-11-c", "2026-12-12T00:36:06.000Z")
    ])

    expect(months.map(({ name, entries }) => ({ name, entries: entries.map(({ entry, day }) => [entry.title, day]) }))).toStrictEqual([
      { name: "December 2026", entries: [["2026-12-11-c", "Dec.11"]] },
      {
        name: "November 2026",
        entries: [
          ["2026-11-30-b", "Nov.30"],
          ["2026-11-30-a", "Nov.30"]
        ]
      }
    ])
  })

  it("公開日時が無ければURLの日付を使い、どちらも無い記事は載せない", () => {
    const months = changelogMonths([changelogEntry("2026-10-01-a"), changelogEntry("no-date", "not a date")])

    expect(months).toStrictEqual([{ name: "October 2026", entries: [{ entry: changelogEntry("2026-10-01-a"), day: "Oct.1" }] }])
  })

  it("記事が無ければ空", () => {
    expect(changelogMonths([])).toStrictEqual([])
  })
})

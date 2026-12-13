import type { Page } from "@playwright/test"
import { SECURITY_HEADERS } from "../src/core/security-headers.ts"
import { alertsToCallouts } from "../src/core/site.ts"
import { axeViolations, expect, test, useTheme } from "./fixtures.ts"
import { CHANGELOG_SAMPLE_PATH, SAMPLE_PATHS, sampleChangelog, samplePage } from "./sample.ts"

// 見本のページを、Workerの場所で出す。サイトのJSとCSSは、ビルドしたサイトからWorkerが返す。
const serve = async (page: Page, flavor: keyof typeof SAMPLE_PATHS, html: string): Promise<void> => {
  await page.route(
    (url) => url.pathname === SAMPLE_PATHS[flavor],
    (route) => route.fulfill({ contentType: "text/html; charset=utf-8", headers: { ...SECURITY_HEADERS }, body: html })
  )
}

// ライセンスの無い原文の帰属表示。原文の著作権者と、どの原文から訳したかを出し、ライセンスは出さない。
const expectRightsWithoutLicense = async (page: Page, author: string, version: string): Promise<void> => {
  const attribution = page.locator(".attribution").first()

  await expect(attribution).toContainText(`原文の著作権は${author}にあります。`)
  await expect(attribution).toContainText(version)
  await expect(attribution).not.toContainText("ライセンス")
}

// 見本の本文を描画して出し、開く。`search`はURLのクエリかハッシュ。
const open = async (page: Page, flavor: keyof typeof SAMPLE_PATHS, markdown: string, search = ""): Promise<void> => {
  await serve(page, flavor, await samplePage(flavor, markdown))
  await page.goto(`${SAMPLE_PATHS[flavor]}${search}`)
}

const PLATFORMS = `<div class="ghd-tool mac">

Macの手順

</div>

<div class="ghd-tool windows">

Windowsの手順

</div>

<div class="ghd-tool linux">

Linuxの手順

</div>
`

const SWITCHERS = `<div class="docs-switcher" data-switcher-id="views">
<div class="docs-switcher-panel" data-label="Chat view">

チャットビューの説明

</div>
<div class="docs-switcher-panel" data-label="Editor">

エディターの説明

### Editor details

エディターの詳細

</div>
</div>

段落

<div class="docs-switcher" data-switcher-id="views">
<div class="docs-switcher-panel" data-label="Chat view">

二つ目のチャットビュー

</div>
<div class="docs-switcher-panel" data-label="Editor">

二つ目のエディター

</div>
</div>
`

const KEYBINDING = `チャットを開くには<span class="dynamic-keybinding" data-command="workbench.action.chat.open" data-osx="⌃⌘I" data-win="Ctrl+Alt+I" data-linux="Ctrl+Shift+I"><span class="keybinding">⌃⌘I</span> (Windows <span class="keybinding">Ctrl+Alt+I</span>, Linux <span class="keybinding">Ctrl+Shift+I</span>)</span>を押します。
`

const MAC_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"
const WINDOWS_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36"

// 見せるプラットフォームの本文だけが見えていること。
const visible = async (page: Page, shown: string): Promise<void> => {
  await Promise.all(
    ["Mac", "Windows", "Linux"].map((name) => {
      const text = page.getByText(`${name}の手順`)

      return name === shown ? expect(text).toBeVisible() : expect(text).toBeHidden()
    })
  )
}

test.describe("GitHub Docsのプラットフォームの切り替え", () => {
  test.use({ userAgent: WINDOWS_UA })

  test("URLのクエリのプラットフォームを見せ、選ぶとURLとcookieに書く", async ({ page, context }) => {
    await open(page, "github", PLATFORMS, "?platform=linux")

    const picker = page.getByTestId("platform-picker")
    await expect(picker.getByRole("navigation", { name: "プラットフォーム" }).getByRole("link")).toHaveText(["Mac", "Windows", "Linux"])
    await expect(picker.locator('[aria-current="page"]')).toHaveText("Linux")
    await visible(page, "Linux")

    await picker.getByRole("link", { name: "Mac" }).click()

    await visible(page, "Mac")
    expect(new URL(page.url()).searchParams.get("platform")).toBe("mac")
    expect((await context.cookies()).find((cookie) => cookie.name === "os_preferred")?.value).toBe("mac")

    // クエリが無ければ、覚えたプラットフォームを見せる。
    await page.goto(SAMPLE_PATHS.github)
    await visible(page, "Mac")
  })

  test("クエリもcookieも無ければ読者のOS、前付けの既定があればそれを見せる", async ({ page }) => {
    await open(page, "github", PLATFORMS)
    await visible(page, "Windows")

    await page.unrouteAll()
    await serve(page, "github", await samplePage("github", PLATFORMS, { defaults: { platform: "linux", tool: undefined } }))
    await page.goto(SAMPLE_PATHS.github)
    await visible(page, "Linux")
  })

  test("JavaScriptが動かなければ、すべてのプラットフォームを並べる", async ({ page }) => {
    await page.route(/.*\/_site\/client\.js$/, (route) => route.fulfill({ contentType: "text/javascript", body: "" }))
    await open(page, "github", PLATFORMS)

    // JavaScriptが動かなければ、原文のサイトと同じく、すべてのプラットフォームの本文を見せる。
    await Promise.all(["Mac", "Windows", "Linux"].map((name) => expect(page.getByText(`${name}の手順`)).toBeVisible()))
  })
})

test.describe("VS Codeのタブ", () => {
  test("同じIDのタブは一緒に切り替わり、選んだタブをURLと保存領域に書く", async ({ page }) => {
    await open(page, "vscode", SWITCHERS)

    const tablists = page.getByRole("tablist")
    await expect(tablists).toHaveCount(2)
    await expect(page.getByText("チャットビューの説明")).toBeVisible()
    await expect(page.getByText("エディターの説明")).toBeHidden()

    await tablists.first().getByRole("tab", { name: "Editor" }).click()

    await expect(page.getByText("エディターの説明")).toBeVisible()
    await expect(page.getByText("二つ目のエディター")).toBeVisible()
    await expect(page.getByText("二つ目のチャットビュー")).toBeHidden()
    await expect(tablists.nth(1).getByRole("tab", { name: "Editor" })).toHaveAttribute("aria-selected", "true")
    expect(new URL(page.url()).searchParams.get("views")).toBe("editor")
    expect(await page.evaluate(() => globalThis.localStorage.getItem("docs-switcher:views"))).toBe("editor")

    // 矢印のキーで隣のタブへ動く。
    await tablists.first().getByRole("tab", { name: "Editor" }).press("ArrowRight")
    await expect(tablists.first().getByRole("tab", { name: "Chat view" })).toBeFocused()
    await expect(page.getByText("チャットビューの説明")).toBeVisible()

    // タブの区画は、タブと結んである。
    const tab = tablists.first().getByRole("tab", { name: "Chat view" })
    const panel = page.locator(`[id="${(await tab.getAttribute("aria-controls")) ?? ""}"]`)
    await expect(panel).toHaveAttribute("role", "tabpanel")
    await expect(panel).toHaveAttribute("aria-labelledby", (await tab.getAttribute("id")) ?? "")
  })

  test("URLのハッシュが隠れたタブの中を指していれば、そのタブを開く", async ({ page }) => {
    await open(page, "vscode", SWITCHERS, "#_editor-details")

    await expect(page.getByText("エディターの詳細")).toBeVisible()
    await expect(page.getByRole("tablist").first().getByRole("tab", { name: "Editor" })).toHaveAttribute("aria-selected", "true")

    // ページの中でハッシュが変わったときも開く。
    await page.getByRole("tablist").first().getByRole("tab", { name: "Chat view" }).click()
    await expect(page.getByText("エディターの詳細")).toBeHidden()
    await page.evaluate(() => {
      globalThis.location.hash = "#top"
    })
    await page.evaluate(() => {
      globalThis.location.hash = "#_editor-details"
    })
    await expect(page.getByText("エディターの詳細")).toBeVisible()
  })

  test("URLのクエリのタブを開く", async ({ page }) => {
    await open(page, "vscode", SWITCHERS, "?views=editor")

    await expect(page.getByText("エディターの説明")).toBeVisible()
    await expect(page.getByText("チャットビューの説明")).toBeHidden()
  })
})

test.describe("VS Codeのキー割り当て", () => {
  const readers = [
    { name: "macOS", userAgent: MAC_UA, text: "⌃⌘I", title: "Windows: Ctrl+Alt+I, Linux: Ctrl+Shift+I" },
    { name: "Windows", userAgent: WINDOWS_UA, text: "Ctrl+Alt+I", title: "macOS: ⌃⌘I, Linux: Ctrl+Shift+I" }
  ] as const

  for (const reader of readers) {
    test.describe(`${reader.name}の読者`, () => {
      test.use({ userAgent: reader.userAgent })

      test(`${reader.name}のキーを出し、ほかのOSのキーをtitleにする`, async ({ page }) => {
        await open(page, "vscode", KEYBINDING)

        const key = page.locator(".dynamic-keybinding")
        await expect(key).toHaveText(reader.text)
        await expect(key).toHaveAttribute("title", reader.title)
      })
    })
  }
})

test.describe("コードブロックの色", () => {
  // 各サイトの色付けの配色の、コードブロックの背景。明るい配色と暗い配色の順。
  const backgrounds = {
    vscode: ["rgb(255, 255, 255)", "rgb(30, 30, 30)"],
    github: ["rgb(255, 255, 255)", "rgb(36, 41, 46)"],
    mermaid: ["rgb(255, 255, 255)", "rgb(36, 41, 46)"]
  } as const

  for (const flavor of ["vscode", "github", "mermaid"] as const) {
    for (const [index, theme] of (["light", "dark"] as const).entries()) {
      test(`${flavor}の${theme === "light" ? "明るい" : "暗い"}配色では、その配色の背景と文字の色で出す`, async ({ page }) => {
        await useTheme(page, theme)
        await open(page, flavor, '```json\n{ "a": 1 }\n```\n')

        const pre = page.locator(".markdown-body pre.shiki")
        await expect(pre).toHaveCSS("background-color", backgrounds[flavor][index] ?? "")
        expect(await axeViolations(page)).toStrictEqual([])
      })
    }
  }
})

test.describe("コードブロックのコピー", () => {
  test("VS Codeのコードブロックのボタンで、コードをクリップボードに入れる", async ({ page, context, baseURL }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL ?? "" })
    await open(page, "vscode", "```bash\nnpm install\nnpm test\n```\n")

    const button = page.getByRole("button", { name: "Bashのコードをクリップボードにコピー" })
    await button.click()

    await expect(page.getByRole("button", { name: "コピーしました" })).toBeVisible()
    expect(await page.evaluate(() => globalThis.navigator.clipboard.readText())).toBe("npm install\nnpm test")
    // 原文のサイトと同じく、しばらくすると元に戻る。
    await expect(button).toBeVisible()
  })

  test("GitHub Docsは、copyの付いたコードブロックに言語名とコピーのボタンを付ける", async ({ page, context, baseURL }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: baseURL ?? "" })
    await open(page, "github", "```shell copy\ngh auth login\n```\n\n```shell\nls\n```\n")

    await expect(page.locator(".code-example")).toHaveCount(1)
    await expect(page.locator(".code-example-header")).toContainText("Shell")
    await page.getByRole("button", { name: "Shellのコードをクリップボードにコピー" }).click()

    expect(await page.evaluate(() => globalThis.navigator.clipboard.readText())).toBe("gh auth login")
  })
})

const FLOWCHART = "flowchart LR\n  A[開始] --> B[終了]"

const DIAGRAM = `\`\`\`mermaid
${FLOWCHART}
\`\`\`

\`\`\`mermaid-example
${FLOWCHART}
\`\`\`
`

test.describe("本文の幅", () => {
  // 原文の動画は、幅を書いていなくても1000pxを超える大きさのものがある。ここでは幅を書いて同じ大きさにする。
  test("大きな動画と画像も、本文の幅に縮めて縦横の比を保つ", async ({ page }) => {
    await page.setViewportSize({ width: 500, height: 900 })
    await open(
      page,
      "vscode",
      '<video src="https://example.com/a.mp4" width="1600" height="900" controls muted></video>\n\n<img src="https://example.com/a.png" width="1600" height="900" alt="大きな画像">\n'
    )

    const body = await page.locator(".markdown-body").boundingBox()
    const media = await Promise.all(["video", "img"].map((tag) => page.locator(`.markdown-body ${tag}`).boundingBox()))
    expect(body).not.toBeNull()

    for (const box of media) {
      expect(box).not.toBeNull()
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual((body?.x ?? 0) + (body?.width ?? 0) + 1)
    }

    const video = media[0]
    expect((video?.width ?? 0) / (video?.height ?? 1)).toBeCloseTo(16 / 9, 1)
  })
})

test.describe("VS Codeの設定と機能の状態の窓", () => {
  for (const width of [500, 1280]) {
    for (const [name, trigger, popover] of [
      ["設定のメニュー", "設定 chat.agent.enabled を開くVS Codeを選ぶ", ".setting-dropdown-menu"],
      ["機能の状態の説明", "Preview: 機能の状態。説明を表示", ".docs-feature-lifecycle-popover"]
    ] as const) {
      test(`幅${width}pxで、${name}は押したボタンのすぐ下に、画面からはみ出さずに出る`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await open(page, "vscode", VSCODE_ALL)

        const button = page.getByRole("button", { name: trigger })
        await button.click()
        const opened = page.locator(popover)
        await expect(opened).toBeVisible()
        const [from, box] = await Promise.all([button.boundingBox(), opened.boundingBox()])
        expect(from).not.toBeNull()
        expect(box).not.toBeNull()
        const top = box?.y ?? 0
        const bottom = (from?.y ?? 0) + (from?.height ?? 0)
        expect(top).toBeGreaterThanOrEqual(bottom)
        expect(top).toBeLessThanOrEqual(bottom + 16)
        expect(box?.x ?? -1).toBeGreaterThanOrEqual(0)
        expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width)
      })
    }
  }
})

test.describe("Mermaidの図", () => {
  test("図の書き方の後に、Mermaidで描いた図を出す", async ({ page }) => {
    const errors: Array<string> = []
    page.on("pageerror", (error) => errors.push(error.message))
    await open(page, "mermaid", DIAGRAM)

    const diagram = page.locator(".mermaid-diagram")
    await expect(diagram).toHaveAttribute("data-drawn", "")
    await expect(diagram.locator("svg")).toContainText("開始")
    await expect(page.locator(".code-block-wrapper pre")).toContainText("A[開始] --> B[終了]")
    const blocks = page.locator(".markdown-body > *")
    await expect(blocks).toHaveCount(2)
    await expect(blocks.nth(0)).toHaveClass("code-block-wrapper")
    await expect(blocks.nth(1)).toHaveClass("mermaid-diagram")
    expect(errors).toStrictEqual([])
  })

  test("描けない図は、図の書き方のまま残す", async ({ page }) => {
    // 図は順に描くので、後ろの図が描けていれば、前の描けない図も試し終えている。
    await open(page, "mermaid", `\`\`\`mermaid\nflowchart LR\n  A -->\n\`\`\`\n\n${DIAGRAM}`)

    const [broken, drawn] = [page.locator(".mermaid-diagram").first(), page.locator(".mermaid-diagram").last()]
    await expect(drawn).toHaveAttribute("data-drawn", "")
    await expect(broken.locator("pre")).toContainText("A -->")
    await expect(broken).not.toHaveAttribute("data-drawn")
    await expect(page.locator("body > svg, body > div[id^='dmermaid']")).toHaveCount(0)
  })
})

const VSCODE_ALL = `${SWITCHERS}
${KEYBINDING}
設定<span class="setting" data-setting-id="chat.agent.enabled"><code>chat.agent.enabled</code></span>を有効にします。

<span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--preview" data-feature="agents" data-status="preview" data-description="この機能はプレビューです。">Preview</span>

<div class="action-card" data-title="エージェントを試す" data-href="/docs/agents/overview">

エージェントの使い方を学びます。

</div>

\`\`\`prompt
Explain this file
\`\`\`

| 名前 | 説明 |
| - | - |
| a | 一 |
| b | 二 |
| c | 三 |
`

const GITHUB_ALL = `${PLATFORMS}
<div class="ghd-codetabs">
<div class="ghd-codetab" data-lang="typescript">

\`\`\`typescript
const a = 1
\`\`\`

</div>
<div class="ghd-codetab" data-lang="python">

\`\`\`python
a = 1
\`\`\`

</div>
</div>

<div class="ghd-rowheaders">

| 機能 | Free | Pro |
| - | - | - |
| Actions | 有り | 有り |

</div>

\`\`\`shell copy
gh auth login
\`\`\`
`

const ALERTS = alertsToCallouts(
  ["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"].map((kind) => `> [!${kind}]\n> ${kind}の本文。\n`).join("\n")
)

test.describe("GitHubのアラートの囲み", () => {
  for (const flavor of ["vscode", "github", "mermaid"] as const) {
    for (const theme of ["light", "dark"] as const) {
      test(`${flavor}の${theme === "light" ? "明るい" : "暗い"}配色で、種類ごとの見出しと左の線を出し、違反が無い`, async ({ page }) => {
        await useTheme(page, theme)
        await open(page, flavor, ALERTS)

        const callouts = page.locator(".markdown-body .callout")
        await expect(callouts).toHaveCount(5)
        await expect(callouts.locator(".callout-title")).toHaveText(["メモ", "ヒント", "重要", "警告", "注意"])
        await Promise.all((await callouts.all()).map((callout) => expect(callout).toHaveCSS("border-left-style", "solid")))
        expect(await axeViolations(page)).toStrictEqual([])
      })
    }
  }
})

test.describe("本文の部品のアクセシビリティ", () => {
  const samples = [
    ["VS Code", "vscode", VSCODE_ALL],
    ["GitHub Docs", "github", GITHUB_ALL],
    ["Mermaid", "mermaid", DIAGRAM]
  ] as const

  for (const [name, flavor, markdown] of samples) {
    test(`${name}の部品にWCAG 2.2 AAの違反が無い`, async ({ page }) => {
      await open(page, flavor, markdown)
      await expect(page.locator(".island").first()).toBeAttached()

      expect(await axeViolations(page)).toStrictEqual([])
    })
  }

  test("GitHub Docsの行の見出しとコードのタブ", async ({ page, context }) => {
    await open(page, "github", GITHUB_ALL)

    await expect(page.getByRole("rowheader", { name: "Actions" })).toBeVisible()
    await expect(page.getByRole("columnheader", { name: "Free" })).toBeVisible()
    const languages = page.getByRole("navigation", { name: "コードの言語" })
    await languages.getByRole("link", { name: "Python" }).click()
    await expect(page.getByText("a = 1", { exact: true })).toBeVisible()
    await expect(page.getByText("const a = 1")).toBeHidden()
    expect(new URL(page.url()).hash).toBe("")
    expect((await context.cookies()).find((cookie) => cookie.name === "code_sample_language_preferred")?.value).toBe("python")
  })
})

test.describe("GitHub Docsの記事の頭", () => {
  test("導入文をMarkdownとして描き、「この機能を使用できるユーザー」をアイコンと一緒に出す", async ({ page }) => {
    const html = await samplePage("github", "本文\n", {
      lead: "**Copilot**を[使う](https://docs.github.com/en/copilot)方法。",
      permissions: "Organizationの**所有者**",
      product: "GitHub Copilot Business"
    })

    await serve(page, "github", html)
    await page.goto(SAMPLE_PATHS.github)

    const lead = page.getByTestId("lead")
    await expect(lead.locator("strong")).toHaveText("Copilot")
    await expect(lead.getByRole("link", { name: "使う" })).toHaveAttribute("href", "https://docs.github.com/en/copilot")
    const callout = page.getByTestId("permissions-callout")
    await expect(callout.getByRole("heading", { level: 2 })).toHaveText("この機能を使用できるユーザー")
    await expect(callout.getByTestId("permissions-statement")).toHaveText("Organizationの所有者")
    await expect(callout.getByTestId("product-statement")).toHaveText("GitHub Copilot Business")
    await expect(callout.locator("svg.octicon-person")).toHaveCount(1)
    await expect(callout.locator("svg.octicon-briefcase")).toHaveCount(1)
    expect(await axeViolations(page)).toStrictEqual([])
  })
})

test.describe("GitHub Docsのカテゴリのページ", () => {
  test("下のページを、題名のリンクと導入文で並べる", async ({ page }) => {
    const html = await samplePage("github", "", {
      children: [
        { path: "/get-started/learning-about-github/access-permissions-on-github", title: "アクセス権限", intro: "**誰が**何をできるか。" },
        { path: "/get-started/learning-about-github/githubs-plans", title: "GitHubのプラン", intro: undefined }
      ]
    })

    await serve(page, "github", html)
    await page.goto(SAMPLE_PATHS.github)

    const list = page.getByTestId("table-of-contents")
    await expect(list.getByRole("listitem")).toHaveCount(2)
    // 訳があるページは訳へ、無いページは原文のサイトへのリンクにする。
    await expect(list.getByRole("link", { name: "GitHubのプラン" })).toHaveAttribute(
      "href",
      "https://docs.github.com/en/get-started/learning-about-github/githubs-plans"
    )
    await expect(list.locator("strong")).toHaveText("誰が")
  })
})

test.describe("GitHub Blogの記事", () => {
  test("分類、日付、種類とラベルを題名の周りに出し、帰属表示には著作権者と原文の更新日を出す", async ({ page }) => {
    const html = await samplePage("blog", "## 節\n\n本文\n", {
      lead: "見本の**導入文**。",
      blog: {
        changelog: true,
        published: "December 11, 2026",
        publishedAt: "2026-12-12T00:36:06.000Z",
        authors: [],
        category: undefined,
        subcategory: undefined,
        changeType: "Release",
        labels: ["Copilot"]
      }
    })

    await serve(page, "blog", html)
    await page.goto(SAMPLE_PATHS.blog)

    await expect(page.getByRole("navigation", { name: "GitHub Blogのサイト" }).getByRole("link", { name: "Changelog" })).toBeVisible()
    await expect(page.getByRole("navigation", { name: "パンくずリスト" }).getByRole("link", { name: "Changelog" })).toHaveAttribute(
      "href",
      "/blog.github.com/changelog/"
    )
    await expect(page.getByTestId("lead").locator("strong")).toHaveText("導入文")
    await expect(page.locator(".blog-byline")).toContainText("December 11, 2026")
    await expect(page.locator(".blog-change-type")).toHaveText("Release")
    await expect(page.locator(".blog-labels li")).toHaveText(["Copilot"])
    await expectRightsWithoutLicense(page, "GitHub, Inc.", "原文の更新日: 2026-12-01。")
    expect(await axeViolations(page)).toStrictEqual([])
  })
})

test.describe("Claudeのドキュメント", () => {
  test("原文のサイトのヘッダーと題名の下の導入文を出し、帰属表示には著作権者と原文の取得日を出す", async ({ page }) => {
    const html = await samplePage("claude", alertsToCallouts("## 節\n\n> [!NOTE]\n> 補足。\n"), { lead: "見本の**導入文**。" })

    await serve(page, "claude", html)
    await page.goto(SAMPLE_PATHS.claude)

    await expect(page.getByRole("navigation", { name: "見本のサイト" })).toBeVisible()
    await expect(page.getByTestId("lead").locator("strong")).toHaveText("導入文")
    await expect(page.locator(".callout")).toContainText("補足。")
    await expectRightsWithoutLicense(page, "Anthropic PBC", "原文の取得日: 2026-12-01。")
    expect(await axeViolations(page)).toStrictEqual([])
  })
})

// 見本の変更履歴の記事。
const changelogEntry = (slug: string, title: string, publishedAt: string, labels: ReadonlyArray<string>) => ({
  id: `blog.github.com/changelog/${slug}`,
  title,
  publishedAt,
  changeType: "Release",
  labels
})

test.describe("GitHub Changelogの一覧", () => {
  test("訳した記事を月ごとに新しい順に並べ、日付、種類、題名のリンク、ラベルを出す", async ({ page }) => {
    await page.route(
      (url) => url.pathname === CHANGELOG_SAMPLE_PATH,
      async (route) =>
        route.fulfill({
          contentType: "text/html; charset=utf-8",
          headers: { ...SECURITY_HEADERS },
          body: await sampleChangelog([
            changelogEntry("2026-11-30-older", "古い記事", "2026-11-30T18:00:00.000Z", []),
            changelogEntry("2026-12-11-newer", "新しい記事", "2026-12-12T00:36:06.000Z", ["Copilot", "Actions"])
          ])
        })
    )
    await page.goto(CHANGELOG_SAMPLE_PATH)

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Changelog")
    await expect(page.locator(".changelog-month h2")).toHaveText(["December 2026", "November 2026"])
    const newer = page.locator(".changelog-entry").first()
    await expect(newer.locator(".blog-date")).toHaveText("Dec.11")
    await expect(newer.locator(".blog-change-type")).toHaveText("Release")
    await expect(newer.getByRole("link", { name: "新しい記事" })).toHaveAttribute("href", "/blog.github.com/changelog/2026-12-11-newer/")
    await expect(newer.locator(".blog-labels li")).toHaveText(["Copilot", "Actions"])
    await expect(page.getByRole("banner").getByRole("link", { name: "原文(英語)を開く" })).toHaveAttribute(
      "href",
      "https://blog.github.com/changelog/"
    )
    expect(await axeViolations(page)).toStrictEqual([])
  })
})

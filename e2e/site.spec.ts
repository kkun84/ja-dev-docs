import { AxeBuilder } from "@axe-core/playwright"
import { expect, test } from "./fixtures.ts"

const VSCODE_PAGE = "/code.visualstudio.com/docs/editing/codebasics/"
const GITHUB_PAGE = "/docs.github.com/en/get-started/learning-about-github/access-permissions-on-github/"

test.describe("訳したページの画面", () => {
  test("VS Codeのページは、共通のヘッダーの下に原文のサイトのヘッダーを出し、原文のサイトと同じ並びのナビゲーションと目次を出す", async ({
    page
  }) => {
    await page.goto(VSCODE_PAGE)

    const header = page.getByRole("banner")
    await expect(header.getByRole("link", { name: "訳したページ" })).toHaveAttribute("href", "/list/")
    await expect(header.getByText("非公式")).toBeVisible()

    // 原文のサイトのヘッダーは、このサイトのヘッダーとは別に出し、リンク先は原文のサイトのままにする。
    const origin = page.getByRole("navigation", { name: "Visual Studio Codeのサイト" })
    await expect(origin.getByRole("link", { name: "Visual Studio Code" })).toHaveAttribute("href", "https://code.visualstudio.com/")
    await expect(origin.getByRole("link", { name: "Download" })).toHaveAttribute("href", "https://code.visualstudio.com/download")

    const topics = page.getByRole("navigation", { name: "トピック" })
    await expect(topics.locator('[aria-current="page"]')).toHaveText("基本的な編集")
    await expect(topics.getByText("Write code")).toBeVisible()

    const toc = page.getByRole("navigation", { name: "このページの内容" })
    const first = toc.getByRole("link").first()
    const target = (await first.getAttribute("href")) ?? ""
    expect(target).toMatch(/^#.+/)
    await expect(page.locator(`[id="${target.slice(1)}"]`)).toHaveCount(1)
  })

  test("GitHub Docsのページは、パンくずリスト、導入文、製品のナビゲーションを出す", async ({ page }) => {
    await page.goto(GITHUB_PAGE)

    const origin = page.getByRole("navigation", { name: "GitHub Docsのサイト" })
    await expect(origin.getByRole("link", { name: "GitHub Docs" })).toHaveAttribute("href", "https://docs.github.com/en")
    await expect(page.getByRole("banner").getByRole("link", { name: "訳したページ" })).toBeVisible()

    const crumbs = page.getByRole("navigation", { name: "パンくずリスト" })
    await expect(crumbs.getByRole("link", { name: "ホーム" })).toHaveAttribute("href", "/list/")
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText("GitHubでのアクセス権限")
    await expect(page.locator(".lead")).not.toBeEmpty()

    const nav = page.getByRole("navigation", { name: "製品のナビゲーション" })
    await expect(nav.getByRole("heading", { name: "Get started" })).toBeVisible()
    await expect(nav.locator('[aria-current="page"]')).toHaveText("GitHubでのアクセス権限")
  })

  test("ナビゲーションの訳が無いページを開くと、翻訳をリクエストする画面になる", async ({ page }) => {
    await page.goto(GITHUB_PAGE)
    const untranslated = page.getByRole("navigation", { name: "製品のナビゲーション" }).getByRole("link", { name: "GitHub glossary" })

    await untranslated.click()

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("まだ日本語訳がありません")
  })

  test("ナビゲーションの節は、リンクとは別の開閉の印で開け閉めできる", async ({ page }) => {
    await page.goto(GITHUB_PAGE)
    const nav = page.getByRole("navigation", { name: "製品のナビゲーション" })
    const toggle = nav.locator(".nav-toggle").first()
    const group = toggle.locator("xpath=..")

    const wasOpen = (await group.getAttribute("open")) !== null
    await toggle.click()

    await expect(group).toHaveJSProperty("open", !wasOpen)
    await expect(page).toHaveURL(GITHUB_PAGE)
  })

  test("ヘッダーの検索欄で訳したページを探せる", async ({ page }) => {
    await page.goto("/")

    await page.getByRole("searchbox", { name: "サイト内を検索" }).fill("アクセス権限")

    await expect(page.getByRole("status").getByRole("link", { name: /GitHubでのアクセス権限/ })).toBeVisible()
  })
})

test.describe("一覧とトップ", () => {
  test("訳したページの一覧から、各ページを開ける", async ({ page }) => {
    await page.goto("/list/")

    await page.getByRole("main").getByRole("link", { name: "基本的な編集" }).click()

    await expect(page).toHaveURL(VSCODE_PAGE)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("基本的な編集")
  })
})

test.describe("リリースノート", () => {
  test("題名の下に、原文と同じくリリース日、エディション、ダウンロードの一覧を出す", async ({ page }) => {
    await page.goto("/code.visualstudio.com/updates/v1_146/")

    await expect(page.locator(".release-metadata")).toHaveText(/Release date: November 11, 2026\s*Stable/)
    const downloads = page.locator(".release-downloads")
    await downloads.getByText("Downloads for 1.146.0").click()
    await expect(downloads.getByRole("link", { name: "Apple silicon" })).toHaveAttribute(
      "href",
      "https://update.code.visualstudio.com/1.146.0/darwin-arm64-dmg/stable"
    )
  })
})

test.describe("アクセシビリティ", () => {
  const pages = [
    ["VS Codeの文書", VSCODE_PAGE],
    ["GitHub Docsの文書", GITHUB_PAGE],
    ["リリースノート", "/code.visualstudio.com/updates/v1_146/"],
    ["一覧", "/list/"],
    ["トップ", "/"]
  ] as const

  for (const [name, path] of pages) {
    test(`${name}にWCAG 2.1 AAの違反が無い`, async ({ page }) => {
      await page.goto(path)

      const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()

      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target.join(" ")) }))).toStrictEqual([])
    })
  }
})

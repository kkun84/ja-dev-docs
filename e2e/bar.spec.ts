import type { Page } from "@playwright/test"
import { expect, test } from "./fixtures.ts"

// 上の帯は、どの画面でも同じ作りにする。画面ごとに道具が増えたり減ったり、位置や高さがずれたりしない。

const HOME = "/"

/** このサイトの画面。 */
const OWN_PAGES = [
  ["トップ", HOME],
  ["一覧", "/list/"],
  ["サイトごとの一覧", "/list/code.visualstudio.com/"],
  ["翻訳のリクエスト", "/code.visualstudio.com/docs/editing/e2e-bar"],
  ["開けないURL", "/example.com/docs/a"]
] as const

/** 訳したページ。原文のサイトと、ページの作り(記事とリリースノート)ごとに1つずつ。 */
const ARTICLE_PAGES = [
  ["VS Codeの文書", "/code.visualstudio.com/docs/editing/codebasics/"],
  ["VS Codeのリリースノート", "/code.visualstudio.com/updates/v1_146/"],
  ["GitHub Docsの文書", "/docs.github.com/en/get-started/learning-about-github/access-permissions-on-github/"],
  ["Mermaidの文書", "/mermaid.js.org/intro/"]
] as const

const ALL_PAGES = [...OWN_PAGES, ...ARTICLE_PAGES]

/** 帯の幅。広い画面、訳したページで名前を省く境(64rem)、狭い画面の境(45rem)の両側、スマートフォン、最も狭い幅。 */
const WIDTHS = [1280, 1024, 800, 720, 390, 320] as const

/** 帯で見えている物の箱。`kind`は、印(seal)、右端の道具(tool)、帯に並ぶ板(plate)のどれか。 */
interface Piece {
  readonly kind: string
  readonly name: string
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

/** 帯の高さと、帯の最初のリンクの種類と、見えている物の箱。 */
const barOf = (page: Page) =>
  page.evaluate(() => {
    const bar = document.querySelector("header.bar")
    const tools = ".bar-tools > button, .bar-tools > span > button"
    const selectors = { seal: ".brand .seal", tool: tools, plate: `.brand > *, .label, .bar-end > a, ${tools}` }
    const pieces = Object.entries(selectors).flatMap(([kind, selector]) =>
      [...(bar?.querySelectorAll(selector) ?? [])]
        .filter((element) => element.checkVisibility() && element.getBoundingClientRect().width > 1)
        .map((element): Piece => {
          const box = element.getBoundingClientRect()
          const name = (element.getAttribute("aria-label") ?? element.textContent ?? "").replaceAll(/\s+/g, " ").trim()
          return { kind, name, left: box.left, top: box.top, width: box.width, height: box.height }
        })
    )
    return { height: bar?.getBoundingClientRect().height ?? 0, first: bar?.querySelector("a, button")?.className ?? "", pieces }
  })

const ofKind = (pieces: ReadonlyArray<Piece>, kind: string) => pieces.filter((piece) => piece.kind === kind)

test.describe("どの画面でも同じ帯", () => {
  for (const width of WIDTHS) {
    for (const [name, path] of ALL_PAGES) {
      test(`幅${width}pxの${name}の帯は、高さと印と道具の位置がトップと同じで、板が同じ高さで重ならずに並ぶ`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(HOME)
        const home = await barOf(page)
        await page.goto(path)
        const bar = await barOf(page)

        expect(bar.first).toBe("brand")
        expect(bar.height).toBe(home.height)
        expect(ofKind(bar.pieces, "seal")).toStrictEqual(ofKind(home.pieces, "seal"))
        expect(ofKind(bar.pieces, "tool")).toStrictEqual(ofKind(home.pieces, "tool"))

        const plates = ofKind(bar.pieces, "plate")
        const [first] = plates
        expect(first).toBeDefined()
        for (const [index, plate] of plates.entries()) {
          const before = plates[index - 1]
          expect(plate.height, plate.name).toBeCloseTo(first?.height ?? 0, 1)
          expect(plate.top, plate.name).toBeCloseTo(first?.top ?? 0, 1)
          expect(plate.left + plate.width, plate.name).toBeLessThanOrEqual(width)
          expect(plate.left, plate.name).toBeGreaterThanOrEqual(before === undefined ? 0 : before.left + before.width)
        }
      })
    }
  }

  for (const [name, path] of ALL_PAGES) {
    test(`${name}の帯は、同じ名乗りと、同じ道具を同じ順に置き、広い画面ではサイトの名前が見える`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 })
      await page.goto(path)
      const banner = page.getByRole("banner")

      await expect(banner.getByRole("link").first()).toHaveAccessibleName("ドキュメントを和訳します！")
      await expect(banner.getByText("ドキュメントを和訳します！")).toBeVisible()
      await expect(banner.getByRole("navigation", { name: "サイト" })).toMatchAriaSnapshot(`
        - navigation "サイト":
          - /children: equal
          - button "訳したページを探す"
          - button /見た目:/
          - switch "動き"
          - switch "ダークモード"
      `)
    })
  }

  for (const [name, path] of ARTICLE_PAGES) {
    test(`${name}の「原文」は、URLの長さによらず、探すボタンの隣にある`, async ({ page }) => {
      await page.goto(path)
      const banner = page.getByRole("banner")
      const source = await banner.getByRole("link", { name: "原文(英語)を開く" }).boundingBox()
      const search = await banner.getByRole("button", { name: "訳したページを探す" }).boundingBox()
      const gap = (search?.x ?? 0) - ((source?.x ?? 0) + (source?.width ?? 0))

      expect(gap).toBeGreaterThan(0)
      expect(gap).toBeLessThanOrEqual(8)
    })
  }

  test("トップの探すボタンは、窓を開かずに、本文の入力欄へ移る", async ({ page }) => {
    await page.goto(HOME)

    await page.getByRole("banner").getByRole("button", { name: "訳したページを探す" }).click()
    await expect(page.getByRole("main").getByRole("textbox", { name: "原文のURL、または探す言葉" })).toBeFocused()
    await expect(page.getByRole("dialog")).toHaveCount(0)
  })
})

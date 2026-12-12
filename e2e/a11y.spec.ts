import type { Page } from "@playwright/test"
import { axeViolations, expect, test, useSkin } from "./fixtures.ts"

const VSCODE_PAGE = "/code.visualstudio.com/docs/editing/codebasics/"
const GITHUB_PAGE = "/docs.github.com/en/get-started/learning-about-github/access-permissions-on-github/"

/** このサイトの画面。訳したページのほかは、どれも中身までこのサイトが作る。 */
const OWN_PAGES = [
  ["トップ", "/"],
  ["一覧", "/list/"],
  ["サイトごとの一覧", "/list/code.visualstudio.com/"],
  ["翻訳のリクエスト", "/code.visualstudio.com/docs/editing/e2e-a11y"],
  ["開けないURL", "/example.com/docs/a"]
] as const

const ALL_PAGES = [...OWN_PAGES, ["VS Codeの文書", VSCODE_PAGE], ["GitHub Docsの文書", GITHUB_PAGE]] as const

// フォーカスのある要素の説明。どの要素か分かる程度に短くする。
const focused = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement
    if (element === null || element === document.body) return null
    return `${element.tagName.toLowerCase()} ${element.getAttribute("aria-label") ?? element.textContent?.trim().slice(0, 30) ?? ""}`
  })

// フォーカスのある要素が、帯や枠のような別の要素にすっかり覆われていない(WCAG 2.4.11)。
// 要素の各行の箱の中心と四隅を調べ、どこか1点でも要素そのものが見えていればよい。すっかり隠れていれば、その要素を返す。
const coveredBy = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement
    if (!(element instanceof HTMLElement) || element === document.body) return null
    const tops = [...element.getClientRects()].flatMap((box) =>
      [
        [box.left + box.width / 2, box.top + box.height / 2],
        [box.left + 2, box.top + 2],
        [box.right - 2, box.top + 2],
        [box.left + 2, box.bottom - 2],
        [box.right - 2, box.bottom - 2]
      ].map(([x = 0, y = 0]) => document.elementFromPoint(x, y))
    )
    if (tops.some((top) => top !== null && (element.contains(top) || top.contains(element)))) return null
    const cover = tops.find((top) => top !== null)
    return `${element.outerHTML.slice(0, 80)} は ${cover?.outerHTML.slice(0, 80) ?? "画面の外"} に隠れている`
  })

test.describe("キーボード", () => {
  for (const [name, path] of ALL_PAGES) {
    test(`${name}は、Tabで最初に「本文へ移動」に届き、押すと本文へ移る`, async ({ page }) => {
      await page.goto(path)

      await page.keyboard.press("Tab")
      const skip = page.getByRole("link", { name: "本文へ移動" })
      await expect(skip).toBeFocused()
      await expect(skip).toBeInViewport()

      await page.keyboard.press("Enter")
      await expect(page).toHaveURL(/#main$/)
      await page.keyboard.press("Tab")
      expect(await page.evaluate(() => document.activeElement?.closest("main") !== null)).toBe(true)
    })
  }

  for (const [name, path] of ALL_PAGES) {
    for (const [width, height] of [
      [1280, 800],
      [390, 844]
    ] as const) {
      test(`${name}を幅${width}pxでTabでたどると、どのフォーカスも帯や枠に隠れない`, async ({ page }) => {
        await page.setViewportSize({ width, height })
        await page.goto(path)

        // 一巡してアドレスバーへ抜けるまで、Tabでたどる。フォーカスを移した順に、隠れたものを集める。
        const walk = async (step: number, seen: ReadonlySet<string>, hidden: ReadonlyArray<string>) => {
          await page.keyboard.press("Tab")
          const current = await focused(page)
          if (current === null || step >= 600) return { seen, hidden }
          const cover = await coveredBy(page)
          return walk(step + 1, new Set([...seen, current]), cover === null ? hidden : [...hidden, cover])
        }
        const { seen, hidden } = await walk(0, new Set(), [])

        expect(seen.size).toBeGreaterThan(3)
        expect(hidden).toStrictEqual([])
      })
    }
  }

  test("訳についての窓は、キーボードで開くと中へフォーカスが移り、Escで閉じると開いたボタンへ戻る", async ({ page }) => {
    await page.goto(VSCODE_PAGE)
    const opener = page.getByRole("banner").getByRole("button", { name: /非公式の機械翻訳/ })
    const dialog = page.getByRole("dialog", { name: "この訳について" })

    await opener.focus()
    await page.keyboard.press("Enter")
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole("link", { name: "原文(英語)を開く" })).toBeFocused()

    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })

  test("見た目の窓は、今の見た目へフォーカスを移す", async ({ page }) => {
    await page.goto("/")
    const opener = page.getByRole("banner").getByRole("button", { name: /見た目/ })

    await opener.focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog", { name: "見た目" }).getByRole("button", { pressed: true })).toBeFocused()

    await page.keyboard.press("Escape")
    await expect(opener).toBeFocused()
  })

  test("探す窓は、入力欄へフォーカスを移す", async ({ page }) => {
    await page.goto(VSCODE_PAGE)

    await page.getByRole("banner").getByRole("button", { name: "訳したページを探す" }).focus()
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog").getByRole("textbox")).toBeFocused()
  })

  test("狭い画面の設定の窓は、キーボードだけで配色を切り替えられる", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(VSCODE_PAGE)

    await page.getByRole("banner").getByRole("button", { name: "見た目と配色と動き" }).focus()
    await page.keyboard.press("Enter")
    const dialog = page.getByRole("dialog", { name: "見た目と配色と動き" })
    await expect(dialog.getByRole("button", { pressed: true })).toBeFocused()

    const theme = dialog.getByRole("switch", { name: "ダークモード" })
    await theme.focus()
    await page.keyboard.press("Space")
    await expect(theme).toHaveAttribute("aria-checked", "true")
    // 帯と同じく、設定の窓にも一覧へのボタンを置かない。
    await expect(dialog.getByRole("link", { name: "訳したページの一覧" })).toHaveCount(0)
  })
})

test.describe("読み上げ", () => {
  test("訳したページの帯は、何の画面で、何ができるかを名前で伝える", async ({ page }) => {
    await page.goto(VSCODE_PAGE)

    await expect(page.getByRole("banner")).toMatchAriaSnapshot(`
      - banner:
        - link "ドキュメントを和訳します！"
        - button "非公式の機械翻訳 code.visualstudio.com/docs/editing/codebasics"
        - link "原文(英語)を開く"
        - navigation "サイト":
          - /children: equal
          - button "訳したページを探す"
          - button /見た目:/
          - switch "動き"
          - switch "ダークモード"
    `)
  })

  test("トップの帯は、ほかの画面と同じ道具を置き、名乗りを今のページと伝える", async ({ page }) => {
    await page.goto("/")

    await expect(page.getByRole("banner")).toMatchAriaSnapshot(`
      - banner:
        - link "ドキュメントを和訳します！"
        - navigation "サイト":
          - /children: equal
          - button "訳したページを探す"
          - button /見た目:/
          - switch "動き"
          - switch "ダークモード"
    `)
    await expect(page.getByRole("banner").getByRole("link")).toHaveAttribute("aria-current", "page")
  })

  test("一覧の絞り込みは、残った件数を読み上げの欄で伝える", async ({ page }) => {
    await page.goto("/list/code.visualstudio.com/")
    const main = page.getByRole("main")
    const field = main.getByRole("searchbox", { name: /絞り込む/ })
    const status = main.getByRole("status")

    await expect(status).toHaveText("")
    await field.fill("基本的")
    await expect(status).toHaveText("1件あります。")
    await field.fill("e2e-存在しない言葉")
    await expect(status).toHaveText("合うものはありません。")
  })

  test("トップの入力欄は、探した結果の件数を読み上げの欄で伝える", async ({ page }) => {
    await page.goto("/")

    await page.getByRole("textbox", { name: "原文のURL、または探す言葉" }).fill("アクセス権限")
    await expect(page.getByRole("main").getByRole("status")).toHaveText(/^\d+件見つかりました。$/)
  })
})

/** sRGBの色の、相対輝度。 */
const luminance = (rgb: ReadonlyArray<number>) =>
  rgb
    .map((value) => value / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
    .reduce((sum, value, index) => sum + value * ([0.2126, 0.7152, 0.0722][index] ?? 0), 0)

/** 2つの色の対比(WCAGの式)。 */
const contrast = (a: ReadonlyArray<number>, b: ReadonlyArray<number>) => {
  const [high = 0, low = 0] = [luminance(a), luminance(b)].toSorted((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

/**
 * 文字以外の対比を測るための色の組。axeは測らない。
 * 入力欄ごとに、入力の例の文字と欄の地(4.5:1)、欄の縁と欄の地(3:1)。
 * 切り替えごとに、つまみの地か縁と、溝の地(3:1)。どちらかの組が足りればよい。
 */
const uiColorPairs = (page: Page) =>
  page.evaluate(() => {
    const context = new OffscreenCanvas(1, 1).getContext("2d")
    if (context === null) throw new Error("canvasが使えない")
    // CSSの色を、1画素に塗ってsRGBの値にする。oklchやcolor-mixもそのまま読める。半透明の色は、下の色に重ねる。
    const paint = (color: string, under: string = "#fff") => {
      context.fillStyle = under
      context.fillRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3)
    }
    // 影で描いた線を、下の色に重ねて塗る。計算した影は、先頭に色を書き、その後に「0px 0px 0px 1px」のような長さが続く。
    const paintShadow = (shadow: string, under: string) => paint(/^(.*?\))\s/.exec(shadow)?.[1] ?? "transparent", under)
    const knobs = [...document.querySelectorAll(".switch")].map((element) => {
      const track = getComputedStyle(element).backgroundColor
      const knob = getComputedStyle(element, "::before")
      return {
        name: `切り替え「${element.getAttribute("aria-label") ?? ""}」のつまみ`,
        need: 3,
        pairs: [
          [paint(knob.backgroundColor, track), paint(track)],
          [paintShadow(knob.boxShadow, track), paint(track)]
        ]
      }
    })
    const fields = [...document.querySelectorAll<HTMLInputElement>("input[placeholder]")].flatMap((input) => {
      let box: Element | null = input
      while (box !== null && getComputedStyle(box).backgroundColor === "rgba(0, 0, 0, 0)") box = box.parentElement
      const under = box === null ? "#fff" : getComputedStyle(box).backgroundColor
      const field = input.closest(".lookup-form, .filter") ?? input
      const style = getComputedStyle(field)
      const edge = style.borderTopWidth === "0px" ? paintShadow(style.boxShadow, under) : paint(style.borderTopColor, under)
      return [
        {
          name: `${field.className}の入力の例`,
          need: 4.5,
          pairs: [[paint(getComputedStyle(input, "::placeholder").color, under), paint(under)]]
        },
        { name: `${field.className}の縁`, need: 3, pairs: [[edge, paint(under)]] }
      ]
    })
    return [...fields, ...knobs]
  })

test.describe("文字以外の対比", () => {
  for (const skin of ["ink", "aurora", "obsidian", "mat", "vermilion", "grid", "chassis", "bold"] as const) {
    for (const theme of ["light", "dark"] as const) {
      for (const [name, path] of [
        ["トップ", "/"],
        ["サイトごとの一覧", "/list/code.visualstudio.com/"]
      ] as const) {
        test(`見た目「${skin}」の${theme === "light" ? "明るい" : "暗い"}配色で、${name}の入力欄の縁と切り替えのつまみは3:1、入力の例は4.5:1の対比がある`, async ({
          page
        }) => {
          await useSkin(page, skin, theme)
          await page.goto(path)
          const items = await uiColorPairs(page)

          expect(items.length).toBeGreaterThan(2)
          expect(
            items.filter((item) => !item.pairs.some(([a = [], b = []]) => contrast(a, b) >= item.need)).map((item) => item.name)
          ).toStrictEqual([])
        })
      }
    }
  }
})

test.describe("表示の設定", () => {
  for (const [name, path] of ALL_PAGES) {
    test(`幅320pxでも、${name}は横にはみ出さない`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 })
      await page.goto(path)

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    })
  }

  for (const [name, path] of OWN_PAGES) {
    test(`文字の間隔を広げても、${name}の文字が切れない`, async ({ page }) => {
      await page.goto(path)
      // WCAG 1.4.12で、利用者が広げても内容が失われてはならない間隔。
      await page.addStyleTag({
        content:
          "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-block-end: 2em !important; }"
      })

      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>(".bar *, main *")]
          .filter((element) => {
            const style = getComputedStyle(element)
            const hides = /hidden|clip/.test(style.overflowX + style.overflowY)
            // 1px四方に畳んだ、読み上げだけのための文字は除く。
            const folded = element.getBoundingClientRect().width <= 1
            return hides && element.checkVisibility() && !folded
          })
          .filter((element) => element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1)
          .map((element) => element.outerHTML.slice(0, 80))
      )
      expect(clipped).toStrictEqual([])
    })
  }

  for (const [label, media] of [
    ["強制カラーモード", { forcedColors: "active" }],
    ["コントラストを上げる設定", { contrast: "more" }]
  ] as const) {
    for (const [name, path] of [
      ["トップ", "/"],
      ["VS Codeの文書", VSCODE_PAGE]
    ] as const) {
      test(`${label}でも、${name}に違反が無い`, async ({ page }) => {
        await page.emulateMedia(media)
        await page.goto(path)

        expect(await axeViolations(page)).toStrictEqual([])
      })
    }
  }

  test("強制カラーモードでも、帯の切り替えの状態と、選んでいる見た目が見える", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" })
    await page.goto("/")
    await page
      .getByRole("banner")
      .getByRole("button", { name: /見た目/ })
      .click()

    const chosen = page.getByRole("dialog", { name: "見た目" }).getByRole("button", { pressed: true })
    // 選んでいる見た目は、色見本を強調色で囲む。色見本だけは、本当の色で描く。
    expect(await chosen.locator(".skin-preview").evaluate((element) => getComputedStyle(element).outlineStyle)).toBe("solid")
    // 切り替えのつまみは強調色で描き、どちらの側にあるかを見せる。
    const knob = await page
      .getByRole("banner")
      .getByRole("switch", { name: "動き" })
      .evaluate((element) => getComputedStyle(element, "::before").backgroundColor)
    expect(knob).not.toBe("rgba(0, 0, 0, 0)")
  })
})

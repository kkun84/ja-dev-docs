import type { Page } from "@playwright/test"
import { axeViolations, expect, test, useSkin } from "./fixtures.ts"

const VSCODE_PAGE = "/code.visualstudio.com/docs/editing/codebasics/"
const GITHUB_PAGE = "/docs.github.com/en/get-started/learning-about-github/access-permissions-on-github/"
// 原文のURLか、探す言葉を入れる欄の名前。
const LOOKUP = "原文のURL、または探す言葉"

// 訳したページを開き、枠の「非公式の機械翻訳」を押して、訳についての窓を開く。
const openAbout = async (page: Page) => {
  await page.goto(VSCODE_PAGE)
  await page
    .getByRole("banner")
    .getByRole("button", { name: /非公式の機械翻訳/ })
    .click()
}

// 「アクセス権限」で探した結果に、GitHub Docsのページが出ている。
const expectFound = (page: Page) =>
  expect(page.getByRole("list", { name: "検索の結果" }).getByRole("link", { name: /GitHubでのアクセス権限/ })).toBeVisible()

// 画面が横にはみ出していない。
const expectNoOverflow = async (page: Page) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
}

// これから1.5秒の間に、移り変わりの擬似要素で動いたアニメーションを、毎フレーム書き留める。
// 「::view-transition-new(root) reveal」のように、擬似要素とアニメーションの名前で返す。
const recordTransitions = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<ReadonlyArray<string>>((resolve) => {
        const seen = new Set<string>()
        const started = performance.now()
        const tick = () => {
          for (const animation of document.getAnimations()) {
            const { effect } = animation
            if (effect instanceof KeyframeEffect && effect.pseudoElement !== null) {
              seen.add(`${effect.pseudoElement} ${animation instanceof CSSAnimation ? animation.animationName : ""}`)
            }
          }
          if (performance.now() - started < 1500) {
            requestAnimationFrame(tick)
          } else {
            resolve([...seen])
          }
        }
        tick()
      })
  )

// 開いたページが受け取った、ページをまたぐ移り変わりの種類。移り変わりが無ければnull。
// 先にpage.addInitScript(recordReveal)で、受け取ったものを残しておく。
// ページを離れたときと、次のページを最初に描く時のスクロールの位置も残す。離れたときの位置は、戻ったページで読めるように、ページのパスごとにsessionStorageに置く。
const recordReveal = () => {
  addEventListener("pageswap", () => {
    sessionStorage.setItem(`leftScroll:${location.pathname}`, String(Math.round(scrollY)))
  })
  addEventListener("pagereveal", (event) => {
    Object.assign(globalThis, { revealed: event.viewTransition })
    requestAnimationFrame(() => {
      Object.assign(globalThis, { firstFrameScroll: Math.round(scrollY) })
    })
  })
}
const revealedTypes = async (page: Page) => {
  await page.waitForFunction(() => "revealed" in globalThis)
  return page.evaluate(() => {
    const revealed: unknown = Reflect.get(globalThis, "revealed")
    return revealed instanceof ViewTransition ? [...revealed.types] : revealed
  })
}

// トップを開き、入力欄を返す。
const openLookup = async (page: Page) => {
  await page.goto("/")
  return page.getByRole("textbox", { name: LOOKUP })
}

test.describe("訳したページの画面", () => {
  test("VS Codeのページは、枠の穴の中に原文のサイトのヘッダーを出し、原文のサイトと同じ並びのナビゲーションと目次を出す", async ({
    page
  }) => {
    await page.goto(VSCODE_PAGE)

    // 枠の上の辺に、非公式の機械翻訳であることと、原文への道をいつも出す。
    const bar = page.getByRole("banner")
    await expect(bar.getByRole("button", { name: /非公式の機械翻訳/ })).toBeVisible()
    await expect(bar.getByRole("link", { name: /原文/ })).toHaveAttribute("href", "https://code.visualstudio.com/docs/editing/codebasics")

    // 原文のサイトのヘッダーは、このサイトの枠とは別に穴の中に出し、リンク先は原文のサイトのままにする。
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

    const crumbs = page.getByRole("navigation", { name: "パンくずリスト" })
    await expect(crumbs.getByRole("link", { name: "ホーム" })).toHaveAttribute("href", "/list/")
    // 原文のサイトと同じく、今のページは短い題名(shortTitle)で出す。
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText("アクセス権限")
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

  for (const [name, path] of [
    ["VS Code", VSCODE_PAGE],
    ["GitHub Docs", GITHUB_PAGE]
  ] as const) {
    test(`${name}の本文の見出しは、見出しへのリンクにしても、リンクの色でなく見出しの色で出す`, async ({ page }) => {
      await page.goto(path)

      const colors = await page
        .locator("article :is(h2, h3) a")
        .evaluateAll((links) => links.map((link) => [getComputedStyle(link).color, getComputedStyle(link.closest("h2, h3") ?? link).color]))

      expect(colors.length).toBeGreaterThan(0)
      for (const [link, heading] of colors) {
        expect(link).toBe(heading)
      }
    })
  }
})

test.describe("訳したページを囲む枠", () => {
  test("枠の「非公式の機械翻訳」を押すと、訳についての窓が開き、原文と翻訳の情報を出す", async ({ page }) => {
    await openAbout(page)

    const about = page.locator("#about")
    await expect(about).toBeVisible()
    await expect(about.getByText("原文のサイトの運営者とは関係ありません")).toBeVisible()
    // 狭い画面の帯で省いた原文のURLも、ここでは全文を読める。
    await expect(about.getByText("https://code.visualstudio.com/docs/editing/codebasics", { exact: true })).toBeVisible()
    await expect(about.getByRole("link", { name: /原文\(英語\)を開く/ })).toHaveAttribute(
      "href",
      "https://code.visualstudio.com/docs/editing/codebasics"
    )
    await expect(about.getByText("ライセンス")).toBeVisible()
  })

  test("ページの最後に、原文の帰属を出す", async ({ page }) => {
    await page.goto(GITHUB_PAGE)

    const footer = page.getByRole("contentinfo")
    await expect(footer.getByRole("link", { name: "CC BY 4.0" })).toBeVisible()
    await expect(footer.getByText("非公式のサイトです")).toBeVisible()
  })

  test("/キーで検索の窓が開き、訳したページを探せる", async ({ page }) => {
    await page.goto(VSCODE_PAGE)

    await page.keyboard.press("/")
    const field = page.locator("#search").getByRole("textbox", { name: LOOKUP })
    await expect(field).toBeFocused()
    await field.fill("アクセス権限")

    await expectFound(page)
  })

  test("狭い画面では、左のナビゲーションをボタンで開く", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(VSCODE_PAGE)
    const topics = page.getByRole("navigation", { name: "トピック" })
    await expect(topics).toBeHidden()

    await page.getByRole("button", { name: "ドキュメント" }).click()

    await expect(topics.locator('[aria-current="page"]')).toBeVisible()
    // 穴の中のものは、狭い画面でも横にはみ出さない。
    await expectNoOverflow(page)
  })
})

test.describe("一覧とトップ", () => {
  test("トップの入力欄で、訳したページを言葉で探せる", async ({ page }) => {
    await (await openLookup(page)).fill("アクセス権限")

    await expectFound(page)
  })

  test("トップの入力欄に原文のURLを貼ると、その日本語訳を開ける", async ({ page }) => {
    const field = await openLookup(page)

    await field.fill("https://code.visualstudio.com/docs/editing/codebasics")
    await expect(page.getByRole("status")).toHaveText("日本語訳を開けます。")
    await expect(page.getByRole("link", { name: /日本語訳を開く/ })).toHaveAttribute("href", VSCODE_PAGE)
    await field.press("Enter")

    await expect(page).toHaveURL(VSCODE_PAGE)
  })

  test("訳がまだ無いページのURLを貼ると、翻訳をリクエストする画面になる", async ({ page }) => {
    const field = await openLookup(page)

    await field.fill("code.visualstudio.com/docs/editing/e2e-lookup")
    await field.press("Enter")

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("まだ日本語訳がありません")
  })

  test("対象外のサイトのURLを貼ると、開けないと伝える", async ({ page }) => {
    await (await openLookup(page)).fill("https://example.com/docs/a")

    await expect(page.getByRole("status")).toHaveText("example.comには、まだ対応していません。")
  })

  test("対象外のURLを開くと、開けるサイトを案内する画面を404で返す", async ({ page }) => {
    const response = await page.goto("/example.com/docs/a")

    expect(response?.status()).toBe(404)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("このURLは開けません")
    await expect(page.getByRole("main").getByRole("link", { name: "GitHub Docs" })).toHaveAttribute("href", "https://docs.github.com/en")
  })

  test("訳したページの一覧から、サイトを選び、そのサイトの各ページを開ける", async ({ page }) => {
    await page.goto("/list/")

    await page
      .getByRole("main")
      .getByRole("link", { name: /VS Code/ })
      .click()
    await expect(page).toHaveURL("/list/code.visualstudio.com/")
    await page
      .getByRole("main")
      .getByRole("link", { name: /基本的な編集/ })
      .click()

    await expect(page).toHaveURL(VSCODE_PAGE)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("基本的な編集")
  })
})

test.describe("サイトごとの一覧", () => {
  const SITE_LIST = "/list/code.visualstudio.com/"

  test("絞り込みの欄に入れた言葉を含むページだけを残し、合うものが無ければそう伝える", async ({ page }) => {
    await page.goto(SITE_LIST)
    const main = page.getByRole("main")
    const field = main.getByRole("searchbox", { name: /絞り込む/ })
    const target = main.getByRole("link", { name: /基本的な編集/ })
    const other = main.getByRole("link", { name: /Visual Studio Code 1\.146/ })
    await expect(other).toBeVisible()

    await field.fill("基本的")
    await expect(target).toBeVisible()
    await expect(other).toBeHidden()

    await field.fill("e2e-存在しない言葉")
    await expect(main.getByText("合うページはありません。")).toBeVisible()

    await field.fill("")
    await expect(other).toBeVisible()
    await expect(main.getByText("合うページはありません。")).toBeHidden()
  })
})

// 設定を書く<html>。
const html = (page: Page) => page.locator("html")

test.describe("帯の設定", () => {
  test("見た目の窓で選んだ見た目を、帯のボタンに出し、次に開いたページでも使う", async ({ page }) => {
    await page.goto("/")
    const bar = page.getByRole("banner")

    await bar.getByRole("button", { name: /見た目/ }).click()
    await page.locator("#skins").getByRole("button", { name: "黒曜" }).click()

    await expect(html(page)).toHaveAttribute("data-skin", "obsidian")
    await expect(bar.getByRole("button", { name: "見た目: 黒曜" })).toBeVisible()
    await expect(page.locator("#skins").getByRole("button", { name: "黒曜" })).toHaveAttribute("aria-pressed", "true")

    await page.goto(VSCODE_PAGE)
    await expect(html(page)).toHaveAttribute("data-skin", "obsidian")
  })

  test("ランダムは、今と違う見た目を選ぶ", async ({ page }) => {
    await page.goto("/")
    await page
      .getByRole("banner")
      .getByRole("button", { name: /見た目/ })
      .click()

    await page.locator("#skins").getByRole("button", { name: "ランダム" }).click()

    await expect(html(page)).toHaveAttribute("data-skin", /^(?!ink$)/)
  })

  test("配色と動きの切り替えは、押すたびに状態を変え、次に開いたページでも使う", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" })
    await page.goto("/list/")
    const bar = page.getByRole("banner")
    const theme = bar.getByRole("switch", { name: "ダークモード" })
    const motion = bar.getByRole("switch", { name: "動き" })
    await expect(theme).toHaveAttribute("aria-checked", "false")
    await expect(motion).toHaveAttribute("aria-checked", "true")

    await theme.click()
    await motion.click()

    await expect(theme).toHaveAttribute("aria-checked", "true")
    await expect(motion).toHaveAttribute("aria-checked", "false")
    await page.reload()
    await expect(html(page)).toHaveAttribute("data-theme", "dark")
    await expect(html(page)).toHaveAttribute("data-motion", "off")
    await expect(theme).toHaveAttribute("aria-checked", "true")
  })

  test("配色を切り替えると、帯も本文と同じく押した所から円く広がって変わる", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" })
    await page.goto(VSCODE_PAGE)

    const moved = recordTransitions(page)
    await page.getByRole("banner").getByRole("switch", { name: "ダークモード" }).click()

    const names = await moved
    expect(names).toContain("::view-transition-new(root) reveal")
    expect(names.filter((name) => name.includes("(bar)"))).toEqual([])
  })

  test("狭い画面では、見た目と配色と動きを1つの窓にまとめる", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.emulateMedia({ colorScheme: "light" })
    await page.goto(VSCODE_PAGE)
    const bar = page.getByRole("banner")
    await expect(bar.getByRole("button", { name: /見た目:/ })).toBeHidden()

    await bar.getByRole("button", { name: "見た目と配色と動き" }).click()
    const settings = page.locator("#settings")
    await settings.getByRole("button", { name: "方眼" }).click()
    await settings.getByRole("switch", { name: "ダークモード" }).click()

    await expect(html(page)).toHaveAttribute("data-skin", "grid")
    await expect(html(page)).toHaveAttribute("data-theme", "dark")
    await expectNoOverflow(page)
  })
})

test.describe("ページをまたぐ移り変わり", () => {
  test("トップの札から訳したページを開くと縮小図が広がり、戻ると縮む。回線が遅くても毎回そうなる", async ({ page, context }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" })
    // 本番の回線では、開くときの移り変わりが飛ぶことがあった。遅さを足して、本番に近づける。
    const cdp = await context.newCDPSession(page)
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: -1,
      uploadThroughput: -1
    })
    await page.addInitScript(recordReveal)
    await page.goto("/")
    const card = page.locator("a.card:has(.thumb)").first()
    // 開いて戻るのを、残りの回数だけ順に繰り返す。
    const roundTrips = async (left: number): Promise<void> => {
      if (left === 0) {
        return
      }
      await card.click()
      await page.waitForURL((url) => url.pathname !== "/")
      expect(await revealedTypes(page)).toEqual(["open"])
      await page.goBack()
      await page.waitForURL((url) => url.pathname === "/")
      expect(await revealedTypes(page)).toEqual(["close"])
      // 戻ったトップは、最初に描く時から、離れたときと同じ位置にある。
      await page.waitForFunction(() => "firstFrameScroll" in globalThis)
      const [departed, drawn] = await page.evaluate(() => [
        Number(sessionStorage.getItem("leftScroll:/")),
        Number(Reflect.get(globalThis, "firstFrameScroll"))
      ])
      expect(drawn).toBe(departed)
      await roundTrips(left - 1)
    }

    await roundTrips(6)
  })
})

test.describe("リリースノート", () => {
  test("題名の下に、原文と同じくリリース日、エディション、ダウンロードの一覧を出す", async ({ page }) => {
    await page.goto("/code.visualstudio.com/updates/v1_146/")

    await expect(page.locator(".release-metadata")).toHaveText(/Release date: November 11, 2026\s*Stable/)
    const downloads = page.locator(".release-downloads")
    // 開閉の印と見出しは同じ1行に並ぶ。見出しがブロックのままだと、印だけが上の行に残る。
    const summary = downloads.locator("summary")
    const heading = summary.getByRole("heading", { name: "Downloads for 1.146.0" })
    const [summaryBox, headingBox] = await Promise.all([summary.boundingBox(), heading.boundingBox()])
    // 見出しが印と同じ行にあれば、見出しの上端は開閉部の一行目の中に収まる。
    expect((headingBox?.y ?? 0) - (summaryBox?.y ?? 0)).toBeLessThan(headingBox?.height ?? 0)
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
    ["トップ", "/"],
    ["翻訳のリクエスト", "/code.visualstudio.com/docs/editing/e2e-a11y"],
    ["開けないURL", "/example.com/docs/a"]
  ] as const

  for (const [name, path] of pages) {
    test(`${name}にWCAG 2.2 AAの違反が無い`, async ({ page }) => {
      await page.goto(path)

      expect(await axeViolations(page)).toStrictEqual([])
    })
  }

  for (const [name, path] of pages.slice(0, 2).concat([["トップ", "/"]])) {
    test(`ダークの配色でも、${name}にWCAG 2.2 AAの違反が無い`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: "dark" })
      await page.goto(path)

      expect(await axeViolations(page)).toStrictEqual([])
    })
  }

  const skins = ["aurora", "obsidian", "mat", "vermilion", "grid", "chassis", "bold"] as const
  for (const skin of skins) {
    for (const theme of ["light", "dark"] as const) {
      for (const [name, path] of [
        ["トップ", "/"],
        ["訳したページ", VSCODE_PAGE]
      ] as const) {
        test(`見た目「${skin}」の${theme === "light" ? "明るい" : "暗い"}配色でも、${name}に違反が無い`, async ({ page }) => {
          await useSkin(page, skin, theme)
          await page.goto(path)
          await expect(page.locator("html")).toHaveAttribute("data-skin", skin)

          expect(await axeViolations(page)).toStrictEqual([])
        })
      }
    }
  }

  test("訳についての窓と検索の窓を開いた状態でも、違反が無い", async ({ page }) => {
    await openAbout(page)
    expect(await axeViolations(page)).toStrictEqual([])

    await page.keyboard.press("Escape")
    await page.getByRole("banner").getByRole("button", { name: "訳したページを探す" }).click()
    expect(await axeViolations(page)).toStrictEqual([])
  })
})

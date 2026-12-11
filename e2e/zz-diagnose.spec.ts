import { test } from "./fixtures.ts"

// 一時的な調べもの。マージしない。
test("診断: 戻ったときのスクロールの位置の移り変わり", async ({ page, context }) => {
  test.setTimeout(300_000)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const cdp = await context.newCDPSession(page)
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: -1, uploadThroughput: -1 })
  await page.addInitScript(() => {
    const log: Array<string> = []
    const note = (label: string) => {
      log.push(`${label}:${Math.round(scrollY)}/${document.documentElement.scrollHeight}`)
    }
    Object.assign(globalThis, { diag: log })
    addEventListener("pagereveal", () => {
      note("reveal")
      requestAnimationFrame(() => {
        note("raf1")
        requestAnimationFrame(() => note("raf2"))
      })
    })
    addEventListener("DOMContentLoaded", () => note("dcl"))
    addEventListener("load", () => {
      note("load")
      setTimeout(() => note("load+1s"), 1000)
    })
    addEventListener("scroll", () => note("scroll"), { passive: true })
  })
  await page.goto("/")
  const card = page.locator("a.card:has(.thumb)").first()
  const rows: Array<unknown> = []
  for (let i = 0; i < 30; i++) {
    // eslint-disable-next-line no-await-in-loop
    await card.scrollIntoViewIfNeeded()
    // eslint-disable-next-line no-await-in-loop
    const before = await page.evaluate(() => Math.round(scrollY))
    // eslint-disable-next-line no-await-in-loop
    await card.click()
    // eslint-disable-next-line no-await-in-loop
    await page.waitForURL((url) => url.pathname !== "/")
    // eslint-disable-next-line no-await-in-loop
    await page.waitForLoadState("load")
    // eslint-disable-next-line no-await-in-loop
    await page.goBack()
    // eslint-disable-next-line no-await-in-loop
    await page.waitForURL((url) => url.pathname === "/")
    // eslint-disable-next-line no-await-in-loop
    await page.waitForTimeout(1300)
    // eslint-disable-next-line no-await-in-loop
    const log = await page.evaluate(() => Reflect.get(globalThis, "diag"))
    rows.push({ i, before, log })
  }
  console.log("DIAG " + JSON.stringify(rows))
})

test("診断: Tabでたどったときに隠れたフォーカスの状態", async ({ page }) => {
  test.setTimeout(400_000)
  await page.setViewportSize({ width: 1280, height: 800 })
  const reports: Array<unknown> = []
  for (let round = 0; round < 10; round++) {
    // 毎回、新しい文脈で開く。
    // eslint-disable-next-line no-await-in-loop
    const fresh = await page.context().browser()!.newPage({ viewport: { width: 1280, height: 800 }, baseURL: "http://127.0.0.1:" + new URL(page.url() === "about:blank" ? "http://x:1/" : page.url()).port })
    // eslint-disable-next-line no-await-in-loop
    await fresh.close()
    // eslint-disable-next-line no-await-in-loop
    await page.goto("/code.visualstudio.com/docs/editing/codebasics/")
    const started = Date.now()
    const history: Array<unknown> = []
    for (let step = 0; step < 600; step++) {
      // eslint-disable-next-line no-await-in-loop
      await page.keyboard.press("Tab")
      // eslint-disable-next-line no-await-in-loop
      const state = await page.evaluate(() => {
        const element = document.activeElement
        if (!(element instanceof HTMLElement) || element === document.body) return null
        const box = element.getBoundingClientRect()
        const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
        return {
          visible: hit !== null && (element.contains(hit) || hit.contains(element)),
          html: element.outerHTML.slice(0, 90),
          top: Math.round(box.top),
          scrollY: Math.round(scrollY),
          scrollHeight: document.documentElement.scrollHeight,
          fonts: document.fonts.status,
          path: location.pathname + location.hash
        }
      })
      if (state === null) break
      history.push(state)
      if (!state.visible) {
        // eslint-disable-next-line no-await-in-loop
        await page.waitForTimeout(500)
        // eslint-disable-next-line no-await-in-loop
        const later = await page.evaluate(() => {
          const element = document.activeElement
          return element instanceof HTMLElement ? { top: Math.round(element.getBoundingClientRect().top), scrollY: Math.round(scrollY), scrollHeight: document.documentElement.scrollHeight } : null
        })
        reports.push({ round, step, ms: Date.now() - started, last: history.slice(-4), later })
      }
    }
  }
  console.log("DIAG-TAB " + JSON.stringify(reports))
})

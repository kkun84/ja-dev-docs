import { test } from "./fixtures.ts"

// 一時的な調べもの。マージしない。
test("診断: 戻ったときのpagerevealの時点の状態", async ({ page, context }) => {
  test.setTimeout(240_000)
  await page.emulateMedia({ reducedMotion: "no-preference" })
  const cdp = await context.newCDPSession(page)
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: -1, uploadThroughput: -1 })
  await page.addInitScript(() => {
    addEventListener("pagereveal", (event) => {
      const thumb = document.querySelector("a.card .thumb")
      const box = thumb?.getBoundingClientRect()
      const state = {
        path: location.pathname,
        transition: event.viewTransition !== null,
        readyState: document.readyState,
        cards: document.querySelectorAll("a.card").length,
        sheet: document.querySelector(".sheet") !== null,
        bodyLength: document.body?.innerHTML.length ?? -1,
        scrollY,
        innerHeight,
        thumbTop: box?.top ?? null,
        thumbBottom: box?.bottom ?? null,
        from: (globalThis as { navigation?: { activation?: { from?: { url?: string } } } }).navigation?.activation?.from?.url ?? null
      }
      Object.assign(globalThis, { diag: state, revealed: event.viewTransition })
    })
  })
  await page.goto("/")
  const card = page.locator("a.card:has(.thumb)").first()
  const rows: Array<unknown> = []
  for (let i = 0; i < 40; i++) {
    // eslint-disable-next-line no-await-in-loop
    await card.click()
    // eslint-disable-next-line no-await-in-loop
    await page.waitForURL((url) => url.pathname !== "/")
    // eslint-disable-next-line no-await-in-loop
    await page.waitForFunction(() => "diag" in globalThis)
    // eslint-disable-next-line no-await-in-loop
    const open = await page.evaluate(() => ({ ...Reflect.get(globalThis, "diag"), types: Reflect.get(globalThis, "revealed") instanceof ViewTransition ? [...Reflect.get(globalThis, "revealed").types] : null }))
    // eslint-disable-next-line no-await-in-loop
    await page.goBack()
    // eslint-disable-next-line no-await-in-loop
    await page.waitForURL((url) => url.pathname === "/")
    // eslint-disable-next-line no-await-in-loop
    await page.waitForFunction(() => "diag" in globalThis)
    // eslint-disable-next-line no-await-in-loop
    const close = await page.evaluate(() => ({ ...Reflect.get(globalThis, "diag"), types: Reflect.get(globalThis, "revealed") instanceof ViewTransition ? [...Reflect.get(globalThis, "revealed").types] : null }))
    rows.push({ i, open, close })
  }
  console.log("DIAG " + JSON.stringify(rows))
})

test("診断: Tabでたどったときに隠れたフォーカスの状態", async ({ page }) => {
  test.setTimeout(400_000)
  await page.setViewportSize({ width: 1280, height: 800 })
  const reports: Array<unknown> = []
  for (let round = 0; round < 12; round++) {
    // eslint-disable-next-line no-await-in-loop
    await page.goto("/code.visualstudio.com/docs/editing/codebasics/")
    const started = Date.now()
    for (let step = 0; step < 600; step++) {
      // eslint-disable-next-line no-await-in-loop
      await page.keyboard.press("Tab")
      // eslint-disable-next-line no-await-in-loop
      const state = await page.evaluate(() => {
        const element = document.activeElement
        if (!(element instanceof HTMLElement) || element === document.body) return null
        const rects = [...element.getClientRects()].map((box) => [Math.round(box.left), Math.round(box.top), Math.round(box.width), Math.round(box.height)])
        const visible = rects.some(([left = 0, top = 0, width = 0, height = 0]) => {
          const hit = document.elementFromPoint(left + width / 2, top + height / 2)
          return hit !== null && (element.contains(hit) || hit.contains(element))
        })
        return {
          visible,
          html: element.outerHTML.slice(0, 100),
          rects,
          scrollY: Math.round(scrollY),
          innerHeight,
          display: getComputedStyle(element).display,
          hiddenAncestor: element.closest("[hidden],details:not([open]),[inert]")?.outerHTML.slice(0, 100) ?? null,
          readyState: document.readyState,
          hydrated: document.querySelectorAll(".island").length
        }
      })
      if (state === null) break
      if (!state.visible) {
        // 少し待って、もう一度見る。
        // eslint-disable-next-line no-await-in-loop
        await page.waitForTimeout(500)
        // eslint-disable-next-line no-await-in-loop
        const later = await page.evaluate(() => {
          const element = document.activeElement
          return element instanceof HTMLElement ? { rects: [...element.getClientRects()].map((box) => [Math.round(box.left), Math.round(box.top), Math.round(box.width), Math.round(box.height)]), scrollY: Math.round(scrollY) } : null
        })
        reports.push({ round, step, ms: Date.now() - started, state, later })
      }
    }
  }
  console.log("DIAG-TAB " + JSON.stringify(reports))
})

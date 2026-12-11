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

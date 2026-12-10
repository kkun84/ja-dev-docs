import { AxeBuilder } from "@axe-core/playwright"
import { test as base, type Page } from "@playwright/test"
import { Response as MiniflareResponse } from "miniflare"
import type { Miniflare, Request as MiniflareRequest } from "miniflare"
import { startLocalWorker } from "../scripts/local-worker.ts"

/** Workerが外へ出したリクエスト。 */
interface Outbound {
  readonly url: string
  readonly method: string
  readonly body: string
}

const TURNSTILE_VERIFY = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
const GITHUB_API = "https://api.github.com/"
const GITHUB_RAW = "https://raw.githubusercontent.com/"

/** 原文のリポジトリに無いことにするページ。名前にこれを含むファイルは無いと答える。 */
const MISSING_SOURCE = "missing-page"

/** ブラウザのTurnstileの代わりに渡すトークン。WorkerがTurnstileに確かめに来たときに、これだけを通す。 */
export const BROWSER_TOKEN = "e2e-browser-token"

// TurnstileとGitHubの代わりに答える。原文は、MISSING_SOURCEのほかはあることにする。それ以外へのリクエストは断る。
const answer = (request: MiniflareRequest, body: string): MiniflareResponse => {
  if (request.url === TURNSTILE_VERIFY) {
    return MiniflareResponse.json({ success: new URLSearchParams(body).get("response") === BROWSER_TOKEN })
  }
  if (request.url.startsWith(GITHUB_RAW)) {
    return request.url.includes(MISSING_SOURCE)
      ? new MiniflareResponse("Not Found", { status: 404 })
      : new MiniflareResponse("# Title\n", { status: 200 })
  }
  if (request.url.startsWith(GITHUB_API)) {
    return new MiniflareResponse(null, { status: 204 })
  }
  return new MiniflareResponse("blocked in E2E", { status: 502 })
}

interface WorkerFixture {
  readonly miniflare: Miniflare
  readonly url: string
  readonly outbound: Array<Outbound>
}

export const test = base.extend<{ outbound: Array<Outbound> }, { secrets: Readonly<Record<string, string>>; worker: WorkerFixture }>({
  // Workerに渡す秘密。値は使われず、あることだけが要る。
  secrets: [
    { TURNSTILE_SECRET: "e2e-secret", GITHUB_DISPATCH_TOKEN: "e2e-token" },
    { scope: "worker", option: true }
  ],
  worker: [
    async ({ secrets }, use) => {
      const outbound: Array<Outbound> = []
      const miniflare = await startLocalWorker({
        secrets,
        outbound: async (request) => {
          const body = await request.text()
          outbound.push({ url: request.url, method: request.method, body })
          return answer(request, body)
        }
      })
      await use({ miniflare, url: (await miniflare.ready).href, outbound })
      await miniflare.dispose()
    },
    { scope: "worker" }
  ],
  baseURL: async ({ worker }, use) => {
    await use(worker.url)
  },
  outbound: async ({ worker }, use) => {
    worker.outbound.length = 0
    await use(worker.outbound)
  },
  // 本物のTurnstileの代わりに、描画するとすぐトークンを渡す小さなスクリプトを返す。
  page: async ({ page }, use) => {
    await page.route("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: `window.turnstile = { render(node, options) { options.callback(${JSON.stringify(BROWSER_TOKEN)}) }, reset() {} };`
      })
    )
    await use(page)
  }
})

export { expect } from "@playwright/test"

/** ページにあるWCAG 2.1 AAの違反。違反の種類と、違反した要素。 */
export const axeViolations = async (page: Page) => {
  // 現れる途中の要素は薄く、色の対比を測れない。回り続けるもの以外の動きが終わるのを待つ。
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((animation) => animation.effect?.getComputedTiming().iterations !== Infinity)
        .map((animation) => animation.finished.catch(() => null))
    )
  )
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()
  return violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target.join(" ")) }))
}

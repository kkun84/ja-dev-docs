import { BROWSER_TOKEN, expect, test } from "./fixtures.ts"

const UNTRANSLATED = "code.visualstudio.com/docs/editing/e2e-request"

test.describe("翻訳をリクエストする画面", () => {
  test("ボタンを押すと、bot判定を確かめてから列に入れ、翻訳のワークフローを起動する", async ({ page, outbound }) => {
    await page.goto(`/${UNTRANSLATED}`)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("まだ日本語訳がありません")

    await page.getByRole("button", { name: "翻訳をリクエストする" }).click()

    await expect(page.getByRole("status")).toHaveText("順番待ちです(1番目)。このページを開いたまま待ってください。")
    // Workerの中から、TurnstileとGitHubへ実際にfetchできたこと。
    // workerdでは、fetchを`globalThis`以外の`this`で呼ぶと失敗し、bot判定が必ず断られていた。
    const verify = outbound.find((request) => request.url === "https://challenges.cloudflare.com/turnstile/v0/siteverify")
    expect(new URLSearchParams(verify?.body).get("response")).toBe(BROWSER_TOKEN)
    expect(outbound.map((request) => `${request.method} ${request.url}`)).toContain(
      "POST https://api.github.com/repos/kkun84/ja-dev-docs/actions/workflows/translate.yml/dispatches"
    )
  })

  test("bot判定に通らなければ、確認に失敗したと伝え、列に入れない", async ({ page, outbound }) => {
    const id = "code.visualstudio.com/docs/editing/e2e-bot"
    const response = await page.request.post("/api/request", { data: { page: id, token: "forged" } })

    expect(response.status()).toBe(403)
    expect(await response.json()).toStrictEqual({ error: "確認に失敗しました。もう一度お試しください" })
    expect(outbound.some((request) => request.url.includes("/dispatches"))).toBe(false)
    expect(await (await page.request.get(`/api/status?page=${encodeURIComponent(id)}`)).json()).toStrictEqual({ published: false })
  })

  test("原文が無いページは、見つからないと伝える", async ({ page }) => {
    await page.goto("/code.visualstudio.com/docs/editing/missing-page")
    await page.getByRole("button", { name: "翻訳をリクエストする" }).click()

    await expect(page.getByRole("status")).toHaveText("原文のページが見つかりません")
  })
})

test.describe("ページの配信", () => {
  test("訳があるページは、静的ファイルとして表示する", async ({ page }) => {
    const response = await page.goto("/code.visualstudio.com/docs/editing/codebasics/")

    expect(response?.status()).toBe(200)
    await expect(page.locator("h1")).not.toHaveText("まだ日本語訳がありません")
  })

  test("原文のURLをそのまま付けた形は、正規の形へリダイレクトする", async ({ page }) => {
    await page.goto(`/https://${UNTRANSLATED}`)

    expect(new URL(page.url()).pathname).toBe(`/${UNTRANSLATED}`)
  })

  test("セキュリティのヘッダーを付ける", async ({ page }) => {
    const response = await page.goto(`/${UNTRANSLATED}`)

    expect(response?.headers()["content-security-policy"]).toContain("frame-src https://challenges.cloudflare.com")
    expect(response?.headers()["x-content-type-options"]).toBe("nosniff")
  })
})

import { defineConfig, devices } from "@playwright/test"

// E2Eテスト。ビルドしたサイトとWorker(.cloudflare/output/)を、手元のworkerdで動かして、ブラウザで操作する。
// 先に `pnpm build` と `pnpm build:worker` を実行する。
export default defineConfig({
  testDir: "e2e",
  // 1つのworkerdを、ファイルの中のテストで共有する。
  fullyParallel: false,
  forbidOnly: process.env["CI"] !== undefined,
  retries: 0,
  reporter: process.env["CI"] === undefined ? "list" : [["list"], ["html", { open: "never" }]],
  use: { trace: "off" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }]
})

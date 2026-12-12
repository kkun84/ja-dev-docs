import { TURNSTILE_ALWAYS_PASSES, startLocalWorker } from "./local-worker.ts"

// ビルドしたサイトとWorkerを、手元のworkerdで動かす。外へのfetchは本物へ出る。
// Turnstileはテスト用の鍵で通し、ワークフローの起動はトークンが無いので断られる。
const PORT = 8787

const miniflare = await startLocalWorker({ port: PORT, secrets: { TURNSTILE_SECRET: TURNSTILE_ALWAYS_PASSES } })

process.stdout.write(`${(await miniflare.ready).href} で動いています。Ctrl+Cで止めます。\n`)

process.once("SIGINT", () => {
  void miniflare.dispose()
})

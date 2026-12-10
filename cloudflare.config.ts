// Cloudflare Workers(無料プラン)の設定。cfのCLIが読む。
// 訳があるページは静的ファイルとして配信し、それ以外のURLだけをWorker(src/entrypoints/worker/index.ts)が処理する。
// Workerのまとめと静的ファイルの書き出しはscripts/build-worker.tsが行い、`cf deploy --prebuilt` で出す。
import { bindings, defineConfig, triggers } from "cf/config"

// TurnstileのサイトキーはHTMLに出る公開の値。デプロイ時に環境変数で本物を渡す。
// 無ければ、Cloudflareが用意しているテスト用のキーを使う。
const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA"

export default defineConfig({
  worker: {
    name: "ja-dev-docs",
    compatibilityDate: "2026-11-01",
    entrypoint: "./src/entrypoints/worker/index.ts",
    // ja-dev-docs.keke.worksで公開する。keke.worksはCloudflareのDNSにあるので、証明書もCloudflareが発行する。
    // ja.keke.worksは以前のホスト名。ゾーンのリダイレクトルールでja-dev-docs.keke.worksへ転送するので、DNSのために残す。
    domains: ["ja-dev-docs.keke.works", "ja.keke.works"],
    workersDev: false,
    // 順番待ちのページが残っていれば、15分ごとに翻訳のワークフローを起動する。GitHub Actionsの定期実行は
    // 混んでいると何時間も遅れるため、こちらでも起こす。起動の失敗の理由を読めるよう、ログを残す。
    triggers: [triggers.scheduled({ schedule: "*/15 * * * *" })],
    observability: { enabled: true, logs: { enabled: true } },
    assets: {},
    env: {
      ASSETS: bindings.assets(),
      // 名前でデータベースを引く。無ければデプロイ時に作られる。
      DB: bindings.d1({ name: "ja-dev-docs" }),
      // 同じIPからのリクエストは、1分に5回まで。
      REQUEST_LIMITER: bindings.rateLimit({ namespace: "1001", simple: { limit: 5, period: 60 } }),
      // GitHub Actionsのワークフローを起動する先。
      GITHUB_REPO: bindings.text("kkun84/ja-dev-docs"),
      GITHUB_WORKFLOW: bindings.text("translate.yml"),
      GITHUB_REF: bindings.text("main"),
      TURNSTILE_SITE_KEY: bindings.text(process.env["TURNSTILE_SITE_KEY"] ?? TURNSTILE_TEST_SITE_KEY),
      // シークレット(scripts/deploy.shがGitHubのシークレットから登録する):
      // Turnstileの秘密鍵。
      TURNSTILE_SECRET: bindings.secret(),
      // このリポジトリのActions: writeだけを持つfine-grained token。
      GITHUB_DISPATCH_TOKEN: bindings.secret()
    }
  }
})

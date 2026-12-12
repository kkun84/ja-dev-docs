// Cloudflare Workers(無料プラン)の設定。cfのCLIが読む。
// 訳があるページは静的ファイルとして配信し、それ以外のURLだけをWorker(src/entrypoints/worker/index.ts)が処理する。
// Workerのまとめと静的ファイルの書き出しはscripts/build-worker.tsが行い、`cf deploy --prebuilt` で出す。
//
// ブランチごとのプレビュー(Worker Previews)は、同じWorkerの下に `cf previews deploy --prebuilt` で出す。
// プレビューは本番の設定を引き継がないので、isPreviewのときの設定をここに書く。
import { bindings, defineConfig, triggers } from "cf/config"
import { SITE_HOSTS } from "./src/core/firewall.ts"

// TurnstileのサイトキーはHTMLに出る公開の値。デプロイ時に環境変数で本物を渡す。
// 無ければ、Cloudflareが用意しているテスト用のキーを使う。
const TURNSTILE_TEST_SITE_KEY = "1x00000000000000000000AA"

export default defineConfig({
  worker: ({ isPreview }) => ({
    name: "ja-dev-docs",
    compatibilityDate: "2026-11-01",
    entrypoint: "./src/entrypoints/worker/index.ts",
    // ja-dev-docs.keke.worksで公開する。keke.worksはCloudflareのDNSにあるので、証明書もCloudflareが発行する。
    // ja.keke.worksは以前のホスト名。ゾーンのリダイレクトルールでja-dev-docs.keke.worksへ転送するので、DNSのために残す。
    // 見られる相手を絞るWAFのルールも、同じホスト名に掛ける(src/core/firewall.ts)。
    domains: [...SITE_HOSTS],
    workersDev: false,
    // プレビューのURL(<プレビュー名>-ja-dev-docs.<サブドメイン>.workers.dev)だけを有効にする。本番のデプロイで反映される。
    // workers.devのプレビューには、CloudflareがX-Robots-Tag: noindexを付ける。
    previewUrls: true,
    // 順番待ちのページが残っていれば、15分ごとに翻訳のワークフローを起動する。GitHub Actionsの定期実行は
    // 混んでいると何時間も遅れるため、こちらでも起こす。起動の失敗の理由を読めるよう、ログを残す。
    // Cron Triggerは本番にしか効かないので、プレビューの設定には入れない。
    ...(isPreview ? {} : { triggers: [triggers.scheduled({ schedule: "*/15 * * * *" })] }),
    observability: { enabled: true, logs: { enabled: true } },
    assets: {},
    env: {
      ASSETS: bindings.assets(),
      // 名前でデータベースを引く。無ければデプロイ時に作られる。
      // プレビューは、どのブランチも同じプレビュー用のデータベースを使う。本番の順番待ちの列には触れない。
      DB: bindings.d1({ name: isPreview ? "ja-dev-docs-preview" : "ja-dev-docs" }),
      // 同じIPからのリクエストは、1分に5回まで。
      REQUEST_LIMITER: bindings.rateLimit({ namespace: isPreview ? "1002" : "1001", simple: { limit: 5, period: 60 } }),
      // GitHub Actionsのワークフローを起動する先。
      GITHUB_REPO: bindings.text("kkun84/ja-dev-docs"),
      GITHUB_WORKFLOW: bindings.text("translate.yml"),
      GITHUB_REF: bindings.text("main"),
      // 本物のサイトキーは本番のホスト名にしか使えないので、プレビューではテスト用のキーにする。
      TURNSTILE_SITE_KEY: bindings.text(
        isPreview ? TURNSTILE_TEST_SITE_KEY : (process.env["TURNSTILE_SITE_KEY"] ?? TURNSTILE_TEST_SITE_KEY)
      ),
      // シークレット(scripts/deploy.shがGitHubのシークレットから登録する):
      // Turnstileの秘密鍵。プレビューには、scripts/deploy-preview.shがテスト用の鍵を登録する。
      TURNSTILE_SECRET: bindings.secret(),
      // このリポジトリのActions: writeだけを持つfine-grained token。
      // プレビューには登録しない。プレビューからの翻訳リクエストは、ワークフローを起動できずに断られる。
      GITHUB_DISPATCH_TOKEN: bindings.secret()
    }
  })
})

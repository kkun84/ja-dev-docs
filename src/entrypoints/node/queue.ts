import { Effect, Layer } from "effect"
import { requestQueueLayer } from "../../layers/d1/queue.ts"
import { d1RestClient } from "../../layers/http/d1-rest.ts"
import { unavailableRequestQueueLayer } from "../../layers/shared/call-budget.ts"
import type { RequestQueue } from "../../services/ports.ts"

/** D1のデータベースの名前。`cloudflare.config.ts`の定義に合わせる。 */
const DATABASE = "ja-dev-docs"

/**
 * GitHub Actionsから使う順番待ちの列。CloudflareのREST APIでD1を読み書きする。
 *
 * Cloudflareの認証が無ければ、使おうとすると失敗する列を渡す。Cloudflareの準備の前でも、URLを指定した翻訳は動かせる。
 */
export const queueLayer = (environment: NodeJS.ProcessEnv): Layer.Layer<RequestQueue> => {
  const apiToken = environment["CLOUDFLARE_API_TOKEN"] ?? ""
  const accountId = environment["CLOUDFLARE_ACCOUNT_ID"] ?? ""

  return apiToken !== "" && accountId !== ""
    ? Layer.unwrap(d1RestClient({ fetch, accountId, apiToken, database: DATABASE }).pipe(Effect.map(requestQueueLayer)))
    : unavailableRequestQueueLayer
}

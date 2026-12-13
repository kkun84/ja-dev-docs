// 原文のサイトのフィードに載った新しいページのうち、まだ訳も列の行も無いものを、翻訳リクエストの列に入れる。
// 1時間ごとのワークフロー(.github/workflows/new-pages.yml)が動かし、列は翻訳のワークフローが処理する。
//
//   node src/entrypoints/node/new-pages.ts
//
// 必要な環境変数: CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID
import { Effect, Layer } from "effect"
import { sourceFeedsLayer } from "../../layers/http/source-feeds.ts"
import { enqueueNewPages } from "../../services/new-pages.ts"
import { queueLayer } from "./queue.ts"
import { runMain, storeLayer } from "./runtime.ts"

const environment = process.env

const layer = Layer.mergeAll(sourceFeedsLayer(fetch), storeLayer, queueLayer(environment))

const program = enqueueNewPages().pipe(
  Effect.flatMap((added) => Effect.logInfo(added.length === 0 ? "no new pages" : `added: ${added.join(" ")}`))
)

runMain(program.pipe(Effect.provide(layer)))

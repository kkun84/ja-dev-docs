// 訳したページが載る、原文のサイトのナビゲーションを取り込み、content/_nav/に書く。翻訳のジョブも同じことをする。
//
//   node src/entrypoints/node/nav.ts
//
// 任意の環境変数: GITHUB_TOKEN
import { Effect, Layer } from "effect"
import { sourceRepositoryLayer } from "../../layers/http/source-repository.ts"
import { refreshNavs } from "../../services/nav.ts"
import { runMain, storeLayer } from "./runtime.ts"

const layer = Layer.mergeAll(sourceRepositoryLayer({ fetch, githubToken: process.env["GITHUB_TOKEN"] }), storeLayer)

runMain(
  refreshNavs().pipe(
    Effect.tap((names) => Effect.logInfo(`navigation: ${names.join(", ")}`)),
    Effect.asVoid,
    Effect.provide(layer)
  )
)

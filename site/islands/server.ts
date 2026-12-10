// サーバーで島を描画する。島が使うサービスは、サーバーではCommandもマウントも動かないので、何もしない実装を渡す。
import { Effect, Layer } from "effect"
import { HtmlServer } from "effect/ui/html"
import { ModelPreference, ModelSwitch } from "./model-switch.ts"
import { Search, SiteIndex } from "./search.ts"

/** ページに埋め込む島。HTMLと、ブラウザで引き継ぐための描画の状態。 */
export interface Island {
  readonly html: string
  readonly state: string
}

const serverLayer = Layer.mergeAll(
  Layer.succeed(ModelPreference, { saved: Effect.succeedNone, show: () => Effect.void }),
  Layer.succeed(SiteIndex, { search: () => Effect.succeed([]) })
)

const OPTIONS = { includeProps: true, static: true } as const

const islandOf = (rendered: { readonly html: string; readonly state: Parameters<typeof HtmlServer.serializeState>[0] }): Island => ({
  html: rendered.html,
  state: HtmlServer.serializeState(rendered.state)
})

/** ヘッダーの検索欄。 */
export const renderSearch = HtmlServer.renderToHtml(Search, {}, { ...OPTIONS, key: "search" }).pipe(
  Effect.map(islandOf),
  Effect.provide(serverLayer)
)

/** 訳のモデルの切り替え。 */
export const renderModelSwitch = (models: ReadonlyArray<{ readonly model: string; readonly label: string }>) =>
  HtmlServer.renderToHtml(ModelSwitch, { models }, { ...OPTIONS, key: "model-switch" }).pipe(
    Effect.map(islandOf),
    Effect.provide(serverLayer)
  )

// サーバーで島を描画する。島が使うサービスは、サーバーではCommandもマウントも動かないので、何もしない実装を渡す。
import { Effect, Layer, Schema, Stream } from "effect"
import { HtmlServer } from "effect/ui/html"
import { CodeClipboard, CopyButton } from "./copy.ts"
import { Keybinding, ReaderOs } from "./keybinding.ts"
import { ModelPreference, ModelSwitch } from "./model-switch.ts"
import { Picker, PickerPreference } from "./picker.ts"
import { Search, SiteIndex } from "./search.ts"
import { TabGroups, Tabs } from "./tabs.ts"

/** ページに埋め込む島。HTMLと、ブラウザで引き継ぐための描画の状態。 */
export interface Island {
  readonly html: string
  readonly state: string
}

const serverLayer = Layer.mergeAll(
  Layer.succeed(ModelPreference, { saved: Effect.succeedNone, show: () => Effect.void }),
  Layer.succeed(SiteIndex, { search: () => Effect.succeed([]) }),
  Layer.succeed(PickerPreference, {
    read: () => Effect.succeed({ query: undefined, cookie: undefined, os: "other" }),
    show: () => Effect.void
  }),
  Layer.succeed(TabGroups, {
    read: () => Effect.succeed({ query: undefined, cookie: undefined }),
    select: () => Effect.void,
    changes: () => Stream.empty
  }),
  Layer.succeed(ReaderOs, { keyOs: Effect.succeedNone }),
  Layer.succeed(CodeClipboard, { copy: () => Effect.succeed(false) })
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

type Rendered = Parameters<typeof islandOf>[0]

// 島の描画を、サーバーの層を渡して仕上げる。形の合わない値で描けなければ`undefined`。
const finish = <E>(effect: Effect.Effect<Rendered, E, Layer.Success<typeof serverLayer>>): Effect.Effect<Island | undefined> =>
  effect.pipe(
    Effect.map(islandOf),
    Effect.provide(serverLayer),
    Effect.orElseSucceed(() => undefined)
  )

/** 本文の島を描画する。部品が島の場所に書いた値(props)をdecodeして使う。知らない島の名前や、形の合わない値なら`undefined`。 */
export const renderIsland = (name: string, props: unknown, key: string): Effect.Effect<Island | undefined> => {
  const options = { ...OPTIONS, key }
  switch (name) {
    case "picker":
      return finish(
        Schema.decodeUnknownEffect(Picker.props)(props).pipe(Effect.flatMap((decoded) => HtmlServer.renderToHtml(Picker, decoded, options)))
      )
    case "tabs":
      return finish(
        Schema.decodeUnknownEffect(Tabs.props)(props).pipe(Effect.flatMap((decoded) => HtmlServer.renderToHtml(Tabs, decoded, options)))
      )
    case "keybinding":
      return finish(
        Schema.decodeUnknownEffect(Keybinding.props)(props).pipe(
          Effect.flatMap((decoded) => HtmlServer.renderToHtml(Keybinding, decoded, options))
        )
      )
    case "copy":
      return finish(
        Schema.decodeUnknownEffect(CopyButton.props)(props).pipe(
          Effect.flatMap((decoded) => HtmlServer.renderToHtml(CopyButton, decoded, options))
        )
      )
    default:
      return Effect.undefined
  }
}

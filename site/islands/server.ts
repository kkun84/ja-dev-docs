// サーバーで島を描画する。島が使うサービスは、サーバーではCommandもマウントも動かないので、何もしない実装を渡す。
import { Data, Effect, Layer, Schema, Stream } from "effect"
import { HtmlServer } from "effect/ui/html"
import { CodeClipboard, CopyButton, Keybinding, Picker, PickerPreference, ReaderOs, TabGroups, Tabs } from "./body.ts"
import { ModelPreference, ModelSwitch } from "./model-switch.ts"
import { PageOpener, Search, SiteIndex } from "./search.ts"

/** ページに埋め込む島。HTMLと、ブラウザで引き継ぐための描画の状態。 */
export interface Island {
  readonly html: string
  readonly state: string
}

const serverLayer = Layer.mergeAll(
  Layer.succeed(ModelPreference, { saved: Effect.succeedNone, show: () => Effect.void }),
  Layer.succeed(SiteIndex, { search: () => Effect.succeed([]) }),
  Layer.succeed(PageOpener, { open: () => Effect.void }),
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

/** 訳のモデルの切り替え。 */
export const renderModelSwitch = (models: ReadonlyArray<{ readonly model: string; readonly label: string }>) =>
  HtmlServer.renderToHtml(ModelSwitch, { models }, { ...OPTIONS, key: "model-switch" }).pipe(
    Effect.map(islandOf),
    Effect.provide(serverLayer)
  )

type Rendered = Parameters<typeof islandOf>[0]

/** 本文の島を描けなかった。島の場所は画面の部品が置くので、描けないのは部品の誤り。 */
export class IslandRenderError extends Data.TaggedError("IslandRenderError")<{ readonly island: string; readonly cause: unknown }> {}

// 島の描画を、サーバーの層を渡して仕上げる。
const finish = <E>(name: string, effect: Effect.Effect<Rendered, E, Layer.Success<typeof serverLayer>>) =>
  effect.pipe(
    Effect.map(islandOf),
    Effect.provide(serverLayer),
    Effect.mapError((cause) => new IslandRenderError({ island: name, cause }))
  )

/** 本文の島を描画する。部品が島の場所にJSONで書いた値(props)をdecodeして使う。 */
export const renderIsland = (name: string, props: string, key: string): Effect.Effect<Island, IslandRenderError> => {
  const options = { ...OPTIONS, key }

  switch (name) {
    case "picker":
      return finish(
        name,
        Schema.decodeEffect(Schema.fromJsonString(Picker.props))(props).pipe(
          Effect.flatMap((decoded) => HtmlServer.renderToHtml(Picker, decoded, options))
        )
      )
    case "tabs":
      return finish(
        name,
        Schema.decodeEffect(Schema.fromJsonString(Tabs.props))(props).pipe(
          Effect.flatMap((decoded) => HtmlServer.renderToHtml(Tabs, decoded, options))
        )
      )
    case "keybinding":
      return finish(
        name,
        Schema.decodeEffect(Schema.fromJsonString(Keybinding.props))(props).pipe(
          Effect.flatMap((decoded) => HtmlServer.renderToHtml(Keybinding, decoded, options))
        )
      )
    case "search":
      return finish(
        name,
        Schema.decodeEffect(Schema.fromJsonString(Search.props))(props).pipe(
          Effect.flatMap((decoded) => HtmlServer.renderToHtml(Search, decoded, options))
        )
      )
    case "copy":
      return finish(
        name,
        Schema.decodeEffect(Schema.fromJsonString(CopyButton.props))(props).pipe(
          Effect.flatMap((decoded) => HtmlServer.renderToHtml(CopyButton, decoded, options))
        )
      )
    default:
      return Effect.fail(new IslandRenderError({ island: name, cause: "知らない島" }))
  }
}

// 訳したモデルの切り替え。読者が選んだモデルを覚え、どのページでも同じモデルの訳を先に見せる。
import { Context, Effect, Option, Schema } from "effect"
import { Command, Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

/** 選んだモデルを覚え、本文の訳を入れ替える。本文は島の外にあるので、このサービスを通して触る。 */
export class ModelPreference extends Context.Service<
  ModelPreference,
  {
    /** 前に選んだモデル。 */
    readonly saved: Effect.Effect<Option.Option<string>>
    /** そのモデルの訳を見せる。`remember`なら選択を覚える。 */
    readonly show: (model: string, remember: boolean) => Effect.Effect<void>
  }
>()("ja-dev-docs/ModelPreference") {}

const ModelSwitchMessage = UiSchema.TaggedEnum({
  ChangedModel: { model: Schema.String },
  RestoredModel: { model: Schema.String },
  ShowedModel: {}
})

class ShowModel extends Command.Service<ShowModel>()("site/ShowModel", {
  args: { model: Schema.String, remember: Schema.Boolean },
  success: ModelSwitchMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const preference = yield* ModelPreference

      return ({ model, remember }) => preference.show(model, remember).pipe(Effect.as(ModelSwitchMessage.ShowedModel()))
    })
  )
}

/** 前に選んだモデルを読む。選んだことが無ければ空文字列。 */
export const RestoreModel = Mount.make("RestoreModel", {}, (_node: HTMLSelectElement) =>
  ModelPreference.use((preference) => preference.saved).pipe(Effect.map(Option.getOrElse(() => "")))
)

const ModelOption = Schema.Struct({ model: Schema.String, label: Schema.String })

const ModelSwitchNoDeps = Html.component({
  name: "ModelSwitch",
  props: Schema.Struct({ models: Schema.Array(ModelOption) }),
  model: Schema.Struct({ selected: Schema.String }),
  message: ModelSwitchMessage
}).make({
  init: ($) => ({ selected: $.props.models[0]?.model ?? "" }),
  update: {
    ChangedModel: ($, { model }) => $.evolve({ selected: model }).run(ShowModel.make({ model, remember: true })),
    // 前に選んだモデルの訳がこのページに無ければ、既定の訳のままにする。
    RestoredModel: ($, { model }) =>
      model !== $.model.selected && $.props.models.some((option) => option.model === model)
        ? $.evolve({ selected: model }).run(ShowModel.make({ model, remember: false }))
        : $.model,
    ShowedModel: ($) => $.model
  },
  view: (h, model) =>
    h.label.class("model-switch").children(
      h.span.children("読む訳を選ぶ"),
      h.select
        .value(model.selected)
        .on("change", ({ value }) => ModelSwitchMessage.ChangedModel({ model: value }))
        .onMount(RestoreModel().pipe(Mount.map((saved) => ModelSwitchMessage.RestoredModel({ model: saved }))))
        .children(h.props.models.map((option) => h.option.key(option.model).attr("value", option.model).children(option.label)))
    )
})

export const ModelSwitch = ModelSwitchNoDeps.pipe(Component.provide(ShowModel.layer))

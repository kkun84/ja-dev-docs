// GitHub Docsのプラットフォームとツールの切り替え。原文のサイトと同じく、記事の上にタブを並べ、選んだもの以外の本文を隠す。
// 選ぶとcookieに覚え、URLのクエリ(`?platform=`、`?tool=`)を書き換える。開いたときの選び方はsrc/core/preference.tsにある。
import { Context, Effect, Schema } from "effect"
import { Command, Component, Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { display } from "../../src/entrypoints/site/display.ts"

const ScopeSchema = Schema.Literals(["platform", "tool"])

/** 開いたときに読む、読者の側の値。 */
const SignalsSchema = Schema.Struct({
  query: Schema.UndefinedOr(Schema.String),
  cookie: Schema.UndefinedOr(Schema.String),
  /** 原文のサイトの`parseUserAgent`の規則で読んだOS。 */
  os: Schema.String
})

type PickerSignals = typeof SignalsSchema.Type

/** URL、cookie、UAを読み、本文の表示を切り替える。本文は島の外にあるので、このサービスを通して触る。 */
export class PickerPreference extends Context.Service<
  PickerPreference,
  {
    readonly read: (scope: typeof ScopeSchema.Type) => Effect.Effect<PickerSignals>
    /** その値の本文だけを見せる。`remember`なら、cookieとURLのクエリに書く。 */
    readonly show: (scope: typeof ScopeSchema.Type, value: string, remember: boolean) => Effect.Effect<void>
  }
>()("ja-dev-docs/PickerPreference") {}

const PickerMessage = UiSchema.TaggedEnum({
  ReadSignals: { signals: SignalsSchema },
  ChoseValue: { value: Schema.String },
  ShowedValue: {}
})

class ShowValue extends Command.Service<ShowValue>()("site/ShowPickerValue", {
  args: { scope: ScopeSchema, value: Schema.String, remember: Schema.Boolean },
  success: PickerMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const preference = yield* PickerPreference

      return ({ scope, value, remember }) => preference.show(scope, value, remember).pipe(Effect.as(PickerMessage.ShowedValue()))
    })
  )
}

/** 開いたときに、読者の側の値を読む。 */
export const ReadPicker = Mount.make("ReadPicker", { args: { scope: ScopeSchema } }, (_node: HTMLElement, { scope }) =>
  PickerPreference.use((preference) => preference.read(scope))
)

const ChoiceSchema = Schema.Struct({ value: Schema.String, label: Schema.String })

const PickerProps = Schema.Struct({
  scope: ScopeSchema,
  choices: Schema.Array(ChoiceSchema),
  /** 前付けの`defaultPlatform`か`defaultTool`。 */
  defaultValue: Schema.optional(Schema.String)
})

const NAV_LABELS = { platform: "プラットフォーム", tool: "ツール" } as const

const PickerNoDeps = Html.component({
  name: "Picker",
  props: PickerProps,
  // 原文のサイトと同じく、選ぶまでは何も選んでいない(本文はすべて見える)。
  model: Schema.Struct({ selected: Schema.String }),
  message: PickerMessage
}).make({
  init: () => ({ selected: "" }),
  update: {
    ReadSignals: ($, { signals }) => {
      const { scope, choices, defaultValue } = $.props

      const value =
        scope === "platform"
          ? display.choosePlatform(choices, { ...signals, defaultValue })
          : display.chooseTool(choices, { ...signals, defaultValue })

      return $.evolve({ selected: value }).run(ShowValue.make({ scope, value, remember: false }))
    },
    ChoseValue: ($, { value }) => $.evolve({ selected: value }).run(ShowValue.make({ scope: $.props.scope, value, remember: true })),
    ShowedValue: ($) => $.model
  },
  view: (h, model) =>
    h.div
      .class("picker")
      .attr("data-testid", `${h.props.scope}-picker`)
      .onMount(ReadPicker({ scope: h.props.scope }).pipe(Mount.map((signals) => PickerMessage.ReadSignals({ signals }))))
      .children(
        h.nav.attr("aria-label", NAV_LABELS[h.props.scope]).children(
          h.ul.children(
            h.props.choices.map((choice) =>
              h.li.key(choice.value).children(
                h.a
                  .attr(`data-${h.props.scope}`, choice.value)
                  .attr("href", `?${h.props.scope}=${encodeURIComponent(choice.value)}`)
                  .attr("aria-current", choice.value === model.selected ? "page" : undefined)
                  // 新しいタブで開く操作は、ブラウザとリンクに任せる。
                  .on(
                    "click",
                    ({ meta, ctrl, shift, alt }) =>
                      meta || ctrl || shift || alt ? undefined : PickerMessage.ChoseValue({ value: choice.value }),
                    {
                      preventDefault: true
                    }
                  )
                  .children(choice.label)
              )
            )
          )
        )
      )
})

export const Picker = PickerNoDeps.pipe(Component.provide(ShowValue.layer))

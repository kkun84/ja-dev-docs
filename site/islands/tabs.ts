// 本文のタブ。VS Codeの`{% tabs %}`(docs-switcher)と、GitHub Docsのコードのタブ(ghd-codetabs)。
// 同じ組のタブは、ページの中で一緒に切り替わる。タブの中身は島の外の本文にあるので、サービスを通して見せ方を変える。
import { Context, Effect, Schema, Stream } from "effect"
import { Command, Component, Mount, Subscription, UiSchema } from "effect/ui"
import { Html, HtmlCommand } from "effect/ui/html"
import { display } from "../../src/entrypoints/site/display.ts"

const SignalsSchema = Schema.Struct({
  /** URLのクエリかハッシュが指すタブ。 */
  query: Schema.UndefinedOr(Schema.String),
  /** 前に選んで覚えたタブ。 */
  cookie: Schema.UndefinedOr(Schema.String)
})

type TabSignals = typeof SignalsSchema.Type

/**
 * タブの組の、読者の側の値と本文。`group`はVS Codeなら`switcher:ID`、GitHub Docsのコードのタブなら`codetabs`。
 */
export class TabGroups extends Context.Service<
  TabGroups,
  {
    readonly read: (group: string) => Effect.Effect<TabSignals>
    /** 組のすべての本文で、そのタブを見せる。`remember`なら覚える。同じ組のタブの島に伝える。 */
    readonly select: (group: string, value: string, remember: boolean) => Effect.Effect<void>
    /** 組で選ばれたタブ。ほかの島で選ばれたときや、URLのハッシュが変わったときに流れる。 */
    readonly changes: (group: string) => Stream.Stream<string>
  }
>()("ja-dev-docs/TabGroups") {}

const TabsMessage = UiSchema.TaggedEnum({
  ReadSignals: { signals: SignalsSchema },
  ChoseTab: { value: Schema.String },
  MovedTab: { value: Schema.String },
  SyncedTab: { value: Schema.String },
  Selected: {},
  Focused: {}
})

class SelectTab extends Command.Service<SelectTab>()("site/SelectTab", {
  args: { group: Schema.String, value: Schema.String, remember: Schema.Boolean },
  success: TabsMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const groups = yield* TabGroups

      return ({ group, value, remember }) => groups.select(group, value, remember).pipe(Effect.as(TabsMessage.Selected()))
    })
  )
}

/** 開いたときに、読者の側の値を読む。 */
export const ReadTabs = Mount.make("ReadTabs", { args: { group: Schema.String } }, (_node: HTMLElement, { group }) =>
  TabGroups.use((groups) => groups.read(group))
)

const TabSchema = Schema.Struct({
  value: Schema.String,
  label: Schema.String,
  /** タブの要素のID。 */
  id: Schema.String,
  /** タブが見せる本文の要素のID。 */
  panel: Schema.String
})

const TabsProps = Schema.Struct({
  group: Schema.String,
  /** `vscode`はVS Codeのサイトのタブ(button)、`github`はGitHub Docsのタブ(リンク)。 */
  look: Schema.Literals(["vscode", "github"]),
  tabs: Schema.Array(TabSchema)
})

const Tab = Html.ref("Tab", "button")

const MOVES: ReadonlyMap<string, (index: number, count: number) => number> = new Map([
  ["ArrowLeft", (index: number, count: number) => (index - 1 + count) % count],
  ["ArrowRight", (index: number, count: number) => (index + 1) % count],
  ["Home", () => 0],
  ["End", (_index: number, count: number) => count - 1]
])

const TabsNoDeps = Html.component({
  name: "Tabs",
  props: TabsProps,
  // 原文のサイトと同じく、開いた時点では先頭のタブを見せる。
  model: Schema.Struct({ selected: Schema.String }),
  message: TabsMessage
}).make({
  init: ($) => ({ selected: $.props.tabs[0]?.value ?? "" }),
  update: {
    ReadSignals: ($, { signals }) => {
      const value = display.chooseTab($.props.tabs, signals)

      return $.evolve({ selected: value }).run(SelectTab.make({ group: $.props.group, value, remember: false }))
    },
    ChoseTab: ($, { value }) => $.evolve({ selected: value }).run(SelectTab.make({ group: $.props.group, value, remember: true })),
    MovedTab: ($, { value }) =>
      $.evolve({ selected: value })
        .run(SelectTab.make({ group: $.props.group, value, remember: true }))
        .run(HtmlCommand.focus(Tab.at(value), () => TabsMessage.Focused())),
    SyncedTab: ($, { value }) => ($.props.tabs.some((tab) => tab.value === value) ? $.evolve({ selected: value }) : $.model),
    Selected: ($) => $.model,
    Focused: ($) => $.model
  },
  subscriptions: ($) => [
    Subscription.make("group", $.props.group, (group) =>
      Stream.unwrap(TabGroups.use((groups) => Effect.succeed(groups.changes(group)))).pipe(
        Stream.map((value) => TabsMessage.SyncedTab({ value }))
      )
    )
  ],
  view: (h, model) => {
    const { tabs, look, group } = h.props
    const read = ReadTabs({ group }).pipe(Mount.map((signals) => TabsMessage.ReadSignals({ signals })))

    const moved = ({ key }: { readonly key: string }) => {
      const move = MOVES.get(key)
      const index = tabs.findIndex((tab) => tab.value === model.selected)
      const next = move === undefined ? undefined : tabs[move(index, tabs.length)]

      return next === undefined ? undefined : TabsMessage.MovedTab({ value: next.value })
    }

    return look === "vscode"
      ? h.div
          .class("docs-switcher-tabs")
          .attr("role", "tablist")
          .attr("aria-label", "表示の切り替え")
          .onMount(read)
          .children(
            tabs.map((tab) => {
              const selected = tab.value === model.selected

              return h.button
                .key(tab.value)
                .ref(Tab.at(tab.value))
                .attr("type", "button")
                .attr("role", "tab")
                .attr("id", tab.id)
                .class("docs-switcher-tab")
                .attr("aria-controls", tab.panel)
                .attr("aria-selected", selected ? "true" : "false")
                .attr("tabindex", selected ? "0" : "-1")
                .attr("data-tab-value", tab.value)
                .on("click", () => TabsMessage.ChoseTab({ value: tab.value }))
                .on("keydown", moved, { preventDefault: true })
                .children(tab.label)
            })
          )
      : h.div
          .class("ghd-codetabs-nav")
          .onMount(read)
          .children(
            h.nav.attr("aria-label", "コードの言語").children(
              h.ul.children(
                tabs.map((tab) =>
                  h.li.key(tab.value).children(
                    h.a
                      .attr("href", `#${tab.value}`)
                      .attr("id", tab.id)
                      .attr("aria-current", tab.value === model.selected ? "page" : undefined)
                      .on("click", () => TabsMessage.ChoseTab({ value: tab.value }), { preventDefault: true })
                      .children(tab.label)
                  )
                )
              )
            )
          )
  }
})

export const Tabs = TabsNoDeps.pipe(Component.provide(SelectTab.layer))

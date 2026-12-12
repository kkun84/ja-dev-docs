// VS Codeのキー割り当て。原文のサイトと同じく、JavaScriptが無ければmacOS、Windows、Linuxのキーを並べ、
// 動けば読者のOSのキーだけを出して、ほかのOSのキーを`title`にする。
import { Context, Effect, Option, Schema } from "effect"
import { Mount, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { display, type KeybindingOs as KeyOs } from "../../src/entrypoints/site/display.ts"

const OsSchema = Schema.Literals(["osx", "win", "linux", ""])

/** 読者のOS。 */
export class ReaderOs extends Context.Service<ReaderOs, { readonly keyOs: Effect.Effect<Option.Option<KeyOs>> }>()(
  "ja-dev-docs/ReaderOs"
) {}

/** 開いたときに、読者のOSを読む。分からなければ空文字列。 */
export const ReadOs = Mount.make("ReadOs", {}, (_node: HTMLElement) =>
  ReaderOs.use((reader) => reader.keyOs).pipe(Effect.map(Option.getOrElse((): KeyOs | "" => "")))
)

const KeybindingMessage = UiSchema.TaggedEnum({ ReadOs: { os: OsSchema } })

export const Keybinding = Html.component({
  name: "Keybinding",
  props: Schema.Struct({ command: Schema.String, osx: Schema.String, win: Schema.String, linux: Schema.String }),
  model: Schema.Struct({ os: OsSchema }),
  message: KeybindingMessage
}).make({
  init: () => ({ os: "" as const }),
  update: ($, { os }) => $.evolve({ os }),
  view: (h, model) => {
    const keys = h.props

    if (model.os === "") {
      return h.span
        .class("dynamic-keybinding")
        .attr("data-command", keys.command)
        .onMount(ReadOs().pipe(Mount.map((os) => KeybindingMessage.ReadOs({ os }))))
        .children(
          h.span.class("keybinding").children(keys.osx),
          " (Windows ",
          h.span.class("keybinding").children(keys.win),
          ", Linux ",
          h.span.class("keybinding").children(keys.linux),
          ")"
        )
    }

    const { text, title } = display.keyFor(model.os, keys)

    return h.span
      .class(`dynamic-keybinding keybinding ${model.os}`)
      .attr("data-command", keys.command)
      .attr("title", title === "" ? undefined : title)
      .children(text)
  }
})

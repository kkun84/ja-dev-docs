// コードブロックのコピーのボタン。原文のサイトと同じく、押すとコードをクリップボードに入れ、しばらく「コピーしました」にする。
import { Context, Effect, Layer, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

/** コードブロックの中身をクリップボードに入れる。`block`は、コードブロックの`data-code-block`の値。 */
export class CodeClipboard extends Context.Service<CodeClipboard, { readonly copy: (block: string) => Effect.Effect<boolean> }>()(
  "ja-dev-docs/CodeClipboard"
) {}

const CopyMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CopiedCode: { ok: Schema.Boolean },
  ElapsedTime: {}
})

/** 「コピーしました」を元に戻すまでの時間。原文のサイトと同じ。 */
const RESET_AFTER = "1 second"

class CopyCode extends Command.Service<CopyCode>()("site/CopyCode", {
  args: { block: Schema.String },
  success: CopyMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const clipboard = yield* CodeClipboard

      return ({ block }) => clipboard.copy(block).pipe(Effect.map((ok) => CopyMessage.CopiedCode({ ok })))
    })
  )
}

class WaitReset extends Command.Service<WaitReset>()("site/WaitCopyReset", { args: {}, success: CopyMessage }) {
  static readonly layer = this.toLayer(() => Effect.sleep(RESET_AFTER).pipe(Effect.as(CopyMessage.ElapsedTime())))
}

const Status = Schema.Literals(["idle", "copied", "failed"])

const LABELS = {
  copied: "コピーしました",
  failed: "コピーできませんでした。コードを選んでコピーしてください"
} as const

const CopyButtonNoDeps = Html.component({
  name: "CopyButton",
  props: Schema.Struct({
    block: Schema.String,
    /** コードの言語の名前。空ならボタンの名前に入れない。 */
    language: Schema.String,
    /** `vscode`はVS Codeのサイトのボタン(codicon)、`github`はGitHub Docsのボタン。 */
    look: Schema.Literals(["vscode", "github"])
  }),
  model: Schema.Struct({ status: Status }),
  message: CopyMessage
}).make({
  init: () => ({ status: "idle" as const }),
  update: {
    ClickedCopy: ($) => $.run(CopyCode.make({ block: $.props.block })),
    CopiedCode: ($, { ok }) => $.evolve({ status: ok ? "copied" : "failed" }).run(WaitReset.make({})),
    ElapsedTime: ($) => $.evolve({ status: "idle" })
  },
  view: (h, model) => {
    const { language, look } = h.props

    const label =
      model.status === "idle" ? `${language === "" ? "コード" : `${language}のコード`}をクリップボードにコピー` : LABELS[model.status]

    const button = h.button.attr("type", "button").attr("aria-label", label).attr("title", label).on("click", CopyMessage.ClickedCopy())

    return look === "vscode"
      ? button
          .class("code-block-copy-btn")
          .children(h.span.class(`codicon codicon-${model.status === "copied" ? "check" : "copy"}`).attr("aria-hidden", "true"))
      : button.class("js-btn-copy").children(model.status === "copied" ? "コピーしました" : "コピー")
  }
})

export const CopyButton = CopyButtonNoDeps.pipe(Component.provide(Layer.mergeAll(CopyCode.layer, WaitReset.layer)))

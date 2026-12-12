import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Ref } from "effect"
import { TestClock } from "effect/testing"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { CodeClipboard, CopyButton } from "./copy.ts"

const button = Locator.tag("button")

const play = (look: "vscode" | "github", ok: boolean) =>
  Effect.gen(function* () {
    const copied = yield* Ref.make<ReadonlyArray<string>>([])
    const clipboard = Layer.succeed(CodeClipboard, { copy: (block) => Ref.update(copied, (all) => [...all, block]).pipe(Effect.as(ok)) })

    const view = yield* HtmlPlay.make(CopyButton, { block: "v0-code-3", language: "Bash", look }).pipe(
      Effect.provide(Layer.mergeAll(clipboard, TestHost.layer()))
    )

    return { view, copied: Ref.get(copied) }
  })

describe("CopyButton", () => {
  it.effect("押すとそのコードブロックをコピーし、しばらくしてから元に戻す", () =>
    Effect.gen(function* () {
      const { view, copied } = yield* play("github", true)
      yield* view.expect(button).toHaveAttribute("aria-label", "Bashのコードをクリップボードにコピー")

      yield* view.click(button)

      expect(yield* copied).toStrictEqual(["v0-code-3"])
      yield* view.expect(button).toHaveText("コピーしました")
      yield* TestClock.adjust("1 second")
      yield* view.expect(button).toHaveText("コピー")
    }).pipe(Effect.scoped)
  )

  it.effect("VS Codeのボタンはcodiconで、コピーできなければそう伝える", () =>
    Effect.gen(function* () {
      const { view } = yield* play("vscode", false)
      yield* view.expect(Locator.className("codicon-copy")).toExist()

      yield* view.click(button)

      yield* view.expect(button).toHaveAttribute("aria-label", "コピーできませんでした。コードを選んでコピーしてください")
    }).pipe(Effect.scoped)
  )

  it.effect("VS Codeのボタンは、コピーすると印をcheckにする", () =>
    Effect.gen(function* () {
      const { view } = yield* play("vscode", true)

      yield* view.click(button)

      yield* view.expect(Locator.className("codicon-check")).toExist()
    }).pipe(Effect.scoped)
  )
})

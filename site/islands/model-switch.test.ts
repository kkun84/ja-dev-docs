import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Ref } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { ModelPreference, ModelSwitch, RestoreModel } from "./model-switch.ts"

const models = [
  { model: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash-Lite" },
  { model: "gpt-oss-120b", label: "gpt-oss-120b" }
]

const select = Locator.tag("select")

// テストのホストは、マウントの中身(保存領域を読むこと)を動かさない。読んだ結果はテストが`mounted`で渡す。
const play = () =>
  Effect.gen(function* () {
    const shown = yield* Ref.make<ReadonlyArray<{ readonly model: string; readonly remember: boolean }>>([])

    const preference = Layer.succeed(ModelPreference, {
      saved: Effect.succeedNone,
      show: (model, remember) => Ref.update(shown, (all) => [...all, { model, remember }])
    })

    const view = yield* HtmlPlay.make(ModelSwitch, { models }).pipe(Effect.provide(Layer.mergeAll(preference, TestHost.layer())))

    return { view, shown: Ref.get(shown) }
  })

describe("ModelSwitch", () => {
  it.effect("選んだモデルの訳を見せ、選択を覚える", () =>
    Effect.gen(function* () {
      const { view, shown } = yield* play()

      yield* view.change(select, "gpt-oss-120b")

      yield* view.expect(select).toHaveValue("gpt-oss-120b")
      expect(yield* shown).toStrictEqual([{ model: "gpt-oss-120b", remember: true }])
    }).pipe(Effect.scoped)
  )

  it.effect("前に選んだモデルの訳がこのページにあれば、開いたときにその訳を見せる。選び直したことにはしない", () =>
    Effect.gen(function* () {
      const { view, shown } = yield* play()

      yield* view.mounted(RestoreModel, "gpt-oss-120b")

      yield* view.expect(select).toHaveValue("gpt-oss-120b")
      expect(yield* shown).toStrictEqual([{ model: "gpt-oss-120b", remember: false }])
    }).pipe(Effect.scoped)
  )

  it.effect("前に選んだモデルの訳がこのページに無ければ、既定の訳のままにする", () =>
    Effect.gen(function* () {
      const { view, shown } = yield* play()

      yield* view.mounted(RestoreModel, "other-model")

      yield* view.expect(select).toHaveValue("gemini-3.5-flash-lite")
      expect(yield* shown).toStrictEqual([])
    }).pipe(Effect.scoped)
  )
})

import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Ref } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Picker, PickerPreference, ReadPicker } from "./picker.ts"

const platforms = [
  { value: "mac", label: "Mac" },
  { value: "windows", label: "Windows" },
  { value: "linux", label: "Linux" }
]

const tools = [
  { value: "cli", label: "GitHub CLI" },
  { value: "webui", label: "Web browser" }
]

const nothing = { query: undefined, cookie: undefined, os: "other" }
const current = Locator.attr("aria-current", "page")

type Shown = ReadonlyArray<{ readonly scope: string; readonly value: string; readonly remember: boolean }>

interface Props {
  readonly scope: "platform" | "tool"
  readonly choices: ReadonlyArray<{ readonly value: string; readonly label: string }>
  readonly defaultValue: string | undefined
}

const play = (props: Props) =>
  Effect.gen(function* () {
    const shown = yield* Ref.make<Shown>([])

    const preference = Layer.succeed(PickerPreference, {
      read: () => Effect.succeed(nothing),
      show: (scope, value, remember) => Ref.update(shown, (all) => [...all, { scope, value, remember }])
    })

    const view = yield* HtmlPlay.make(Picker, props).pipe(Effect.provide(Layer.mergeAll(preference, TestHost.layer())))

    return { view, shown: Ref.get(shown) }
  })

describe("Picker", () => {
  it.effect("原文のサイトと同じく、プラットフォームをMac、Windows、Linuxの順に?platform=のリンクで並べる", () =>
    Effect.gen(function* () {
      const { view } = yield* play({ scope: "platform", choices: platforms, defaultValue: undefined })

      yield* view.expect(Locator.tag("a")).toHaveCount(3)
      yield* view.expect(Locator.attr("data-platform", "linux")).toHaveAttribute("href", "?platform=linux")
      yield* view.expect(Locator.tag("nav")).toHaveAttribute("aria-label", "プラットフォーム")
      // 選ぶまでは、どのタブも選ばれていない。本文はすべて見える。
      yield* view.expect(current).toHaveCount(0)
    }).pipe(Effect.scoped)
  )

  it.effect("開いたときは、クエリ、前付けの既定、cookie、OSの順に選び、覚えずに見せる", () =>
    Effect.gen(function* () {
      const { view, shown } = yield* play({ scope: "platform", choices: platforms, defaultValue: "windows" })

      yield* view.mounted(ReadPicker, { query: undefined, cookie: "linux", os: "mac" })

      yield* view.expect(current).toHaveText("Windows")
      expect(yield* shown).toStrictEqual([{ scope: "platform", value: "windows", remember: false }])
    }).pipe(Effect.scoped)
  )

  it.effect("ツールは、cookieを前付けの既定より先に見る", () =>
    Effect.gen(function* () {
      const { view, shown } = yield* play({ scope: "tool", choices: tools, defaultValue: "cli" })

      yield* view.mounted(ReadPicker, { query: undefined, cookie: "webui", os: "mac" })

      yield* view.expect(current).toHaveText("Web browser")
      expect(yield* shown).toStrictEqual([{ scope: "tool", value: "webui", remember: false }])
    }).pipe(Effect.scoped)
  )

  it.effect("タブを押すと、その本文を見せ、cookieとURLに覚える", () =>
    Effect.gen(function* () {
      const { view, shown } = yield* play({ scope: "platform", choices: platforms, defaultValue: undefined })
      yield* view.mounted(ReadPicker, nothing)

      yield* view.click("Mac")

      yield* view.expect(current).toHaveText("Mac")
      expect((yield* shown).at(-1)).toStrictEqual({ scope: "platform", value: "mac", remember: true })
    }).pipe(Effect.scoped)
  )
})

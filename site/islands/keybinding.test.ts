import { describe, it } from "@effect/vitest"
import { Effect, Layer } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Keybinding, ReadOs, ReaderOs } from "./keybinding.ts"

const keys = { command: "editor.action.copyLinesDownAction", osx: "⇧⌥↓", win: "Shift+Alt+Down", linux: "Ctrl+Shift+Alt+Down" }
const root = Locator.className("dynamic-keybinding")

const play = () =>
  HtmlPlay.make(Keybinding, keys).pipe(
    Effect.provide(Layer.mergeAll(Layer.succeed(ReaderOs, { keyOs: Effect.succeedNone }), TestHost.layer()))
  )

describe("Keybinding", () => {
  it.effect("OSが分かるまでは、原文のサイトと同じく3つのOSのキーを並べる", () =>
    Effect.gen(function* () {
      const view = yield* play()

      yield* view.expect(root).toHaveText("⇧⌥↓ (Windows Shift+Alt+Down, Linux Ctrl+Shift+Alt+Down)")
      yield* view.expect(Locator.className("keybinding")).toHaveCount(3)
      yield* view.expectMount(root, ReadOs())
    }).pipe(Effect.scoped)
  )

  it.effect("読者のOSのキーだけを出し、ほかのOSのキーをtitleにする", () =>
    Effect.gen(function* () {
      const view = yield* play()

      yield* view.mounted(ReadOs, "win")

      yield* view.expect(root).toHaveText("Shift+Alt+Down")
      yield* view.expect(root).toHaveAttribute("title", "macOS: ⇧⌥↓, Linux: Ctrl+Shift+Alt+Down")
      yield* view.expect(root).toHaveAttribute("class", "dynamic-keybinding keybinding win")
    }).pipe(Effect.scoped)
  )

  it.effect("OSが分からなければ、3つを並べたままにする", () =>
    Effect.gen(function* () {
      const view = yield* play()

      yield* view.mounted(ReadOs, "")

      yield* view.expect(Locator.className("keybinding")).toHaveCount(3)
    }).pipe(Effect.scoped)
  )
})

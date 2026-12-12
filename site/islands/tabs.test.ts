import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, PubSub, Ref, Stream } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { ReadTabs, TabGroups, Tabs } from "./tabs.ts"

const tabs = [
  { value: "chat-view", label: "Chat view", id: "v0-tab-0", panel: "v0-panel-0" },
  { value: "agents-window", label: "Agents window", id: "v0-tab-1", panel: "v0-panel-1" }
]

const selected = Locator.attr("aria-selected", "true")
const nothing = { query: undefined, cookie: undefined }

type Selected = ReadonlyArray<{ readonly group: string; readonly value: string; readonly remember: boolean }>

const play = (look: "vscode" | "github") =>
  Effect.gen(function* () {
    const calls = yield* Ref.make<Selected>([])
    const changes = yield* PubSub.unbounded<string>()

    const groups = Layer.succeed(TabGroups, {
      read: () => Effect.succeed(nothing),
      select: (group, value, remember) => Ref.update(calls, (all) => [...all, { group, value, remember }]),
      changes: () => Stream.fromPubSub(changes)
    })

    const view = yield* HtmlPlay.make(Tabs, { group: "switcher:agent-surface", look, tabs }).pipe(
      Effect.provide(Layer.mergeAll(groups, TestHost.layer()))
    )

    return { view, calls: Ref.get(calls), changes }
  })

describe("Tabs", () => {
  it.effect("VS Codeのタブは、原文のサイトと同じく先頭を選んだtablistで、本文の要素を指す", () =>
    Effect.gen(function* () {
      const { view } = yield* play("vscode")

      yield* view.expect(Locator.attr("role", "tab")).toHaveCount(2)
      yield* view.expect(selected).toHaveText("Chat view")
      yield* view.expect(selected).toHaveAttribute("aria-controls", "v0-panel-0")
      yield* view.expect(Locator.attr("data-tab-value", "agents-window")).toHaveAttribute("tabindex", "-1")
    }).pipe(Effect.scoped)
  )

  it.effect("開いたときは、クエリかハッシュ、覚えた値の順に選び、覚えずに見せる", () =>
    Effect.gen(function* () {
      const { view, calls } = yield* play("vscode")

      yield* view.mounted(ReadTabs, { query: undefined, cookie: "agents-window" })

      yield* view.expect(selected).toHaveText("Agents window")
      expect(yield* calls).toStrictEqual([{ group: "switcher:agent-surface", value: "agents-window", remember: false }])
    }).pipe(Effect.scoped)
  )

  it.effect("タブを押すと、組の本文を切り替えて覚える", () =>
    Effect.gen(function* () {
      const { view, calls } = yield* play("vscode")
      yield* view.mounted(ReadTabs, nothing)

      yield* view.click("Agents window")

      yield* view.expect(selected).toHaveText("Agents window")
      expect((yield* calls).at(-1)).toStrictEqual({ group: "switcher:agent-surface", value: "agents-window", remember: true })
    }).pipe(Effect.scoped)
  )

  it.effect("矢印キーで隣のタブに移り、フォーカスも移す", () =>
    Effect.gen(function* () {
      const { view } = yield* play("vscode")
      yield* view.mounted(ReadTabs, nothing)
      const first = Locator.attr("data-tab-value", "chat-view")
      const second = Locator.attr("data-tab-value", "agents-window")

      yield* view.keydown(first, "ArrowRight")
      yield* view.expect(second).toHaveAttribute("aria-selected", "true")
      yield* view.expect(second).toBeFocused()

      yield* view.keydown(second, "ArrowRight")
      yield* view.expect(first).toHaveAttribute("aria-selected", "true")
      yield* view.keydown(first, "End")
      yield* view.expect(second).toHaveAttribute("aria-selected", "true")
      yield* view.keydown(second, "Home")
      yield* view.expect(first).toHaveAttribute("aria-selected", "true")
      yield* view.keydown(first, "ArrowLeft")
      yield* view.expect(second).toHaveAttribute("aria-selected", "true")
    }).pipe(Effect.scoped)
  )

  it.effect("同じ組のほかのタブで選ばれると、こちらも合わせる。組に無い値は無視する", () =>
    Effect.gen(function* () {
      const { view, changes } = yield* play("vscode")
      yield* view.mounted(ReadTabs, nothing)

      yield* PubSub.publish(changes, "agents-window")
      yield* view.expect(selected).toHaveText("Agents window")

      yield* PubSub.publish(changes, "unknown")
      yield* view.expect(selected).toHaveText("Agents window")
    }).pipe(Effect.scoped)
  )

  it.effect("GitHub Docsのコードのタブは、原文のサイトと同じく#言語のリンクで並べる", () =>
    Effect.gen(function* () {
      const { view, calls } = yield* play("github")
      yield* view.mounted(ReadTabs, nothing)

      yield* view.expect(Locator.attr("aria-current", "page")).toHaveText("Chat view")
      yield* view.click("Agents window")

      yield* view.expect(Locator.attr("aria-current", "page")).toHaveAttribute("href", "#agents-window")
      expect((yield* calls).at(-1)?.remember).toBe(true)
    }).pipe(Effect.scoped)
  )
})

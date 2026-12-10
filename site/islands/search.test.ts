import { describe, expect, it } from "@effect/vitest"
import { Deferred, Effect, Layer, Ref } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { Search, SearchFailed, SiteIndex, type SearchHit } from "./search.ts"

const hit: SearchHit = { url: "/docs.github.com/en/a/", title: "アクセス権限", excerpt: "ロールを使用すると" }
const input = Locator.tag("input")

const play = (index: SiteIndex["Service"]) =>
  HtmlPlay.make(Search, {}).pipe(Effect.provide(Layer.mergeAll(Layer.succeed(SiteIndex, index), TestHost.layer())))

describe("Search", () => {
  it.effect("入力すると検索し、見つかったページへのリンクを並べる", () =>
    Effect.gen(function* () {
      const queries = yield* Ref.make<ReadonlyArray<string>>([])
      const search = yield* play({ search: (query) => Ref.update(queries, (all) => [...all, query]).pipe(Effect.as([hit])) })

      yield* search.type(input, " アクセス ")

      yield* search.expect(Locator.tag("a")).toHaveAttribute("href", hit.url)
      yield* search.expect(Locator.className("search-title")).toHaveText("アクセス権限")
      expect((yield* Ref.get(queries)).at(-1)).toBe("アクセス")
    }).pipe(Effect.scoped)
  )

  it.effect("見つからなければそう伝え、検索に失敗すればそう伝える", () =>
    Effect.gen(function* () {
      const empty = yield* play({ search: () => Effect.succeed([]) })
      yield* empty.type(input, "無い言葉")
      yield* empty.expect(Locator.text("見つかりませんでした。")).toExist()

      const broken = yield* play({ search: () => Effect.fail(new SearchFailed({ detail: "wasm" })) })
      yield* broken.type(input, "何か")
      yield* broken.expect(Locator.text("検索できませんでした。")).toExist()
    }).pipe(Effect.scoped)
  )

  it.effect("入力を消すと結果を閉じる", () =>
    Effect.gen(function* () {
      const search = yield* play({ search: () => Effect.succeed([hit]) })
      yield* search.type(input, "アクセス")
      yield* search.expect(Locator.tag("a")).toExist()

      yield* search.type(input, "")

      yield* search.expect(Locator.attr("role", "status")).toHaveCount(0)
    }).pipe(Effect.scoped)
  )

  it.effect("前の入力の結果が後から届いても、今の入力の結果だけを出す", () =>
    Effect.gen(function* () {
      const slow = yield* Deferred.make<ReadonlyArray<SearchHit>>()
      const search = yield* play({ search: (query) => (query === "古い" ? Deferred.await(slow) : Effect.succeed([])) })

      yield* search.type(input, "古い")
      yield* search.type(input, "新しい")
      yield* Deferred.succeed(slow, [hit])

      yield* search.expect(Locator.text("見つかりませんでした。")).toExist()
      yield* search.expect(Locator.tag("a")).toHaveCount(0)
    }).pipe(Effect.scoped)
  )
})

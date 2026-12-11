import { describe, expect, it } from "@effect/vitest"
import { Deferred, Effect, Layer, Ref } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { PageOpener, Search, SearchFailed, SiteIndex, type SearchHit } from "./search.ts"

const hit: SearchHit = { url: "/docs.github.com/en/a/", title: "アクセス権限", excerpt: "ロールを使用すると", translated: true }
const untranslated: SearchHit = {
  url: "/code.visualstudio.com/docs/terminal/basics/",
  title: "Terminal Basics",
  excerpt: "VS Code › ドキュメント › Terminal",
  translated: false
}
const input = Locator.tag("input")

const form = Locator.tag("form")
const status = Locator.attr("role", "status")

const play = (index: SiteIndex["Service"], open: PageOpener["Service"]["open"] = () => Effect.void) =>
  HtmlPlay.make(Search, { autofocus: false }).pipe(
    Effect.provide(Layer.mergeAll(Layer.succeed(SiteIndex, index), Layer.succeed(PageOpener, { open }), TestHost.layer()))
  )

/** 開いたページを覚える。 */
const recordOpened = Effect.gen(function* () {
  const opened = yield* Ref.make<ReadonlyArray<string>>([])
  return { open: (url: string) => Ref.update(opened, (all) => [...all, url]), opened: Ref.get(opened) }
})

describe("Search", () => {
  it.effect("入力すると検索し、見つかったページへのリンクを並べる", () =>
    Effect.gen(function* () {
      const queries = yield* Ref.make<ReadonlyArray<string>>([])
      const search = yield* play({ search: (query) => Ref.update(queries, (all) => [...all, query]).pipe(Effect.as([hit])) })

      yield* search.type(input, " アクセス ")

      yield* search.expect(Locator.tag("a")).toHaveAttribute("href", hit.url)
      yield* search.expect(Locator.className("search-title")).toHaveText("アクセス権限")
      // 読み上げるのは件数だけにする。
      yield* search.expect(status).toHaveText("1件見つかりました。")
      expect((yield* Ref.get(queries)).at(-1)).toBe("アクセス")
    }).pipe(Effect.scoped)
  )

  it.effect("訳していないページには「英語のみ」の印を付け、開くと翻訳をリクエストできると添える", () =>
    Effect.gen(function* () {
      const search = yield* play({ search: () => Effect.succeed([hit, untranslated]) })

      yield* search.type(input, "terminal")

      yield* search.expect(Locator.className("untranslated")).toHaveCount(1)
      yield* search.expect(Locator.className("untranslated")).toHaveText("英語のみ")
      yield* search.expect(Locator.text("VS Code › ドキュメント › Terminal")).toExist()
      yield* search.expect(Locator.text("英語のみのページは、開くと翻訳をリクエストできます。")).toExist()
      yield* search.expect(status).toHaveText("2件見つかりました。")
    }).pipe(Effect.scoped)
  )

  it.effect("訳したページだけが見つかれば、「英語のみ」の印も添え書きも出さない", () =>
    Effect.gen(function* () {
      const search = yield* play({ search: () => Effect.succeed([hit]) })

      yield* search.type(input, "アクセス")

      yield* search.expect(Locator.tag("a")).toHaveAttribute("href", hit.url)
      yield* search.expect(Locator.className("untranslated")).toHaveCount(0)
      yield* search.expect(Locator.className("lookup-note")).toHaveCount(0)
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

      yield* search.expect(Locator.className("lookup-results")).toHaveCount(0)
      yield* search.expect(status).toHaveText("")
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

  it.effect("原文のURLを入れると、探さずに、その日本語訳へのリンクを出す。送るとそのページを開く", () =>
    Effect.gen(function* () {
      const queries = yield* Ref.make(0)
      const { open, opened } = yield* recordOpened
      const search = yield* play({ search: () => Ref.update(queries, (count) => count + 1).pipe(Effect.as([hit])) }, open)

      yield* search.type(input, "https://code.visualstudio.com/docs/editing/codebasics#_keyboard-shortcuts")

      yield* search.expect(Locator.tag("a")).toHaveAttribute("href", "/code.visualstudio.com/docs/editing/codebasics/")
      expect(yield* Ref.get(queries)).toBe(0)

      yield* search.fire(form, "submit")

      expect(yield* opened).toEqual(["/code.visualstudio.com/docs/editing/codebasics/"])
    }).pipe(Effect.scoped)
  )

  it.effect("対象外のURLを入れると、開けない理由を伝え、送っても何も開かない", () =>
    Effect.gen(function* () {
      const { open, opened } = yield* recordOpened
      const search = yield* play({ search: () => Effect.succeed([hit]) }, open)

      yield* search.type(input, "https://example.com/docs/a")
      yield* search.expect(status).toHaveText("example.comには、まだ対応していません。")
      yield* search.expect(Locator.tag("a")).toHaveCount(0)

      yield* search.fire(form, "submit")
      expect(yield* opened).toEqual([])
    }).pipe(Effect.scoped)
  )

  it.effect("言葉を入れて送ると、先頭の結果を開く。結果が無ければ何も開かない", () =>
    Effect.gen(function* () {
      const { open, opened } = yield* recordOpened
      const search = yield* play({ search: (query) => Effect.succeed(query === "アクセス" ? [hit] : []) }, open)

      yield* search.type(input, "無い言葉")
      yield* search.fire(form, "submit")

      yield* search.type(input, "アクセス")
      yield* search.fire(form, "submit")

      expect(yield* opened).toEqual([hit.url])
    }).pipe(Effect.scoped)
  )
})

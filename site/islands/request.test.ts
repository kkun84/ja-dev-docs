import { describe, expect, it } from "@effect/vitest"
import { Effect, Layer, Ref, Stream } from "effect"
import { HtmlPlay } from "effect/ui/html/testing"
import { Locator, TestHost } from "effect/ui/testing"
import { describeReply, InitialStatus, RequestApi, RequestPanel, Turnstile, TurnstileToken, type StatusReply } from "./request.ts"

const page = "code.visualstudio.com/docs/a"
const button = Locator.tag("button")
const status = Locator.attr("role", "status")

interface World {
  /** リクエストへの答え。 */
  readonly request?: { readonly ok: boolean; readonly reply: StatusReply }
  /** 状況を確かめるたびに、順に返す答え。尽きたら答えない。 */
  readonly statuses?: ReadonlyArray<StatusReply>
}

const play = (world: World) =>
  Effect.gen(function* () {
    const log = yield* Ref.make<ReadonlyArray<string>>([])
    const record = (entry: string) => Ref.update(log, (all) => [...all, entry])
    const statuses = yield* Ref.make(world.statuses ?? [])

    const api = Layer.succeed(RequestApi, {
      request: (_page, token) =>
        record(`request:${token}`).pipe(Effect.as(world.request ?? { ok: true, reply: { state: "queued", position: 1 } })),
      status: (_page, wait) =>
        record(`status:${wait}`).pipe(
          Effect.andThen(Ref.modify(statuses, ([next, ...rest]) => [next, rest])),
          Effect.filterOrElse(
            (next): next is StatusReply => next !== undefined,
            () => Effect.never
          )
        ),
      reload: record("reload")
    })

    const turnstile = Layer.succeed(Turnstile, { tokens: () => Stream.empty, reset: record("reset") })

    const view = yield* HtmlPlay.make(RequestPanel, { page, siteKey: "site-key" }).pipe(
      Effect.provide(Layer.mergeAll(api, turnstile, TestHost.layer()))
    )

    return { view, log: Ref.get(log) }
  })

describe("RequestPanel", () => {
  it.effect("トークンができるまではボタンを押せず、できたら押せる", () =>
    Effect.gen(function* () {
      const { view } = yield* play({})
      yield* view.expect(button).toHaveAttribute("disabled")

      yield* view.mounted(TurnstileToken, "token-1")

      yield* view.expect(button).toHaveAttribute("disabled", false)
      yield* view.expect(Locator.text(`https://${page}`)).toHaveAttribute("href", `https://${page}`)
    }).pipe(Effect.scoped)
  )

  it.effect("押すとトークンを付けて送り、順番を見せ、少し待って状況を確かめ続ける。訳ができたら読み込み直す", () =>
    Effect.gen(function* () {
      const { view, log } = yield* play({ statuses: [{ state: "translating" }, { state: "done", published: true }] })
      yield* view.mounted(TurnstileToken, "token-1")

      yield* view.click(button)

      yield* view.expect(status).toHaveText("日本語訳ができました。表示を切り替えます。")
      expect(yield* log).toStrictEqual(["request:token-1", "status:true", "status:true", "reload"])
    }).pipe(Effect.scoped)
  )

  it.effect("断られたら理由を見せ、トークンを作り直させて、もう一度押せるようにする", () =>
    Effect.gen(function* () {
      const { view, log } = yield* play({ request: { ok: false, reply: { error: "確認に失敗しました。もう一度お試しください" } } })
      yield* view.mounted(TurnstileToken, "token-1")

      yield* view.click(button)

      yield* view.expect(status).toHaveText("確認に失敗しました。もう一度お試しください")
      yield* view.expect(button).toHaveAttribute("disabled")
      yield* view.mounted(TurnstileToken, "token-2")
      yield* view.expect(button).toHaveAttribute("disabled", false)
      expect(yield* log).toStrictEqual(["request:token-1", "reset"])
    }).pipe(Effect.scoped)
  )

  it.effect("前にリクエストしたページを開くと、続きの状況を見せて確かめ続ける", () =>
    Effect.gen(function* () {
      const { view, log } = yield* play({})

      yield* view.mounted(InitialStatus, { state: "queued", position: 3, published: false })

      yield* view.expect(status).toHaveText("順番待ちです(3番目)。ページを閉じても翻訳は続きます。")
      // 頼み終えたら、もう押す物は無い。今どの段にいるかを見せる。
      yield* view.expect(button).toHaveCount(0)
      yield* view.expect(Locator.attr("aria-current", "step")).toHaveText("順番待ち(いまここ)")
      expect(yield* log).toStrictEqual(["status:true"])
    }).pipe(Effect.scoped)
  )

  it.effect("リクエストされたことが無いか、失敗したページを開いたときは、何も見せない", () =>
    Effect.gen(function* () {
      const { view, log } = yield* play({})

      yield* view.mounted(InitialStatus, { state: "failed", published: false })

      yield* view.expect(status).toHaveText("")
      expect(yield* log).toStrictEqual([])
    }).pipe(Effect.scoped)
  )
})

describe("describeReply", () => {
  it("状況ごとの文を返す", () => {
    expect(describeReply({ state: "translating" })).toBe("翻訳中です。ページを閉じても翻訳は続きます。")
    expect(describeReply({ state: "translated" })).toBe("公開の準備をしています。")
    expect(describeReply({ state: "failed" })).toBe("翻訳に失敗しました。もう一度リクエストできます。")
    expect(describeReply({ state: "queued" })).toBe("順番待ちです(1番目)。ページを閉じても翻訳は続きます。")
    expect(describeReply({})).toBe("")
  })
})

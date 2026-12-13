import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { TestClock } from "effect/testing"
import { DAILY_NEW_PAGES } from "../core/queue.ts"
import { NEW_PAGE_FEEDS } from "../core/source.ts"
import { testLayer, type TestOptions } from "../layers/test/index.ts"
import { SourceUnavailable } from "./errors.ts"
import { enqueueNewPages } from "./new-pages.ts"
import { RequestQueue, type SourceFeeds, type TranslationStore } from "./ports.ts"

const [VSCODE_FEED = "", BLOG_FEED = "", CHANGELOG_FEED = ""] = NEW_PAGE_FEEDS

const NOW = Date.UTC(2026, 11, 13)
const DAY = 86_400_000

// 原文のサイトのフィードと同じ形の、テスト用のRSS 2.0とAtom。URLはこのテストのために書いたもの。
const rss = (...items: ReadonlyArray<readonly [link: string, daysAgo: number]>) =>
  `<rss version="2.0"><channel><title>t</title>${items
    .map(([link, daysAgo]) => `<item><link>${link}</link><pubDate>${new Date(NOW - daysAgo * DAY).toUTCString()}</pubDate></item>`)
    .join("")}</channel></rss>`

const atom = (...entries: ReadonlyArray<readonly [link: string, daysAgo: number]>) =>
  `<feed xmlns="http://www.w3.org/2005/Atom"><title>t</title>${entries
    .map(([link, daysAgo]) => `<entry><link href="${link}"/><updated>${new Date(NOW - daysAgo * DAY).toISOString()}</updated></entry>`)
    .join("")}</feed>`

const feeds = {
  [VSCODE_FEED]: atom(["https://code.visualstudio.com/updates/v1_150", 3], ["https://code.visualstudio.com/updates/v1_149", 10]),
  [BLOG_FEED]: rss(["https://blog.github.com/news-insights/post/", 1], ["https://example.com/elsewhere/", 1]),
  [CHANGELOG_FEED]: rss(
    ["https://blog.github.com/changelog/2026-12-12-newer/", 0.5],
    ["https://blog.github.com/changelog/2026-12-08-older/", 5]
  )
}

const RELEASE = "code.visualstudio.com/updates/v1_150"
const POST = "blog.github.com/news-insights/post"
const NEWER = "blog.github.com/changelog/2026-12-12-newer"
const OLDER = "blog.github.com/changelog/2026-12-08-older"

const run = <A, E>(effect: Effect.Effect<A, E, RequestQueue | SourceFeeds | TranslationStore>, options: TestOptions) =>
  TestClock.setTime(NOW).pipe(Effect.andThen(effect), Effect.provide(testLayer(options)))

describe("enqueueNewPages", () => {
  it.effect("フィードに載った7日以内のページを、どのフィードのものも公開の古い順に列に入れる。古いページと対象外のURLは入れない", () =>
    Effect.gen(function* () {
      const added = yield* run(
        Effect.gen(function* () {
          const pages = yield* enqueueNewPages()

          expect(Option.isSome(yield* (yield* RequestQueue).status(OLDER))).toBe(true)

          return pages
        }),
        { feeds }
      )

      expect(added).toStrictEqual([OLDER, RELEASE, POST, NEWER])
    })
  )

  it.effect("訳してあるページと、もう列にあるページは入れない", () =>
    Effect.gen(function* () {
      const added = yield* run(
        Effect.gen(function* () {
          yield* (yield* RequestQueue).add(NEWER)

          return yield* enqueueNewPages()
        }),
        { feeds, stored: [{ page: RELEASE, markdown: "", record: "{}" }] }
      )

      expect(added).toStrictEqual([OLDER, POST])
    })
  )

  it.effect("その日の受付が上限に達したら、残りは入れずに成功する", () =>
    Effect.gen(function* () {
      const added = yield* run(
        Effect.gen(function* () {
          const queue = yield* RequestQueue

          for (let index = 1; index < DAILY_NEW_PAGES; index += 1) {
            yield* queue.add(`p${index}`)
          }

          return yield* enqueueNewPages()
        }),
        { feeds }
      )

      expect(added).toStrictEqual([OLDER])
    })
  )

  it.effect("読めないフィードがあっても、ほかのフィードのページは列に入れてから失敗する", () =>
    Effect.gen(function* () {
      const { error, queued } = yield* run(
        Effect.gen(function* () {
          const failure = yield* Effect.flip(enqueueNewPages())

          return { error: failure, queued: yield* (yield* RequestQueue).status(NEWER) }
        }),
        { feeds: { [CHANGELOG_FEED]: feeds[CHANGELOG_FEED] ?? "", [BLOG_FEED]: "<html></html>" } }
      )

      expect(error).toBeInstanceOf(SourceUnavailable)
      expect(Option.isSome(queued)).toBe(true)
    })
  )

  it.effect("フィードがRSS 2.0でもAtomでもなければ、SourceUnavailableで失敗する", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(run(enqueueNewPages(), { feeds: { ...feeds, [BLOG_FEED]: "<html></html>" } }))

      expect(error).toStrictEqual(new SourceUnavailable({ url: BLOG_FEED, detail: "not an RSS 2.0 or Atom feed" }))
    })
  )
})

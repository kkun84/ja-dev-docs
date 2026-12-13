import { Clock, Effect, Exit, Option } from "effect"
import { feedEntries, type FeedEntry } from "../core/feed.ts"
import { NEW_PAGE_FEEDS, pageId, parsePageUrl } from "../core/source.ts"
import { SourceUnavailable } from "./errors.ts"
import { RequestQueue, SourceFeeds, TranslationStore } from "./ports.ts"

/**
 * 新しいページとみなす、公開からの日数。フィードには古い項目も載るので、これより前に公開したページは列に入れない。
 * 1時間ごとに確かめるので、数回失敗しても新しいページを取りこぼさない長さにする。
 */
const NEW_PAGE_DAYS = 7
const DAY_MILLIS = 86_400_000

const read = Effect.fn("readFeed")(function* (url: string) {
  const entries = feedEntries(yield* (yield* SourceFeeds).read(url))

  if (entries === undefined) {
    return yield* new SourceUnavailable({ url, detail: "not an RSS 2.0 or Atom feed" })
  }

  return entries
})

// 期間内に公開した項目を、古い順に並べる。公開日時の無い項目は、新しいかどうか分からないので除く。
const recent = (entries: ReadonlyArray<FeedEntry>, now: number): ReadonlyArray<string> =>
  entries
    .flatMap(({ link, published }) =>
      published !== undefined && published >= now - NEW_PAGE_DAYS * DAY_MILLIS ? [{ link, published }] : []
    )
    .toSorted((left, right) => left.published - right.published)
    .map(({ link }) => link)

/**
 * 原文のサイトのフィード(`NEW_PAGE_FEEDS`)に載った新しいページのうち、まだ訳も列の行も無いものを、順番待ちの列に入れる。
 *
 * 列に入れたページは、読者のリクエストと同じく翻訳のジョブが訳す。訳せなかったページも列が扱うので、ここでは列にあるかだけを見る。
 * 1つのフィードを読めなくても、ほかのフィードのページは列に入れ、最後に失敗を返す。
 * その日の受付が上限に達したら、残りは入れない。次の実行で、もう一度入れようとする。
 *
 * 列に入れたページの場所を返す。
 */
export const enqueueNewPages = Effect.fn("enqueueNewPages")(function* () {
  const now = yield* Clock.currentTimeMillis
  const feeds = yield* Effect.forEach(NEW_PAGE_FEEDS, (url) => Effect.exit(read(url)))
  const translated = new Set((yield* (yield* TranslationStore).list).map((stored) => stored.page))
  const queue = yield* RequestQueue
  const added: string[] = []

  for (const url of recent(
    feeds.flatMap((exit) => (Exit.isSuccess(exit) ? exit.value : [])),
    now
  )) {
    const ref = parsePageUrl(url)
    const page = ref === undefined ? undefined : pageId(ref.source.host, ref.path)

    if (page === undefined) {
      yield* Effect.logWarning(`unsupported URL: ${url}`)
    } else if (!translated.has(page) && Option.isNone(yield* queue.status(page))) {
      if (!(yield* queue.add(page))) {
        yield* Effect.logWarning(`daily limit reached before ${page}`)
        break
      }

      added.push(page)
    }
  }

  // 読めなかったフィードの、最初の失敗。
  const [failure] = feeds.flatMap((exit) => (Exit.isFailure(exit) ? [exit.cause] : []))

  if (failure !== undefined) {
    yield* Effect.logInfo(`added: ${added.join(" ")}`)

    return yield* Effect.failCause(failure)
  }

  return added
})

// 順番待ちの列に、同じ時に届いたリクエストを重ねて加える、tearのモデルテスト。
// Workerはリクエストごとに並行して動き、addはD1への問い合わせを1文ずつ待つので、問い合わせの合間に別のaddが入る。
import { choice, expect, host, knownBug, test } from "@anomaly/tear/mbt"
import { Effect, Layer, ManagedRuntime, Schema } from "effect"
import { TestClock } from "effect/testing"
import { DAILY_NEW_PAGES, utcDate } from "../../core/queue.ts"
import { RequestQueue } from "../../services/ports.ts"
import { bindingD1Client } from "../cloudflare/d1.ts"
import { memoryD1Binding } from "../test/sqlite.ts"
import type { D1Client } from "./client.ts"
import { requestQueueLayer } from "./queue.ts"

const START = Date.UTC(2026, 0, 1, 10)

// 上限の2つ手前まで、その日の新しいページで埋めておく。上限の境目で、新しいページのリクエストが重なる。
const FILLED = DAILY_NEW_PAGES - 2
const PAGES = ["a", "b", "c", "d"] as const

type Page = (typeof PAGES)[number]

interface Add {
  readonly page: Page
}

interface QueueApp {
  readonly client: D1Client
  readonly runtime: ManagedRuntime.ManagedRuntime<RequestQueue, never>
}

const Row = Schema.Struct({ page: Schema.String, count: Schema.Finite, first_requested_at: Schema.String })
const decodeRows = Schema.decodeUnknownEffect(Schema.Array(Row))

interface Snapshot {
  // テストが加えるページの、リクエストの数。列に無いページは無い。
  readonly counts: Readonly<Partial<Record<Page, number>>>
  // その日に初めてリクエストされたページの数。
  readonly today: number
}

interface State {
  // ページごとに、受け付けたaddの数。
  readonly accepted: Partial<Record<Page, number>>
}

const isPage = (page: string): page is Page => PAGES.some((known) => known === page)

const queue = host<QueueApp, Add, boolean, Snapshot>({
  open: async () => {
    const client = bindingD1Client(memoryD1Binding())
    const runtime = ManagedRuntime.make(Layer.merge(requestQueueLayer(client), TestClock.layer()))

    await runtime.runPromise(
      TestClock.setTime(START).pipe(
        Effect.andThen(
          RequestQueue.use((requests) =>
            Effect.forEach(
              Array.from({ length: FILLED }, (_, index) => `filled-${index}`),
              requests.add
            )
          )
        )
      )
    )

    return { client, runtime }
  },
  act: (app, action) => app.runtime.runPromise(RequestQueue.use((requests) => requests.add(action.page))),
  observe: (app) =>
    Effect.runPromise(
      app.client.query("SELECT page, count, first_requested_at FROM requests", []).pipe(
        Effect.flatMap(decodeRows),
        Effect.map((rows) => ({
          counts: Object.fromEntries(rows.flatMap((row) => (isPage(row.page) ? [[row.page, row.count]] : []))),
          today: rows.filter((row) => row.first_requested_at >= utcDate(START)).length
        }))
      )
    ),
  close: (app) => app.runtime.dispose()
})

export default test<Add, State, { queue: typeof queue }>({
  id: "request-queue-add",
  maxSteps: 8,
  concurrency: 2,
  hosts: { queue },
  state: () => ({ accepted: {} }),
  choices: () => PAGES.map((page) => choice<Add>({ page })),
  act: (w, action) => {
    w.hosts.queue.send(action)
  },
  reply: (w, sent, accepted) => {
    const { page } = sent.action

    if (accepted === true) {
      w.state.accepted[page] = (w.state.accepted[page] ?? 0) + 1
    }
  },
  check: (w) => {
    const { counts, today } = w.snapshots.queue

    for (const page of PAGES) {
      // 受け付けたリクエストは、重なっても1つも数え落とさない。
      expect(counts[page] ?? 0, "count-matches-accepted").toEqual(w.state.accepted[page] ?? 0)
    }

    // 上限の手前で新しいページのリクエストが重なると、どれも上限の手前だと読んで加える。
    if (today > DAILY_NEW_PAGES) {
      knownBug("daily-limit-overshoot")
    }
  }
})

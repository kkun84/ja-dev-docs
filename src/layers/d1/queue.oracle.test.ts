import { differs, oracleProperty, pass, type Observation } from "@tanstack/oracles"
import { Effect, Layer, Option } from "effect"
import { TestClock } from "effect/testing"
import * as fc from "fast-check"
import type { Outcome } from "../../core/queue.ts"
import type { QueueUnavailable } from "../../services/errors.ts"
import { RequestQueue } from "../../services/ports.ts"
import { memoryD1Client } from "../test/sqlite.ts"
import type { D1Client } from "./client.ts"
import { requestQueueLayer } from "./queue.ts"

// 順番待ちの列の法則を、小さなモデルと突き合わせる。本番と同じSQLを、マイグレーションを当てたメモリ上のSQLiteで動かす。
// モデルは本番のSQLも、src/core/queue.tsの時刻の関数も使わず、秒と日を自分で数える。

const PAGES = ["a", "b", "c", "d"] as const
const MODELS = ["x", "y"] as const

// 1日に受け付ける新しいページの上限を超えるための、ほかのページ。
const DAILY_NEW_PAGES = 200
const OTHER_PAGES = Array.from({ length: DAILY_NEW_PAGES }, (_, index) => `p${index}`)

type Page = string

type Finish = "translated" | "requeue" | "failed"

type Action =
  | { readonly kind: "add"; readonly page: Page }
  | { readonly kind: "take"; readonly limit: number }
  | { readonly kind: "finish"; readonly page: Page; readonly outcome: Finish }
  | { readonly kind: "publish" }
  | { readonly kind: "wait"; readonly minutes: number }
  | { readonly kind: "reserve"; readonly model: (typeof MODELS)[number]; readonly limit: number }

type History = ReadonlyArray<Action>

type State = "queued" | "translating" | "translated" | "done" | "failed"

interface Row {
  readonly count: number
  // 最初にリクエストされた時刻と、最後に変わった時刻。STARTからの秒。
  readonly since: number
  readonly updated: number
  readonly state: State
}

// 手番ごとの、本番の答え。
type Reply = boolean | number | ReadonlyArray<string> | null

interface Expected {
  readonly replies: ReadonlyArray<Reply>
  // 最後の、ページごとの状況。リクエストされたことが無いページはnull。
  readonly status: Readonly<Record<string, { readonly state: State; readonly position: number } | null>>
}

// 2026-01-01T10:00:00Z。太平洋時間(1月は標準時、UTC-8)では1月1日の2時。
const START = Date.UTC(2026, 0, 1, 10)
const STEP_SECONDS = 1
const SECONDS_PER_MINUTE = 60
const STALE_SECONDS = 120 * SECONDS_PER_MINUTE
const PACIFIC_OFFSET_SECONDS = -8 * 60 * SECONDS_PER_MINUTE
const SECONDS_PER_DAY = 24 * 60 * SECONDS_PER_MINUTE
const START_SECONDS = START / 1000

const OUTCOME_STATE: Readonly<Record<Finish, State>> = { translated: "translated", requeue: "queued", failed: "failed" }

// 列の前にあるか。リクエストの多い順、同数なら古い順。
const ahead = (left: Row, right: Row): boolean => left.count > right.count || (left.count === right.count && left.since < right.since)

const utcDay = (seconds: number): number => Math.floor((START_SECONDS + seconds) / SECONDS_PER_DAY)
const pacificDay = (seconds: number): number => Math.floor((START_SECONDS + seconds + PACIFIC_OFFSET_SECONDS) / SECONDS_PER_DAY)

// モデルの列。STARTからの秒`at`に、手番1つを受けて、本番が返すはずの答えを返す。
interface ModelQueue {
  readonly rows: Map<string, Row>
  readonly usage: Map<string, number>
}

const queuedCount = (queue: ModelQueue): number => [...queue.rows.values()].filter((row) => row.state === "queued").length

const modelAdd = (queue: ModelQueue, page: Page, at: number): Reply => {
  const row = queue.rows.get(page)

  if (row === undefined) {
    const today = [...queue.rows.values()].filter((other) => utcDay(other.since) === utcDay(at)).length

    if (today >= DAILY_NEW_PAGES) {
      return false
    }

    queue.rows.set(page, { count: 1, since: at, updated: at, state: "queued" })
  } else {
    queue.rows.set(page, { ...row, count: row.count + 1, updated: at, state: row.state === "failed" ? "queued" : row.state })
  }

  return true
}

// 「翻訳中」のまま2時間より長く動いていない行は、止まったものとして取り出し直す。
const modelTake = (queue: ModelQueue, limit: number, at: number): Reply => {
  const next = [...queue.rows.entries()]
    .filter(([, row]) => row.state === "queued" || (row.state === "translating" && row.updated < at - STALE_SECONDS))
    .toSorted(([, left], [, right]) => (ahead(left, right) ? -1 : 1))
    .slice(0, limit)

  for (const [page, row] of next) {
    queue.rows.set(page, { ...row, updated: at, state: "translating" })
  }

  return next.map(([page]) => page)
}

const modelFinish = (queue: ModelQueue, page: Page, outcome: Finish, at: number): Reply => {
  const row = queue.rows.get(page)

  if (row !== undefined) {
    queue.rows.set(page, { ...row, updated: at, state: OUTCOME_STATE[outcome] })
  }

  return null
}

const modelPublish = (queue: ModelQueue, at: number): Reply => {
  for (const [page, row] of queue.rows) {
    if (row.state === "translated") {
      queue.rows.set(page, { ...row, updated: at, state: "done" })
    }
  }

  return null
}

const modelReserve = (queue: ModelQueue, name: string, limit: number, at: number): Reply => {
  const key = `${pacificDay(at)}:${name}`
  const used = (queue.usage.get(key) ?? 0) + 1
  queue.usage.set(key, used)

  return used <= limit
}

// 待つだけの手番は、答えを返さない。
const modelStep = (queue: ModelQueue, action: Action, at: number): Reply => {
  if (action.kind === "add") {
    return modelAdd(queue, action.page, at)
  }

  if (action.kind === "take") {
    return modelTake(queue, action.limit, at)
  }

  if (action.kind === "finish") {
    return modelFinish(queue, action.page, action.outcome, at)
  }

  if (action.kind === "publish") {
    return modelPublish(queue, at)
  }

  return action.kind === "reserve" ? modelReserve(queue, action.model, action.limit, at) : null
}

const modelStatus = (queue: ModelQueue): Expected["status"] => {
  const queued = [...queue.rows.values()].filter((row) => row.state === "queued")

  return Object.fromEntries(
    PAGES.map((page) => {
      const row = queue.rows.get(page)

      if (row === undefined) {
        return [page, null]
      }

      const position = row.state === "queued" ? queued.filter((other) => ahead(other, row)).length + 1 : 0

      return [page, { state: row.state, position }]
    })
  )
}

const model = (history: History): Expected => {
  const queue: ModelQueue = { rows: new Map(), usage: new Map() }
  const replies: Array<Reply> = []
  let now = 0

  for (const action of history) {
    now += action.kind === "wait" ? action.minutes * SECONDS_PER_MINUTE : STEP_SECONDS
    replies.push(modelStep(queue, action, now))

    if (action.kind === "take" || action.kind === "publish") {
      replies.push(queuedCount(queue))
    }
  }

  return { replies, status: modelStatus(queue) }
}

const outcomeOf = (finish: Finish): Outcome => (finish === "translated" ? { kind: "translated" } : { kind: finish, reason: "oracle" })

// 本番の列に手番を順に流し、手番ごとの答えと、最後の状況を記録する。
const run = (history: History) =>
  Effect.gen(function* () {
    yield* TestClock.setTime(START)
    const queue = yield* RequestQueue
    const replies: Array<Reply> = []

    for (const action of history) {
      yield* TestClock.adjust(action.kind === "wait" ? `${action.minutes} minutes` : `${STEP_SECONDS} second`)

      if (action.kind === "add") {
        replies.push(yield* queue.add(action.page))
      } else if (action.kind === "take") {
        replies.push(yield* queue.takeNext(action.limit))
      } else if (action.kind === "finish") {
        yield* queue.finish(action.page, outcomeOf(action.outcome))
        replies.push(null)
      } else if (action.kind === "publish") {
        yield* queue.markPublished
        replies.push(null)
      } else if (action.kind === "reserve") {
        replies.push(yield* queue.reserveCall(action.model, action.limit))
      } else {
        replies.push(null)
      }

      if (action.kind === "take" || action.kind === "publish") {
        replies.push(yield* queue.countQueued)
      }
    }

    const status: Record<string, { readonly state: string; readonly position: number } | null> = {}

    for (const page of PAGES) {
      status[page] = Option.getOrNull(yield* queue.status(page))
    }

    return { replies, status }
  }).pipe(Effect.provide(Layer.mergeAll(requestQueueLayer(memoryD1Client()), TestClock.layer())))

// 法則の多くは4つのページで足りる。ほかのページは、新しいページの上限のためにたまに混ぜる。
const page = fc.oneof({ weight: 9, arbitrary: fc.constantFrom(...PAGES) }, { weight: 1, arbitrary: fc.constantFrom(...OTHER_PAGES) })

const action: fc.Arbitrary<Action> = fc.oneof(
  { weight: 4, arbitrary: fc.record({ kind: fc.constant("add" as const), page }) },
  { weight: 2, arbitrary: fc.record({ kind: fc.constant("take" as const), limit: fc.integer({ min: 1, max: 3 }) }) },
  {
    weight: 2,
    arbitrary: fc.record({
      kind: fc.constant("finish" as const),
      page,
      outcome: fc.constantFrom<Finish>("translated", "requeue", "failed")
    })
  },
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("publish" as const) }) },
  // 止まったとみなす2時間の前後と、太平洋時間の日付の変わり目をまたぐ待ち時間。
  { weight: 1, arbitrary: fc.record({ kind: fc.constant("wait" as const), minutes: fc.constantFrom(60, 119, 120, 121, 1440) }) },
  {
    weight: 1,
    arbitrary: fc.record({
      kind: fc.constant("reserve" as const),
      model: fc.constantFrom(...MODELS),
      limit: fc.integer({ min: 0, max: 2 })
    })
  }
)

const STALE_RETAKE: History = [
  { kind: "add", page: "a" },
  { kind: "add", page: "b" },
  { kind: "take", limit: 1 },
  { kind: "wait", minutes: 121 },
  { kind: "add", page: "b" },
  { kind: "take", limit: 2 }
]

oracleProperty({
  id: "request-queue",
  law: {
    statement:
      "For every sequence of requests, takes, finishes, publications, waits and call reservations: " +
      "add counts the request for a known page, refuses a new page once 200 pages were first requested on the same UTC day and accepts it otherwise, and a request for a failed page puts it back in the queue; " +
      "takeNext returns, up to the limit, the queued pages and the pages left translating for more than 120 minutes, " +
      "with the most requests first and the earliest first request breaking ties, and marks them translating; " +
      "finish moves a page to translated, queued or failed; markPublished moves every translated page to done; " +
      "countQueued counts the queued pages; status reports each page's state and, when queued, its 1-based position in that order (0 otherwise); " +
      "reserveCall counts calls per model and Pacific-time day and allows a call while the count stays at or below the limit.",
    authority:
      "src/services/ports.ts RequestQueue, src/core/queue.ts (STALE_MINUTES, DAILY_NEW_PAGES, pacificDate) and docs/design.md (順番待ちの列)",
    limits:
      "Rows that D1 returns in a wrong shape are not generated; src/layers/d1/queue.test.ts checks QueueUnavailable. " +
      "January only, so Pacific time is UTC-8 without daylight saving. D1 is SQLite in memory, not the Cloudflare service."
  },
  histories: {
    // 上限を超える固定の履歴も受け取れるよう、長さの上限は大きくし、生成する長さはsizeで小さく保つ。
    arbitrary: fc.array(action, { maxLength: DAILY_NEW_PAGES + 8, size: "small" }),
    runs: 60,
    fixedSeeds: [20261210],
    fixed: [
      {
        name: "a page with more requests jumps ahead of an older one",
        history: [
          { kind: "add", page: "a" },
          { kind: "add", page: "b" },
          { kind: "add", page: "b" },
          { kind: "take", limit: 1 }
        ]
      },
      {
        name: "a failed page comes back when requested again, a done page does not",
        history: [
          { kind: "add", page: "a" },
          { kind: "add", page: "b" },
          { kind: "take", limit: 2 },
          { kind: "finish", page: "a", outcome: "failed" },
          { kind: "finish", page: "b", outcome: "translated" },
          { kind: "publish" },
          { kind: "add", page: "a" },
          { kind: "add", page: "b" },
          { kind: "take", limit: 2 }
        ]
      },
      { name: "a page left translating for over two hours is taken again", history: STALE_RETAKE },
      {
        name: "a page translating for exactly two hours is not taken again",
        history: [
          { kind: "add", page: "a" },
          { kind: "take", limit: 1 },
          { kind: "wait", minutes: 120 },
          { kind: "take", limit: 1 }
        ]
      },
      {
        name: "new pages beyond the daily limit are refused until the next UTC day, known pages are not",
        history: [
          ...OTHER_PAGES.map((other): Action => ({ kind: "add", page: other })),
          { kind: "add", page: "a" },
          { kind: "add", page: "p0" },
          { kind: "wait", minutes: 1440 },
          { kind: "add", page: "a" }
        ]
      },
      {
        name: "calls are counted per model and reset on the next Pacific-time day",
        history: [
          { kind: "reserve", model: "x", limit: 1 },
          { kind: "reserve", model: "x", limit: 1 },
          { kind: "reserve", model: "y", limit: 1 },
          { kind: "wait", minutes: 1440 },
          { kind: "reserve", model: "x", limit: 1 }
        ]
      }
    ]
  },
  owns: ["src/layers/d1/queue.ts"],
  model: (history) => model(history),
  driver: async (history, observe) => {
    try {
      const observed = await Effect.runPromise(run(history))
      observe("replies", observed.replies)
      observe("status", observed.status)
    } catch (error) {
      observe("error", String(error))
    }
  },
  check: (_history, observations: ReadonlyArray<Observation>, expected) => {
    const valueOf = (checkpoint: string) => observations.find((observation) => observation.checkpoint === checkpoint)?.value

    return (
      differs("error", "production does not fail", valueOf("error") ?? null, null) ??
      differs("replies", "replies of each step", valueOf("replies"), expected.replies) ??
      differs("status", "state and position", valueOf("status"), expected.status) ??
      pass
    )
  },
  calibrations: [
    {
      name: "taking the oldest page first instead of the most requested",
      law: "replies of each step",
      history: { fixed: "a page with more requests jumps ahead of an older one" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "replies" ? { ...observation, value: [true, true, true, ["a"], 1] } : observation
        )
    },
    {
      name: "leaving a stale translating page behind",
      law: "replies of each step",
      history: { fixed: "a page left translating for over two hours is taken again" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "replies" ? { ...observation, value: [true, true, ["a"], 1, null, true, ["b"], 0] } : observation
        )
    }
  ]
})

// D1が返す行は外から入る値なので、使う前に形を確かめる。行から列が1つ欠けたら、その列を読む操作はQueueUnavailableで失敗し、
// 読まない操作は影響を受けない。

const FIELDS = ["n", "page", "count", "state"] as const
const OPERATIONS = ["add", "status", "takeNext", "countQueued", "reserveCall"] as const

type Field = (typeof FIELDS)[number]

type Operation = (typeof OPERATIONS)[number]

interface Broken {
  readonly field: Field
  readonly operation: Operation
}

// 操作が読む列。addは受け付けた行(page)、statusは行(page、count、state)と前にある数(n)を読む。
const READS: Readonly<Record<Operation, ReadonlyArray<Field>>> = {
  add: ["page"],
  status: ["n", "page", "count", "state"],
  takeNext: ["page"],
  countQueued: ["n"],
  reserveCall: ["count"]
}

// 準備の後は、返す行から`field`の列を消すD1。
const dropping = (client: D1Client, field: Field, broken: { active: boolean }): D1Client => ({
  query: (sql, params) =>
    client
      .query(sql, params)
      .pipe(
        Effect.map((rows) =>
          broken.active
            ? rows.map((row) =>
                typeof row === "object" && row !== null ? Object.fromEntries(Object.entries(row).filter(([key]) => key !== field)) : row
              )
            : rows
        )
      )
})

const operate = (operation: Operation) =>
  RequestQueue.use((queue) => {
    const operations: Record<Operation, Effect.Effect<void, QueueUnavailable>> = {
      add: Effect.asVoid(queue.add("a")),
      status: Effect.asVoid(queue.status("a")),
      takeNext: Effect.asVoid(queue.takeNext(1)),
      countQueued: Effect.asVoid(queue.countQueued),
      reserveCall: Effect.asVoid(queue.reserveCall("x", 1))
    }

    return operations[operation]
  })

const runBroken = ({ field, operation }: Broken) => {
  const broken = { active: false }

  return Effect.gen(function* () {
    yield* TestClock.setTime(START)
    const queue = yield* RequestQueue
    yield* queue.add("a")
    yield* queue.reserveCall("x", 1)
    broken.active = true

    // 失敗は、種類と、原因を調べられる説明が付いているかで記録する。
    return yield* operate(operation).pipe(
      Effect.match({
        onFailure: (error) => `${error._tag}${error.detail.length > 0 ? "" : " without detail"}`,
        onSuccess: () => "ok"
      })
    )
  }).pipe(Effect.provide(Layer.mergeAll(requestQueueLayer(dropping(memoryD1Client(), field, broken)), TestClock.layer())))
}

oracleProperty({
  id: "request-queue-decodes-rows",
  law: {
    statement:
      "For every operation of the request queue and every column it reads, a D1 row without that column makes the operation fail with QueueUnavailable, " +
      "and a row without a column the operation does not read leaves it working.",
    authority: "AGENTS.md (外から入る値は、使う前にSchemaでdecodeします) and src/services/ports.ts RequestQueue",
    limits:
      "Only a missing column is generated, not a column of the wrong type. The setup (one request and one reserved call) runs before the rows break."
  },
  histories: {
    enumerated: FIELDS.flatMap((field) => OPERATIONS.map((operation): Broken => ({ field, operation })))
  },
  label: ({ field, operation }) => `${operation} without ${field}`,
  owns: ["src/layers/d1/queue.ts"],
  model: ({ field, operation }) => (READS[operation].includes(field) ? "QueueUnavailable" : "ok"),
  driver: async (history, observe) => {
    try {
      observe("result", await Effect.runPromise(runBroken(history)))
    } catch (error) {
      observe("result", `crashed: ${String(error)}`)
    }
  },
  check: (_history, observations, expected) =>
    differs("result", "rows are decoded", observations.find((observation) => observation.checkpoint === "result")?.value, expected) ?? pass
})

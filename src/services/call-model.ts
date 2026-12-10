import { Effect } from "effect"
import type { ModelOutput } from "../core/gemini.ts"
import { guideFor } from "../core/guide.ts"
import { parseSpec } from "../core/model.ts"
import { legendFor, type PagePlan } from "../core/page.ts"
import type { Segment } from "../core/segment.ts"
import { type ModelRequestFailed, QuotaExceeded } from "./errors.ts"
import { CallBudget, Translator } from "./ports.ts"

/** 訳すページの、モデルに伝える手がかり */
export interface PageContext {
  readonly host: string
  readonly title: string | undefined
}

// 断片が多いと、モデルの出力の上限や要求の大きさの上限にかかる。1回に送る断片の数を抑え、
// それでも要求が拒否されたら半分に分けて送り直す。文脈が切れすぎないよう、1回の上限は大きめにする。
const BATCH = 120
const BAD_REQUEST = 400

type CallError = QuotaExceeded | ModelRequestFailed

const chunks = <T>(items: ReadonlyArray<T>, size: number): ReadonlyArray<ReadonlyArray<T>> =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) => items.slice(index * size, (index + 1) * size))

export const merge = (outputs: ReadonlyArray<ModelOutput>): ModelOutput => ({
  translations: new Map(outputs.flatMap((output) => [...output.translations])),
  finishReason: outputs.map((output) => output.finishReason).find((reason) => reason !== "STOP") ?? "STOP"
})

// 呼ぶ前にその日の回数の枠を使い、上限を超えるなら呼ばずに上限として扱う。
const callOnce = Effect.fn("callOnce")(function* (plan: PagePlan, spec: string, segments: ReadonlyArray<Segment>, context: PageContext) {
  if (!(yield* (yield* CallBudget).reserve(parseSpec(spec).model))) {
    return yield* new QuotaExceeded({ spec, detail: "local daily limit" })
  }
  return yield* (yield* Translator).translate(spec, segments, legendFor(plan, segments), guideFor(context.host, context.title, segments))
})

const callInBatches = (
  plan: PagePlan,
  spec: string,
  segments: ReadonlyArray<Segment>,
  context: PageContext
): Effect.Effect<ModelOutput, CallError, CallBudget | Translator> => {
  const split = (parts: ReadonlyArray<ReadonlyArray<Segment>>) =>
    Effect.forEach(parts, (part) => callInBatches(plan, spec, part, context)).pipe(Effect.map(merge))
  if (segments.length > BATCH) {
    return split(chunks(segments, BATCH))
  }
  return callOnce(plan, spec, segments, context).pipe(
    Effect.catchTag("ModelRequestFailed", (error) =>
      error.status === BAD_REQUEST && segments.length >= 2 ? split(chunks(segments, Math.ceil(segments.length / 2))) : Effect.fail(error)
    )
  )
}

// 公開リポジトリに記録が残るので、APIの応答の本文は書かず、種類と状態コードだけを書く。
export const describeError = (error: CallError): string => {
  if (error._tag === "QuotaExceeded") {
    return "quota"
  }
  return `request: ${error.status === undefined ? "failed" : `HTTP ${error.status}`}`
}

interface BatchResult {
  readonly segments: ReadonlyArray<Segment>
  readonly outcome: ModelOutput | CallError
}

export const isError = (outcome: ModelOutput | CallError): outcome is CallError => "_tag" in outcome

// 送る単位ごとにモデルを呼ぶ。1つの単位で呼べなくても、ほかの単位の訳は捨てない。
// 断片の多いページは呼ぶ回数が多く、1回の障害でページ全体を落とすと、混雑の間は訳し終えられないため。
export const callEachBatch = (plan: PagePlan, spec: string, pending: ReadonlyArray<Segment>, context: PageContext) =>
  Effect.forEach(chunks(pending, BATCH), (segments) =>
    callInBatches(plan, spec, segments, context).pipe(
      Effect.catch((error) => Effect.succeed(error)),
      Effect.map((outcome): BatchResult => ({ segments, outcome }))
    )
  )

export const errorReason = (error: CallError): string => (error._tag === "QuotaExceeded" ? "quota" : "request")

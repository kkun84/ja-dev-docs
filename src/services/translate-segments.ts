import { Clock, Effect } from "effect"
import { groupSegments } from "../core/dedupe.ts"
import { titleOf } from "../core/guide.ts"
import { parseSpec } from "../core/model.ts"
import { judge, type PagePlan } from "../core/page.ts"
import { polishAll, splitByQuality } from "../core/quality.ts"
import type { StepLog } from "../core/record.ts"
import type { Segment } from "../core/segment.ts"
import { callEachBatch, describeError, errorReason, isError, merge, type PageContext } from "./call-model.ts"
import type { CallBudget, Translator } from "./ports.ts"

const MILLIS_PER_SECOND = 1000

/** 断片ごとの訳と、どのモデルの訳を採ったか、手順ごとの結果。 */
interface SegmentsResult {
  readonly done: ReadonlyMap<number, string>
  /** 断片の番号と、その訳を採ったモデル。訳せず原文のまま残した断片は含まない。 */
  readonly usedModel: ReadonlyMap<number, string>
  readonly steps: ReadonlyArray<StepLog>
  /** 中身の検査の問題が最後まで直らないまま採った訳と、その問題 */
  readonly flagged: ReadonlyArray<{ readonly id: number; readonly errors: ReadonlyArray<string> }>
}

interface StepOutcome {
  readonly accepted: ReadonlyMap<number, string>
  /** 構造の検査は通ったが、中身の検査に問題がある訳 */
  readonly flagged: ReadonlyMap<number, { readonly text: string; readonly issues: ReadonlyArray<string> }>
  readonly log: Omit<StepLog, "seconds">
}

// 訳し直すときにモデルに伝えない理由。モデルを呼べなかっただけで、訳の問題ではない
const NOT_TRANSLATION_ISSUES: ReadonlySet<string> = new Set(["quota", "request", "missing"])

// 1つの指定のモデルで、まだ訳せていない断片を訳す。モデルを呼べなかった単位の断片は、落ちたものとして続ける。
// 同じ文の断片は代表だけを渡し、訳を残りに写してから、断片ごとに検査する。
const runStep = (
  plan: PagePlan,
  spec: string,
  pending: ReadonlyArray<Segment>,
  context: PageContext
): Effect.Effect<StepOutcome, never, CallBudget | Translator> => {
  const grouped = groupSegments(plan.masker, pending)
  return callEachBatch(plan, spec, grouped.representatives, context).pipe(
    Effect.map((batches): StepOutcome => {
      const outputs = batches.flatMap(({ outcome }) => (isError(outcome) ? [] : [outcome]))
      const answeredIds = new Set(
        batches.flatMap(({ segments, outcome }) => (isError(outcome) ? [] : segments.map((segment) => segment.id)))
      )
      const reasonOf = new Map(
        batches.flatMap(({ segments, outcome }) =>
          isError(outcome) ? segments.map((segment) => [segment.id, errorReason(outcome)] as const) : []
        )
      )
      const answered = pending.filter((segment) => answeredIds.has(grouped.representativeOf(segment.id)))
      const uncalled = pending.flatMap((segment) => {
        const reason = reasonOf.get(grouped.representativeOf(segment.id))
        return reason === undefined ? [] : [{ id: segment.id, errors: [reason] }]
      })
      const expanded = grouped.expand(merge(outputs).translations)
      const verdict = judge(plan, answered, polishAll(answered, expanded))
      const { clean: accepted, flagged } = splitByQuality(pending, verdict.accepted, plan.kinds)
      const firstError = batches.map(({ outcome }) => outcome).find((outcome) => isError(outcome))
      return {
        accepted,
        flagged,
        log: {
          spec,
          sent: grouped.representatives.length,
          failed: [...verdict.failed, ...uncalled],
          ...(flagged.size === 0 ? {} : { flagged: [...flagged].map(([id, { issues }]) => ({ id, errors: issues })) }),
          ...(outputs.length === 0 ? {} : { finishReason: merge(outputs).finishReason }),
          ...(firstError === undefined ? {} : { error: describeError(firstError) })
        }
      }
    })
  )
}

interface Fallback {
  readonly text: string
  readonly model: string
  readonly issues: ReadonlyArray<string>
}

/**
 * `chain`の順にモデルを使い、検査に落ちた断片と、中身の検査に問題がある断片を次へ回す。次のモデルには前の問題を伝える。
 * 中身の検査の問題が最後まで直らなかった断片は、問題の少ない訳を採る。
 */
export const translateSegments = Effect.fn("translateSegments")(function* (plan: PagePlan, chain: ReadonlyArray<string>, host: string) {
  const context: PageContext = { host, title: titleOf(plan.frontLines, plan.body.headings) }
  const done = new Map<number, string>()
  const usedModel = new Map<number, string>()
  const fallback = new Map<number, Fallback>()
  const steps: StepLog[] = []
  let pending: ReadonlyArray<Segment> = plan.segments
  for (const spec of chain) {
    if (pending.length === 0) {
      break
    }
    const started = yield* Clock.currentTimeMillis
    const { accepted, flagged, log } = yield* runStep(plan, spec, pending, context)
    const model = parseSpec(spec).model
    for (const [id, text] of accepted) {
      done.set(id, text)
      usedModel.set(id, model)
    }
    for (const [id, { text, issues }] of flagged) {
      const kept = fallback.get(id)
      if (kept === undefined || issues.length < kept.issues.length) {
        fallback.set(id, { text, model, issues })
      }
    }
    steps.push({ ...log, seconds: ((yield* Clock.currentTimeMillis) - started) / MILLIS_PER_SECOND })
    const hints = new Map([
      ...log.failed.map(({ id, errors }) => [id, errors.filter((error) => !NOT_TRANSLATION_ISSUES.has(error))] as const),
      ...[...flagged].map(([id, { issues }]) => [id, issues] as const)
    ])
    pending = pending
      .filter((segment) => !done.has(segment.id))
      .map((segment) => {
        const issues = hints.get(segment.id)
        return issues === undefined || issues.length === 0 ? segment : Object.assign({}, segment, { issues })
      })
  }
  const flagged: Array<{ readonly id: number; readonly errors: ReadonlyArray<string> }> = []
  for (const [id, { text, model, issues }] of fallback) {
    if (!done.has(id)) {
      done.set(id, text)
      usedModel.set(id, model)
      flagged.push({ id, errors: issues })
    }
  }
  const result: SegmentsResult = { done, usedModel, steps, flagged: flagged.toSorted((left, right) => left.id - right.id) }
  return result
})

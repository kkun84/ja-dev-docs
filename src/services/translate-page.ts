import { Clock, Effect } from "effect"
import { planPage, renderPage, unresolvedLiquid, untranslatedIds, type PagePlan, type RenderOptions } from "../core/page.ts"
import { isoTime } from "../core/queue.ts"
import {
  countByModel,
  describeStep,
  encodeRecord,
  primaryModel,
  translationPath,
  unpublishable,
  type TranslationRecord,
  type Unpublishable
} from "../core/record.ts"
import { pageUrl, type PageRef } from "../core/source.ts"
import { PageNotPublishable } from "./errors.ts"
import { TranslationStore } from "./ports.ts"
import { loadSiteData } from "./site-data.ts"
import { expandGithubLiquid, fetchSource, loadVariables } from "./source.ts"
import { translateSegments } from "./translate-segments.ts"

/** 1ページを訳した結果の要約。ログに出す。 */
interface PageSummary {
  readonly url: string
  readonly model: string
  readonly segments: number
  readonly segmentsByModel: Readonly<Record<string, number>>
  readonly untranslated: number
}

/** 原文から作った、どのモデルで訳しても共通のもの */
interface Prepared {
  readonly ref: PageRef
  readonly fetched: { readonly file: string; readonly commit: string | undefined }
  readonly text: string
  readonly plan: PagePlan
  readonly translatedAt: string
  readonly siteData: RenderOptions
  readonly unresolved: ReadonlyArray<string>
}

// 1つの訳す順で訳し、訳文と記録を書く。公開できなければ、その理由を返す
const translateVariant = Effect.fn("translateVariant")(function* (prepared: Prepared, chain: ReadonlyArray<string>) {
  const { ref, fetched, plan, translatedAt, siteData } = prepared
  const { source } = ref
  const { done, usedModel, steps, flagged } = yield* translateSegments(plan, chain, source.host)
  const untranslated = untranslatedIds(plan, done)

  const problem = unpublishable(steps, untranslated.length, plan.segments.length)
  if (problem !== undefined) {
    yield* Effect.logWarning(`not publishable with ${chain.join(", ")}: ${pageUrl(ref)}`, ...steps.map((step) => describeStep(step)))
    return problem
  }

  const model = primaryModel(usedModel, chain)
  const record: TranslationRecord = {
    url: pageUrl(ref),
    repo: source.repo,
    file: fetched.file,
    commit: fetched.commit,
    translatedAt,
    model,
    chain,
    segments: plan.segments.length,
    segmentsByModel: countByModel(usedModel),
    untranslated,
    ...(flagged.length === 0 ? {} : { flagged }),
    headings: plan.body.headings,
    unresolvedLiquid: prepared.unresolved,
    steps
  }
  const markdown = renderPage(plan, done, siteData)
  yield* (yield* TranslationStore).write(translationPath(source.host, ref.path, model), markdown, encodeRecord(record))

  const summary: PageSummary = {
    url: record.url,
    model,
    segments: record.segments,
    segmentsByModel: record.segmentsByModel,
    untranslated: untranslated.length
  }
  return summary
})

const isSummary = (outcome: PageSummary | Unpublishable): outcome is PageSummary => "model" in outcome

/**
 * 1ページを訳し、訳文と記録を書く。
 *
 * 原文を取得し、骨組みを保ったまま文の断片だけをモデルで訳し、検査して組み立てる。
 * `variants`の訳す順ごとに別々に訳し、それぞれの訳文を書く。読者はページの中でどのモデルの訳を読むかを選べる。
 * どの訳す順でも訳せなかった断片が多ければ、書かずに`PageNotPublishable`で失敗する。
 */
export const translatePage = Effect.fn("translatePage")(function* (ref: PageRef, variants: ReadonlyArray<ReadonlyArray<string>>) {
  const { source } = ref
  const fetched = yield* fetchSource(ref)
  const expanded = source.host === "docs.github.com" ? yield* expandGithubLiquid(fetched.text, ref, fetched.revision) : undefined
  const text = expanded?.text ?? fetched.text
  const variables = yield* loadVariables(text, source, fetched.revision)
  const siteData = yield* loadSiteData(text, source, fetched.revision)
  const now = yield* Clock.currentTimeMillis
  const translatedAt = isoTime(now)

  const plan = planPage(text, { seed: `${source.host}/${ref.path}/${translatedAt}`, variables, keybinding: siteData.keybinding })
  // GitHub Docsは展開で残したタグ、VS Codeは原文に残るタグ。
  const prepared: Prepared = {
    ref,
    fetched,
    text,
    plan,
    translatedAt,
    siteData,
    unresolved: unresolvedLiquid(text, variables, expanded?.unresolved)
  }
  const outcomes = yield* Effect.forEach(variants, (chain) => translateVariant(prepared, chain))
  const summaries = outcomes.filter((outcome) => isSummary(outcome))
  if (summaries.length > 0) {
    return summaries
  }
  const problems = outcomes.filter((outcome): outcome is Unpublishable => !isSummary(outcome))
  return yield* new PageNotPublishable(
    problems[0] === undefined
      ? { reason: "no model available", retry: false }
      : { reason: problems[0].reason, retry: problems.some((problem) => problem.retry) }
  )
})

import { Effect } from "effect"
import { decodeRecord, type TranslationRecord } from "../core/record.ts"
import { displayPage, type DisplayPage } from "../core/site.ts"
import { parsePageUrl, type PageRef } from "../core/source.ts"
import { StoreFailed } from "./errors.ts"
import { TranslationStore } from "./ports.ts"

/** サイトに載せる訳文1つ。 */
interface LoadedTranslation {
  /** ページの場所。 */
  readonly page: string
  readonly record: TranslationRecord
  /** 記録にある原文のURLが指すページ。訳文のリンクを解決する起点になる。 */
  readonly origin: PageRef
  readonly display: DisplayPage
}

/** 保存してある訳文をすべて読み、記録を確かめ、表示用に整える。記録が決まった形でなければ失敗する。 */
export const loadTranslations = Effect.fn("loadTranslations")(function* () {
  const stored = yield* (yield* TranslationStore).list

  return yield* Effect.forEach(stored, ({ page, markdown, record: json }) =>
    decodeRecord(json).pipe(
      Effect.mapError((issue) => new StoreFailed({ path: page, detail: String(issue) })),
      Effect.flatMap((record) => {
        const origin = parsePageUrl(record.url)

        return origin === undefined
          ? Effect.fail(new StoreFailed({ path: page, detail: `原文のURLを解釈できない: ${record.url}` }))
          : Effect.succeed<LoadedTranslation>({ page, record, origin, display: displayPage(markdown, record.headings) })
      })
    )
  )
})

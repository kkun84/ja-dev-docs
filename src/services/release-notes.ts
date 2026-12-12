import { Effect, Option } from "effect"
import { RELEASE_NOTES, latestReleaseNotes, pageId, pageUrl } from "../core/source.ts"
import { SourceNotFound } from "./errors.ts"
import { SourceRepository, TranslationStore } from "./ports.ts"

/**
 * VS Codeのいちばん新しいリリースノートのURL。もう訳してあれば`None`。
 *
 * 原文のリポジトリのリリースノートのディレクトリから、版がいちばん新しいものを選ぶ。
 * 毎週のリリースに合わせて、定期のワークフローが翻訳に回す。
 */
export const untranslatedReleaseNotes = Effect.fn("untranslatedReleaseNotes")(function* () {
  const { source, directory } = RELEASE_NOTES
  const names = yield* (yield* SourceRepository).list(source.repo, source.branch, directory)
  const latest = latestReleaseNotes(names)

  if (latest === undefined) {
    return yield* new SourceNotFound({ page: `${source.repo}/${directory}` })
  }

  const translated = yield* (yield* TranslationStore).list
  const page = pageId(source.host, latest.path)

  return translated.some((stored) => stored.page === page) ? Option.none<string>() : Option.some(pageUrl(latest))
})

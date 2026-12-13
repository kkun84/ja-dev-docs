import { Effect, Option } from "effect"
import type { PageRef } from "../core/source.ts"
import { SourceDocuments, SourceRepository } from "./ports.ts"

// 原文のファイルがあるかどうかだけを扱う。WorkerはMarkdownの解析を読み込まずに、これだけを使う。

/** 候補のファイルを順に読み、最初に見つかったものを返す。 */
export const readFirst = Effect.fn("readFirst")(function* (repo: string, revision: string, files: ReadonlyArray<string>) {
  const repository = yield* SourceRepository

  for (const file of files) {
    const text = yield* repository.read(repo, revision, file)

    if (Option.isSome(text)) {
      return Option.some({ file, text: text.value })
    }
  }

  return Option.none<{ readonly file: string; readonly text: string }>()
})

/**
 * ページの原文を、原文のリポジトリか、原文のサイトがページごとに出すファイルから読む。無ければ`None`。
 * 打ち間違いのURLと、長すぎるページを列に入れないために確かめる。
 */
export const readSourceFile = Effect.fn("readSourceFile")(function* (ref: PageRef) {
  const { source } = ref

  if (source.kind === "document") {
    return yield* (yield* SourceDocuments).read(source.documentUrl(ref.path))
  }

  return Option.map(yield* readFirst(source.repo, source.branch, source.candidates(ref.path)), (found) => found.text)
})

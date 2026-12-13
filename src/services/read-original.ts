/**
 * 訳す前の原文を読む。原文のリポジトリのページと、原文のサイトの記事とで、読み方が違う。
 */
import { Effect } from "effect"
import type { DocumentSource, PageRef, RepositorySource } from "../core/source.ts"
import { variableResolver } from "../core/variables.ts"
import { loadDocumentSiteData, loadSiteData } from "./site-data.ts"
import { expandGithubLiquid, fetchDocument, fetchSource, loadVariables } from "./source.ts"

/** 原文のリポジトリのページを、訳せる形にする。GitHub DocsはLiquidを展開する。 */
const readRepositoryPage = Effect.fn("readRepositoryPage")(function* (ref: PageRef<RepositorySource>) {
  const { source } = ref
  const fetched = yield* fetchSource(ref)
  const prepared = source.prepare(fetched.text)
  const expanded = source.host === "docs.github.com" ? yield* expandGithubLiquid(prepared, ref, fetched.revision) : undefined
  const text = expanded?.text ?? prepared
  const variables = yield* loadVariables(text, source, fetched.revision)

  return {
    text,
    variables,
    siteData: yield* loadSiteData(text, source, fetched.revision),
    unresolved: expanded?.unresolved,
    version: { repo: source.repo, file: fetched.file, commit: fetched.commit }
  }
})

/** 原文のサイトがページごとに出すファイルを、訳せる形にする。原文のリポジトリの変数も、展開するLiquidも無い。 */
const readDocument = Effect.fn("readDocument")(function* (ref: PageRef<DocumentSource>) {
  const fetched = yield* fetchDocument(ref)

  return {
    text: ref.source.prepare(fetched.text),
    variables: variableResolver(new Map()),
    siteData: yield* loadDocumentSiteData(ref.source.host),
    unresolved: undefined,
    version: fetched.modifiedAt === undefined ? {} : { modifiedAt: fetched.modifiedAt }
  }
})

/** 訳す原文と、記録に残す原文のバージョン。 */
export const readOriginal = (ref: PageRef) => {
  const { source } = ref

  return source.kind === "document" ? readDocument({ source, path: ref.path }) : readRepositoryPage({ source, path: ref.path })
}

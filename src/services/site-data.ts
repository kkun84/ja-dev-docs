import { Effect, Option } from "effect"
import { featureFile, featureTable, type FeatureStatus } from "../core/feature.ts"
import { keybindingFile, keybindingTable, type KeybindingOs } from "../core/keybinding.ts"
import type { Keybinding } from "../core/segment.ts"
import type { RepositorySource } from "../core/source.ts"
import { loadGlossary } from "./glossary.ts"
import { SourceRepository } from "./ports.ts"

const read = Effect.fn("readSiteData")(function* (source: RepositorySource, revision: string, file: string) {
  return Option.getOrUndefined(yield* (yield* SourceRepository).read(source.repo, revision, file))
})

// VS Codeの`kb(コマンド)`を、OSごとの既定のキー割り当てに変える関数を作る。
const loadKeybindings = Effect.fn("loadKeybindings")(function* (source: RepositorySource, revision: string) {
  const fileOf = (os: KeybindingOs) => read(source, revision, keybindingFile(os))

  const table: (command: string) => Keybinding | undefined = keybindingTable(
    yield* fileOf("win"),
    yield* fileOf("osx"),
    yield* fileOf("linux")
  )

  return table
})

// VS Codeの`feature(名前)`を、機能の状態に変える関数を作る。原文に`feature()`が無ければ、ファイルを読まない。
const loadFeatures = Effect.fn("loadFeatures")(function* (text: string, source: RepositorySource, revision: string) {
  const json = text.includes("`feature(") ? yield* read(source, revision, featureFile) : undefined
  const table: (id: string) => FeatureStatus | undefined = featureTable(json)

  return table
})

/** 訳文を組み立てるのに使う、原文のサイトごとのデータ。 */
interface SiteData {
  /** 変数ごとの訳語。 */
  readonly glossary: Readonly<Record<string, string>>
  /** VS Codeの`kb(コマンド)`のキー割り当て。VS Code以外は`undefined`。 */
  readonly keybinding: ((command: string) => Keybinding | undefined) | undefined
  /** VS Codeの`feature(名前)`の機能の状態。VS Code以外は`undefined`。 */
  readonly feature: ((id: string) => FeatureStatus | undefined) | undefined
}

/** 原文のサイトがページごとに出すファイルを訳すのに使うデータ。原文のリポジトリが無いので、用語集だけを読む。 */
export const loadDocumentSiteData = Effect.fn("loadDocumentSiteData")(function* (host: string) {
  const data: SiteData = { glossary: yield* loadGlossary(host), keybinding: undefined, feature: undefined }

  return data
})

/** 用語集と、VS Codeのページならキー割り当てと機能の状態を読む。原文のリポジトリのファイルは、原文と同じ版から読む。 */
export const loadSiteData = Effect.fn("loadSiteData")(function* (text: string, source: RepositorySource, revision: string) {
  const glossary = yield* loadGlossary(source.host)
  const isVscode = source.host === "code.visualstudio.com"

  const data: SiteData = {
    glossary,
    keybinding: isVscode ? yield* loadKeybindings(source, revision) : undefined,
    feature: isVscode ? yield* loadFeatures(text, source, revision) : undefined
  }

  return data
})

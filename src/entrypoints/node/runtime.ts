import { Effect, Exit, Layer } from "effect"
import { DEFAULT_CHAIN, PLAMO_CHAIN } from "../../core/model.ts"
import { geminiTranslator } from "../../layers/http/gemini.ts"
import { plamoTranslator } from "../../layers/http/plamo.ts"
import { sourceRepositoryLayer } from "../../layers/http/source-repository.ts"
import { sourceSiteLayer } from "../../layers/http/source-site.ts"
import { disableFetchTimeouts } from "../../layers/node/fetch.ts"
import { translationStoreLayer } from "../../layers/node/translation-store.ts"
import { routedTranslatorLayer } from "../../layers/shared/routed-translator.ts"
import { describeCause } from "../../services/errors.ts"

/** 訳文を置くディレクトリと、用語集のファイル。リポジトリのルートからの相対パス。 */
export const CONTENT_DIRECTORY = "content"
const GLOSSARY_FILE = "data/glossary.yml"

/** 訳文と用語集を、リポジトリのファイルとして読み書きする層。 */
export const storeLayer = translationStoreLayer({ directory: CONTENT_DIRECTORY, glossary: GLOSSARY_FILE })

const plamoKey = (environment: NodeJS.ProcessEnv): string | undefined => {
  const key = environment["PLAMO_API_KEY"]
  return key === undefined || key === "" ? undefined : key
}

/** 原文のリポジトリ、翻訳モデル、訳文の置き場所。CLIと翻訳ジョブで共通。PLAMO_API_KEYがあれば、`plamo-`で始まる指定はPLaMoで訳す */
export const translationLayer = (environment: NodeJS.ProcessEnv, apiKey: string) => {
  const plamo = plamoKey(environment)
  return Layer.mergeAll(
    sourceRepositoryLayer({ fetch, githubToken: environment["GITHUB_TOKEN"] }),
    sourceSiteLayer(fetch),
    routedTranslatorLayer(
      geminiTranslator({ apiKey, fetch }),
      plamo === undefined ? [] : [["plamo-", plamoTranslator({ apiKey: plamo, fetch })]]
    ),
    storeLayer
  )
}

/** 訳す順ごとの、別々の訳。`--chain`の指定があればそれだけ。無ければ既定の順と、PLAMO_API_KEYがあればPLaMoの順 */
export const variantsOr = (
  chain: ReadonlyArray<string> | undefined,
  environment: NodeJS.ProcessEnv
): ReadonlyArray<ReadonlyArray<string>> => {
  if (chain !== undefined && chain.length > 0) {
    return [chain]
  }
  return plamoKey(environment) === undefined ? [DEFAULT_CHAIN] : [DEFAULT_CHAIN, PLAMO_CHAIN]
}

/**
 * 入口の手順を最後まで動かし、失敗したらその理由を出して、終了コードを1にする。
 *
 * 手順が返した数は、そのまま終了コードにする。
 */
export const runMain = (program: Effect.Effect<number | void, unknown>): void => {
  const main = async (): Promise<void> => {
    const exit = await Effect.runPromiseExit(disableFetchTimeouts.pipe(Effect.andThen(program)))
    if (Exit.isSuccess(exit)) {
      process.exitCode = exit.value ?? 0
    } else {
      process.stderr.write(`${describeCause(exit.cause)}\n`)
      process.exitCode = 1
    }
  }
  void main()
}

/** 必要な環境変数が無いことを伝えて、終了コードを1にする。 */
export const missingEnvironment = (name: string): void => {
  process.stderr.write(`${name} is not set\n`)
  process.exitCode = 1
}

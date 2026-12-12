/**
 * GitHub Docsの`{% data variables.X.Y %}`の値を、原文のリポジトリの`data/variables/X.yml`から引く。
 */
import { parse as parseYaml } from "yaml"
import { capture } from "./text.ts"

const VARIABLE = /\{%-?\s*data\s+variables\.([\w.-]+)/g

/** 原文に出てくる変数のパス(`product.prodname_copilot`など)。 */
export const variablePaths = (text: string): ReadonlyArray<string> => [...text.matchAll(VARIABLE)].map((match) => capture(match, 1))

/** 原文に出てくる変数のうち、値を決められないもののパス。訳文では`{% data … %}`の字面が残るので、記録に残す。 */
export const unresolvedVariables = (text: string, resolve: (path: string) => string | undefined): ReadonlyArray<string> => [
  ...new Set(variablePaths(text).filter((path) => resolve(path) === undefined))
]

/** 変数のパスの先頭。`data/variables/`のファイル名(拡張子なし)になる。 */
export const variableFile = (path: string): string => path.split(".")[0] ?? ""

/** 変数のファイルの、原文のリポジトリでのパス。 */
export const variableFilePath = (file: string): string => `data/variables/${file}.yml`

const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> => typeof value === "object" && value !== null

const parseOrEmpty = (yaml: string | undefined): unknown => {
  try {
    return yaml === undefined ? {} : parseYaml(yaml)
  } catch {
    return {}
  }
}

/** 文字列にLiquidのタグか出力があるか。 */
export const hasLiquid = (text: string): boolean => /\{%|\{\{/.test(text)

/** 取得した変数のファイルから、変数のパスを、書かれたままの値(Liquidを含む)に変える関数を作る。 */
export const rawVariables = (files: ReadonlyMap<string, string | undefined>): ((path: string) => string | undefined) => {
  const parsed = new Map([...files].map(([file, yaml]) => [file, parseOrEmpty(yaml)]))

  return (path) => {
    const [file = "", ...keys] = path.split(".")
    let node: unknown = parsed.get(file)

    for (const key of keys) {
      node = isRecord(node) ? node[key] : undefined
    }

    return typeof node === "string" ? node : undefined
  }
}

const VARIABLE_TAG = /\{%-?\s*data\s+variables\.([\w.-]+)\s*-?%\}/g
const MAX_NESTING = 5

/**
 * 取得した変数のファイルから、変数のパスを値に変える関数を作る。
 *
 * 値にLiquidが入っているものは、`expanded`に読者の版(fpt)で展開した値があればそれを使い、無ければ決めない(`undefined`)。
 * 展開した値の中の変数は、その値に置き換える。決められない変数を含む値は決めない。
 */
export const variableResolver = (
  files: ReadonlyMap<string, string | undefined>,
  expanded: ReadonlyMap<string, string | undefined> = new Map()
): ((path: string) => string | undefined) => {
  const raw = rawVariables(files)

  const resolve = (path: string, depth: number): string | undefined => {
    const value = raw(path)
    const text = value !== undefined && hasLiquid(value) ? expanded.get(path) : value
    let complete = true

    const out = text?.replaceAll(VARIABLE_TAG, (_all, inner: string) => {
      const nested = depth < MAX_NESTING ? resolve(inner, depth + 1) : undefined
      complete &&= nested !== undefined

      return nested ?? ""
    })

    return complete ? out : undefined
  }

  return (path) => resolve(path, 0)
}

const OTHER_TAG = /\{%-?[\s\S]*?-?%\}/g

/** 短い文(題名など)の`{% data variables.… %}`を値にし、値が分からない変数とそのほかのLiquidのタグは除く。 */
export const replaceVariables = (text: string, resolve: (path: string) => string | undefined): string =>
  text
    .replaceAll(VARIABLE_TAG, (_all, path: string) => resolve(path) ?? "")
    .replaceAll(OTHER_TAG, "")
    .replaceAll(/\s+/g, " ")
    .trim()

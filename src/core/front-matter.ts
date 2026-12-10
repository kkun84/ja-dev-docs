/**
 * GitHub Docsの原文のフロントマターのうち、Liquidを展開して訳すものを扱う。
 *
 * 題名、導入文、「Who can use this feature?」の囲みに出す`permissions`と`product`は、値にLiquidを含む。
 * 原文のサイトはこれらを描画するので、本文と同じく訳す前に展開し、1行のJSONの文字列に書き直す。
 */
import { Option, Schema } from "effect"
import { parse as parseYaml } from "yaml"
import { capture } from "./text.ts"

/** 分類のページの、下のページの一覧を入れるキー。原文には無く、翻訳のジョブが足す。 */
export const CHILD_PAGES_KEY = "childPages"

const FrontMatter = Schema.Struct({
  title: Schema.optional(Schema.String),
  shortTitle: Schema.optional(Schema.String),
  intro: Schema.optional(Schema.String),
  permissions: Schema.optional(Schema.String),
  product: Schema.optional(Schema.String),
  children: Schema.optional(Schema.Array(Schema.String)),
  versions: Schema.optional(Schema.Record(Schema.String, Schema.Unknown))
})
type FrontMatter = typeof FrontMatter.Type

const decodeFrontMatter = Schema.decodeUnknownOption(FrontMatter)

const parseOrUndefined = (yaml: string): unknown => {
  try {
    return parseYaml(yaml)
  } catch {
    return undefined
  }
}

/** フロントマター(`---`の間)を読む。YAMLとして読めないか、形が違えば`undefined`。 */
export const readFrontMatter = (front: string): FrontMatter | undefined => Option.getOrUndefined(decodeFrontMatter(parseOrUndefined(front)))

/** Liquidを展開してから訳すキーと、その値。 */
export const liquidFields = (front: FrontMatter): ReadonlyMap<string, string> => {
  const fields: ReadonlyArray<readonly [string, string | undefined]> = [
    ["title", front.title],
    ["shortTitle", front.shortTitle],
    ["intro", front.intro],
    ["permissions", front.permissions],
    ["product", front.product]
  ]
  return new Map(fields.flatMap(([key, value]) => (value === undefined ? [] : [[key, value] as const])))
}

/**
 * フロントマターのキーの値を書き換える。キーの行と、続く字下げした行(複数行の値)を、1行のJSONの文字列に置き換える。
 * 無いキーは末尾に足す。
 */
export const replaceFields = (front: string, values: ReadonlyMap<string, string>): string => {
  const lines = front.split("\n")
  const out: string[] = []
  const written = new Set<string>()
  for (let index = 0; index < lines.length; index += 1) {
    const key = capture(/^(\w+):/.exec(lines[index] ?? ""), 1)
    const value = values.get(key)
    if (value === undefined) {
      out.push(lines[index] ?? "")
      continue
    }
    out.push(`${key}: ${JSON.stringify(value)}`)
    written.add(key)
    while (/^(?:[ \t]|$)/.test(lines[index + 1] ?? "x") && index + 1 < lines.length) {
      index += 1
    }
  }
  return [...out, ...[...values].filter(([key]) => !written.has(key)).map(([key, value]) => `${key}: ${JSON.stringify(value)}`)].join("\n")
}

/** ページが読者の版(fpt)にあるか。`versions`の`feature`は、機能の名前で引いて決める。 */
export const inFreeProTeam = (front: FrontMatter, featureEnabled: (name: string) => boolean): boolean =>
  "fpt" in (front.versions ?? {}) || versionFeatures(front).some((name) => featureEnabled(name))

/** `versions`の`feature`に書かれた機能の名前。 */
export const versionFeatures = (front: FrontMatter): ReadonlyArray<string> => {
  const feature = front.versions?.["feature"]
  if (typeof feature === "string") {
    return [feature]
  }
  return Array.isArray(feature) ? feature.filter((name): name is string => typeof name === "string") : []
}

/** 下のページ1つ。 */
export interface ChildPage {
  /** 原文のサイトでのパス(`/get-started/learning-about-github/githubs-plans`)。 */
  readonly href: string
  readonly title: string
  readonly intro: string | undefined
}

/**
 * 下のページの一覧を、訳せるMarkdownのリストにする。題名はリンクの文、導入文はその下の段落。
 * 原文のサイトの目次(`table-of-contents`)と同じ並び。
 */
export const childPagesMarkdown = (children: ReadonlyArray<ChildPage>): string =>
  children
    .map(({ href, title, intro }) => {
      const link = `* [${title}](${href})`
      return intro === undefined ? link : `${link}\n\n  ${intro.replaceAll("\n", "\n  ")}`
    })
    .join("\n")

/** 下のページのパス。原文の`children`は親からの相対パス(`/githubs-plans`)。 */
export const childHref = (parentPath: string, child: string): string =>
  `/${[parentPath.replace(/^en(?:\/|$)/, ""), child.replaceAll(/^\/+|\/+$/g, "")].filter((part) => part !== "").join("/")}`

// 層ごとに、読み込んでよい外部パッケージを許可リストで決め、それ以外の読み込みを見つける。
// fallowのrule packは禁止リストしか書けず、新しいパッケージを足すと素通りするため、この検査を別に置く。
// 経緯はREADME.mdにある。

/** 純粋な構文解析のライブラリ。AGENTS.mdで機能核に許したもの。 */
const PURE_PARSERS: ReadonlyArray<string> = [
  "effect",
  "unified",
  "remark-parse",
  "remark-gfm",
  "mdast-util-to-string",
  "github-slugger",
  "yaml",
  "@rgrove/parse-xml"
]

/** 型だけを読み込んでよいパッケージ。実行時には何も読み込まれない。 */
const SYNTAX_TREE_TYPES: ReadonlyArray<string> = ["mdast", "hast", "unist"]

/** 層1つ。`prefix`で始まるファイル(テストを除く)に、`allow`の外のパッケージを読み込ませない。 */
interface Zone {
  readonly prefix: string
  readonly allow: ReadonlyArray<string>
  readonly typeOnly: ReadonlyArray<string>
}

/**
 * 許可リストのある層。殻(src/layers/node、src/entrypoints/node、src/entrypoints/site)は、
 * 外とのやりとりを受け持つので許可リストを持たない。Node.jsの組み込みモジュールはfallowが検査する。
 */
const ZONES: ReadonlyArray<Zone> = [
  { prefix: "src/core/", allow: PURE_PARSERS, typeOnly: SYNTAX_TREE_TYPES },
  { prefix: "src/services/", allow: PURE_PARSERS, typeOnly: SYNTAX_TREE_TYPES },
  // Cloudflare Workerの中で動く層。Workerを小さく保つため、effectだけにする。
  { prefix: "src/layers/shared/", allow: ["effect"], typeOnly: [] },
  { prefix: "src/layers/d1/", allow: ["effect"], typeOnly: [] },
  { prefix: "src/layers/http/", allow: ["effect"], typeOnly: [] },
  { prefix: "src/layers/cloudflare/", allow: ["effect"], typeOnly: [] },
  { prefix: "src/entrypoints/worker/", allow: ["effect"], typeOnly: [] },
  // 画面の部品。表示だけを書き、計算はsrc/entrypoints/siteを通す。
  // mermaidは、Mermaidのページだけで読み込む図の描画(site/diagrams.ts)が使う。
  { prefix: "site/", allow: ["effect", "mermaid"], typeOnly: ["hast"] }
]

/** 読み込み1つ。 */
interface Import {
  readonly specifier: string
  readonly typeOnly: boolean
  readonly index: number
}

// import文、export ... from、import()を拾う。oxfmtが整えたコードを前提にする。
const STATEMENT = /\b(import|export)\s+(type\s+)?(?:[^"'`;]*?\sfrom\s*)?["']([^"']+)["']/g
const DYNAMIC = /\bimport\(\s*["']([^"']+)["']\s*\)/g

/** ソースから読み込みを拾う。 */
export const importsOf = (source: string): ReadonlyArray<Import> => [
  ...Array.from(source.matchAll(STATEMENT), (match) => ({
    specifier: match[3] ?? "",
    typeOnly: match[2] !== undefined,
    index: match.index
  })),
  ...Array.from(source.matchAll(DYNAMIC), (match) => ({ specifier: match[1] ?? "", typeOnly: false, index: match.index }))
]

/** 読み込みの指定から、パッケージの名前を取り出す。相対パスは`undefined`。 */
export const packageOf = (specifier: string): string | undefined => {
  if (specifier.startsWith(".") || specifier.startsWith("/")) {
    return undefined
  }

  const parts = specifier.split("/")

  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]
}

/** ファイルが属する層。テスト(tearのモデルテストを含む)と、許可リストの無い層は`undefined`。 */
export const zoneOf = (path: string): Zone | undefined =>
  path.endsWith(".test.ts") || path.endsWith(".tear.ts") ? undefined : ZONES.find((zone) => path.startsWith(zone.prefix))

/** 層の許可リストの外にある読み込み。 */
export const violations = (path: string, source: string): ReadonlyArray<Import & { readonly message: string }> => {
  const zone = zoneOf(path)

  if (zone === undefined) {
    return []
  }

  return importsOf(source).flatMap((found) => {
    const name = packageOf(found.specifier)

    if (name === undefined || zone.allow.includes(name) || (found.typeOnly && zone.typeOnly.includes(name))) {
      return []
    }

    const kind = zone.typeOnly.includes(name) ? "型だけなら読み込めます(import type)" : "許可リストにありません"

    return [{ ...found, message: `${zone.prefix}から"${found.specifier}"は読み込めません。${kind}` }]
  })
}

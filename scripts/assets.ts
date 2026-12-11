// サイトのHTMLの外に置くもの。ブラウザのJS、CSS、Codiconsのフォント、Pagefindの検索の索引。
import { cp, mkdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { build } from "esbuild"
import * as pagefind from "pagefind"
import type { UntranslatedEntry } from "../src/entrypoints/site/pages.ts"
import { ASSETS, CODICONS } from "./document.ts"

// 土台、このサイト独自の面、穴の奥の原文のサイトの作り、の順。
const STYLES = ["base.css", "own.css", "origin.css"] as const

/**
 * `out`に書き出したHTMLの横に、ブラウザで読むものと検索の索引を書く。`root`はリポジトリの場所。
 * 検索の索引には、訳したページの本文のほかに、訳していないページ`untranslated`の原文の題名も入れる。
 */
export const writeAssets = async (root: string, out: string, untranslated: ReadonlyArray<UntranslatedEntry>): Promise<void> => {
  await build({
    entryPoints: [join(root, "site/client.ts")],
    outfile: join(out, ASSETS, "client.js"),
    bundle: true,
    format: "esm",
    platform: "browser",
    target: "es2022",
    minify: true,
    logLevel: "warning"
  })
  // CSSは役割ごとのファイルに分けて書き、決めた順に1つにつなげて配る。
  const styles = await Promise.all(STYLES.map((name) => readFile(join(root, "site/styles", name), "utf8")))
  await writeFile(join(out, ASSETS, "style.css"), styles.join("\n"))
  // VS Codeのアイコンのフォント(CC-BY-4.0)。CSSとフォントと使用許諾を、そのまま同じサイトから配る。
  const codicons = dirname(createRequire(import.meta.url).resolve("@vscode/codicons/package.json"))
  await mkdir(join(out, dirname(CODICONS)), { recursive: true })
  for (const file of ["dist/codicon.css", "dist/codicon.ttf", "LICENSE"]) {
    await cp(join(codicons, file), join(out, dirname(CODICONS), file.replace(/^dist\//, "")))
  }

  const { index } = await pagefind.createIndex({})
  if (index === undefined) {
    throw new Error("Pagefindの索引を作れませんでした")
  }
  await index.addDirectory({ path: out })
  // 訳したページと同じ日本語の索引に入れ、1回の検索で両方を引けるようにする。
  for (const entry of untranslated) {
    await index.addCustomRecord({
      url: entry.url,
      content: `${entry.title} ${entry.trail}`,
      language: "ja",
      meta: { title: entry.title, trail: entry.trail, status: "untranslated" }
    })
  }
  await index.writeFiles({ outputPath: join(out, "pagefind") })
  await pagefind.close()
}

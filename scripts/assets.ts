// サイトのHTMLの外に置くもの。ブラウザのJS、Mermaidの図を描くJS、CSS、Codiconsのフォント、Pagefindの検索の索引。
import { cp, mkdir, readFile, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { build } from "esbuild"
import * as pagefind from "pagefind"
import { ASSETS, CODICONS, DIAGRAMS } from "./document.ts"

// 土台、このサイト独自の面、穴の奥の原文のサイトの作り、の順。
const STYLES = ["base.css", "own.css", "origin.css"] as const

/** `out`に書き出したHTMLの横に、ブラウザで読むものと検索の索引を書く。`root`はリポジトリの場所。 */
export const writeAssets = async (root: string, out: string): Promise<void> => {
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
  // Mermaidの図を描くスクリプト。Mermaidは図の種類ごとに分けたファイルにし、使う図の分だけ読む。
  await build({
    entryPoints: [join(root, "site/diagrams.ts")],
    outdir: join(out, dirname(DIAGRAMS)),
    bundle: true,
    splitting: true,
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
  await index.writeFiles({ outputPath: join(out, "pagefind") })
  await pagefind.close()
}

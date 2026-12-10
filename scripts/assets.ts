// サイトのHTMLの外に置くもの。ブラウザのJS、CSS、Codiconsのフォント、Pagefindの検索の索引。
import { cp, mkdir } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join } from "node:path"
import { build } from "esbuild"
import * as pagefind from "pagefind"
import { ASSETS, CODICONS } from "./document.ts"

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
  await cp(join(root, "site/style.css"), join(out, ASSETS, "style.css"))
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

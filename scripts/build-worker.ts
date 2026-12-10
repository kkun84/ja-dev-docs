import { readFileSync } from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"
import { cleanBuildOutputDir, getWorkerBundleDir, writeAssets, writeRootConfig, writeWorkerConfig } from "@cloudflare/build-output-utils"
import { loadAndParseConfig } from "@cloudflare/config"
import { build } from "esbuild"

// Workerをまとめ、サイトのビルド(dist/)と合わせて、cfが読むBuild Output(.cloudflare/output/)を書く。
// デプロイは `cf deploy --prebuilt` で、ここで書いたものをそのまま出す。
// `--preview` を付けると、プレビューの設定(cloudflare.config.tsのisPreview)で書く。こちらは `cf previews deploy --prebuilt` で出す。
//
// cfのbuildはViteかフレームワークのアダプターに任せる作りだが、Workerに訳文やサイトの部品を入れないため
// (docs/design.md)、Workerは自分でesbuildでまとめる。
//
// まとめたWorkerの大きさがbudgets.jsonの上限に収まっていることも確かめる。importを1つ足しただけで
// Markdownの解析がまるごと入ることがあるので、大きさで気づけるようにする。
const ROOT = process.cwd()
const ASSETS_DIRECTORY = "dist"
const MAIN_MODULE = "index.js"

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null

const budgets: unknown = JSON.parse(readFileSync(join(ROOT, "budgets.json"), "utf8"))
const worker = isRecord(budgets) ? budgets["worker"] : undefined
const limit = isRecord(worker) && typeof worker["gzipBytes"] === "number" ? worker["gzipBytes"] : 0

const context = { isPreview: process.argv.includes("--preview"), mode: "production" }
const { config } = await loadAndParseConfig(join(ROOT, "cloudflare.config.ts"), context)
const entrypoint = config.worker?.entrypoint
if (config.worker === undefined || typeof entrypoint !== "string") {
  throw new TypeError("cloudflare.config.ts の worker.entrypoint にWorkerの入口のパスを書いてください")
}

await cleanBuildOutputDir(ROOT)
const bundleDirectory = getWorkerBundleDir(ROOT)
await build({
  entryPoints: [join(ROOT, entrypoint)],
  outfile: join(bundleDirectory, MAIN_MODULE),
  bundle: true,
  format: "esm",
  platform: "neutral",
  target: "es2024",
  conditions: ["workerd", "worker", "browser"],
  mainFields: ["module", "main"],
  logLevel: "warning"
})
await writeAssets({ root: ROOT, sourceDirectory: join(ROOT, ASSETS_DIRECTORY) })
await writeWorkerConfig({
  root: ROOT,
  config: config.worker,
  manifest: { type: "complete", mainModule: MAIN_MODULE, modules: { [MAIN_MODULE]: { type: "esm" } } }
})
await writeRootConfig({ root: ROOT, buildContext: context, producer: { name: "ja-dev-docs/scripts/build-worker.ts", version: "1" } })

const size = gzipSync(readFileSync(join(bundleDirectory, MAIN_MODULE))).length
const summary = `Workerのバンドル: gzipで${size}バイト(上限${limit}バイト)`
if (size > limit) {
  process.stderr.write(
    `${summary}\n上限を超えました。Workerが読み込むimportを確かめるか、budgets.jsonの上限を理由を付けて上げてください。\n`
  )
  process.exitCode = 1
} else {
  process.stdout.write(`${summary}\n`)
}

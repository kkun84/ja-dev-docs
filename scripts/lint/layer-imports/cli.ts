// 層ごとの外部パッケージの許可リストを検査する。自動では直さない。
// 使い方: node scripts/lint/layer-imports/cli.ts [paths...]
// パスを渡さなければリポジトリ全体を検査する。判定はrule.ts、経緯はREADME.mdにある。
import { readFileSync } from "node:fs"
import { relative } from "node:path"
import { type CliResult, REPO_ROOT, listFiles, report, runAsCli } from "../shared/files.ts"
import { lineColumnAt } from "../shared/text.ts"
import { violations, zoneOf } from "./rule.ts"

export const run = (args: ReadonlyArray<string>): CliResult => {
  const files = listFiles(args, REPO_ROOT)
    .map((file) => ({ file, path: relative(REPO_ROOT, file) }))
    .filter(({ path }) => path.endsWith(".ts") && zoneOf(path) !== undefined)

  const lines = files.flatMap(({ file, path }) => {
    const source = readFileSync(file, "utf8")

    return violations(path, source).map((found) => {
      const { line, column } = lineColumnAt(source, found.index)

      return `${path}:${line}:${column}: ${found.message}`
    })
  })

  return report("layer-imports", lines)
}

if (import.meta.main) {
  runAsCli(run)
}

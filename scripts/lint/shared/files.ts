// 自作lintが共通で使う、検査するファイルの列挙と、CLIの出力。
import { lstatSync, readdirSync } from "node:fs"
import { basename, join, relative, resolve, sep } from "node:path"

/** リポジトリの根。パスを渡されなかったときに検査する場所で、出力のパスの起点。 */
export const REPO_ROOT = resolve(import.meta.dirname, "../../..")

/** CLIの結果。 */
export interface CliResult {
  readonly output: string
  readonly exitCode: number
}

/** 検査しないディレクトリ。生成物とキャッシュ。contentは翻訳のジョブが書く訳文で、人が書く文章ではない。 */
const SKIP_DIRS: ReadonlySet<string> = new Set([
  ".git",
  "node_modules",
  "dist",
  "coverage",
  ".direnv",
  ".fallow",
  ".rumdl_cache",
  ".cloudflare",
  "test-results",
  "playwright-report",
  "content"
])

/** 検査しない、根からのパス。ほかのリポジトリから写したコードで、写し元の書き方のまま置く。 */
const VENDORED: ReadonlyArray<string> = ["tools/oxlint/anti-slop"]

const isVendored = (path: string, root: string): boolean => {
  const fromRoot = relative(root, path).replaceAll(sep, "/")

  return VENDORED.some((vendored) => fromRoot === vendored || fromRoot.startsWith(`${vendored}/`))
}

const LOCKFILES: ReadonlySet<string> = new Set(["pnpm-lock.yaml", "package-lock.json", "yarn.lock", "bun.lockb"])

/** 機械が書くロックファイルか。検査しない。 */
export const isLockfileName = (name: string): boolean => LOCKFILES.has(name) || name.endsWith(".lock")

const walk = (dir: string, root: string, out: string[]): void => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)

    if (isVendored(path, root)) {
      continue
    }

    if (entry.isDirectory() && !SKIP_DIRS.has(entry.name)) {
      walk(path, root, out)
    } else if (entry.isFile() && !isLockfileName(entry.name)) {
      out.push(path)
    }
  }
}

const collect = (path: string, root: string, out: string[]): void => {
  const stat = lstatSync(path, { throwIfNoEntry: false })

  if (isVendored(path, root)) {
    return
  }

  if (stat?.isDirectory() === true) {
    walk(path, root, out)
  } else if (stat?.isFile() === true && !isLockfileName(basename(path))) {
    out.push(path)
  }
}

/**
 * 検査するファイルの絶対パス。`paths`が空ならリポジトリ全体を探す。
 * シンボリックリンクは、リンク先を二重に数えないよう辿らない。
 */
export const listFiles = (paths: ReadonlyArray<string>, root: string): ReadonlyArray<string> => {
  const out: string[] = []

  for (const path of paths.length > 0 ? paths : [root]) {
    collect(resolve(path), root, out)
  }

  return out
}

/** 違反の一覧を出力して終了コードを決める。 */
export const report = (name: string, lines: ReadonlyArray<string>): CliResult =>
  lines.length === 0
    ? { output: `${name}: no violations found\n`, exitCode: 0 }
    : { output: `${lines.join("\n")}\n${name}: ${lines.length} violation(s) found\n`, exitCode: 1 }

/** CLIとして実行されたときに`run`を呼ぶ。テストからは`run`を直接呼ぶ。 */
export const runAsCli = (run: (args: ReadonlyArray<string>) => CliResult): void => {
  const { output, exitCode } = run(process.argv.slice(2))
  process.stdout.write(output)
  process.exitCode = exitCode
}

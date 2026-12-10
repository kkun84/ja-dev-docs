import { describe, expect, it } from "vitest"
import { checkCommands, checkNpmrc, checkPackageJson, checkWorkspace } from "./rule.ts"

const valid = [
  "minimumReleaseAge: 10080",
  "engineStrict: true",
  "trustPolicy: no-downgrade",
  "blockExoticSubdeps: true",
  "allowBuilds:",
  "  lefthook: true",
  '  "@vscode/vsce-sign": false'
].join("\n")

const TODAY = "2026-12-10"

describe("checkWorkspace", () => {
  it("必須の設定が揃っていれば通す", () => {
    expect(checkWorkspace(valid, TODAY)).toStrictEqual([])
  })

  it("必須の設定が無ければ指摘する", () => {
    expect(checkWorkspace("", TODAY)).toHaveLength(4)
  })

  it("minimumReleaseAgeを緩めたら指摘する", () => {
    expect(checkWorkspace(valid.replace("10080", "10079"), TODAY)).toStrictEqual([
      "pnpm-workspace.yaml: minimumReleaseAge must be >= 10080"
    ])
  })

  it("除外の一覧には、許した名前@版だけを期限まで書ける", () => {
    const exclude = (entry: string) => `${valid}\nminimumReleaseAgeExclude:\n  - "${entry}"`

    expect(checkWorkspace(exclude("cf@1.0.0"), "2026-12-17")).toStrictEqual([])
    expect(checkWorkspace(exclude("cf@1.0.0"), "2026-12-18")).toStrictEqual([
      "pnpm-workspace.yaml: the exception for cf@1.0.0 expired on 2026-12-17; remove it"
    ])
    expect(checkWorkspace(exclude("cf"), TODAY)).toStrictEqual(["pnpm-workspace.yaml: minimumReleaseAgeExclude must not list cf"])
    expect(checkWorkspace(exclude("cf@1.0.1"), TODAY)).toStrictEqual([
      "pnpm-workspace.yaml: minimumReleaseAgeExclude must not list cf@1.0.1"
    ])
  })

  it("除外を一覧でない形で書いたら指摘する", () => {
    expect(checkWorkspace(`${valid}\nminimumReleaseAgeExclude: cf@1.0.0`, TODAY)).toStrictEqual([
      "pnpm-workspace.yaml: minimumReleaseAgeExclude must be a list of name@version"
    ])
  })

  it("許可していないパッケージのビルドを指摘する", () => {
    expect(checkWorkspace(`${valid}\n  esbuild: true`, TODAY)).toStrictEqual(["pnpm-workspace.yaml: allowBuilds must not enable esbuild"])
  })
})

describe("checkPackageJson", () => {
  it("pnpmの設定があれば指摘する", () => {
    expect(checkPackageJson('{"pnpm": {}}')).toHaveLength(1)
    expect(checkPackageJson('{"name": "x"}')).toStrictEqual([])
  })
})

describe("checkNpmrc", () => {
  it("方針の設定の上書きを指摘する", () => {
    expect(checkNpmrc("minimum-release-age=0\nregistry=https://example.com")).toHaveLength(1)
  })
})

describe("checkCommands", () => {
  it("設定を上書きするオプションを行番号つきで指摘する", () => {
    expect(checkCommands("ci.yml", "run: pnpm install\nrun: pnpm install --config.minimumReleaseAge=0")).toStrictEqual([
      "ci.yml:2: --config.minimumReleaseAge overrides the pnpm supply-chain policy"
    ])
  })

  it("lockfileを無視するインストールを指摘する", () => {
    expect(checkCommands("ci.yml", "pnpm install --no-frozen-lockfile")).toHaveLength(1)
  })

  it("似た名前の別のオプションは指摘しない", () => {
    expect(checkCommands("ci.yml", "pnpm install --frozen-lockfile")).toStrictEqual([])
  })
})

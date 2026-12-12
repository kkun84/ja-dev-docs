// Workerが翻訳のワークフローを起動するトークンが、使えて、すぐには切れないかを確かめる。
// 使えないか、14日以内に切れるなら、理由を出して終了コードを1にする。デプロイのワークフローから動かす。
//
//   node src/entrypoints/node/check-dispatch-token.ts
//
// 必要な環境変数: DISPATCH_TOKEN
// 任意の環境変数: GITHUB_REPOSITORY(既定はkkun84/ja-dev-docs)
import { Clock, Effect, Option } from "effect"
import { describeVerdict, judgeDispatchToken, needsAttention } from "../../core/dispatch-token.ts"
import { probeDispatchToken } from "../../layers/http/workflow-dispatcher.ts"
import { runMain } from "./runtime.ts"

const environment = process.env
const token = environment["DISPATCH_TOKEN"]

const options = {
  fetch,
  repo: environment["GITHUB_REPOSITORY"] ?? "kkun84/ja-dev-docs",
  workflow: "translate.yml",
  ref: "main",
  token
}

runMain(
  Effect.gen(function* () {
    const probe = token === undefined || token === "" ? undefined : Option.getOrUndefined(yield* probeDispatchToken(options))
    const verdict = judgeDispatchToken(token, probe, new Date(yield* Clock.currentTimeMillis))
    const message = describeVerdict(verdict)

    if (!needsAttention(verdict)) {
      process.stdout.write(`${message}\n`)

      return 0
    }

    // Actionsの画面の注釈にも出す。
    process.stdout.write(`::error title=DISPATCH_TOKEN::${message}\n`)

    return 1
  })
)

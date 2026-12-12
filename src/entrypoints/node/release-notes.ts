// VS Codeのいちばん新しいリリースノートが、まだ訳されていなければ、そのURLを出力する。
// 毎週のワークフロー(.github/workflows/release-notes.yml)が、出力されたURLを翻訳に回す。
//
//   node src/entrypoints/node/release-notes.ts
//
// 任意の環境変数: GITHUB_TOKEN、GITHUB_OUTPUT
import { Effect, Layer, Option } from "effect"
import { sourceRepositoryLayer } from "../../layers/http/source-repository.ts"
import { githubOutputLayer } from "../../layers/node/job-output.ts"
import { JobOutput } from "../../services/ports.ts"
import { untranslatedReleaseNotes } from "../../services/release-notes.ts"
import { runMain, storeLayer } from "./runtime.ts"

const environment = process.env

const layer = Layer.mergeAll(
  sourceRepositoryLayer({ fetch, githubToken: environment["GITHUB_TOKEN"] }),
  storeLayer,
  githubOutputLayer(environment["GITHUB_OUTPUT"])
)

const program = Effect.gen(function* () {
  const url = yield* untranslatedReleaseNotes()
  yield* (yield* JobOutput).set(
    "url",
    Option.getOrElse(url, () => "")
  )
})

runMain(program.pipe(Effect.provide(layer)))

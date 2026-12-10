import { describe, expect, it } from "@effect/vitest"
import { Effect, Option } from "effect"
import { testLayer } from "../layers/test/index.ts"
import { SourceNotFound } from "./errors.ts"
import { untranslatedReleaseNotes } from "./release-notes.ts"

const files = {
  "microsoft/vscode-docs:release-notes/v1_146.md": "# 1.146\n",
  "microsoft/vscode-docs:release-notes/v1_147.md": "# 1.147\n",
  "microsoft/vscode-docs:release-notes/images/v1_147/a.png": ""
}

describe("untranslatedReleaseNotes", () => {
  it.effect("いちばん新しいリリースノートが未訳なら、そのURLを返す", () =>
    Effect.gen(function* () {
      const stored = [{ page: "code.visualstudio.com/updates/v1_146", markdown: "", record: "{}" }]
      const url = yield* untranslatedReleaseNotes().pipe(Effect.provide(testLayer({ files, stored })))

      expect(url).toStrictEqual(Option.some("https://code.visualstudio.com/updates/v1_147"))
    })
  )

  it.effect("もう訳してあればNone", () =>
    Effect.gen(function* () {
      const stored = [{ page: "code.visualstudio.com/updates/v1_147", markdown: "", record: "{}" }]
      const url = yield* untranslatedReleaseNotes().pipe(Effect.provide(testLayer({ files, stored })))

      expect(url).toStrictEqual(Option.none())
    })
  )

  it.effect("リリースノートが1つも無ければ、SourceNotFoundで失敗する", () =>
    Effect.gen(function* () {
      const error = yield* Effect.flip(untranslatedReleaseNotes().pipe(Effect.provide(testLayer({ files: {} }))))

      expect(error).toBeInstanceOf(SourceNotFound)
    })
  )
})

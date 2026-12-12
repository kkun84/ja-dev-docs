import { Effect, Schema } from "effect"
import { parse as parseYaml } from "yaml"
import { StoreFailed } from "./errors.ts"
import { TranslationStore } from "./ports.ts"

// 用語集は、原文のサイトごとの、変数のパスと訳語の表。
const Glossaries = Schema.Record(Schema.String, Schema.Record(Schema.String, Schema.String))
const decodeGlossaries = Schema.decodeUnknownEffect(Glossaries)
const GLOSSARY_FILE = "data/glossary.yml"

/** 原文のサイトの用語集を読む。変数ごとに、訳文でどう書くかが決めてある。 */
export const loadGlossary = Effect.fn("loadGlossary")(function* (host: string) {
  const yaml = yield* (yield* TranslationStore).glossary

  const glossaries = yield* Effect.try({
    try: () => decodeGlossaries(parseYaml(yaml) ?? {}),
    catch: (error) => new StoreFailed({ path: GLOSSARY_FILE, detail: String(error) })
  }).pipe(
    Effect.flatten,
    Effect.catchTag("SchemaError", (issue) => Effect.fail(new StoreFailed({ path: GLOSSARY_FILE, detail: String(issue) })))
  )

  return glossaries[host] ?? {}
})

import { Layer } from "effect"
import { Translator } from "../../services/ports.ts"

/** モデルの指定の先頭で、訳すサービスを選ぶ。どれにも当たらなければ`fallback`で訳す */
export const routedTranslatorLayer = (
  fallback: Translator["Service"],
  routes: ReadonlyArray<readonly [prefix: string, service: Translator["Service"]]>
): Layer.Layer<Translator> =>
  Layer.succeed(Translator, {
    translate: (spec, segments, legend, guide) =>
      (routes.find(([prefix]) => spec.startsWith(prefix))?.[1] ?? fallback).translate(spec, segments, legend, guide)
  })

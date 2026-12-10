/**
 * PLaMo 3 Translate API(PFNの翻訳特化モデル)への要求の組み立てと、応答の解釈
 *
 * 1回の要求で訳せるのは1つの文章だけで、断片をJSONで渡す形は使えない。断片は改行を含まないので、空行で区切ってまとめて送り、
 * 訳を空行で分ける。数が合わなければ、断片を1つずつ送り直す
 */
import { Option, Schema } from "effect"
import type { Guide } from "./guide.ts"
import { parseSpec } from "./model.ts"
import type { Segment } from "./segment.ts"

/** PLaMo APIの、Chat Completions互換の翻訳のエンドポイント */
export const PLAMO_ENDPOINT = "https://api.platform.preferredai.jp/v1/chat/completions"
// 1回にまとめて送る原文の文字数の上限。入力と出力の合計が32,768トークンを超えると打ち切られる
const MAX_BATCH_CHARACTERS = 2000
const SEPARATOR = "\n\n"

/** 断片を、1回の要求で送るまとまりに分ける。1つの断片が上限より長ければ、それだけで1つのまとまりにする */
export const plamoBatches = (segments: ReadonlyArray<Segment>): ReadonlyArray<ReadonlyArray<Segment>> => {
  const batches: Segment[][] = []
  let current: Segment[] = []
  let size = 0
  for (const segment of segments) {
    if (current.length > 0 && size + segment.text.length > MAX_BATCH_CHARACTERS) {
      batches.push(current)
      current = []
      size = 0
    }
    current.push(segment)
    size += segment.text.length + SEPARATOR.length
  }
  return current.length === 0 ? batches : [...batches, current]
}

// 目印の対応表のうち、送る断片にある目印を文脈に書く。PLaMoは用語集と文脈しか受け取らないため。`<|plamo:`を含む値は拒否されるので除く
const contextOf = (legend: Readonly<Record<string, string>>, guide: Guide, segmentsText: string): string =>
  [
    guide.document,
    "Text of the form ⟦K7QM⟧ is a placeholder for code, a URL, or a name. Copy every placeholder unchanged.",
    ...Object.entries(legend)
      .filter(([id, meaning]) => !meaning.includes("<|plamo:") && segmentsText.includes(`⟦${id}⟧`))
      .map(([id, meaning]) => `⟦${id}⟧ = ${meaning}`)
  ]
    .filter((line) => line !== "")
    .join("\n")

/** PLaMoへ送るHTTPの要求の本文。APIキーは含まない */
export const plamoRequest = (
  spec: string,
  segments: ReadonlyArray<Segment>,
  legend: Readonly<Record<string, string>>,
  guide: Guide
): { readonly url: string; readonly body: string } => ({
  url: PLAMO_ENDPOINT,
  body: JSON.stringify({
    model: parseSpec(spec).model,
    messages: [{ role: "user", content: segments.map((segment) => segment.text).join(SEPARATOR) }],
    temperature: 0,
    chat_template_kwargs: {
      source_lang: "en",
      target_lang: "ja",
      form: "polite",
      context: contextOf(legend, guide, segments.map((segment) => segment.text).join(SEPARATOR)),
      ...(guide.terms.length === 0 ? {} : { glossary: guide.terms.map((term) => ({ source: term.en, target: term.ja })) })
    }
  })
})

const Response = Schema.fromJsonString(
  Schema.Struct({
    choices: Schema.Array(
      Schema.Struct({ message: Schema.Struct({ content: Schema.String }), finish_reason: Schema.optional(Schema.NullOr(Schema.String)) })
    )
  })
)
const decodeResponse = Schema.decodeUnknownOption(Response)

/** PLaMoの応答 */
interface PlamoReply {
  /** 送った断片ごとの訳。訳の数が断片の数と合わなければ`undefined` */
  readonly translations: ReadonlyMap<number, string> | undefined
  /** 生成が止まった理由。OpenAI互換の`stop`は、Geminiに合わせて`STOP`にする */
  readonly finishReason: string | undefined
}

/** 応答の本文から、断片ごとの訳を取り出す */
export const parsePlamoResponse = (segments: ReadonlyArray<Segment>, body: string): PlamoReply => {
  const choice = Option.getOrUndefined(decodeResponse(body))?.choices[0]
  const parts = choice?.message.content.trim().split(/\n\s*\n/) ?? []
  const reason = choice?.finish_reason ?? undefined
  return {
    translations:
      parts.length === segments.length ? new Map(segments.map((segment, index) => [segment.id, parts[index]?.trim() ?? ""])) : undefined,
    finishReason: reason === "stop" ? "STOP" : reason
  }
}

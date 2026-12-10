/**
 * Geminiへの要求の組み立てと、応答の解釈。
 *
 * モデルには、訳す断片と共通の指示、目印の対応表だけを送る。返答の形はAPIの構造化出力で強制し、
 * 受け取った後にSchemaでも確かめる。
 */
import { Option, Schema } from "effect"
import { parseSpec } from "./model.ts"
import type { Guide } from "./guide.ts"
import type { Segment } from "./segment.ts"

export const INSTRUCTIONS = `\
You translate English software documentation into Japanese for developers.

The input is a JSON object with "segments", an ordered list of text fragments from one Markdown page. Read them all as one document for context, and translate each fragment.

Return a JSON object with "translations": one entry per input segment, in the same order, with the same "id".

The input may also have:
- "document": which documentation page the segments come from.
- "glossary": terms that appear in these segments, with the Japanese form to use ("ja") and notes. Use the glossary form every time the term appears. When "ja" is the English term itself, keep it in English.
- "placeholders": maps each placeholder ID to the content it stands for. Use it only to understand the sentence, for example to choose the right Japanese particle. Never copy those values into the output; write the placeholder instead.
- "issues" on a segment: problems found in an earlier translation of that segment. Avoid them this time. "placeholder" means a placeholder was dropped, repeated, changed, or replaced by its content. "number:N" means the number N is missing. "style" means a sentence used the plain form (だ・である) or addressed the reader as あなた. "length" means part of the content was dropped or added. "untranslated" means the text was left in English. "html tag", "block structure", "table pipe", "new link", "newline", and "page structure" mean the Markdown or HTML syntax was changed.

Each fragment may contain:
- Placeholders of the form ⟦K7QM⟧. They stand for code, URLs, product names, and template tags. Copy each one exactly, as many times as it appears in that fragment. The four characters are an arbitrary ID with no meaning.
- Markdown inline syntax: **bold**, _italic_, [link text](⟦K7QM⟧), and inline HTML tags. Keep the syntax and translate the text inside it, including link text that is the title of another page. Keep the HTML tags unchanged. Keep links, bold, italic, and HTML tags in the same order as in the source, even when Japanese word order would put them the other way; rephrase the sentence instead. Do not add bold, italics, brackets, or quotes that the source does not have.

Style:
- Use polite form (です・ます調) for every sentence. For steps, end sentences with 〜します. Use 〜してください only for warnings or required actions. Headings and table cells may end with a noun.
- Do not address the reader as あなた; omit the subject instead. Write 〜できます, not 〜することができます.
- Keep product names, feature names, and UI labels (window, view, menu, button, and command names) in English as they appear in the source. Do not add a Japanese gloss next to them.
- Keep acronyms (API, CLI, MCP, PAT) in English. When the source expands an acronym, expand it at the same place.
- Do not put spaces between Japanese and English words or numbers. Write numbers with half-width digits, and keep every number from the source.
- Write katakana words with the final long vowel (サーバー, ユーザー, フォルダー, エディター), and without spaces inside katakana compounds.
- Translate the whole meaning of each fragment. Do not summarize, omit, or add content.
- A fragment that is only a name or a code-like term may stay as it is.
`

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models"
const MAX_OUTPUT_TOKENS = 65_536

// 項目の数は指定しない。大きな数を指定すると400で拒否されることがあるため。数は受け取った後に検査する。
const RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    translations: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: { id: { type: "INTEGER" }, text: { type: "STRING" } },
        required: ["id", "text"],
        propertyOrdering: ["id", "text"]
      }
    }
  },
  required: ["translations"]
} as const

/** Geminiへ送るHTTPの要求。APIキーは含まない。 */
interface GeminiRequest {
  readonly url: string
  readonly body: string
}

const NO_GUIDE: Guide = { document: "", terms: [] }

/** モデルに渡すJSON。空の項目は入れない */
export const modelInput = (
  segments: ReadonlyArray<Segment>,
  legend: Readonly<Record<string, string>>,
  guide: Guide = NO_GUIDE
): unknown => ({
  ...(guide.document === "" ? {} : { document: guide.document }),
  ...(guide.terms.length === 0
    ? {}
    : { glossary: guide.terms.map(({ en, ja, note }) => (note === undefined ? { en, ja } : { en, ja, note })) }),
  ...(Object.keys(legend).length === 0 ? {} : { placeholders: legend }),
  segments: segments.map(({ id, text, issues }) => (issues === undefined || issues.length === 0 ? { id, text } : { id, text, issues }))
})

/** 断片と対応表から、Geminiへの要求を組み立てる。 */
export const geminiRequest = (
  spec: string,
  segments: ReadonlyArray<Segment>,
  legend: Readonly<Record<string, string>>,
  guide: Guide = NO_GUIDE
): GeminiRequest => {
  const { model, level } = parseSpec(spec)
  const input = modelInput(segments, legend, guide)
  return {
    url: `${ENDPOINT}/${model}:generateContent`,
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: INSTRUCTIONS }] },
      contents: [{ role: "user", parts: [{ text: JSON.stringify(input) }] }],
      generationConfig: {
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        ...(level === undefined ? {} : { thinkingConfig: { thinkingLevel: level } })
      }
    })
  }
}

/** モデルが返した訳。 */
export interface ModelOutput {
  /** 断片の番号と、その訳。 */
  readonly translations: ReadonlyMap<number, string>
  /** 生成が止まった理由。出力の上限で切れたときに`STOP`以外になる。 */
  readonly finishReason: string | undefined
}

/** 分けて送った要求ごとの訳を1つにする。生成が止まった理由は、`STOP`以外があればそれにする */
export const mergeOutputs = (outputs: ReadonlyArray<ModelOutput>): ModelOutput => ({
  translations: new Map(outputs.flatMap((output) => [...output.translations])),
  finishReason: outputs.map((output) => output.finishReason).find((reason) => reason !== "STOP") ?? "STOP"
})

const Response = Schema.Struct({
  candidates: Schema.optional(
    Schema.Array(
      Schema.Struct({
        content: Schema.optional(
          Schema.Struct({
            parts: Schema.optional(
              Schema.Array(Schema.Struct({ text: Schema.optional(Schema.String), thought: Schema.optional(Schema.Boolean) }))
            )
          })
        ),
        finishReason: Schema.optional(Schema.String)
      })
    )
  )
})

// 項目ごとに確かめる。形の合わない項目が1つあっても、ほかの項目の訳は使う。
const Translations = Schema.fromJsonString(Schema.Struct({ translations: Schema.optional(Schema.Array(Schema.Unknown)) }))
const Translation = Schema.Struct({ id: Schema.Finite, text: Schema.String })

const decodeResponse = Schema.decodeUnknownOption(Schema.fromJsonString(Response))
const decodeTranslations = Schema.decodeUnknownOption(Translations)
const decodeTranslation = Schema.decodeUnknownOption(Translation)

/**
 * Geminiの応答の本文から、訳を取り出す。
 *
 * 壊れたJSONや形の合わない応答は、すべての断片が落ちたものとして扱う(訳が空になる)。
 */
export const parseGeminiResponse = (body: string): ModelOutput => {
  const candidate = Option.getOrUndefined(decodeResponse(body))?.candidates?.[0]
  // 推論の過程(thought)は訳ではないので除く。
  const text = (candidate?.content?.parts ?? [])
    .filter((part) => part.thought !== true)
    .map((part) => part.text ?? "")
    .join("")
  const items = Option.getOrUndefined(decodeTranslations(text))?.translations ?? []
  const translations = new Map(
    items.flatMap((item) => Option.toArray(decodeTranslation(item))).map(({ id, text: translated }) => [id, translated])
  )
  return { translations, finishReason: candidate?.finishReason }
}

/** Geminiが要求を拒んだときに、次にどうするか。 */
type GeminiFailure =
  /** その日の無料枠を使い切った。日付が変わるまで呼ばない。 */
  | { readonly kind: "quota" }
  /** 少し待てば通る見込みがある。`delaySeconds`はGeminiが指定した待ち時間。 */
  | { readonly kind: "retry"; readonly delaySeconds: number | undefined }
  /** 待っても通らない。 */
  | { readonly kind: "fatal" }

const RETRYABLE_STATUS: ReadonlySet<number> = new Set([429, 500, 503])
const TOO_MANY_REQUESTS = 429

/** HTTPの状態コードと応答の本文から、失敗の種類を決める。 */
export const classifyGeminiFailure = (status: number, body: string): GeminiFailure => {
  if (status === TOO_MANY_REQUESTS && /PerDay/i.test(body)) {
    return { kind: "quota" }
  }
  if (!RETRYABLE_STATUS.has(status)) {
    return { kind: "fatal" }
  }
  const delay = /"retryDelay":\s*"(\d+)s"/.exec(body)?.[1]
  return { kind: "retry", delaySeconds: delay === undefined ? undefined : Number(delay) }
}

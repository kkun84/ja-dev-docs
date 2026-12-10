import { describe, expect, it } from "vitest"
import { parsePlamoResponse, PLAMO_ENDPOINT, plamoBatches, plamoRequest } from "./plamo.ts"

const reply = (content: string, finishReason: string | null = "stop"): string =>
  JSON.stringify({ choices: [{ message: { role: "assistant", content }, finish_reason: finishReason }] })

describe("plamoBatches", () => {
  it("原文の文字数の上限までまとめ、上限より長い断片はそれだけで1つにする", () => {
    const short = (id: number) => ({ id, text: "a".repeat(900) })
    const batches = plamoBatches([short(1), short(2), short(3), { id: 4, text: "b".repeat(3000) }, short(5)])

    expect(batches.map((batch) => batch.map((segment) => segment.id))).toStrictEqual([[1, 2], [3], [4], [5]])
    expect(plamoBatches([])).toStrictEqual([])
  })
})

describe("plamoRequest", () => {
  it("断片を空行でつなぎ、です・ます調、文脈、用語集を付ける。文脈には送る断片にある目印だけを書く", () => {
    const request = plamoRequest(
      "plamo-3.0-translate-trial",
      [
        { id: 1, text: "Open ⟦AAAA⟧." },
        { id: 2, text: "Save it." }
      ],
      { AAAA: "Command Palette", BBBB: "`other`", CCCC: "<|plamo:op|>" },
      { document: "GitHub Docs: About", terms: [{ en: "repository", ja: "リポジトリ" }] }
    )

    expect(request.url).toBe(PLAMO_ENDPOINT)
    expect(JSON.parse(request.body)).toStrictEqual({
      model: "plamo-3.0-translate-trial",
      messages: [{ role: "user", content: "Open ⟦AAAA⟧.\n\nSave it." }],
      temperature: 0,
      chat_template_kwargs: {
        source_lang: "en",
        target_lang: "ja",
        form: "polite",
        context:
          "GitHub Docs: About\nText of the form ⟦K7QM⟧ is a placeholder for code, a URL, or a name. Copy every placeholder unchanged.\n⟦AAAA⟧ = Command Palette",
        glossary: [{ source: "repository", target: "リポジトリ" }]
      }
    })
  })

  it("用語が無ければ用語集を付けず、文書の名前が無ければ文脈に書かない", () => {
    const body: unknown = JSON.parse(plamoRequest("plamo-x", [{ id: 1, text: "Hi" }], {}, { document: "", terms: [] }).body)

    expect(body).toStrictEqual({
      model: "plamo-x",
      messages: [{ role: "user", content: "Hi" }],
      temperature: 0,
      chat_template_kwargs: {
        source_lang: "en",
        target_lang: "ja",
        form: "polite",
        context: "Text of the form ⟦K7QM⟧ is a placeholder for code, a URL, or a name. Copy every placeholder unchanged."
      }
    })
  })
})

describe("parsePlamoResponse", () => {
  const segments = [
    { id: 1, text: "One." },
    { id: 2, text: "Two." }
  ]

  it("訳を空行で分け、断片に順に当てる。stopはSTOPにする", () => {
    expect(parsePlamoResponse(segments, reply("一つ。\n\n 二つ。 \n"))).toStrictEqual({
      translations: new Map([
        [1, "一つ。"],
        [2, "二つ。"]
      ]),
      finishReason: "STOP"
    })
  })

  it("訳の数が合わないか、応答の形が違えば、訳は無い", () => {
    expect(parsePlamoResponse(segments, reply("一つ。二つ。", "length"))).toStrictEqual({ translations: undefined, finishReason: "length" })
    expect(parsePlamoResponse(segments, "not json")).toStrictEqual({ translations: undefined, finishReason: undefined })
    expect(parsePlamoResponse(segments, reply("一つ。\n\n二つ。", null)).finishReason).toBeUndefined()
  })
})

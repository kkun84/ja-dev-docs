import { Effect } from "effect"
import { mergeOutputs, type ModelOutput } from "../../core/gemini.ts"
import type { Guide } from "../../core/guide.ts"
import { parsePlamoResponse, PLAMO_ENDPOINT, plamoBatches, plamoRequest } from "../../core/plamo.ts"
import type { Segment } from "../../core/segment.ts"
import { ModelRequestFailed } from "../../services/errors.ts"
import type { Translator } from "../../services/ports.ts"
import { withTimeout, type Fetch } from "./fetch.ts"

const TIMEOUT_MILLIS = 120_000
const MAX_ATTEMPTS = 4
// 429にRetry-Afterが無いときに待つ秒数。やり直すたびに延ばす
const BACKOFF_SECONDS = 20
const MAX_DETAIL_LENGTH = 1000
const RETRYABLE_STATUS: ReadonlySet<number> = new Set([429, 500, 502, 503])

interface PlamoOptions {
  readonly apiKey: string
  readonly fetch: Fetch
}

interface Reply {
  readonly status: number
  readonly ok: boolean
  readonly text: string
  readonly retryAfter: string | null
}

/** PLaMo 3 Translate APIで訳す。1分の上限と一時的な障害は、待ってやり直す */
export const plamoTranslator = (options: PlamoOptions): Translator["Service"] => {
  const send = (spec: string, body: string) =>
    Effect.tryPromise({
      try: async (): Promise<Reply> => {
        const init = {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${options.apiKey}` },
          body
        }
        const response = await options.fetch(PLAMO_ENDPOINT, withTimeout(init, TIMEOUT_MILLIS))
        return { status: response.status, ok: response.ok, text: await response.text(), retryAfter: response.headers.get("retry-after") }
      },
      catch: (error) => new ModelRequestFailed({ spec, status: undefined, detail: String(error) })
    })

  const attempt = (spec: string, body: string, tried: number): Effect.Effect<string, ModelRequestFailed> =>
    send(spec, body).pipe(
      Effect.flatMap(({ status, ok, text, retryAfter }) => {
        if (ok) {
          return Effect.succeed(text)
        }
        if (!RETRYABLE_STATUS.has(status) || tried + 1 >= MAX_ATTEMPTS) {
          return Effect.fail(new ModelRequestFailed({ spec, status, detail: `HTTP ${status}: ${text.slice(0, MAX_DETAIL_LENGTH)}` }))
        }
        const waited = Number(retryAfter)
        const seconds = Number.isFinite(waited) && waited > 0 ? waited + 1 : BACKOFF_SECONDS * (tried + 1)
        return Effect.sleep(`${seconds} seconds`).pipe(Effect.andThen(attempt(spec, body, tried + 1)))
      })
    )

  const translateBatch = (
    spec: string,
    segments: ReadonlyArray<Segment>,
    legend: Readonly<Record<string, string>>,
    guide: Guide
  ): Effect.Effect<ModelOutput, ModelRequestFailed> =>
    attempt(spec, plamoRequest(spec, segments, legend, guide).body, 0).pipe(
      Effect.flatMap((text) => {
        const reply = parsePlamoResponse(segments, text)
        if (reply.translations !== undefined) {
          return Effect.succeed({ translations: reply.translations, finishReason: reply.finishReason })
        }
        // 訳を空行で分けた数が合わないときは、1つずつ送り直す。1つでも合わなければ、その断片は訳が無いものにする
        return segments.length === 1
          ? Effect.succeed({ translations: new Map(), finishReason: reply.finishReason })
          : Effect.forEach(segments, (segment) => translateBatch(spec, [segment], legend, guide)).pipe(Effect.map(mergeOutputs))
      })
    )

  return {
    translate: (spec, segments, legend, guide) =>
      Effect.forEach(plamoBatches(segments), (batch) => translateBatch(spec, batch, legend, guide)).pipe(Effect.map(mergeOutputs))
  }
}

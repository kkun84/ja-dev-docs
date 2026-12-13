import { Layer, Option } from "effect"
import { SourceDocuments } from "../../services/ports.ts"
import { NOT_FOUND, readOptional, readOptionalText, withTimeout, type Fetch } from "./fetch.ts"

const TIMEOUT_MILLIS = 60_000

// GitHub BlogはJSONを、ClaudeのドキュメントはMarkdownを返す。
const HEADERS = { accept: "application/json, text/markdown", "user-agent": "ja-dev-docs" }

// 先頭だけ読むときの大きさ(バイト)。フロントマターが収まればよい。
const START_BYTES = 4096

// 本文の先頭だけを読み、残りは読まずに接続を閉じる。本文は分かれて届くので、START_BYTESに届くまで順に読む。
const readStart = async (response: Response): Promise<string> => {
  const reader = response.body?.getReader()

  if (reader === undefined) {
    return ""
  }

  const decoder = new TextDecoder()

  const readFrom = async (text: string, length: number): Promise<string> => {
    if (length >= START_BYTES) {
      return text
    }

    const { done, value } = await reader.read()

    return done ? text : readFrom(text + decoder.decode(value, { stream: true }), length + value.length)
  }

  const text = await readFrom("", 0)

  await reader.cancel()

  return text
}

/** 原文のサイトがページごとに出すファイルを、HTTPで読む。 */
export const sourceDocumentsLayer = (fetch: Fetch): Layer.Layer<SourceDocuments> =>
  Layer.succeed(SourceDocuments, {
    read: (url) => readOptionalText(fetch, url, withTimeout({ headers: HEADERS }, TIMEOUT_MILLIS)),
    // 転送は追わず、転送の応答はファイルが無いとみなす。転送されるURLは、確かめたいファイルそのものではない。
    readStart: (url) =>
      readOptional(
        fetch,
        url,
        withTimeout({ headers: HEADERS, redirect: "manual" }, TIMEOUT_MILLIS),
        async (response) => (response.ok ? Option.some(await readStart(response)) : Option.none()),
        (status) => status === NOT_FOUND || (status >= 300 && status < 400)
      )
  })

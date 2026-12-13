import { Layer } from "effect"
import { SourceArticles } from "../../services/ports.ts"
import { readOptionalText, withTimeout, type Fetch } from "./fetch.ts"

const TIMEOUT_MILLIS = 60_000

/** 原文のサイトが記事ごとに出すJSONを、HTTPで読む。 */
export const sourceArticlesLayer = (fetch: Fetch): Layer.Layer<SourceArticles> =>
  Layer.succeed(SourceArticles, {
    read: (url) =>
      readOptionalText(fetch, url, withTimeout({ headers: { accept: "application/json", "user-agent": "ja-dev-docs" } }, TIMEOUT_MILLIS))
  })

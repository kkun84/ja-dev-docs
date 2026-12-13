import { Effect, Layer, Option } from "effect"
import { SourceUnavailable } from "../../services/errors.ts"
import { SourceFeeds } from "../../services/ports.ts"
import { readOptionalText, withTimeout, type Fetch } from "./fetch.ts"

const TIMEOUT_MILLIS = 60_000

/** 原文のサイトのフィードを、HTTPで読む。 */
export const sourceFeedsLayer = (fetch: Fetch): Layer.Layer<SourceFeeds> =>
  Layer.succeed(SourceFeeds, {
    read: (url) =>
      readOptionalText(
        fetch,
        url,
        withTimeout(
          { headers: { accept: "application/rss+xml, application/atom+xml, application/xml", "user-agent": "ja-dev-docs" } },
          TIMEOUT_MILLIS
        )
      ).pipe(
        Effect.flatMap(
          Option.match({
            onNone: () => Effect.fail(new SourceUnavailable({ url, detail: "HTTP 404" })),
            onSome: Effect.succeed
          })
        )
      )
  })

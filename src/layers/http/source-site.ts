import { Effect, Layer, Option } from "effect"
import { SourceUnavailable } from "../../services/errors.ts"
import { SourceSite } from "../../services/ports.ts"
import { withTimeout, type Fetch } from "./fetch.ts"

const TIMEOUT_MILLIS = 60_000
const REDIRECT_MIN = 300
const REDIRECT_MAX = 400
const SERVER_ERROR = 500

/** 原文のサイトに、転送を追わずにHEADで問い合わせ、転送先を読む。 */
export const sourceSiteLayer = (fetch: Fetch): Layer.Layer<SourceSite> =>
  Layer.succeed(SourceSite, {
    redirect: (url) =>
      Effect.tryPromise({
        try: async () => {
          const response = await fetch(
            url,
            withTimeout({ method: "HEAD", redirect: "manual", headers: { "user-agent": "ja-dev-docs" } }, TIMEOUT_MILLIS)
          )

          return { status: response.status, location: response.headers.get("location") }
        },
        catch: (error) => new SourceUnavailable({ url, detail: String(error) })
      }).pipe(
        Effect.flatMap(({ status, location }) => {
          if (status >= SERVER_ERROR) {
            return Effect.fail(new SourceUnavailable({ url, detail: `HTTP ${status}` }))
          }

          const isRedirect = status >= REDIRECT_MIN && status < REDIRECT_MAX && location !== null

          return Effect.succeed(isRedirect ? Option.some(new URL(location, url).pathname) : Option.none<string>())
        })
      )
  })

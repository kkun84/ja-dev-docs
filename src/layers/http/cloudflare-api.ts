import { withTimeout, type Fetch } from "./fetch.ts"

const API = "https://api.cloudflare.com/client/v4"
const TIMEOUT_MILLIS = 30_000

/** CloudflareのREST APIを、APIトークンで呼ぶ。応答の本文は、JSONとして読んだまま返す。 */
export const callCloudflareApi = async (fetch: Fetch, apiToken: string, path: string, init: RequestInit = {}) => {
  const response = await fetch(
    `${API}${path}`,
    withTimeout({ ...init, headers: { authorization: `Bearer ${apiToken}`, "content-type": "application/json" } }, TIMEOUT_MILLIS)
  )

  const body: unknown = await response.json()

  return { status: response.status, body }
}

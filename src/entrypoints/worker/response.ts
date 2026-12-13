import { SECURITY_HEADERS } from "../../core/security-headers.ts"
import { REJECTIONS, UNEXPECTED_MESSAGE, type Rejection, type StatusReply } from "../../core/reply.ts"

const OK = 200
const MOVED_PERMANENTLY = 301
const FOUND = 302
const NOT_FOUND = 404
const INTERNAL_SERVER_ERROR = 500

/** JSONの答え。キャッシュさせない。 */
export const json = (body: StatusReply | { readonly error: string }, status: number = OK): Response =>
  Response.json(body, { status, headers: { "cache-control": "no-store", ...SECURITY_HEADERS } })

/** 受け付けなかった理由を、決めた状態コードと文言で答える。 */
export const rejection = (reason: Rejection): Response => json({ error: REJECTIONS[reason].message }, REJECTIONS[reason].status)

/** 想定外の失敗。内部の情報は出さない。 */
export const unexpected = (): Response => json({ error: UNEXPECTED_MESSAGE }, INTERNAL_SERVER_ERROR)

export const apiNotFound = (): Response => json({ error: "not found" }, NOT_FOUND)

/** 開けないURL。`html`は開けないURLの画面で、無ければ文字だけで答える。 */
export const notFound = (html?: string): Response =>
  new Response(html ?? "Not found", {
    status: NOT_FOUND,
    headers: {
      "content-type": `${html === undefined ? "text/plain" : "text/html"}; charset=utf-8`,
      "cache-control": "no-store",
      ...SECURITY_HEADERS
    }
  })

export const redirect = (location: string): Response => new Response(null, { status: MOVED_PERMANENTLY, headers: { location } })

/** 公式の日本語版へ移す。日本語版は後から出たり無くなったりするので、ブラウザに覚えさせない。 */
export const officialRedirect = (location: string): Response =>
  new Response(null, { status: FOUND, headers: { location, "cache-control": "no-store" } })

/** 翻訳をリクエストする画面。 */
export const requestPage = (html: string): Response =>
  new Response(html, {
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS }
  })

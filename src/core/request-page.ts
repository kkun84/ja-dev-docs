/**
 * 訳がまだ無いページの画面。画面はサイトのビルドが作り、Workerはどのページかを埋めるだけにする。
 *
 * Workerを小さく保ち、訳したページが増えてもデプロイの上限に届かないようにするため。
 */

/** WorkerとサイトのHTMLに付ける、セキュリティのヘッダー。`public/_headers`と同じ内容にする。 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "content-security-policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; " +
    "img-src 'self' https: data:; media-src 'self' https:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin"
}

const escapeHtml = (text: string): string => text.replaceAll(/[&<>"']/g, (character) => `&#${character.codePointAt(0)};`)

/** 訳がまだ無いページの画面を置く場所。サイトのビルドが`/_request/index.html`に書き、Workerが読む。 */
export const REQUEST_PAGE_DIRECTORY = "_request"

const REQUEST_SLOT = 'data-island="request"'

/**
 * 訳がまだ無いページの画面に、どのページかとTurnstileのサイトキーを埋める。
 * 画面に翻訳をリクエストする場所が無ければ`undefined`。
 */
export const fillRequestPage = (html: string, id: string, siteKey: string): string | undefined =>
  html.includes(REQUEST_SLOT)
    ? html.replace(REQUEST_SLOT, `${REQUEST_SLOT} data-page="${escapeHtml(id)}" data-site-key="${escapeHtml(siteKey)}"`)
    : undefined

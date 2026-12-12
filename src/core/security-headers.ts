/**
 * WorkerとサイトのHTMLに付ける、セキュリティのヘッダー。`public/_headers`と同じ内容にする。
 * 検索エンジンにはどのページも載せない(`x-robots-tag`)。
 */
export const SECURITY_HEADERS = {
  "content-security-policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; " +
    "img-src 'self' https: data:; media-src 'self' https:; style-src 'self' 'unsafe-inline'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-robots-tag": "noindex, nofollow"
} satisfies Readonly<Record<string, string>>

/**
 * Workerが翻訳のワークフローを起動するトークン(fine-grained personal access token)を確かめる。
 *
 * トークンが切れると、Workerは起動に失敗したことをログに残すだけで、リクエストは列に溜まり続ける。
 * 切れる前に気づけるよう、デプロイのたびに、GitHubの答えから使えるかと期限を判定する。
 */

/** 期限がこの日数より近ければ、切れる前に作り直すよう知らせる。 */
const RENEW_BEFORE_DAYS = 14

const DAY_MS = 24 * 60 * 60 * 1000

/** トークンでGitHubに問い合わせた答え。 */
interface Probe {
  /** HTTPの状態コード。 */
  readonly status: number
  /** `GitHub-Authentication-Token-Expiration`ヘッダーの値。期限の無いトークンには付かない。 */
  readonly expiration: string | undefined
}

/** 判定。使えなければ、その理由。 */
type Verdict =
  | { readonly kind: "ok"; readonly expiresAt: Date | undefined }
  | { readonly kind: "missing" }
  | { readonly kind: "rejected"; readonly status: number }
  | { readonly kind: "expiring"; readonly expiresAt: Date }
  | { readonly kind: "unreadable-expiration"; readonly value: string }

// 例: `2026-11-23 17:12:42 UTC`、`2026-11-23 09:12:42 -0800`
const EXPIRATION = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) (UTC|[+-]\d{4})$/

/** ヘッダーの期限を読む。決めた形でなければ`undefined`。 */
export const parseExpiration = (value: string): Date | undefined => {
  const match = EXPIRATION.exec(value.trim())

  if (match === null) {
    return undefined
  }

  const [, date = "", time = "", zone = ""] = match
  const offset = zone === "UTC" ? "Z" : `${zone.slice(0, 3)}:${zone.slice(3)}`
  const parsed = new Date(`${date}T${time}${offset}`)

  return Number.isNaN(parsed.getTime()) ? undefined : parsed
}

/**
 * トークンを判定する。`token`が空なら、問い合わせずに`missing`。
 *
 * 401と403は、期限切れか、取り消されたか、権限が足りない。どれも作り直すまで直らない。
 */
export const judgeDispatchToken = (token: string | undefined, probe: Probe | undefined, now: Date): Verdict => {
  if (token === undefined || token === "" || probe === undefined) {
    return { kind: "missing" }
  }

  if (probe.status < 200 || probe.status >= 300) {
    return { kind: "rejected", status: probe.status }
  }

  if (probe.expiration === undefined) {
    return { kind: "ok", expiresAt: undefined }
  }

  const expiresAt = parseExpiration(probe.expiration)

  if (expiresAt === undefined) {
    return { kind: "unreadable-expiration", value: probe.expiration }
  }

  return expiresAt.getTime() - now.getTime() < RENEW_BEFORE_DAYS * DAY_MS ? { kind: "expiring", expiresAt } : { kind: "ok", expiresAt }
}

/** 判定を、Actionsのログに出す一文にする。 */
export const describeVerdict = (verdict: Verdict): string => {
  if (verdict.kind === "ok") {
    return verdict.expiresAt === undefined
      ? "DISPATCH_TOKEN is valid and has no expiration"
      : `DISPATCH_TOKEN is valid until ${verdict.expiresAt.toISOString()}`
  }

  if (verdict.kind === "missing") {
    return "DISPATCH_TOKEN is not set. The Worker cannot start the translate workflow"
  }

  if (verdict.kind === "rejected") {
    return `DISPATCH_TOKEN was rejected with HTTP ${verdict.status}. It has expired, been revoked, or lacks Actions write access. Regenerate it and update the DISPATCH_TOKEN secret`
  }

  if (verdict.kind === "expiring") {
    return `DISPATCH_TOKEN expires at ${verdict.expiresAt.toISOString()}. Regenerate it, preferably without an expiration, and update the DISPATCH_TOKEN secret`
  }

  return `DISPATCH_TOKEN expiration header could not be read: ${verdict.value}`
}

/** 判定が、トークンを作り直す必要を示すか。 */
export const needsAttention = (verdict: Verdict): boolean => verdict.kind !== "ok"

import { Effect, Layer } from "effect"
import { WorkflowDispatcher } from "../../services/ports.ts"
import type { Fetch } from "./fetch.ts"

const MAX_BODY = 300

interface WorkflowOptions {
  readonly fetch: Fetch
  /** `owner/name`。 */
  readonly repo: string
  /** ワークフローのファイル名。 */
  readonly workflow: string
  /** 起動するブランチ。 */
  readonly ref: string
  /** このリポジトリのActionsの書き込みだけを持つトークン。登録されていなければ起動しない。 */
  readonly token: string | undefined
}

/**
 * GitHub Actionsのワークフローを起動する。
 *
 * 起動できなくても、リクエストは列に入っている。1時間ごとの起動が拾うので、失敗は警告を残して続ける。
 */
export const workflowDispatcherLayer = (options: WorkflowOptions): Layer.Layer<WorkflowDispatcher> => {
  const { token } = options

  if (token === undefined || token === "") {
    return Layer.succeed(WorkflowDispatcher, { dispatch: Effect.void })
  }

  const url = `https://api.github.com/repos/${options.repo}/actions/workflows/${options.workflow}/dispatches`

  const dispatch = Effect.tryPromise(async () => {
    const response = await options.fetch(url, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "user-agent": "ja-dev-docs" },
      body: JSON.stringify({ ref: options.ref })
    })

    return { status: response.status, body: response.status < 300 ? "" : (await response.text()).slice(0, MAX_BODY) }
  }).pipe(
    // GitHubの答えの本文には、トークンの期限切れや権限の不足など、直すのに要る理由が書いてある。
    // 401と403はトークンの期限切れか取り消しで、作り直すまで直らない。待てば直る失敗と分けて、エラーとして残す。
    Effect.flatMap(({ status, body }) =>
      status < 300
        ? Effect.void
        : (status === 401 || status === 403 ? Effect.logError : Effect.logWarning)(`workflow dispatch failed: HTTP ${status} ${body}`)
    ),
    Effect.catch((error) => Effect.logWarning("workflow dispatch failed", error))
  )

  return Layer.succeed(WorkflowDispatcher, { dispatch })
}

/**
 * トークンで、起動するワークフローを読めるか問い合わせる。期限はGitHubが答えのヘッダーで返す。
 *
 * 答えが無ければ`None`。判定は`src/core/dispatch-token.ts`がする。
 */
export const probeDispatchToken = (options: WorkflowOptions) =>
  Effect.tryPromise(async () => {
    const response = await options.fetch(`https://api.github.com/repos/${options.repo}/actions/workflows/${options.workflow}`, {
      headers: { authorization: `Bearer ${options.token ?? ""}`, accept: "application/vnd.github+json", "user-agent": "ja-dev-docs" }
    })

    return { status: response.status, expiration: response.headers.get("github-authentication-token-expiration") ?? undefined }
  }).pipe(Effect.option)

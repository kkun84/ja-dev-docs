import { Effect, Layer, Option, Schema } from "effect"
import { rawUrl } from "../../core/source.ts"
import { SourceUnavailable } from "../../services/errors.ts"
import { SourceRepository } from "../../services/ports.ts"
import { withTimeout, type Fetch } from "./fetch.ts"

const TIMEOUT_MILLIS = 60_000
const NOT_FOUND = 404

const Commit = Schema.Struct({ sha: Schema.String })
const decodeCommit = Schema.decodeUnknownOption(Commit)

// GitHubのcontents APIが返す、ディレクトリの中身。
const DirectoryEntries = Schema.Array(Schema.Struct({ name: Schema.String, type: Schema.String }))
const decodeDirectoryEntries = Schema.decodeEffect(Schema.fromJsonString(DirectoryEntries))
const readText = (response: Response): Promise<string> => response.text()

export interface SourceRepositoryOptions {
  readonly fetch: Fetch
  /** GitHubのAPIのトークン。無くても動くが、認証なしの回数の上限にかかりやすくなる。 */
  readonly githubToken?: string | undefined
}

/** 原文のリポジトリを、GitHubからHTTPで読む。 */
export const sourceRepositoryLayer = (options: SourceRepositoryOptions): Layer.Layer<SourceRepository> => {
  const headers = {
    accept: "application/vnd.github+json",
    "user-agent": "ja-dev-docs",
    ...(options.githubToken === undefined ? {} : { authorization: `Bearer ${options.githubToken}` })
  }

  // コミットが取れなくても訳せるので、失敗は`None`にする。そのときはブランチの先頭から読む。
  const latestCommit = (repo: string, branch: string) =>
    Effect.tryPromise(async () => {
      const response = await options.fetch(
        `https://api.github.com/repos/${repo}/commits/${branch}`,
        withTimeout({ headers }, TIMEOUT_MILLIS)
      )

      const body: unknown = response.ok ? await response.json() : undefined

      return Option.map(decodeCommit(body), (commit) => commit.sha)
    }).pipe(Effect.orElseSucceed(() => Option.none<string>()))

  // 応答の状態と本文を読む。応答が無ければSourceUnavailableにする。本文は成功したときだけ読む。
  const get = <A>(url: string, init: RequestInit, readBody: (response: Response) => Promise<A>) =>
    Effect.tryPromise({
      try: async () => {
        const response = await options.fetch(url, withTimeout(init, TIMEOUT_MILLIS))

        return { status: response.status, body: response.ok ? Option.some(await readBody(response)) : Option.none<A>() }
      },
      catch: (error) => new SourceUnavailable({ url, detail: String(error) })
    })

  const read = (repo: string, revision: string, file: string) => {
    const url = rawUrl(repo, revision, file)

    return get(url, {}, (response) => response.text()).pipe(
      Effect.flatMap(({ status, body }) => {
        if (status === NOT_FOUND) {
          return Effect.succeed(Option.none<string>())
        }

        return Option.isSome(body) ? Effect.succeed(body) : Effect.fail(new SourceUnavailable({ url, detail: `HTTP ${status}` }))
      })
    )
  }

  const list = (repo: string, revision: string, directory: string) => {
    const url = `https://api.github.com/repos/${repo}/contents/${directory}?ref=${encodeURIComponent(revision)}`

    return get(url, { headers }, readText).pipe(
      Effect.flatMap(({ status, body }) =>
        Option.isSome(body)
          ? decodeDirectoryEntries(body.value).pipe(Effect.mapError((error) => new SourceUnavailable({ url, detail: String(error) })))
          : Effect.fail(new SourceUnavailable({ url, detail: `HTTP ${status}` }))
      ),
      Effect.map((entries) => entries.filter((entry) => entry.type === "file").map((entry) => entry.name))
    )
  }

  return Layer.succeed(SourceRepository, { latestCommit, read, list })
}

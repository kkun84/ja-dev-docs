import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { Miniflare } from "miniflare"
import type { MiniflareOptions, Request as MiniflareRequest, Response as MiniflareResponse } from "miniflare"

// `node scripts/build-worker.ts` が書いたBuild Outputを、手元のworkerdで動かす。
// 本番と同じバンドル、同じ静的ファイル、同じバインディングを使い、D1には本番と同じマイグレーションを当てる。
// `pnpm preview` とE2Eテストが使う。
const ROOT = process.cwd()
const WORKER_DIRECTORY = join(ROOT, ".cloudflare/output/v1/workers/default")
const MIGRATIONS_DIRECTORY = join(ROOT, "migrations")

// Turnstileが公開しているテスト用の秘密鍵。どのトークンでも通る。
// https://developers.cloudflare.com/turnstile/troubleshooting/testing/
export const TURNSTILE_ALWAYS_PASSES = "1x0000000000000000000000000000000AA"

type WorkerOptions = MiniflareOptions["workers"][number]

type Config = WorkerOptions["config"]

// Miniflareの`Request`と`Response`はundiciのもので、Node.jsの組み込みとは型が違う。
export type Outbound = (request: MiniflareRequest) => MiniflareResponse | Promise<MiniflareResponse>

interface LocalWorkerOptions {
  // Workerが外へ出すfetchの行き先。E2EではGitHubやTurnstileの代わりに答える。省くと本物へ出る。
  readonly outbound?: Outbound
  // 秘密の値。ここに無い秘密は空文字列になる。
  readonly secrets?: Readonly<Record<string, string>>
  readonly port?: number
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null

// 名前と互換日付だけを確かめる。残りの形は、Miniflareが自分のスキーマで確かめて、違えば起動時に止まる。
const isConfig = (value: unknown): value is Config =>
  isRecord(value) && typeof value["name"] === "string" && typeof value["compatibilityDate"] === "string"

const readWorkerConfig = (): Record<string, unknown> => {
  const parsed: unknown = JSON.parse(readFileSync(join(WORKER_DIRECTORY, "worker.config.json"), "utf8"))

  if (!isRecord(parsed)) {
    throw new TypeError("worker.config.json を読めません。先に node scripts/build-worker.ts を実行してください")
  }

  return parsed
}

// 秘密は手元に値が無いので、文字列の変数として渡す。
const localEnv = (env: unknown, secrets: Readonly<Record<string, string>>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(isRecord(env) ? env : {}).map(([name, binding]) =>
      isRecord(binding) && binding["type"] === "secret" ? [name, { type: "text", value: secrets[name] ?? "" }] : [name, binding]
    )
  )

// バンドルのモジュールを、中身を読んだ形にする。
const localManifest = (manifest: unknown): Record<string, unknown> => {
  if (!isRecord(manifest) || !isRecord(manifest["modules"])) {
    throw new TypeError("worker.config.json に manifest.modules がありません")
  }

  const modules = Object.fromEntries(
    Object.entries(manifest["modules"]).map(([path, module]) => [
      path,
      { ...(isRecord(module) ? module : {}), contents: readFileSync(join(WORKER_DIRECTORY, "bundle", path), "utf8") }
    ])
  )

  return { mainModule: manifest["mainModule"], modules }
}

const applyMigrations = async (miniflare: Miniflare): Promise<void> => {
  const database = await miniflare.getD1Database("DB")

  const files = readdirSync(MIGRATIONS_DIRECTORY)
    .filter((file) => file.endsWith(".sql"))
    .toSorted()

  for (const file of files) {
    const statements = readFileSync(join(MIGRATIONS_DIRECTORY, file), "utf8")
      .split(";")
      .map((statement) => statement.trim())
      .filter((statement) => statement.split("\n").some((line) => line.trim() !== "" && !line.trim().startsWith("--")))

    await database.batch(statements.map((statement) => database.prepare(statement)))
  }
}

export const startLocalWorker = async (options: LocalWorkerOptions = {}): Promise<Miniflare> => {
  const { env, manifest, assets, ...rest } = readWorkerConfig()

  const config = {
    ...rest,
    env: localEnv(env, options.secrets ?? {}),
    manifest: localManifest(manifest),
    assets: { ...(isRecord(assets) ? assets : {}), directory: join(WORKER_DIRECTORY, "assets"), hasUserWorker: true }
  }

  if (!isConfig(config)) {
    throw new TypeError("worker.config.json に name と compatibilityDate がありません")
  }

  const outbound = options.outbound

  const worker: WorkerOptions = {
    config,
    dev: {
      rootPath: ROOT,
      ...(outbound === undefined ? {} : { outboundService: { type: "fetcher", handler: (request) => outbound(request) } })
    }
  }

  const miniflare = new Miniflare({ workers: [worker], ...(options.port === undefined ? {} : { port: options.port }) })
  await miniflare.ready
  await applyMigrations(miniflare)

  return miniflare
}

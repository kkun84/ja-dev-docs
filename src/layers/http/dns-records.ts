import { Effect, Schema } from "effect"
import { planRecordChanges, type MailRecord } from "../../core/mail-dns.ts"
import { Failure, failed, refused, type ZoneApi } from "./cloudflare-zone.ts"

/** 1回で読むレコードの数。Cloudflareで選べる最大。ゾーンのTXTとMXは、これより十分に少ない。 */
const PER_PAGE = 5000

const RecordList = Schema.Struct({
  success: Schema.Boolean,
  errors: Failure,
  result: Schema.optional(
    Schema.NullOr(
      Schema.Array(
        Schema.Struct({
          id: Schema.String,
          type: Schema.String,
          name: Schema.String,
          content: Schema.String,
          priority: Schema.optional(Schema.Finite),
          comment: Schema.optional(Schema.NullOr(Schema.String))
        })
      )
    )
  ),
  result_info: Schema.optional(Schema.Struct({ total_pages: Schema.optional(Schema.Finite) }))
})

interface DnsRecordsOptions {
  /** ゾーンのDNSを編集する権限(DNS Edit)を持つAPIトークンで呼ぶ。 */
  readonly api: ZoneApi
  readonly zoneId: string
  readonly records: ReadonlyArray<MailRecord>
}

/** 送るレコードの本文。TTLは自動(1)にする。 */
const recordBody = (record: MailRecord) => ({ ...record, ttl: 1 })

/**
 * メールを送りも受けもしないことを示すレコードを、決めたレコードに合わせる。
 *
 * ゾーンのTXTとMXを読み、足し、直し、消す変更を1回のバッチで送る。
 * このサイトのコメントの無いSPFやMXなどが同じ名前にあれば、何も変えずに失敗する。行った変更を返す。
 */
export const syncMailRecords = Effect.fn("syncMailRecords")(function* (options: DnsRecordsOptions) {
  const { api } = options
  const recordsPath = `/zones/${options.zoneId}/dns_records`

  const list = Effect.fn("listRecords")(function* (type: string) {
    const path = `${recordsPath}?type=${type}&per_page=${PER_PAGE}`
    const { reply } = yield* api.call(RecordList, path)

    if (!reply.success || reply.result === undefined || reply.result === null) {
      return yield* refused(path, reply.errors)
    }

    if ((reply.result_info?.total_pages ?? 1) > 1) {
      return yield* failed(`${path}: more than ${PER_PAGE} records`)
    }

    return reply.result
  })

  const deployed = [...(yield* list("TXT")), ...(yield* list("MX"))]
  const plan = planRecordChanges(deployed, options.records)

  if (!plan.ok) {
    const found = plan.conflicts.map((record) => `${record.type} ${record.name} ${record.content}`).join(", ")

    return yield* failed(`records not managed by ja-dev-docs are in the way: ${found}`)
  }

  const { changes } = plan

  if (changes.create.length + changes.update.length + changes.remove.length > 0) {
    yield* api.change(`${recordsPath}/batch`, {
      method: "POST",
      body: JSON.stringify({
        deletes: changes.remove.map((id) => ({ id })),
        patches: changes.update.map(({ id, record }) => ({ id, ...recordBody(record) })),
        posts: changes.create.map(recordBody)
      })
    })
  }

  return changes
})

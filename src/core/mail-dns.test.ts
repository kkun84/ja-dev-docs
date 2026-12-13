import { describe, expect, it } from "vitest"
import { noMailRecords, planRecordChanges, type DeployedRecord, type MailRecord } from "./mail-dns.ts"

const records = noMailRecords("example.com", ["www.example.com"])

const record = (index: number): MailRecord => {
  const found = records[index]

  if (found === undefined) {
    throw new Error(`no record at ${index}`)
  }

  return found
}

const deployed = (id: string, from: MailRecord, overrides: Partial<DeployedRecord> = {}): DeployedRecord => ({
  id,
  type: from.type,
  name: from.name,
  content: from.content,
  priority: from.priority,
  comment: from.comment,
  ...overrides
})

describe("noMailRecords", () => {
  it("頂点とホスト名にSPFとnull MXを、頂点の_dmarcにDMARCを置く", () => {
    expect(records.map(({ type, name, content, priority }) => [type, name, content, priority])).toStrictEqual([
      ["TXT", "example.com", '"v=spf1 -all"', undefined],
      ["MX", "example.com", ".", 0],
      ["TXT", "www.example.com", '"v=spf1 -all"', undefined],
      ["MX", "www.example.com", ".", 0],
      ["TXT", "_dmarc.example.com", '"v=DMARC1; p=reject"', undefined]
    ])
    expect(records.every((found) => found.comment.startsWith("ja-dev-docs: "))).toBe(true)
  })
})

describe("planRecordChanges", () => {
  it("無いレコードを足し、違うレコードを直し、要らなくなったこのサイトのレコードを消す", () => {
    const plan = planRecordChanges(
      [
        deployed("spf", record(0)),
        deployed("mx", record(1), { priority: 10 }),
        deployed("dmarc", record(4), { content: '"v=DMARC1; p=none"' }),
        deployed("old", record(0), { name: "old.example.com" })
      ],
      records
    )

    expect(plan).toStrictEqual({
      ok: true,
      changes: {
        create: [record(2), record(3)],
        update: [
          { id: "mx", record: record(1) },
          { id: "dmarc", record: record(4) }
        ],
        remove: ["old"]
      }
    })
  })

  it("TXTの中身は、二重引用符の有無を問わず同じとみなす", () => {
    const plan = planRecordChanges(
      records.map((found, index) => deployed(`r${index}`, found, { content: found.content.replaceAll('"', "") })),
      records
    )

    expect(plan).toStrictEqual({ ok: true, changes: { create: [], update: [], remove: [] } })
  })

  it("このサイトのものでないTXTのうち、区別できないもの(所有の確認など)には触れない", () => {
    const verification = { id: "v", type: "TXT", name: "example.com", content: '"google-site-verification=abc"', comment: null }

    expect(planRecordChanges([verification], [record(0)])).toStrictEqual({
      ok: true,
      changes: { create: [record(0)], update: [], remove: [] }
    })
  })

  it("このサイトのものでないSPFやMXが同じ名前にあれば、何も変えずにそれを返す", () => {
    const spf = { id: "s", type: "TXT", name: "Example.com", content: '"v=spf1 include:_spf.example.net ~all"' }
    const mx = { id: "m", type: "MX", name: "www.example.com", content: "mail.example.net", priority: 10, comment: "mail" }
    const elsewhere = { id: "e", type: "MX", name: "other.example.com", content: "mail.example.net", priority: 10 }

    expect(planRecordChanges([spf, mx, elsewhere], records)).toStrictEqual({ ok: false, conflicts: [spf, mx] })
  })
})

/**
 * ゾーン`keke.works`が、メールを送りも受けもしないことを示すDNSレコード。
 *
 * M3AAWGの「Protecting Parked Domains」(2022)に沿って、ゾーンの頂点と、このサイトのホスト名に次を置く。
 *
 * - SPF(`v=spf1 -all`): このドメインから送ってよいサーバーは無い
 * - null MX(RFC 7505の`MX 0 .`): このドメインはメールを受けない
 *
 * DMARC(`_dmarc`、`p=reject`)はゾーンの頂点にだけ置く。RFC 9989では、`sp`と`np`を書かなければ`p`がサブドメインにも効く。
 * DKIMの鍵は置かない。鍵が無ければ、偽の署名は検証に通らない。
 *
 * ここにはレコードの中身と、今あるレコードとの差分の求め方だけを書く。APIを呼ぶのは`layers/http/dns-records.ts`。
 */

/** このサイトが置いたレコードの、コメントの頭。これで始まるレコードだけを足し引きする。 */
const OWNER = "ja-dev-docs: "

const SPF = "v=spf1 -all"
const DMARC = "v=DMARC1; p=reject"

/** DNSレコードのうち、このサイトが決める項目。TXTの中身は二重引用符で囲む(Cloudflareが返す形)。 */
export interface MailRecord {
  readonly type: "TXT" | "MX"
  readonly name: string
  readonly content: string
  readonly priority?: number | undefined
  readonly comment: string
}

/** ゾーンに今あるレコード。 */
export interface DeployedRecord {
  readonly id: string
  readonly type: string
  readonly name: string
  readonly content: string
  readonly priority?: number | undefined
  readonly comment?: string | null | undefined
}

const quoted = (text: string) => `"${text}"`

/** ゾーンの頂点と`hosts`に置く、メールを送りも受けもしないことを示すレコード。 */
export const noMailRecords = (zone: string, hosts: ReadonlyArray<string>): ReadonlyArray<MailRecord> => [
  ...[zone, ...hosts].flatMap((name): ReadonlyArray<MailRecord> => [
    { type: "TXT", name, content: quoted(SPF), comment: `${OWNER}メールを送らない(SPF)` },
    { type: "MX", name, content: ".", priority: 0, comment: `${OWNER}メールを受けない(null MX)` }
  ]),
  { type: "TXT", name: `_dmarc.${zone}`, content: quoted(DMARC), comment: `${OWNER}認証に通らないメールを拒否させる(DMARC)` }
]

const unquote = (content: string) => (content.startsWith('"') && content.endsWith('"') ? content.slice(1, -1) : content)

/**
 * 同じ名前に1つしか置けないレコードの区別。MXは名前ごと、TXTは名前と`v=`の値ごとに1つ。
 * SPFを2つ置くとSPFの検査がエラーになり、null MXはほかのMXと並べられない(RFC 7505)。
 * 区別できないTXT(ドメインの所有の確認など)は`undefined`を返し、突き合わせない。
 */
const slot = (record: { readonly type: string; readonly name: string; readonly content: string }): string | undefined => {
  const name = record.name.toLowerCase()

  if (record.type === "MX") {
    return `MX ${name}`
  }

  const version = /^v=([a-z0-9]+)/iu.exec(unquote(record.content))?.[1]

  return record.type === "TXT" && version !== undefined ? `TXT ${name} ${version.toLowerCase()}` : undefined
}

/** 今あるレコードを、決めたレコードに合わせるための変更。 */
interface RecordChanges {
  readonly create: ReadonlyArray<MailRecord>
  readonly update: ReadonlyArray<{ readonly id: string; readonly record: MailRecord }>
  readonly remove: ReadonlyArray<string>
}

type RecordPlan =
  | { readonly ok: true; readonly changes: RecordChanges }
  | { readonly ok: false; readonly conflicts: ReadonlyArray<DeployedRecord> }

const same = (deployed: DeployedRecord, record: MailRecord): boolean =>
  unquote(deployed.content) === unquote(record.content) &&
  (record.type !== "MX" || deployed.priority === record.priority) &&
  deployed.comment === record.comment

/**
 * 今あるレコードと決めたレコードの差分。種類と名前(TXTは`v=`の値も)で突き合わせる。
 *
 * このサイトのコメントの無いレコードには触れない。それが決めたレコードと同じ区別にあれば(別のSPFやMXがある)、
 * ほかの用途でメールを使っているとみなし、上書きせずにそのレコードを返す。
 * 決めたレコードに無い、このサイトのコメントのレコードは消す。
 */
export const planRecordChanges = (deployed: ReadonlyArray<DeployedRecord>, records: ReadonlyArray<MailRecord>): RecordPlan => {
  const isOurs = (record: DeployedRecord) => record.comment?.startsWith(OWNER) === true
  const wanted = new Set(records.map((record) => slot(record)))
  const conflicts = deployed.filter((record) => !isOurs(record) && wanted.has(slot(record)))

  if (conflicts.length > 0) {
    return { ok: false, conflicts }
  }

  const ours = deployed.filter((record) => isOurs(record))
  const bySlot = new Map(ours.map((record) => [slot(record), record]))
  const kept = new Set<string>()

  const create: MailRecord[] = []
  const update: Array<{ readonly id: string; readonly record: MailRecord }> = []

  for (const record of records) {
    const found = bySlot.get(slot(record))

    if (found === undefined) {
      create.push(record)
    } else {
      kept.add(found.id)

      if (!same(found, record)) {
        update.push({ id: found.id, record })
      }
    }
  }

  return { ok: true, changes: { create, update, remove: ours.flatMap((record) => (kept.has(record.id) ? [] : [record.id])) } }
}

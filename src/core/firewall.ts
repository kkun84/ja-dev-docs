/**
 * サイトを見られる相手を絞る、CloudflareのWAFカスタムルールの決まり。
 *
 * ルールはゾーン`keke.works`の`http_request_firewall_custom`フェーズに置く。静的ファイルもWorkerより前に止まる。
 * ここにはルールの中身と、今あるルールとの差分の求め方だけを書く。APIを呼ぶのは`layers/http/rulesets.ts`。
 */

/** 本番のホスト名。先頭が公開するホスト名で、残りは転送のために残す以前のホスト名。`cloudflare.config.ts`も読む。 */
export const SITE_HOSTS = ["ja-dev-docs.keke.works", "ja.keke.works"] as const

/** ホスト名を持つゾーン。 */
export const SITE_ZONE = "keke.works"

/** 見られる国。ISO 3166-1 alpha-2のコード。 */
const ALLOWED_COUNTRY = "JP"

/**
 * データセンターの一覧から外すAS番号。iCloudプライベートリレーの出口を運用するAkamai(AS36183、AS20940)とFastly(AS54113)。
 * iPhoneのSafariでプライベートリレーを使う人が、データセンターとして弾かれないようにする。Cloudflare(AS13335)は元の一覧に無い。
 */
export const PRIVATE_RELAY_ASNS: ReadonlyArray<number> = [20940, 36183, 54113]

/** このサイトのルールの`ref`の頭。ゾーンのほかのルールと区別し、これで始まるルールだけを足し引きする。 */
const REF_PREFIX = "ja-dev-docs-"

/** Cloudflareのルールの式の長さの上限。 */
export const MAX_EXPRESSION_LENGTH = 4096

/** WAFカスタムルールのうち、このサイトが決める項目。 */
export interface FirewallRule {
  readonly ref: string
  readonly description: string
  readonly expression: string
  readonly action: "block"
}

/** ゾーンに今あるルール。`ref`が無いルールもある。 */
export interface DeployedRule {
  readonly id: string
  readonly ref?: string | undefined
  readonly description?: string | undefined
  readonly expression: string
  readonly action: string
  readonly enabled?: boolean | undefined
}

type AsnListResult =
  | { readonly ok: true; readonly asns: ReadonlyArray<number> }
  | { readonly ok: false; readonly invalidLines: ReadonlyArray<string> }

const ASN_LINE = /^(-?)AS(\d+)(?:\s|$)/u

/**
 * データセンターのAS番号の一覧(X4BNet/lists_vpnの`input/datacenter/ASN.txt`の形)を読む。
 *
 * `AS123`の行を足し、`-AS123`の行を外す。`#`から後は注釈。空行と注釈だけの行は飛ばす。
 * 重複はまとめ、小さい順に並べる。形の違う行があれば、その行を返す。
 */
export const parseAsnList = (text: string): AsnListResult => {
  const included = new Set<number>()
  const excluded = new Set<number>()
  const invalidLines: string[] = []

  for (const raw of text.split("\n")) {
    const line = raw.trim()

    if (line === "" || line.startsWith("#")) {
      continue
    }

    const match = ASN_LINE.exec(line)

    if (match === null) {
      invalidLines.push(line)
    } else if (match[1] === "-") {
      excluded.add(Number(match[2]))
    } else {
      included.add(Number(match[2]))
    }
  }

  if (invalidLines.length > 0) {
    return { ok: false, invalidLines }
  }

  return { ok: true, asns: [...included].filter((asn) => !excluded.has(asn)).toSorted((a, b) => a - b) }
}

const hostCondition = (hosts: ReadonlyArray<string>): string => `http.host in {${hosts.map((host) => `"${host}"`).join(" ")}}`

/** AS番号を、式が上限に収まるように前から順に分ける。 */
const chunkAsns = (
  asns: ReadonlyArray<number>,
  expressionOf: (asns: ReadonlyArray<number>) => string
): ReadonlyArray<ReadonlyArray<number>> => {
  const chunks: number[][] = []
  let current: number[] = []

  for (const asn of asns) {
    const next = [...current, asn]

    if (current.length > 0 && expressionOf(next).length > MAX_EXPRESSION_LENGTH) {
      chunks.push(current)
      current = [asn]
    } else {
      current = next
    }
  }

  if (current.length > 0) {
    chunks.push(current)
  }

  return chunks
}

/**
 * このサイトのWAFカスタムルール。どれも止める(block)。
 *
 * - 日本以外からの接続と、Cloudflareが確かめたボット(検索エンジンのクローラーなど)
 * - データセンターのAS番号からの接続。式の長さの上限に合わせて、いくつかのルールに分ける
 *
 * `datacenterAsns`から、iCloudプライベートリレーの出口のAS番号を外す。
 */
export const firewallRules = (hosts: ReadonlyArray<string>, datacenterAsns: ReadonlyArray<number>): ReadonlyArray<FirewallRule> => {
  const host = hostCondition(hosts)
  const asns = datacenterAsns.filter((asn) => !PRIVATE_RELAY_ASNS.includes(asn))
  const datacenterExpression = (chunk: ReadonlyArray<number>) => `(${host}) and (ip.src.asnum in {${chunk.join(" ")}})`
  const chunks = chunkAsns(asns, datacenterExpression)

  return [
    {
      ref: `${REF_PREFIX}outside-japan-and-bots`,
      description: "ja-dev-docs: 日本以外からの接続と、確認済みのボットを止める",
      expression: `(${host}) and (ip.src.country ne "${ALLOWED_COUNTRY}" or cf.client.bot)`,
      action: "block"
    },
    ...chunks.map((chunk, index): FirewallRule => ({
      ref: `${REF_PREFIX}datacenter-${index + 1}`,
      description: `ja-dev-docs: データセンターからの接続を止める(${index + 1}/${chunks.length})`,
      expression: datacenterExpression(chunk),
      action: "block"
    }))
  ]
}

/** 今あるルールを、決めたルールに合わせるための変更。 */
export interface RuleChanges {
  readonly create: ReadonlyArray<FirewallRule>
  readonly update: ReadonlyArray<{ readonly id: string; readonly rule: FirewallRule }>
  readonly remove: ReadonlyArray<string>
}

const same = (deployed: DeployedRule, rule: FirewallRule): boolean =>
  deployed.expression === rule.expression &&
  deployed.action === rule.action &&
  deployed.description === rule.description &&
  deployed.enabled !== false

/**
 * 今あるルールと決めたルールの差分。`ref`で突き合わせる。
 *
 * このサイトの`ref`で始まらないルールには触れない。中身が同じルールは変えない。
 * 決めたルールに無い、このサイトの`ref`のルールは消す。
 */
export const planRuleChanges = (deployed: ReadonlyArray<DeployedRule>, rules: ReadonlyArray<FirewallRule>): RuleChanges => {
  const ours = deployed.filter((rule) => rule.ref?.startsWith(REF_PREFIX) === true)
  const byRef = new Map(ours.map((rule) => [rule.ref, rule]))
  const wanted = new Set(rules.map((rule) => rule.ref))

  return {
    create: rules.filter((rule) => !byRef.has(rule.ref)),
    update: rules.flatMap((rule) => {
      const found = byRef.get(rule.ref)

      return found === undefined || same(found, rule) ? [] : [{ id: found.id, rule }]
    }),
    remove: ours.flatMap((rule) => (wanted.has(rule.ref ?? "") ? [] : [rule.id]))
  }
}

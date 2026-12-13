// ゾーンkeke.worksを、このサイトの決まりに合わせる。デプロイのたびに、新しいバージョンを出す前に動かす。
//
// - WAFカスタムルール: 日本以外からの接続、確認済みのボット、データセンターからの接続を止める(src/core/firewall.ts)
// - ゾーンの設定: TLSの最低のバージョン、HSTS、nosniff(src/core/zone-settings.ts)
// - DNSレコード: メールを送りも受けもしないことを示す(src/core/mail-dns.ts)
//
//   node src/entrypoints/node/zone.ts
//
// 必要な環境変数: CLOUDFLARE_API_TOKEN(ゾーンkeke.worksのZone Read、Zone WAF Edit、Zone Settings Edit、DNS Editの権限を持つもの)
import { readFileSync } from "node:fs"
import { Effect } from "effect"
import { SITE_HOSTS, SITE_ZONE, firewallRules, parseAsnList } from "../../core/firewall.ts"
import { noMailRecords } from "../../core/mail-dns.ts"
import { ZONE_SETTINGS } from "../../core/zone-settings.ts"
import { findZoneId, zoneApi } from "../../layers/http/cloudflare-zone.ts"
import { syncMailRecords } from "../../layers/http/dns-records.ts"
import { syncFirewallRules } from "../../layers/http/rulesets.ts"
import { syncZoneSettings } from "../../layers/http/zone-settings.ts"
import { missingEnvironment, runMain } from "./runtime.ts"

/** データセンターのAS番号の一覧。X4BNet/lists_vpnの`input/datacenter/ASN.txt`の写し。 */
const DATACENTER_ASN_FILE = "data/datacenter-asn.txt"

const apiToken = process.env["CLOUDFLARE_API_TOKEN"] ?? ""
const parsed = parseAsnList(readFileSync(DATACENTER_ASN_FILE, "utf8"))

const report = (line: string) =>
  Effect.sync(() => {
    process.stdout.write(`${line}\n`)
  })

if (apiToken === "") {
  missingEnvironment("CLOUDFLARE_API_TOKEN")
} else if (parsed.ok) {
  const rules = firewallRules(SITE_HOSTS, parsed.asns)
  const records = noMailRecords(SITE_ZONE, SITE_HOSTS)
  const api = zoneApi({ fetch, apiToken })

  runMain(
    Effect.gen(function* () {
      const zoneId = yield* findZoneId(api, SITE_ZONE)

      const ruleChanges = yield* syncFirewallRules({ api, zoneId, rules })
      yield* report(
        `firewall rules: ${rules.length} wanted, ${ruleChanges.create.length} created, ${ruleChanges.update.length} updated, ${ruleChanges.remove.length} removed`
      )

      const settingChanges = yield* syncZoneSettings({ api, zoneId, settings: ZONE_SETTINGS })
      yield* report(`zone settings: ${ZONE_SETTINGS.length} wanted, ${settingChanges.length} changed`)

      const recordChanges = yield* syncMailRecords({ api, zoneId, records })
      yield* report(
        `dns records: ${records.length} wanted, ${recordChanges.create.length} created, ${recordChanges.update.length} updated, ${recordChanges.remove.length} removed`
      )
    })
  )
} else {
  process.stderr.write(`${DATACENTER_ASN_FILE}: unexpected lines: ${parsed.invalidLines.join(", ")}\n`)
  process.exitCode = 1
}

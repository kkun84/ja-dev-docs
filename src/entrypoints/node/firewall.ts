// サイトを見られる相手を絞るWAFカスタムルールを、ゾーンに置く。デプロイのたびに動かす。
// 日本以外からの接続、確認済みのボット、データセンターからの接続を止める。決まりはsrc/core/firewall.tsにある。
//
//   node src/entrypoints/node/firewall.ts
//
// 必要な環境変数: CLOUDFLARE_API_TOKEN(ゾーンkeke.worksの読み取りとWAFの編集の権限を持つもの)
import { readFileSync } from "node:fs"
import { Effect } from "effect"
import { SITE_HOSTS, SITE_ZONE, firewallRules, parseAsnList } from "../../core/firewall.ts"
import { syncFirewallRules } from "../../layers/http/rulesets.ts"
import { missingEnvironment, runMain } from "./runtime.ts"

/** データセンターのAS番号の一覧。X4BNet/lists_vpnの`input/datacenter/ASN.txt`の写し。 */
const DATACENTER_ASN_FILE = "data/datacenter-asn.txt"

const apiToken = process.env["CLOUDFLARE_API_TOKEN"] ?? ""
const parsed = parseAsnList(readFileSync(DATACENTER_ASN_FILE, "utf8"))

if (apiToken === "") {
  missingEnvironment("CLOUDFLARE_API_TOKEN")
} else if (parsed.ok) {
  const rules = firewallRules(SITE_HOSTS, parsed.asns)

  runMain(
    syncFirewallRules({ fetch, apiToken, zone: SITE_ZONE, rules }).pipe(
      Effect.tap((changes) =>
        Effect.sync(() => {
          process.stdout.write(
            `firewall rules: ${rules.length} wanted, ${changes.create.length} created, ${changes.update.length} updated, ${changes.remove.length} removed\n`
          )
        })
      ),
      Effect.asVoid
    )
  )
} else {
  process.stderr.write(`${DATACENTER_ASN_FILE}: unexpected lines: ${parsed.invalidLines.join(", ")}\n`)
  process.exitCode = 1
}

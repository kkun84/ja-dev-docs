import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import {
  MAX_EXPRESSION_LENGTH,
  PRIVATE_RELAY_ASNS,
  SITE_HOSTS,
  firewallRules,
  parseAsnList,
  planRuleChanges,
  type DeployedRule,
  type FirewallRule
} from "./firewall.ts"

describe("parseAsnList", () => {
  it("ASの行を足し、-ASの行を外し、注釈と空行を飛ばして、重複をまとめて小さい順に並べる", () => {
    const text = ["# 注釈", "AS300 # 名前", "", "AS100", "AS300", "AS200 # 外す", "-AS200 # 理由", "  AS50  "].join("\n")

    expect(parseAsnList(text)).toStrictEqual({ ok: true, asns: [50, 100, 300] })
  })

  it("形の違う行があれば、その行を返す", () => {
    expect(parseAsnList("AS1\nASX\n12345\nAS2")).toStrictEqual({ ok: false, invalidLines: ["ASX", "12345"] })
  })
})

describe("firewallRules", () => {
  const rule = (rules: ReadonlyArray<FirewallRule>, index: number): FirewallRule => {
    const found = rules[index]

    if (found === undefined) {
      throw new Error(`rule ${index} is missing`)
    }

    return found
  }

  it("最初のルールで、本番のホスト名への、日本以外からの接続と確認済みのボットを止める", () => {
    const rules = firewallRules(SITE_HOSTS, [16509])

    expect(rule(rules, 0)).toStrictEqual({
      ref: "ja-dev-docs-outside-japan-and-bots",
      description: "ja-dev-docs: 日本以外からの接続と、確認済みのボットを止める",
      expression: '(http.host in {"ja-dev-docs.keke.works" "ja.keke.works"}) and (ip.src.country ne "JP" or cf.client.bot)',
      action: "block"
    })
  })

  it("データセンターのAS番号を止め、iCloudプライベートリレーの出口は外す", () => {
    const rules = firewallRules(["a.example"], [16509, ...PRIVATE_RELAY_ASNS, 396982])

    expect(rules.slice(1)).toStrictEqual([
      {
        ref: "ja-dev-docs-datacenter-1",
        description: "ja-dev-docs: データセンターからの接続を止める(1/1)",
        expression: '(http.host in {"a.example"}) and (ip.src.asnum in {16509 396982})',
        action: "block"
      }
    ])
  })

  it("式が長さの上限を超えないように、AS番号をいくつかのルールに分ける", () => {
    const asns = Array.from({ length: 2000 }, (_, index) => 100_000 + index)
    const rules = firewallRules(SITE_HOSTS, asns).slice(1)
    const covered = rules.flatMap((found) => (/\{([\d ]+)\}/u.exec(found.expression)?.[1] ?? "").split(" ").map(Number))

    expect(rules.length).toBeGreaterThan(1)
    expect(rules.every((found) => found.expression.length <= MAX_EXPRESSION_LENGTH)).toBe(true)
    expect(covered).toStrictEqual(asns)
    expect(rules.map((found) => found.ref)).toStrictEqual(rules.map((_, index) => `ja-dev-docs-datacenter-${index + 1}`))
    expect(rule(rules, 1).description).toBe(`ja-dev-docs: データセンターからの接続を止める(2/${rules.length})`)
  })

  it("リポジトリの一覧は読め、ルールは無料プランの上限の5つより少なく、どの式も上限に収まる", () => {
    const parsed = parseAsnList(readFileSync(new URL("../../data/datacenter-asn.txt", import.meta.url), "utf8"))

    expect(parsed.ok).toBe(true)

    const rules = firewallRules(SITE_HOSTS, parsed.ok ? parsed.asns : [])

    expect(rules.length).toBeLessThan(5)
    expect(rules.every((found) => found.expression.length <= MAX_EXPRESSION_LENGTH)).toBe(true)
  })
})

describe("planRuleChanges", () => {
  const wanted: ReadonlyArray<FirewallRule> = [
    { ref: "ja-dev-docs-a", description: "A", expression: "a", action: "block" },
    { ref: "ja-dev-docs-b", description: "B", expression: "b", action: "block" },
    { ref: "ja-dev-docs-c", description: "C", expression: "c", action: "block" }
  ]

  it("無いルールを足し、違うルールを直し、要らなくなったこのサイトのルールを消す。ほかのルールには触れない", () => {
    const deployed: ReadonlyArray<DeployedRule> = [
      { id: "1", ref: "ja-dev-docs-a", description: "A", expression: "a", action: "block" },
      { id: "2", ref: "ja-dev-docs-b", description: "B", expression: "old", action: "block" },
      { id: "3", ref: "ja-dev-docs-old", description: "old", expression: "x", action: "block" },
      { id: "4", ref: "other-site", description: "other", expression: "y", action: "block" },
      { id: "5", description: "no ref", expression: "z", action: "block" }
    ]

    expect(planRuleChanges(deployed, wanted)).toStrictEqual({
      create: [wanted[2]],
      update: [{ id: "2", rule: wanted[1] }],
      remove: ["3"]
    })
  })

  it("止められたルールや動作の違うルールは直し、同じなら何もしない", () => {
    const deployed: ReadonlyArray<DeployedRule> = [
      { id: "1", ref: "ja-dev-docs-a", description: "A", expression: "a", action: "block", enabled: false },
      { id: "2", ref: "ja-dev-docs-b", description: "B", expression: "b", action: "managed_challenge" },
      { id: "3", ref: "ja-dev-docs-c", description: "C", expression: "c", action: "block", enabled: true }
    ]

    expect(planRuleChanges(deployed, wanted)).toStrictEqual({
      create: [],
      update: [
        { id: "1", rule: wanted[0] },
        { id: "2", rule: wanted[1] }
      ],
      remove: []
    })
  })
})

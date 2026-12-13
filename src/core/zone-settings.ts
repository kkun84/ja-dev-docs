/**
 * ゾーン`keke.works`の設定のうち、このサイトが決めるもの。ゾーンのすべてのホスト名に効く。
 *
 * 無料プランでは、TLSの最低のバージョンもHSTSも、ホスト名ごとには決められない。
 * ここには設定の中身と、今の値との差分の求め方だけを書く。APIを呼ぶのは`layers/http/zone-settings.ts`。
 */
import type { Schema } from "effect"

/** HSTSでブラウザに覚えさせる長さ(秒)。Cloudflareで選べる最長の12か月。 */
const HSTS_MAX_AGE = 31_536_000

/** ゾーンの設定の1項目。`id`はCloudflareのAPIでの名前。 */
export interface ZoneSetting {
  readonly id: string
  readonly value: Schema.Json
}

/**
 * このサイトが決めるゾーンの設定。
 *
 * - TLSは1.2から受ける。1.0と1.1は、主なブラウザが2020年に使うのをやめた古いバージョン。
 * - HSTSで、ブラウザにHTTPSだけで来させる。どのホスト名もCloudflareを通してHTTPSで出すので、サブドメインにも掛ける。
 *   preloadは付けない。ゾーンの頂点(`keke.works`)で応答を返していないのでブラウザの一覧に載せられず、
 *   載せると外すのに数か月かかり、今後`keke.works`の下に置くすべてのホスト名をHTTPSに縛るため。
 * - `X-Content-Type-Options: nosniff`を、Workerを通らない応答にも付ける。
 */
export const ZONE_SETTINGS: ReadonlyArray<ZoneSetting> = [
  { id: "min_tls_version", value: "1.2" },
  {
    id: "security_header",
    value: {
      strict_transport_security: {
        enabled: true,
        max_age: HSTS_MAX_AGE,
        include_subdomains: true,
        preload: false,
        nosniff: true
      }
    }
  }
]

/** 値をJSONにした文字列。オブジェクトのキーは名前の順に並べ、並び順の違いを同じものとみなす。 */
const canonical = (value: Schema.Json): string => {
  if (Array.isArray(value)) {
    return `[${value.map((item: Schema.Json) => canonical(item)).join(",")}]`
  }

  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value).toSorted(([a], [b]) => a.localeCompare(b))

    return `{${entries.map(([key, inner]) => `${JSON.stringify(key)}:${canonical(inner)}`).join(",")}}`
  }

  return JSON.stringify(value)
}

/** 今の値(`id`から値)と比べて、変えなければならない設定。 */
export const planSettingChanges = (
  current: ReadonlyMap<string, Schema.Json>,
  settings: ReadonlyArray<ZoneSetting>
): ReadonlyArray<ZoneSetting> =>
  settings.filter((setting) => {
    const value = current.get(setting.id)

    return value === undefined || canonical(value) !== canonical(setting.value)
  })

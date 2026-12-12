/**
 * VS Codeの`feature(名前)`を、機能の状態(プレビュー、試験的、非推奨など)のバッジにする。
 *
 * 状態と機能の名前は、原文のリポジトリの`build/feature-lifecycle.json`から引く。原文のサイトも同じファイルからバッジを作る。
 * 説明の文は原文のサイトが決まった文型で作るので、同じ文型を日本語にして出す。
 */
import { Option, Schema } from "effect"
import { escapeForMarkdownHtml } from "./text.ts"

const State = Schema.Literals(["experimental", "preview", "deprecated", "pending-deprecation"])

type State = typeof State.Type

const Registry = Schema.fromJsonString(
  Schema.Struct({
    features: Schema.Record(
      Schema.String,
      Schema.Struct({
        label: Schema.String,
        state: State,
        message: Schema.optional(Schema.String),
        date: Schema.optional(Schema.String)
      })
    )
  })
)

const decodeRegistry = Schema.decodeUnknownOption(Registry)

/** 1つの機能の状態。 */
export interface FeatureStatus {
  readonly state: State
  /** 機能の名前。原文の英語のまま。 */
  readonly label: string
  /** 非推奨のときに、原文が決まった文の代わりに出す文。 */
  readonly message: string | undefined
  /** 非推奨になる予定の日。 */
  readonly date: string | undefined
}

/** 機能の状態を定めたファイルの、原文のリポジトリでのパス。 */
export const featureFile = "build/feature-lifecycle.json"

/** 機能の状態を定めたJSONから、機能の名前を状態に変える関数を作る。読めないJSONは、どの機能も状態が無いものとして扱う。 */
export const featureTable = (json: string | undefined): ((id: string) => FeatureStatus | undefined) => {
  const registry = json === undefined ? Option.none() : decodeRegistry(json)
  const features = new Map(Object.entries(Option.match(registry, { onNone: () => ({}), onSome: (value) => value.features })))

  return (id) => {
    const feature = features.get(id)

    return feature === undefined ? undefined : { state: feature.state, label: feature.label, message: feature.message, date: feature.date }
  }
}

const STATE_LABELS: Readonly<Record<State, string>> = {
  experimental: "試験的",
  preview: "プレビュー",
  deprecated: "非推奨",
  "pending-deprecation": "非推奨予定"
}

const description = (status: FeatureStatus): string => {
  if (status.state === "preview") {
    return `${status.label}はプレビュー版です。一般提供の前に変わることがあります。`
  }

  if (status.state === "experimental") {
    return `${status.label}は試験的な機能です。変わったり、削除されたりすることがあります。`
  }

  if (status.message !== undefined) {
    return status.message
  }

  return status.state === "deprecated"
    ? `${status.label}は非推奨です。`
    : `${status.label}は${status.date === undefined ? "今後" : `${status.date}に`}非推奨になる予定です。`
}

/** 機能の状態のバッジのHTML。状態の名前を見せ、説明は属性に持たせる。説明の吹き出しは、サイトの島が出す。 */
export const featureHtml = (id: string, status: FeatureStatus): string =>
  `<span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--${status.state}" data-feature="${escapeForMarkdownHtml(id)}" ` +
  `data-status="${status.state}" data-description="${escapeForMarkdownHtml(description(status))}">${STATE_LABELS[status.state]}</span>`

// 画面の部品とブラウザの島が使う、表示の計算。src/coreの純関数を画面(site/)に渡す。
// ブラウザのバンドルにも入るので、Node.jsのモジュールや大きな解析のライブラリを読み込まない。
import * as preference from "../../core/preference.ts"
import * as presentation from "../../core/presentation.ts"
import * as source from "../../core/source.ts"

/** GitHub Docsの切り替えの種類(`platform`か`tool`)。 */
export type ToggleScope = preference.Scope

/** VS Codeのキー割り当ての、OSの名前。 */
export type KeybindingOs = preference.KeyOs

/** 表示の計算。中身はsrc/core/preference.tsとsrc/core/presentation.tsにある。 */
/** 入力欄の文字の解釈。 */
export type LookupResult = source.Lookup

export const display = {
  /** 入力欄の文字を、開くページか、探す言葉かに分ける。 */
  lookupOf: source.lookupOf,
  /** 見せるタブを決める。 */
  chooseTab: preference.chooseTab,
  /** 見せるプラットフォームを決める。 */
  choosePlatform: preference.choosePlatform,
  /** 見せるツールを決める。 */
  chooseTool: preference.chooseTool,
  /** 読者のOSのキーと、ほかのOSのキーを並べた`title`。 */
  keyFor: preference.keyFor,
  /** UAから、キー割り当てに使うOSを決める。 */
  keyOsOfUserAgent: preference.keyOsOfUserAgent,
  /** UAから、プラットフォームの切り替えに使うOSを決める。 */
  osOfUserAgent: preference.osOfUserAgent,
  /** VS Codeのタブの値。 */
  tabValue: preference.tabValue,
  /** 要素のclassから、プラットフォームかツールの切り替えの対象かを判定する。 */
  toggleOf: preference.toggleOf,
  /** GitHub Docsのコードブロックの言語名。 */
  githubLanguageLabel: presentation.githubLanguageLabel,
  /** GitHub Docsのコードのタブの名前。 */
  codeTabLabel: presentation.codeTabLabel,
  /** VS Codeのコードブロックの言語名。 */
  vscodeLanguageLabel: presentation.vscodeLanguageLabel,
  /** VS Codeのプロンプトのコードブロックの、チャットのエージェント。 */
  promptAgent: presentation.promptAgent,
  /** プロンプトをVS Codeのチャットで開くURL。 */
  promptUrl: presentation.promptUrl,
  /** 設定をVS Codeの設定エディターで開くURL。 */
  settingUrl: presentation.settingUrl
} as const

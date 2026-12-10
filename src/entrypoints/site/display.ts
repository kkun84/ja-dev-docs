// 画面の部品とブラウザの島が使う、表示の計算。src/coreの純関数を画面(site/)に渡す。
// ブラウザのバンドルにも入るので、Node.jsのモジュールや大きな解析のライブラリを読み込まない。
export {
  chooseTab,
  choosePlatform,
  chooseTool,
  keyFor,
  keyOsOfUserAgent,
  osOfUserAgent,
  tabValue,
  toggleOf,
  type Choice,
  type KeyOs,
  type Keys,
  type Scope
} from "../../core/preference.ts"
export { codeTabLabel, githubLanguageLabel, promptAgent, promptUrl, settingUrl, vscodeLanguageLabel } from "../../core/presentation.ts"

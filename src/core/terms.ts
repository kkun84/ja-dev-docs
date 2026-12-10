/**
 * 訳語の決まり。docs/translation-guidelines.mdの決定事項と用語集から、プログラムで扱えるものだけを抜き出したもの
 *
 * モデルに守ってもらうことには頼らず、できるだけ決定論的に扱う。英語のまま残す名前は、訳す前に目印にして訳文に戻す(pass-through placeholder)。
 * 訳語を決めた一般の語は、決まった誤りを機械的に直す。どちらにも当たらない語は、訳す断片に出てくるものだけをモデルに渡す
 */

/** 用語集の1語 */
export interface Term {
  /** 原文の語。`match`が無ければ、大文字と小文字を区別して語の境界で探す */
  readonly en: string
  /** 訳文での書き方 */
  readonly ja: string
  /** モデルに渡す注意書き */
  readonly note?: string
  /**
   * 原文の字面のまま残す名前。訳す前に目印にし、訳文に原文の字面で戻す。どの文脈でも英語のまま残す、製品名と画面の名前にだけ付ける
   * 日本語は語形が変わらないので、名詞を目印にしても前後の文は崩れない
   */
  readonly fixed?: boolean
  /** 訳文に出たら`ja`に置き換える誤った訳 */
  readonly wrong?: ReadonlyArray<string>
}

// 文脈で訳が変わる語(issue、extension、settingsなど)は`fixed`にしない。一般の意味の文まで英語にしてしまうため
const TERMS: ReadonlyArray<Term> = [
  {
    en: "pull request",
    ja: "pull request",
    note: "Keep in English, also as a general concept.",
    fixed: true,
    wrong: ["プルリクエスト", "プル リクエスト", "プルリク"]
  },
  {
    en: "issue",
    ja: "issue",
    note: "A GitHub issue stays in English. When the word means a problem in general, translate it as 問題.",
    wrong: ["イシュー"]
  },
  { en: "Command Palette", ja: "Command Palette", fixed: true, wrong: ["コマンドパレット", "コマンド パレット"] },
  { en: "Agents window", ja: "Agents window", fixed: true, wrong: ["エージェントウィンドウ"] },
  { en: "Chat view", ja: "Chat view", fixed: true, wrong: ["チャットビュー"] },
  { en: "Copilot cloud agent", ja: "Copilot cloud agent", fixed: true },
  { en: "GitHub Copilot Chat", ja: "GitHub Copilot Chat", fixed: true },
  { en: "Copilot Chat", ja: "Copilot Chat", fixed: true },
  { en: "GitHub Copilot", ja: "GitHub Copilot", fixed: true },
  { en: "GitHub Actions", ja: "GitHub Actions", fixed: true },
  { en: "GitHub Codespaces", ja: "GitHub Codespaces", fixed: true },
  { en: "IntelliSense", ja: "IntelliSense", fixed: true, wrong: ["インテリセンス"] },
  { en: "Settings editor", ja: "Settings editor", fixed: true, wrong: ["設定エディター", "設定エディタ"] },
  { en: "Activity Bar", ja: "Activity Bar", fixed: true, wrong: ["アクティビティバー", "アクティビティ バー"] },
  { en: "Status Bar", ja: "Status Bar", fixed: true, wrong: ["ステータスバー", "ステータス バー"] },
  { en: "Primary Side Bar", ja: "Primary Side Bar", fixed: true },
  { en: "Secondary Side Bar", ja: "Secondary Side Bar", fixed: true },
  {
    en: "Source Control",
    ja: "Source Control",
    note: "The view name stays in English. Lowercase source control in general is ソース管理."
  },
  {
    en: "custom instructions",
    ja: "custom instructions",
    note: "The feature name stays in English. Instructions that a user writes in general are 指示.",
    wrong: ["カスタムインストラクション", "カスタム インストラクション"]
  },
  { en: "Agent mode", ja: "Agent mode", note: "The feature name stays in English." },
  { en: "custom agent", ja: "custom agent", note: "The feature name stays in English." },
  { en: "Discussions", ja: "Discussions", note: "The feature name stays in English." },
  { en: "webhook", ja: "webhook", wrong: ["ウェブフック", "Webフック"] },
  { en: "personal access token", ja: "personal access token" },
  { en: "repository", ja: "リポジトリ", wrong: ["レポジトリ"] },
  { en: "extension", ja: "拡張機能", note: "The Extensions view name stays in English." },
  { en: "workspace", ja: "ワークスペース" },
  { en: "workflow", ja: "ワークフロー" },
  { en: "runner", ja: "ランナー" },
  { en: "self-hosted runner", ja: "セルフホストランナー" },
  { en: "merge conflict", ja: "マージコンフリクト" },
  { en: "collaborator", ja: "コラボレーター" },
  { en: "snippet", ja: "スニペット" },
  { en: "context", ja: "コンテキスト", note: "Information given to a model." },
  { en: "prompt", ja: "プロンプト" },
  { en: "token", ja: "トークン" },
  { en: "session", ja: "セッション" },
  { en: "tool", ja: "ツール" },
  { en: "sandbox", ja: "サンドボックス" },
  { en: "organization", ja: "Organization", note: "The GitHub account type stays in English. An organization in general is 組織." },
  { en: "enterprise", ja: "Enterprise", note: "The GitHub account type stays in English. An enterprise in general is 企業." }
]

/**
 * 語末の長音を付ける語。Microsoftの日本語スタイルガイドに従う(docs/translation-guidelines.mdの決定事項)
 *
 * 同ガイドが長音を付けない語(ディレクトリ、メモリ、ライブラリ、プロセッサなど)は入れない
 */
const LONG_VOWEL_WORDS: ReadonlyArray<string> = [
  "サーバ",
  "ユーザ",
  "フォルダ",
  "コンピュータ",
  "エディタ",
  "パラメータ",
  "ブラウザ",
  "フィルタ",
  "アダプタ",
  "コンテナ",
  "マネージャ",
  "プロバイダ",
  "ヘッダ",
  "フッタ",
  "ドライバ",
  "インストーラ",
  "コントローラ",
  "ハンドラ",
  "セレクタ",
  "エクスプローラ",
  "モニタ",
  "デバッガ",
  "コンパイラ",
  "リスナ",
  "ビューア",
  "ポインタ",
  "カウンタ",
  "イテレータ",
  "ジェネレータ",
  "フォーマッタ",
  "レンダラ",
  "トリガ"
]

const escapeRegExp = (text: string): string => text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`)

// 後ろにカタカナが続く語(ユーザビリティ、フィルタリングなど)は別の語なので直さない
const LONG_VOWEL = new RegExp(`(${LONG_VOWEL_WORDS.join("|")})(?![ァ-ヶー])`, "g")

const CJK_CLASS = "ぁ-んァ-ヶー一-龠々〆"
const HALF_COMMA = new RegExp(`(?<=[${CJK_CLASS}]),[ \\t]*(?=[${CJK_CLASS}])`, "g")
// 和文の後ろの.で文が終わるもの。.jsonのように英字が続くものは文の終わりではない
const HALF_PERIOD = new RegExp(`(?<=[${CJK_CLASS}])\\.(?=[ \\t]|$)[ \\t]*`, "g")
const FULL_WIDTH_ALPHANUMERIC = /[Ａ-Ｚａ-ｚ０-９]/g
const FULL_WIDTH_OFFSET = 0xfe_e0

/**
 * モデルの訳の、決まった誤りを機械的に直す。原文にある用語の誤った訳、語末の長音、「することができ」、全角英数字、和文の中の半角のカンマとピリオド
 *
 * 誤った訳は、原文にその用語があるときだけ直す。「ステータスバー」のような語は、原文が別の一般の語を訳したものかもしれないため
 * 目印(⟦K7QM⟧)とHTMLのタグは英字だけで書かれ、ここで直す文字を含まないので、壊さない
 */
export const polish = (source: string, text: string): string =>
  termsIn([source])
    .flatMap((term) => (term.wrong ?? []).map((wrong) => [wrong, term.ja] as const))
    .reduce((fixed, [wrong, right]) => fixed.replaceAll(wrong, right), text)
    .replaceAll(LONG_VOWEL, "$1ー")
    .replaceAll("することができ", "でき")
    .replaceAll(FULL_WIDTH_ALPHANUMERIC, (character) => String.fromCodePoint((character.codePointAt(0) ?? 0) - FULL_WIDTH_OFFSET))
    .replaceAll(HALF_COMMA, "、")
    .replaceAll(HALF_PERIOD, "。")

const patternCache = new Map<string, RegExp>()

// 小文字だけの語は、文頭の大文字(Pull request)と複数形(pull requests、repositories)も同じ語として探す
const patternOf = (term: Term): RegExp => {
  const cached = patternCache.get(term.en)
  if (cached !== undefined) {
    return cached
  }
  const escaped = escapeRegExp(term.en)
  const lower = term.en === term.en.toLowerCase()
  const body = lower
    ? `(?:${escapeRegExp(term.en.charAt(0).toUpperCase())}|${escapeRegExp(term.en.charAt(0))})${escaped.slice(1)}`
    : escaped
  const plural = body.endsWith("y") ? `${body.slice(0, -1)}(?:y|ies)` : `${body}(?:e?s)?`
  const pattern = new RegExp(`(?<![A-Za-z])${plural}(?![A-Za-z])`)
  patternCache.set(term.en, pattern)
  return pattern
}

/** 目印とHTMLのタグを除いた、訳す文の部分 */
export const prose = (text: string): string => text.replaceAll(/⟦[^⟧]*⟧/g, " ").replaceAll(/<\/?[A-Za-z][^>]*>/g, " ")

/** 原文に出てくる用語。長い語を先にし、ほかの語に含まれる短い語(runnerとself-hosted runner)も残す */
export const termsIn = (texts: ReadonlyArray<string>): ReadonlyArray<Term> => {
  const joined = texts.map((text) => prose(text)).join("\n")
  return TERMS.filter((term) => patternOf(term).test(joined))
}

const FIXED_PATTERN = new RegExp(
  TERMS.filter((term) => term.fixed === true)
    .map((term) => term.en)
    .toSorted((left, right) => right.length - left.length)
    .map((en) => patternOf({ en, ja: en }).source)
    .join("|"),
  "g"
)
// 目印とHTMLのタグ。この中の語は目印にしない
const PROTECTED = /(⟦[^⟧]*⟧|<\/?[A-Za-z][^>]*>)/

/** 英語のまま残す名前を、`put`が返す目印に置き換える。目印とHTMLのタグの中は変えない */
export const maskFixedTerms = (text: string, put: (original: string) => string): string =>
  text
    .split(PROTECTED)
    .map((part, index) => (index % 2 === 1 ? part : part.replaceAll(FIXED_PATTERN, (term) => put(term))))
    .join("")

/**
 * 訳文の本文のうち、原文のサイトが独自の書き方で表示する部分を、原文のサイトと同じ見た目になるMarkdownに直す。
 * 訳文のファイルは書き換えず、表示するときだけ直す。
 */
import { escapeForMarkdownHtml, mapLinesOutsideFences } from "./text.ts"

// 日本語の文字と、全角の句読点・括弧。
const CJK = String.raw`\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー、。，．・：；！？「」『』（）【】〈〉《》〔〕`

// 日本語に挟まれた`_強調_`。CommonMarkでは、`_`の両隣が文字だと強調にならない(単語の中の`_`とみなす)。
// `*`は単語の中でも強調になるので、`*`に置き換える。
const CJK_UNDERSCORE = new RegExp(
  String.raw`(^|[${CJK}])_([^_\s\x60](?:[^_\x60\n]*[^_\s\x60])?)_(?=$|[${CJK}])|(^|[^\w_])_([^_\s\x60](?:[^_\x60\n]*[^_\s\x60])?)_(?=[${CJK}])`,
  "gu"
)

// コードスパンの外だけを直す。
const outsideCodeSpans = (line: string, fix: (text: string) => string): string =>
  line
    .split(/(`+[^`]*`+)/)
    .map((part, index) => (index % 2 === 1 ? part : fix(part)))
    .join("")

const fixLine = (line: string): string => {
  // VS Codeの`kbstyle(キー)`はキーの表記にする。原文のサイトと同じ<span class="keybinding">。
  // 以前の訳文で`kb(コマンド)`を直した<kbd>は、行内コードの記号を外してキーの表記として出す。
  // `setting(名前)`は設定の名前にする。設定を開くメニューは、サイトの島が付ける。
  const withKeys = line
    .replaceAll(/`kbstyle\(([^)`]+)\)`/g, (_all, keys: string) => `<span class="keybinding">${escapeForMarkdownHtml(keys)}</span>`)
    .replaceAll(/`(<kbd(?: title="[^"`]*")?>[^<`]*<\/kbd>)`/g, "$1")
    .replaceAll(/`setting\(([\w.-]+)\)`/g, (_all, id: string) => {
      const escaped = escapeForMarkdownHtml(id)

      return `<span class="setting" data-setting-id="${escaped}"><code>${escaped}</code></span>`
    })

  return outsideCodeSpans(withKeys, (text) =>
    text.replaceAll(CJK_UNDERSCORE, (_all, before?: string, inner?: string, before2?: string, inner2?: string) =>
      inner === undefined ? `${before2 ?? ""}*${inner2 ?? ""}*` : `${before ?? ""}*${inner}*`
    )
  )
}

/** 訳文の本文を、原文のサイトと同じ見た目になるMarkdownに直す。コードブロックの中は変えない。 */
export const displayInline = (markdown: string): string => mapLinesOutsideFences(markdown, fixLine)

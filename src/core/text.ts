/**
 * 正規表現の結果から、番号で指定したグループの文字列を取り出す。
 *
 * 一致しなかったときと、そのグループが一致に加わらなかったときは、空文字を返す。
 */
export const capture = (match: RegExpMatchArray | null | undefined, index: number): string => match?.[index] ?? ""

/**
 * Markdownの中に置くHTMLの文字と属性の値を、文字参照にする。HTMLの記号に加えて、Markdownの記号(`や\など)も文字参照にする。
 * そのままにすると、2つの要素の`が組になって行内コードになるなど、HTMLの外のMarkdownとして読まれるため。
 */
export const escapeForMarkdownHtml = (text: string): string =>
  text.replaceAll(/[!"#&'()*<>[\\\]_`|~]/g, (character) => `&#${character.codePointAt(0)};`)

const FENCE = /^[ \t]*(?:>[ \t]?)*[ \t]*(`{3,}|~{3,})/

/** Markdownの行のうち、コードブロックの外の行だけを`fix`で直す。コードブロックの囲みの行と中の行は変えない。 */
export const mapLinesOutsideFences = (markdown: string, fix: (line: string) => string): string => {
  let fence: string | undefined

  return markdown
    .split("\n")
    .map((line) => {
      const marker = FENCE.exec(line)?.[1]

      if (marker !== undefined && (fence === undefined || marker.startsWith(fence))) {
        fence = fence === undefined ? marker : undefined

        return line
      }

      return fence === undefined ? fix(line) : line
    })
    .join("\n")
}

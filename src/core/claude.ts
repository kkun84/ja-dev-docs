/**
 * Claudeのドキュメント(Claudeアプリのドキュメントと、Claude APIのドキュメント)の原文を、訳す前に整える純関数。
 *
 * どちらのサイトも、ページのURLに`.md`を付けたURLで、ページごとのMarkdownを出す。
 */

/** Claudeアプリのドキュメントのホスト名。ドキュメントは`claude.com/docs/…`にある。 */
export const CLAUDE_HOST = "claude.com"

/** Claude APIのドキュメントのホスト名。ドキュメントは`platform.claude.com/docs/<言語>/…`にある。 */
export const PLATFORM_HOST = "platform.claude.com"

const FRONT_MATTER = /^---\n([\s\S]*?)\n---\n/

// フロントマターの1行の「キー: 値」。値の無い行(`agent:`)と、字下げした行(その下の値)は合わない。
const FRONT_MATTER_FIELD = /^(\w+): (.+)$/

// フロントマターのうち、残すキーと、残すときの名前。Claude APIのドキュメントの`description`は、題名の下に出す導入文。
// Claudeアプリのドキュメントの`agent`(AIエージェント向けの、検索の使い方の案内)と、両方の`url`(ページ自身のURL)は除く。
const KEPT_FIELDS: ReadonlyMap<string, string> = new Map([
  ["title", "title"],
  ["description", "intro"]
])

const keptFrontMatter = (front: string): string => {
  const lines = front.split("\n").flatMap((line) => {
    const match = FRONT_MATTER_FIELD.exec(line)
    const key = match === null ? undefined : KEPT_FIELDS.get(match[1] ?? "")

    return key === undefined ? [] : [`${key}: ${match?.[2] ?? ""}`]
  })

  return lines.length === 0 ? "" : `---\n${lines.join("\n")}\n---\n`
}

// AIエージェント向けに、ページの一覧(llms.txt)の場所を知らせる引用。Claudeアプリのドキュメントの、どのページにもある。サイトには出ない。
const DOCUMENTATION_INDEX = /^> ## Documentation Index\n(?:>.*\n)*\n*/m

// 案内の札(原文のサイトでは、枠で囲んだリンク)の目印。Markdownでは`> [card] [題名](URL)`と書かれる。
const CARD_MARK = /^([ \t]*>[ \t]?)\[card\][ \t]+/gm

// 原文のサイトのMarkdownのURL。原文のサイトは、ページへのリンクもMarkdownのURL(`.md`、ディレクトリは`/index.md`)で書く。
const MARKDOWN_LINK =
  /\]\((https:\/\/(?:claude\.com|platform\.claude\.com|code\.claude\.com)\/docs\/[^\s)?#]*?)(?:\/index)?\.md([?#][^\s)]*)?\)/g

/**
 * Claudeのドキュメントの原文を整える。
 *
 * サイトに出ないフロントマターの値と、AIエージェント向けの引用を除く。案内の札の目印を除いて、ふつうの引用にする。
 * ページへのリンクは、Markdownのファイルではなく、読者が開くページのURLにする。
 */
export const prepareClaudeDocs = (markdown: string): string => {
  const front = FRONT_MATTER.exec(markdown)
  const body = front === null ? markdown : markdown.slice(front[0].length)

  return `${front === null ? "" : keptFrontMatter(front[1] ?? "")}${body
    .replace(DOCUMENTATION_INDEX, "")
    .replace(/^\n+/, "")
    .replaceAll(CARD_MARK, "$1")
    .replaceAll(MARKDOWN_LINK, (_match, page: string, rest: string | undefined) => `](${page}${rest ?? ""})`)}`
}

// 日本語版のファイルのフロントマターの`url`。日本語版の無いページは、日本語版のURLでも英語の原文を返し、`url`は英語版を指す。
const JAPANESE_URL = /^url: https:\/\/platform\.claude\.com\/docs\/ja(?:\/|$)/m

/** Claude APIのドキュメントの、日本語版のURLで取得したファイルの先頭が、日本語版のものか。 */
export const isJapaneseApiDocument = (start: string): boolean => JAPANESE_URL.test(FRONT_MATTER.exec(start)?.[1] ?? "")

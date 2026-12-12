// 訳文のMarkdownを、画面に組み込むHTMLの木(hast)にする。リンクの書き換え、見出しのID、コードの色付けもここで済ませる。
import GithubSlugger from "github-slugger"
import type { Element, Root } from "hast"
import { toString } from "hast-util-to-string"
import { rewriteLink, type LinkOrigin } from "../../core/links.ts"
import { releaseMinor } from "../../core/presentation.ts"
import { headingId, headingIds } from "../../core/site.ts"
import { enhance, flavorOf, FOOTNOTE_LABEL, markDiagrams, octiconNames, pickersOf, type Picker } from "./enhance.ts"
import { elements, toHast } from "./hast.ts"
import { highlight } from "./highlight.ts"
import { octicons, type Icon } from "./octicons.ts"

export { DIAGRAM_CLASS, flavorOf, type Flavor } from "./enhance.ts"

export type { Icon } from "./octicons.ts"

export { textOf } from "./hast.ts"

/** 目次の1項目。 */
interface TocEntry {
  readonly id: string
  readonly text: string
}

/** 描画した訳文。 */
export interface RenderedMarkdown {
  readonly tree: Root
  /** 本文の`##`の見出し。原文のサイトの目次と同じく、2段目の見出しだけを載せる。 */
  readonly toc: ReadonlyArray<TocEntry>
  /** 本文にあるGitHub Docsのプラットフォームとツールの切り替え。 */
  readonly pickers: ReadonlyArray<Picker>
  /** 本文と、本文の周りに出すOcticons。 */
  readonly icons: ReadonlyMap<string, Icon>
}

/** 本文の周りの部品(「Who can use this feature?」)が使うOcticons。 */
const CHROME_ICONS = ["person", "briefcase"]

const LINK_ATTRIBUTES: ReadonlyMap<string, ReadonlyArray<string>> = new Map([
  ["a", ["href"]],
  ["img", ["src"]],
  ["video", ["src", "poster"]],
  ["audio", ["src"]],
  ["source", ["src"]]
])

// 脚注への参照と、脚注から本文へ戻るリンク。描画したときに作るIDを指すので、原文のリンクとして書き換えない。
const isFootnoteLink = (element: Element): boolean =>
  Object.hasOwn(element.properties, "dataFootnoteRef") || Object.hasOwn(element.properties, "dataFootnoteBackref")

const rewriteLinks = (tree: Root, origin: LinkOrigin, translated: ReadonlySet<string>): void => {
  for (const element of elements(tree).filter((candidate) => !isFootnoteLink(candidate))) {
    for (const name of LINK_ATTRIBUTES.get(element.tagName) ?? []) {
      const value = element.properties[name]

      if (typeof value === "string") {
        element.properties[name] = rewriteLink(value, origin, translated, element.tagName !== "a")
      }
    }
  }
}

const HEADING = /^h[1-6]$/

// 見出しのIDを原文の見出しから作る。原文の見出しが足りなければ、訳した見出しから作る。
const setHeadingIds = (tree: Root, originalHeadings: ReadonlyArray<string>, host: string): ReadonlyArray<TocEntry> => {
  const ids = headingIds(originalHeadings, host)
  const fallback = new GithubSlugger()
  const toc: TocEntry[] = []
  elements(tree)
    .filter((element) => HEADING.test(element.tagName))
    .forEach((heading, index) => {
      const text = toString(heading).trim()
      const original = ids[index] ?? ""
      // 脚注の見出しは、本文の参照(aria-describedby)が指すIDのままにし、原文のサイトと同じく画面には出さない。
      const footnotes = heading.properties.id === FOOTNOTE_LABEL
      const id = footnotes ? FOOTNOTE_LABEL : original === "" ? headingId(fallback, text, host) : original

      if (footnotes) {
        heading.properties.className = ["sr-only"]
      }

      heading.properties.id = id

      if (heading.tagName === "h2") {
        toc.push({ id, text })
      }
    })

  return toc
}

/** 訳文のMarkdownを描画する。`originalHeadings`は描画する見出しに順に対応する原文の見出し。 */
export const renderMarkdown = async (
  markdown: string,
  options: { readonly origin: LinkOrigin; readonly originalHeadings: ReadonlyArray<string>; readonly translated: ReadonlySet<string> }
): Promise<RenderedMarkdown> => {
  const tree = await toHast(markdown)
  const { source, path } = options.origin.page
  const flavor = flavorOf(source.host)
  rewriteLinks(tree, options.origin, options.translated)
  const toc = setHeadingIds(tree, options.originalHeadings, source.host)

  if (flavor === "mermaid") {
    markDiagrams(tree)
  }

  await highlight(tree, flavor)
  enhance(tree, { flavor, releaseNotes: releaseMinor(`${source.host}/${path}`) !== undefined })

  // 横にスクロールするコードブロックを、キーボードでも動かせるようにする。
  for (const element of elements(tree)) {
    if (element.tagName === "pre") {
      element.properties.tabIndex = 0
    }
  }

  return {
    tree,
    toc,
    pickers: pickersOf(tree),
    icons: octicons([...octiconNames(tree), ...(flavor === "github" ? CHROME_ICONS : [])])
  }
}

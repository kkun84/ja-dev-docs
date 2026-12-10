// 訳文のMarkdownを、画面に組み込むHTMLの木(hast)にする。リンクの書き換え、見出しのID、コードの色付けもここで済ませる。
import GithubSlugger from "github-slugger"
import type { Root } from "hast"
import { toString } from "hast-util-to-string"
import { rewriteLink, type LinkOrigin } from "../../core/links.ts"
import { headingIds } from "../../core/site.ts"
import { elements, toHast } from "./hast.ts"
import { highlight } from "./highlight.ts"

/** 目次の1項目。 */
export interface TocEntry {
  readonly id: string
  readonly text: string
}

/** 描画した訳文。 */
export interface RenderedMarkdown {
  readonly tree: Root
  /** 本文の`##`の見出し。原文のサイトの目次と同じく、2段目の見出しだけを載せる。 */
  readonly toc: ReadonlyArray<TocEntry>
}

const LINK_ATTRIBUTES: ReadonlyMap<string, ReadonlyArray<string>> = new Map([
  ["a", ["href"]],
  ["img", ["src"]],
  ["video", ["src", "poster"]],
  ["audio", ["src"]],
  ["source", ["src"]]
])

const rewriteLinks = (tree: Root, origin: LinkOrigin, translated: ReadonlySet<string>): void => {
  for (const element of elements(tree)) {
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
const setHeadingIds = (tree: Root, originalHeadings: ReadonlyArray<string>): ReadonlyArray<TocEntry> => {
  const ids = headingIds(originalHeadings)
  const fallback = new GithubSlugger()
  const toc: TocEntry[] = []
  elements(tree)
    .filter((element) => HEADING.test(element.tagName))
    .forEach((heading, index) => {
      const text = toString(heading).trim()
      const original = ids[index] ?? ""
      const id = original === "" ? fallback.slug(text) : original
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
  rewriteLinks(tree, options.origin, options.translated)
  const toc = setHeadingIds(tree, options.originalHeadings)
  await highlight(tree)
  // 横にスクロールするコードブロックを、キーボードでも動かせるようにする。
  for (const element of elements(tree)) {
    if (element.tagName === "pre") {
      element.properties.tabIndex = 0
    }
  }
  return { tree, toc }
}

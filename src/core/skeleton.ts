/**
 * ページの文書構造の指紋。訳しても変わってはいけない部分だけを、文書の順に並べる。
 *
 * 見出しの深さ、コードブロック、リンクと画像の行き先、リンク定義、HTML、リスト、表、引用、段落の並びを数える。
 * ただし段落の中のリンクは、行き先の組だけを数え、順序は問わない。
 * 文の中身(テキスト、強調、画像の代替テキスト、HTMLのタグの間の文)は訳で変わるので数えない。
 */
import type { Nodes } from "mdast"
import { parseMarkdown } from "./markdown.ts"

const childrenOf = (node: Nodes): ReadonlyArray<Nodes> => ("children" in node ? node.children : [])

// 名前だけで数える節点。囲む中身は子として数える。
const PLAIN: ReadonlySet<string> = new Set(["blockquote", "paragraph", "thematicBreak"])

// 1つの節点の指紋。文の中身(テキスト、強調、行内コード、改行)と、それを囲むだけの節点は`undefined`。
const markOf = (node: Nodes): string | undefined => {
  if (node.type === "heading") {
    return `heading ${node.depth}`
  }

  if (node.type === "code") {
    return `code ${JSON.stringify([node.lang, node.meta, node.value])}`
  }

  if (node.type === "link" || node.type === "image") {
    return `${node.type} ${JSON.stringify([node.url, node.title])}`
  }

  if (node.type === "definition") {
    return `definition ${JSON.stringify([node.identifier, node.url, node.title])}`
  }

  if (
    node.type === "linkReference" ||
    node.type === "imageReference" ||
    node.type === "footnoteReference" ||
    node.type === "footnoteDefinition"
  ) {
    return `${node.type} ${node.identifier}`
  }

  if (node.type === "html") {
    // HTMLの中の文は訳すので、タグだけを数える。
    return `html ${(node.value.match(/<[^>]*>/g) ?? []).join("")}`
  }

  if (node.type === "list") {
    return `list ${JSON.stringify([node.ordered, node.start, node.children.length])}`
  }

  if (node.type === "listItem") {
    return `item ${String(node.checked)}`
  }

  if (node.type === "table") {
    return `table ${JSON.stringify(node.align)}`
  }

  if (node.type === "tableRow") {
    return `row ${node.children.length}`
  }

  return PLAIN.has(node.type) ? node.type : undefined
}

const marks = (node: Nodes): ReadonlyArray<string> => {
  const mark = markOf(node)
  const inner = childrenOf(node).flatMap((child) => marks(child))

  // 段落の中のリンクは、順序を問わずに数える。日本語の語順で、1つの文の中のリンクの前後が原文と入れ替わることがあるため。
  const children =
    node.type === "paragraph"
      ? [...inner.filter((child) => !child.startsWith("link ")), ...inner.filter((child) => child.startsWith("link ")).toSorted()]
      : inner

  return [...(mark === undefined ? [] : [mark]), ...children]
}

/** Markdownの文書構造の指紋。 */
export const skeletonOf = (markdown: string): ReadonlyArray<string> => marks(parseMarkdown(markdown))

/** 2つの指紋が同じか。 */
export const sameSkeleton = (left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean =>
  left.length === right.length && left.every((mark, index) => mark === right[index])

// 訳文のMarkdownを、HTMLの木(hast)にする。原文に混ざる生のHTMLも、木の要素にする。
import type { Element, ElementContent, Root, RootContent } from "hast"
import { toString } from "hast-util-to-string"
import type { Root as MdastRoot, RootContent as MdastContent } from "mdast"
import rehypeRaw from "rehype-raw"
import remarkCjkFriendly from "remark-cjk-friendly"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"

// コードブロックの情報文字列の言語より後ろ(GitHub Docsの`copy`など)は、HTMLにすると消えるので、`data-meta`に残す。
const visitCode = (node: MdastRoot | MdastContent): void => {
  if (node.type === "code" && node.meta !== null && node.meta !== undefined) {
    node.data = { ...node.data, hProperties: { ...node.data?.hProperties, dataMeta: node.meta } }
  }

  if ("children" in node) {
    for (const child of node.children) {
      visitCode(child)
    }
  }
}

const keepCodeMeta = () => visitCode

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  // 日本語に隣接した**や_も強調として扱う。
  .use(remarkCjkFriendly)
  .use(keepCodeMeta)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)

/** Markdownをhastにする。 */
export const toHast = (markdown: string): Promise<Root> => processor.run(processor.parse(markdown))

export const isElement = (node: RootContent | ElementContent): node is Element => node.type === "element"

/** 要素のclassの並び。 */
export const classesOf = (element: Element): ReadonlyArray<string> => {
  const value = element.properties.className

  return Array.isArray(value) ? value.map(String) : []
}

/** 木の中の要素を、文書の順にすべて返す。 */
export const elements = (parent: Root | Element): ReadonlyArray<Element> =>
  parent.children.flatMap((child: RootContent | ElementContent) => (isElement(child) ? [child, ...elements(child)] : []))

/** 要素の中の文字。コードブロックのコードを取り出すのに使う。 */
export const textOf = (node: Root | Element): string => toString(node)

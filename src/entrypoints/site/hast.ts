// 訳文のMarkdownを、HTMLの木(hast)にする。原文に混ざる生のHTMLも、木の要素にする。
import type { Element, ElementContent, Root, RootContent } from "hast"
import rehypeRaw from "rehype-raw"
import remarkCjkFriendly from "remark-cjk-friendly"
import remarkGfm from "remark-gfm"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import { unified } from "unified"

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  // 日本語に隣接した**や_も強調として扱う。
  .use(remarkCjkFriendly)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)

/** Markdownをhastにする。 */
export const toHast = (markdown: string): Promise<Root> => processor.run(processor.parse(markdown))

export const isElement = (node: RootContent | ElementContent): node is Element => node.type === "element"

/** 木の中の要素を、文書の順にすべて返す。 */
export const elements = (parent: Root | Element): ReadonlyArray<Element> =>
  parent.children.flatMap((child: RootContent | ElementContent) => (isElement(child) ? [child, ...elements(child)] : []))

// コードブロックを、原文のサイトと同じく色付けする。明るい画面と暗い画面の両方の色を、style属性に入れる。
import type { Element, Root } from "hast"
import { toString } from "hast-util-to-string"
import { bundledLanguages, createHighlighter, type BundledLanguage, type Highlighter } from "shiki"
import { elements, isElement } from "./hast.ts"

const THEMES = { light: "github-light", dark: "github-dark" } as const

let highlighter: Promise<Highlighter> | undefined

const getHighlighter = (): Promise<Highlighter> => {
  highlighter ??= createHighlighter({ themes: Object.values(THEMES), langs: [] })
  return highlighter
}

const isLanguage = (name: string): name is BundledLanguage => Object.hasOwn(bundledLanguages, name)

const classesOf = (element: Element): ReadonlyArray<string> => {
  const value = element.properties.className
  return Array.isArray(value) ? value.map(String) : []
}

interface Block {
  readonly pre: Element
  readonly code: Element
  readonly language: BundledLanguage
}

const blockOf = (pre: Element): Block | undefined => {
  const code = pre.children.find((child) => isElement(child))
  const language =
    code === undefined
      ? undefined
      : classesOf(code)
          .find((name) => name.startsWith("language-"))
          ?.slice("language-".length)
  return code !== undefined && language !== undefined && isLanguage(language) ? { pre, code, language } : undefined
}

/** ```tsのような、言語を書いたコードブロックを色付けする。知らない言語はそのまま。 */
export const highlight = async (tree: Root): Promise<void> => {
  const blocks = elements(tree).flatMap((element) => {
    const block = element.tagName === "pre" ? blockOf(element) : undefined
    return block === undefined ? [] : [block]
  })
  if (blocks.length === 0) {
    return
  }
  const shiki = await getHighlighter()
  await Promise.all([...new Set(blocks.map((block) => block.language))].map((language) => shiki.loadLanguage(language)))
  for (const { pre, code, language } of blocks) {
    const [highlighted] = shiki.codeToHast(toString(code).replace(/\n$/, ""), { lang: language, themes: THEMES }).children
    if (highlighted !== undefined && isElement(highlighted)) {
      pre.properties = highlighted.properties
      pre.children = highlighted.children
    }
  }
}

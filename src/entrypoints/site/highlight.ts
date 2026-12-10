// コードブロックを、原文のサイトと同じく色付けする。明るい画面と暗い画面の両方の色を、style属性に入れる。
// 配色は、GitHub DocsはGitHubの配色、VS CodeはVS Codeの既定の配色(Light+とDark+)にする。
import type { Element, Root } from "hast"
import { toString } from "hast-util-to-string"
import { bundledLanguages, createHighlighter, type BundledLanguage, type Highlighter } from "shiki"
import { elements, isElement } from "./hast.ts"

const THEMES = {
  github: { light: "github-light", dark: "github-dark" },
  vscode: { light: "light-plus", dark: "dark-plus" }
} as const

let highlighter: Promise<Highlighter> | undefined

const getHighlighter = (): Promise<Highlighter> => {
  highlighter ??= createHighlighter({ themes: Object.values(THEMES).flatMap((themes) => Object.values(themes)), langs: [] })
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

const languageOf = (code: Element | undefined): string | undefined =>
  code === undefined
    ? undefined
    : classesOf(code)
        .find((name) => name.startsWith("language-"))
        ?.slice("language-".length)

// コードブロックに、言語(`data-lang`)と、GitHub Docsの情報文字列の`copy`(`data-copy`)を書く。
// 色付けで`pre`の属性が入れ替わる前に読み、画面の部品が言語名とコピーのボタンを出すのに使う。
const markBlock = (pre: Element): Block | undefined => {
  const code = pre.children.find((child) => isElement(child))
  const language = languageOf(code)
  const meta = code?.properties["dataMeta"]
  const marks = {
    ...(language === undefined ? {} : { dataLang: language }),
    ...(typeof meta === "string" && meta.split(/\s+/).includes("copy") ? { dataCopy: "" } : {})
  }
  Object.assign(pre.properties, marks)
  return code !== undefined && language !== undefined && isLanguage(language) ? { pre, code, language } : undefined
}

/** ```tsのような、言語を書いたコードブロックを色付けする。知らない言語はそのまま。 */
export const highlight = async (tree: Root, flavor: keyof typeof THEMES): Promise<void> => {
  const blocks = elements(tree).flatMap((element) => {
    const block = element.tagName === "pre" ? markBlock(element) : undefined
    return block === undefined ? [] : [block]
  })
  if (blocks.length === 0) {
    return
  }
  const shiki = await getHighlighter()
  await Promise.all([...new Set(blocks.map((block) => block.language))].map((language) => shiki.loadLanguage(language)))
  for (const { pre, code, language } of blocks) {
    const [highlighted] = shiki.codeToHast(toString(code).replace(/\n$/, ""), { lang: language, themes: THEMES[flavor] }).children
    if (highlighted !== undefined && isElement(highlighted)) {
      const { dataLang, dataCopy } = pre.properties
      pre.properties = { ...highlighted.properties, dataLang, dataCopy }
      pre.children = highlighted.children
    }
  }
}

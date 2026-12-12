/**
 * VS Codeの原文のMarkdocのブロックのタグ(`{% tabs %}`、`{% tab %}`、`{% action-card %}`と、その閉じ)を、
 * サイトが描画するHTMLのブロックにする。中のMarkdownは、タグの間にそのまま残る。
 */
import { capture, escapeForMarkdownHtml } from "./text.ts"

const TAG = /^\{%-?\s*(\/?)(tabs|tab|action-card)\b([\s\S]*?)-?%\}$/
const ATTRIBUTE = /([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g

const attributesOf = (source: string): ReadonlyMap<string, string> =>
  new Map([...source.matchAll(ATTRIBUTE)].map((match) => [capture(match, 1), match[2] ?? capture(match, 3)]))

/**
 * ブロックのタグを、HTMLの開きタグか閉じタグにする。ブロックのタグでなければ`undefined`。
 * 属性の値は`resolve`で目印を戻してから使う(タブの名前の変数を、値や訳語にする)。
 */
export const directiveHtml = (tag: string, resolve: (value: string) => string): string | undefined => {
  const match = TAG.exec(tag)

  if (match === null) {
    return undefined
  }

  if (capture(match, 1) === "/") {
    return "</div>"
  }

  const attributes = attributesOf(capture(match, 3))
  const attribute = (name: string, fallback = ""): string => escapeForMarkdownHtml(resolve(attributes.get(name) ?? fallback))
  const name = capture(match, 2)

  if (name === "tabs") {
    return `<div class="docs-switcher" data-switcher-id="${attribute("id")}">`
  }

  if (name === "tab") {
    return `<div class="docs-switcher-panel" data-label="${attribute("label")}">`
  }

  // 原文のaction-cardは、displayを書かなければ本文の中に出す。
  return `<div class="action-card" data-title="${attribute("title")}" data-display="${attribute("display", "inline")}">`
}

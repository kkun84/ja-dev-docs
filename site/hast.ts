// 描画した訳文(hast)を、effect/uiの要素に組み直す。effect/uiには生のHTMLを差し込む口が無いので、要素ごとに作る。
//
// 訳文は翻訳モデルの出力なので、決めたタグと属性だけを通す。scriptやstyle、イベントの属性、知らないタグは落とす。
import type { ElementContent, Properties, RootContent } from "hast"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

// 中身ごと落とすタグ。
const DROPPED = new Set([
  "script",
  "style",
  "template",
  "noscript",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "select",
  "textarea"
])

// 通すタグ。ここに無いタグは、中身だけを残す。
const ALLOWED = new Set([
  "a",
  "abbr",
  "b",
  "blockquote",
  "br",
  "caption",
  "cite",
  "code",
  "col",
  "colgroup",
  "dd",
  "del",
  "details",
  "div",
  "dl",
  "dt",
  "em",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "i",
  "img",
  "ins",
  "kbd",
  "li",
  "mark",
  "ol",
  "p",
  "picture",
  "pre",
  "q",
  "s",
  "samp",
  "small",
  "source",
  "span",
  "strong",
  "sub",
  "summary",
  "sup",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "u",
  "ul",
  "var",
  "video",
  "audio",
  "track"
])

// hastのプロパティ名と、HTMLの属性名。
const ATTRIBUTES: ReadonlyMap<string, string> = new Map([
  ["href", "href"],
  ["src", "src"],
  ["srcSet", "srcset"],
  ["alt", "alt"],
  ["title", "title"],
  ["width", "width"],
  ["height", "height"],
  ["id", "id"],
  ["className", "class"],
  ["colSpan", "colspan"],
  ["rowSpan", "rowspan"],
  ["align", "align"],
  ["start", "start"],
  ["reversed", "reversed"],
  ["controls", "controls"],
  ["autoPlay", "autoplay"],
  ["loop", "loop"],
  ["muted", "muted"],
  ["playsInline", "playsinline"],
  ["poster", "poster"],
  ["type", "type"],
  ["open", "open"],
  ["lang", "lang"],
  ["dir", "dir"],
  ["media", "media"],
  ["checked", "checked"],
  ["disabled", "disabled"],
  ["tabIndex", "tabindex"],
  ["ariaHidden", "aria-hidden"],
  ["ariaLabel", "aria-label"],
  ["dataLanguage", "data-language"]
])

// 色付けしたコードの色は、shikiがstyle属性で付ける。コードブロックの中の、色の指定だけを通す。
const SAFE_STYLE = /^(?:\s*-?-?[a-z-]+\s*:\s*[#\w(),.%\s-]+;?)*$/i

const attributeValue = (value: Properties[string]): string | undefined => {
  if (value === true) {
    return ""
  }
  if (value === false || value === null || value === undefined) {
    return undefined
  }
  return Array.isArray(value) ? value.join(" ") : String(value)
}

export interface HastViewOptions {
  /** 見出しの`id`を`data-id`にする。1ページに入れる、既定以外の訳に使う。IDが重複しないように。 */
  readonly stashIds: boolean
}

interface Context extends HastViewOptions {
  readonly inCode: boolean
}

const attributesOf = (tagName: string, properties: Properties, context: Context): ReadonlyArray<readonly [string, string]> => {
  const pairs: Array<readonly [string, string]> = []
  for (const [property, raw] of Object.entries(properties)) {
    const value = attributeValue(raw)
    const name = property === "style" && context.inCode ? "style" : ATTRIBUTES.get(property)
    if (value !== undefined && name !== undefined && (name !== "style" || SAFE_STYLE.test(value))) {
      pairs.push([name === "id" && context.stashIds && /^h[1-6]$/.test(tagName) ? "data-id" : name, value])
    }
  }
  return pairs
}

const toView = <M>(h: Html.H<M>, node: RootContent | ElementContent, context: Context): View.Children<M, never> => {
  if (node.type === "text") {
    return [node.value]
  }
  if (node.type !== "element" || DROPPED.has(node.tagName)) {
    return []
  }
  const inner: Context = { ...context, inCode: context.inCode || node.tagName === "pre" }
  const children = node.children.flatMap((child) => toView(h, child, inner))
  if (!ALLOWED.has(node.tagName)) {
    return children
  }
  let element = h.el(node.tagName)
  for (const [name, value] of attributesOf(node.tagName, node.properties, inner)) {
    element = element.attr(name, value)
  }
  return [children.length === 0 ? element : element.children(children)]
}

/** 描画した訳文の木を、effect/uiの子要素にする。 */
export const hastView = <M>(h: Html.H<M>, nodes: ReadonlyArray<RootContent>, options: HastViewOptions): View.Children<M, never> =>
  nodes.flatMap((node) => toView(h, node, { ...options, inCode: false }))

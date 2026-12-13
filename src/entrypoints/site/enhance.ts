// 描画した訳文の木に、原文のサイトが本文に足すものを足す。見出しへのリンク、表の行見出し、画像の遅延読み込み、
// 動画のリンク、リリースノートのハイライトと区切り線。どれも木を書き換えるだけで、画面の部品はsite/hast.tsが作る。
import type { Element, ElementContent, Root, RootContent } from "hast"
import { toggleOf, type Choice, type Scope, choicesOf } from "../../core/preference.ts"
import { youtubeWatchUrl } from "../../core/presentation.ts"
import { classesOf, elements, isElement, textOf } from "./hast.ts"

/** 原文のサイトの種類。 */
export type Flavor = "vscode" | "github" | "mermaid" | "blog" | "claude"

const FLAVORS: ReadonlyMap<string, Flavor> = new Map([
  ["docs.github.com", "github"],
  ["mermaid.js.org", "mermaid"],
  ["blog.github.com", "blog"],
  ["claude.com", "claude"],
  ["platform.claude.com", "claude"]
])

/** 原文のサイトのホスト名から、種類を決める。 */
export const flavorOf = (host: string): Flavor => FLAVORS.get(host) ?? "vscode"

const hasClass = (element: Element, name: string): boolean => classesOf(element).includes(name)

const element = (tagName: string, properties: Element["properties"], children: ReadonlyArray<ElementContent>): Element => ({
  type: "element",
  tagName,
  properties,
  children: [...children]
})

const text = (value: string): ElementContent => ({ type: "text", value })

/** 脚注の見出し。原文のサイトと同じく、画面には出さず、支援技術にだけ読ませる。 */
export const FOOTNOTE_LABEL = "footnote-label"

const HEADING_LINK_LEVELS: Readonly<Record<Flavor, ReadonlySet<string>>> = {
  github: new Set(["h2", "h3", "h4", "h5", "h6"]),
  vscode: new Set(["h2", "h3", "h4"]),
  mermaid: new Set(["h2", "h3", "h4", "h5", "h6"]),
  blog: new Set(["h2", "h3", "h4", "h5", "h6"]),
  claude: new Set(["h2", "h3", "h4", "h5", "h6"])
}

// 見出しの中身を、見出しへのリンクで包む。中にリンクがある見出しは、リンクが入れ子になるので包まない。
const linkHeadings = (tree: Root, flavor: Flavor): void => {
  for (const heading of elements(tree)) {
    const id = heading.properties.id

    if (
      !HEADING_LINK_LEVELS[flavor].has(heading.tagName) ||
      typeof id !== "string" ||
      id === FOOTNOTE_LABEL ||
      elements(heading).some((inner) => inner.tagName === "a")
    ) {
      continue
    }

    if (flavor === "github") {
      heading.properties.tabIndex = -1
      heading.children = [
        element("a", { className: ["heading-link"], href: `#${id}` }, [
          ...heading.children,
          element("span", { className: ["heading-link-symbol"], ariaHidden: "true" }, [])
        ])
      ]
    } else {
      heading.children = [element("a", { className: ["hash-link"], href: `#${id}` }, heading.children)]
    }
  }
}

// `{% rowheaders %}`の中の表の、各行の先頭のセル。
const rowHeaderCells = (wrapper: Element): ReadonlyArray<Element> =>
  elements(wrapper)
    .filter((each) => each.tagName === "tbody")
    .flatMap((body) => body.children.filter((child): child is Element => isElement(child) && child.tagName === "tr"))
    .flatMap((row) => {
      const first = row.children.find((child): child is Element => isElement(child))

      return first?.tagName === "td" ? [first] : []
    })

// 表の見出しの行のセルは列見出し、`{% rowheaders %}`の中の表は各行の先頭のセルを行見出しにする。原文のサイトと同じ。
const markTableHeaders = (tree: Root): void => {
  for (const cell of elements(tree).filter((each) => each.tagName === "th")) {
    cell.properties.scope = "col"
  }

  for (const wrapper of elements(tree).filter((each) => each.tagName === "div" && hasClass(each, "ghd-rowheaders"))) {
    for (const cell of rowHeaderCells(wrapper)) {
      cell.tagName = "th"
      cell.properties.scope = "row"
    }
  }
}

// 画像は、原文のVS Codeのサイトと同じく、見える位置に来てから読み込む。
const lazyImages = (tree: Root): void => {
  for (const image of elements(tree).filter((each) => each.tagName === "img")) {
    image.properties.loading = "lazy"
  }
}

// 要素を、`replace`が返した要素に置き換える。`undefined`ならそのままにして、子を見る。
const replaceChildren = (parent: Root | Element, replace: (child: RootContent) => Element | undefined): void => {
  const children: Array<RootContent> = parent.children

  for (const [index, child] of children.entries()) {
    const replaced = replace(child)

    if (replaced !== undefined) {
      children.splice(index, 1, replaced)
    } else if (isElement(child)) {
      replaceChildren(child, replace)
    }
  }
}

// YouTubeの埋め込みは、YouTubeへのリンクにする。このサイトは他のサイトのフレームを入れない(CSPのframe-srcを広げない)。
const videoLink = (child: RootContent): Element | undefined => {
  const src = isElement(child) && child.tagName === "iframe" ? child.properties.src : undefined
  const url = typeof src === "string" ? youtubeWatchUrl(src) : undefined
  const title = isElement(child) ? child.properties.title : undefined
  const label = typeof title === "string" && title !== "" ? `YouTubeで動画を見る: ${title}` : "YouTubeで動画を見る"

  return url === undefined ? url : element("p", { className: ["video-link"] }, [element("a", { href: url }, [text(label)])])
}

const youtubeLinks = (tree: Root): void => {
  replaceChildren(tree, videoLink)
}

const HIGHLIGHTS = /^_?release-highlights$/

const guidance = (): Element =>
  element("p", { className: ["release-update-guidance"] }, [
    text("Already installed? Use "),
    element("strong", {}, [text("Check for Updates")]),
    text(" in VS Code. For upcoming features, use the "),
    element("a", { href: "https://code.visualstudio.com/insiders" }, [text("Insiders build")]),
    text(".")
  ])

// 原文のサイトのページの末尾にある、先頭へ戻るボタン。原文のMarkdownの末尾に書いてあるが、中身が空のリンクになる。
const isScrollToTop = (node: RootContent): boolean => isElement(node) && node.tagName === "a" && node.properties.id === "scroll-to-top"

const isScrollToTopParagraph = (node: RootContent): boolean =>
  isScrollToTop(node) ||
  (isElement(node) &&
    node.tagName === "p" &&
    node.children.some((child) => isScrollToTop(child)) &&
    node.children.every((child) => isScrollToTop(child) || isBlank(child)))

const divider = (): Element => element("hr", { className: ["release-section-divider"], ariaHidden: "true" }, [])

/**
 * VS Codeのリリースノートを、原文のサイトと同じ形にする。「Release highlights」の節を`section`で囲み、
 * その後に更新の案内を置き、ほかの`##`の前に区切り線を入れる。末尾の先頭へ戻るボタンは除く。
 */
const layoutReleaseNotes = (tree: Root): void => {
  const out: Array<RootContent> = []
  let highlights: Element | undefined

  for (const node of tree.children.filter((child) => !isScrollToTopParagraph(child))) {
    const isH2 = isElement(node) && node.tagName === "h2"

    if (isH2 && highlights !== undefined) {
      out.push(guidance())
      highlights = undefined
    }

    if (isH2 && typeof node.properties.id === "string" && HIGHLIGHTS.test(node.properties.id)) {
      highlights = element("section", { className: ["release-highlights"], ariaLabelledBy: [node.properties.id] }, [node])
      out.push(highlights)
    } else if (highlights === undefined) {
      out.push(...(isH2 ? [divider(), node] : [node]))
    } else if (node.type !== "doctype") {
      highlights.children.push(node)
    }
  }

  if (highlights !== undefined) {
    out.push(guidance())
  }

  tree.children = out
}

/** Mermaidの図を描く場所の目印のclass。中に図の書き方を置き、ブラウザで図にする(site/diagrams.ts)。 */
export const DIAGRAM_CLASS = "mermaid-diagram"

const codeOf = (node: RootContent | undefined): Element | undefined => {
  const code = node !== undefined && isElement(node) && node.tagName === "pre" ? node.children.find((child) => isElement(child)) : undefined

  return code?.tagName === "code" ? code : undefined
}

const languageIs = (code: Element | undefined, language: string): boolean =>
  code !== undefined && classesOf(code).includes(`language-${language}`)

const isBlank = (node: RootContent): boolean => node.type === "text" && node.value.trim() === ""

/**
 * Mermaidの原文の図を、図を描く場所にする。原文の```mermaidは図、```mermaid-exampleは図の書き方の見本。
 * 見本はMermaidの書き方として色付けする。原文のサイトと同じく、見本の後ろに同じ図が続くように並べる
 * (原文のMarkdownは図、見本の順に書いてある)。色付けより先に呼ぶ。
 */
export const markDiagrams = (parent: Root | Element): void => {
  const children: Array<RootContent> = parent.children

  for (const [index, child] of children.entries()) {
    const code = codeOf(child)

    if (languageIs(code, "mermaid") && code !== undefined) {
      children[index] = element("div", { className: [DIAGRAM_CLASS] }, [element("pre", {}, [element("code", {}, code.children)])])
    } else if (languageIs(code, "mermaid-example") && code !== undefined) {
      code.properties.className = ["language-mermaid"]
    } else if (isElement(child)) {
      markDiagrams(child)
    }
  }

  // 図の直後に同じ書き方の見本があれば、見本を前にする。
  for (let index = 0; index < children.length; index += 1) {
    const diagram = children[index]
    const next = children.findIndex((node, position) => position > index && !isBlank(node))
    const example = next === -1 ? undefined : children[next]

    if (
      diagram !== undefined &&
      example !== undefined &&
      isElement(diagram) &&
      isElement(example) &&
      hasClass(diagram, DIAGRAM_CLASS) &&
      languageIs(codeOf(example), "mermaid") &&
      textOf(diagram) === textOf(example)
    ) {
      children[index] = example
      children[next] = diagram
      index = next
    }
  }
}

/** 本文に出てきた切り替え。原文のサイトの並びで、選択肢が1つ以上あるものだけ。 */
export interface Picker {
  readonly scope: Scope
  readonly choices: ReadonlyArray<Choice>
}

/** 本文の切り替えの対象(`.ghd-tool`、`.platform-*`、`.tool-*`)を集める。 */
export const pickersOf = (tree: Root): ReadonlyArray<Picker> => {
  const found: Record<Scope, Set<string>> = { platform: new Set(), tool: new Set() }

  for (const each of elements(tree)) {
    const toggle = toggleOf(classesOf(each))

    if (toggle !== undefined) {
      found[toggle.scope].add(toggle.value)
    }
  }

  return (["platform", "tool"] as const).flatMap((scope) => {
    const choices = choicesOf(scope, found[scope])

    return choices.length === 0 ? [] : [{ scope, choices }]
  })
}

/** 本文のOcticonsの名前。プロンプトのリンク(`ghd-prompt`)があれば、その印(`copilot`)も。 */
export const octiconNames = (tree: Root): ReadonlyArray<string> =>
  elements(tree).flatMap((each) => {
    const name = each.properties["dataOcticon"]

    if (each.tagName === "a" && hasClass(each, "ghd-prompt")) {
      return ["copilot"]
    }

    return each.tagName === "span" && hasClass(each, "octicon") && typeof name === "string" ? [name] : []
  })

/** 原文のサイトが本文に足すものを、木に足す。 */
export const enhance = (tree: Root, options: { readonly flavor: Flavor; readonly releaseNotes: boolean }): void => {
  linkHeadings(tree, options.flavor)
  markTableHeaders(tree)
  lazyImages(tree)
  youtubeLinks(tree)

  if (options.releaseNotes) {
    layoutReleaseNotes(tree)
  }
}

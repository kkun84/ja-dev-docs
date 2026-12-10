// 描画した訳文の木に、原文のサイトが本文に足すものを足す。見出しへのリンク、表の行見出し、画像の遅延読み込み、
// 動画のリンク、リリースノートのハイライトと区切り線。どれも木を書き換えるだけで、画面の部品はsite/hast.tsが作る。
import type { Element, ElementContent, Root, RootContent } from "hast"
import { toggleOf, type Choice, type Scope, choicesOf } from "../../core/preference.ts"
import { youtubeWatchUrl } from "../../core/presentation.ts"
import { elements, isElement } from "./hast.ts"

/** 原文のサイトの種類。 */
export type Flavor = "vscode" | "github"

const classesOf = (element: Element): ReadonlyArray<string> => {
  const value = element.properties.className
  return Array.isArray(value) ? value.map(String) : []
}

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
  vscode: new Set(["h2", "h3", "h4"])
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

// 表の見出しの行のセルは列見出し、`{% rowheaders %}`の中の表は各行の先頭のセルを行見出しにする。原文のサイトと同じ。
const markTableHeaders = (tree: Root): void => {
  for (const table of elements(tree).filter((each) => each.tagName === "table")) {
    for (const cell of elements(table).filter((each) => each.tagName === "th")) {
      cell.properties.scope = "col"
    }
  }
  for (const wrapper of elements(tree).filter((each) => each.tagName === "div" && hasClass(each, "ghd-rowheaders"))) {
    for (const body of elements(wrapper).filter((each) => each.tagName === "tbody")) {
      for (const row of body.children.filter((child) => isElement(child) && child.tagName === "tr")) {
        const first = isElement(row) ? row.children.find((child) => isElement(child)) : undefined
        if (first !== undefined && isElement(first) && first.tagName === "td") {
          first.tagName = "th"
          first.properties.scope = "row"
        }
      }
    }
  }
}

// 画像は、原文のVS Codeのサイトと同じく、見える位置に来てから読み込む。
const lazyImages = (tree: Root): void => {
  for (const image of elements(tree).filter((each) => each.tagName === "img")) {
    image.properties.loading = "lazy"
  }
}

const replaceChildren = (parent: Root | Element, replace: (child: RootContent) => RootContent): void => {
  for (const [index, child] of parent.children.entries()) {
    const replaced = replace(child)
    if (replaced !== child) {
      parent.children.splice(index, 1, replaced as ElementContent)
    } else if (isElement(child)) {
      replaceChildren(child, replace)
    }
  }
}

// YouTubeの埋め込みは、YouTubeへのリンクにする。このサイトは他のサイトのフレームを入れない(CSPのframe-srcを広げない)。
const youtubeLinks = (tree: Root): void => {
  replaceChildren(tree, (child) => {
    if (!isElement(child) || child.tagName !== "iframe") {
      return child
    }
    const src = child.properties.src
    const url = typeof src === "string" ? youtubeWatchUrl(src) : undefined
    if (url === undefined) {
      return child
    }
    const title = child.properties.title
    const label = typeof title === "string" && title !== "" ? `YouTubeで動画を見る: ${title}` : "YouTubeで動画を見る"
    return element("p", { className: ["video-link"] }, [element("a", { href: url }, [text(label)])])
  })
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

const divider = (): Element => element("hr", { className: ["release-section-divider"], ariaHidden: "true" }, [])

/**
 * VS Codeのリリースノートを、原文のサイトと同じ形にする。「Release highlights」の節を`section`で囲み、
 * その後に更新の案内を置き、ほかの`##`の前に区切り線を入れる。
 */
const shapeReleaseNotes = (tree: Root): void => {
  const out: Array<RootContent> = []
  let highlights: Element | undefined
  for (const node of tree.children) {
    const isH2 = isElement(node) && node.tagName === "h2"
    if (isH2 && highlights !== undefined) {
      out.push(guidance())
      highlights = undefined
    }
    if (isH2 && typeof node.properties.id === "string" && HIGHLIGHTS.test(node.properties.id)) {
      highlights = element("section", { className: ["release-highlights"], ariaLabelledBy: [node.properties.id] }, [node])
      out.push(highlights)
    } else if (highlights !== undefined) {
      highlights.children.push(node as ElementContent)
    } else {
      out.push(...(isH2 ? [divider(), node] : [node]))
    }
  }
  if (highlights !== undefined) {
    out.push(guidance())
  }
  tree.children = out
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

/** 本文のOcticonsの名前。 */
export const octiconNames = (tree: Root): ReadonlyArray<string> =>
  elements(tree).flatMap((each) => {
    const name = each.properties["dataOcticon"]
    return each.tagName === "span" && hasClass(each, "octicon") && typeof name === "string" ? [name] : []
  })

/** 原文のサイトが本文に足すものを、木に足す。 */
export const enhance = (tree: Root, options: { readonly flavor: Flavor; readonly releaseNotes: boolean }): void => {
  linkHeadings(tree, options.flavor)
  markTableHeaders(tree)
  lazyImages(tree)
  youtubeLinks(tree)
  if (options.releaseNotes) {
    shapeReleaseNotes(tree)
  }
}

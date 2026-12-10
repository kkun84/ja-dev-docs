// 描画した訳文(hast)を、effect/uiの要素に組み直す。effect/uiには生のHTMLを差し込む口が無いので、要素ごとに作る。
//
// 訳文は翻訳モデルの出力なので、決めたタグと属性だけを通す。scriptやstyle、イベントの属性、知らないタグは落とす。
// 原文のサイトの部品(タブ、キー割り当て、設定、コードブロックの操作など)は、決めた目印の要素から作る。目印の形は
// 訳文を作る側との取り決めで、目印のclassとdata-の属性だけを読む。部品の中身(ボタンやリンク)はここで作り、訳文からは通さない。
import type { Element, ElementContent, Properties, RootContent } from "hast"
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import {
  codeTabLabel,
  githubLanguageLabel,
  promptAgent,
  promptUrl,
  settingUrl,
  tabValue,
  toggleOf,
  vscodeLanguageLabel
} from "../src/entrypoints/site/display.ts"
import { textOf } from "../src/entrypoints/site/hast.ts"
import type { Flavor, Icon } from "../src/entrypoints/site/markdown.ts"
import { islandSlot } from "./chrome.ts"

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
  "textarea",
  "svg",
  "math"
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
  "section",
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
  ["ariaDescribedBy", "aria-describedby"],
  ["ariaLabelledBy", "aria-labelledby"],
  ["dataLanguage", "data-language"],
  // 脚注(remark-gfm)の目印。
  ["dataFootnotes", "data-footnotes"],
  ["dataFootnoteRef", "data-footnote-ref"],
  ["dataFootnoteBackref", "data-footnote-backref"],
  // 原文のサイトの部品の目印。取り決め(docs/design.mdの「本文の部品」)にあるものだけ。
  ["dataLang", "data-lang"],
  ["dataSwitcherId", "data-switcher-id"],
  ["dataLabel", "data-label"],
  ["dataCommand", "data-command"],
  ["dataOsx", "data-osx"],
  ["dataWin", "data-win"],
  ["dataLinux", "data-linux"],
  ["dataSettingId", "data-setting-id"],
  ["dataFeature", "data-feature"],
  ["dataStatus", "data-status"],
  ["dataDescription", "data-description"],
  ["dataTitle", "data-title"],
  ["dataHref", "data-href"],
  ["dataDisplay", "data-display"],
  ["dataOcticon", "data-octicon"]
])

// 通すclass。原文のサイトの部品の目印(取り決めにあるもの)と、訳文を描画する側(色付け、脚注、見出しのリンク、
// リリースノートの形)が付けるものだけ。ほかのclassは落とし、訳文がページの見た目や島の目印を偽れないようにする。
const CLASSES = new Set([
  // 取り決めの目印。
  "ghd-tool",
  "ghd-codetabs",
  "ghd-codetab",
  "ghd-prompt",
  "ghd-rowheaders",
  "octicon",
  "docs-switcher",
  "docs-switcher-panel",
  "dynamic-keybinding",
  "keybinding",
  "setting",
  "docs-feature-lifecycle-inline",
  "action-card",
  // VS Codeの原文にある、カードの並び(docs/agents/overviewなど)。
  "card-grid",
  "card",
  "codicon",
  // 描画する側が付けるもの。
  "shiki",
  "shiki-themes",
  "github-light",
  "github-dark",
  "light-plus",
  "dark-plus",
  "line",
  "footnotes",
  "sr-only",
  "data-footnote-backref",
  "heading-link",
  "heading-link-symbol",
  "hash-link",
  "video-link",
  "release-highlights",
  "release-update-guidance",
  "release-section-divider"
])

const CLASS_PATTERNS: ReadonlyArray<RegExp> = [/^codicon-[a-z0-9-]+$/, /^docs-feature-lifecycle-inline--[a-z]+$/, /^language-[\w+#-]+$/]

// プラットフォームとツールの名前(`ghd-tool mac`の`mac`)と、`platform-mac`や`tool-cli`は、原文のサイトの一覧にあるものだけ。
const allowedClass = (name: string): boolean =>
  CLASSES.has(name) ||
  CLASS_PATTERNS.some((pattern) => pattern.test(name)) ||
  toggleOf([name]) !== undefined ||
  toggleOf(["ghd-tool", name]) !== undefined

/** 通すclassだけを残す。 */
const classValue = (value: string): string | undefined => {
  const kept = value.split(/\s+/).filter(allowedClass)
  return kept.length === 0 ? undefined : kept.join(" ")
}

// 値を決めた属性。ほかの値は落とす。
const VALUES: ReadonlyMap<string, ReadonlySet<string>> = new Map([
  ["scope", new Set(["row", "col"])],
  ["loading", new Set(["lazy"])]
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

const stringOf = (properties: Properties, name: string): string => attributeValue(properties[name]) ?? ""

const classesOf = (properties: Properties): ReadonlyArray<string> => (attributeValue(properties["className"]) ?? "").split(/\s+/)

export interface HastViewOptions {
  /** 見出しの`id`を`data-id`にする。1ページに入れる、既定以外の訳に使う。IDが重複しないように。 */
  readonly stashIds: boolean
  /** 原文のサイトの種類。部品の見た目を原文のサイトに合わせる。 */
  readonly flavor: Flavor
  /** 部品が作る要素のIDの接頭辞。1ページに複数の訳を入れても重複しないように、訳ごとに変える。 */
  readonly prefix: string
  /** 本文のOcticonsの図形。 */
  readonly icons: ReadonlyMap<string, Icon>
}

interface Context extends HastViewOptions {
  readonly inCode: boolean
  /** 部品が作る要素のIDの通し番号。 */
  readonly counter: { value: number }
}

const nextId = (context: Context, kind: string): string => {
  context.counter.value += 1
  return `${context.prefix}-${kind}-${context.counter.value}`
}

const attributesOf = (tagName: string, properties: Properties, context: Context): ReadonlyArray<readonly [string, string]> => {
  const pairs: Array<readonly [string, string]> = []
  for (const [property, raw] of Object.entries(properties)) {
    const value = property === "className" ? classValue(attributeValue(raw) ?? "") : attributeValue(raw)
    const allowed = VALUES.get(property)
    const name =
      property === "style" && context.inCode
        ? "style"
        : allowed === undefined
          ? ATTRIBUTES.get(property)
          : allowed.has(value ?? "")
            ? property
            : undefined
    if (value !== undefined && name !== undefined && (name !== "style" || SAFE_STYLE.test(value))) {
      pairs.push([name === "id" && context.stashIds && /^h[1-6]$/.test(tagName) ? "data-id" : name, value])
    }
  }
  return pairs
}

const childElements = (node: Element): ReadonlyArray<Element> => node.children.filter((child): child is Element => child.type === "element")

type Render = <M>(h: Html.H<M>, node: Element, context: Context) => View.Children<M, never>

const childrenOf = <M>(h: Html.H<M>, node: Element, context: Context): View.Children<M, never> =>
  node.children.flatMap((child) => toView(h, child, context))

const generic = <M>(h: Html.H<M>, node: Element, context: Context, extra: ReadonlyArray<readonly [string, string]> = []) => {
  const inner: Context = { ...context, inCode: context.inCode || node.tagName === "pre" }
  const children = node.children.flatMap((child) => toView(h, child, inner))
  let element = h.el(node.tagName)
  for (const [name, value] of [...attributesOf(node.tagName, node.properties, inner), ...extra]) {
    element = element.attr(name, value)
  }
  return children.length === 0 ? element : element.children(children)
}

// VS Codeのリンクの、安定版とInsidersの2つ。
const editionLinks = <M>(h: Html.H<M>, url: (edition: "stable" | "insiders") => string, role?: "menuitem") => [
  h.a.attr("href", url("stable")).attr("role", role).children("VS Codeで開く"),
  h.a.attr("href", url("insiders")).attr("role", role).children("VS Code Insidersで開く")
]

// コードブロック。GitHub Docsは`copy`の付いたものに言語名とコピーのボタンの帯を付ける。VS Codeはすべてにコピーのボタンを付け、
// プロンプトにはVS Codeのチャットで開くリンクを付ける。
const codeBlock: Render = (h, node, context) => {
  const language = stringOf(node.properties, "dataLang")
  const block = nextId(context, "code")
  const pre = generic(h, node, context, [["data-code-block", block]])
  if (context.flavor === "github") {
    if (node.properties["dataCopy"] === undefined) {
      return [pre]
    }
    const label = language === "" ? "" : githubLanguageLabel(language)
    return [
      h.div
        .class("code-example")
        .children(
          h.div
            .class("code-example-header")
            .children(h.span.children(label), islandSlot(h, "copy", { block, language: label, look: "github" }, true)),
          pre
        )
    ]
  }
  const label = language === "" ? "" : vscodeLanguageLabel(language)
  const agent = promptAgent(language)
  const prompt = agent === undefined ? null : editionLinks(h, (edition) => promptUrl(edition, agent, textOf(node).replace(/\n$/, "")))
  return [
    h.div.class("code-block-wrapper").children(
      h.div
        .class("code-block-actions")
        .attr("role", "group")
        .attr("aria-label", "コードブロックの操作")
        .children(
          prompt === null ? null : h.span.class("code-block-open").children(prompt),
          islandSlot(h, "copy", { block, language: label, look: "vscode" }, true)
        ),
      pre
    )
  ]
}

// VS Codeのタブ。原文のサイトと同じく、開いた時点では先頭のタブの本文を見せ、ほかは隠す。
const switcher: Render = (h, node, context) => {
  const id = stringOf(node.properties, "dataSwitcherId")
  const base = nextId(context, "switcher")
  const panels = childElements(node).filter((child) => classesOf(child.properties).includes("docs-switcher-panel"))
  const tabs = panels.map((panel, index) => ({
    value: tabValue(stringOf(panel.properties, "dataLabel"), index),
    label: stringOf(panel.properties, "dataLabel"),
    id: `${base}-tab-${index}`,
    panel: `${base}-panel-${index}`
  }))
  return [
    h.div
      .class("docs-switcher")
      .attr("data-switcher-id", id)
      .children(
        islandSlot(h, "tabs", { group: `switcher:${id}`, look: "vscode", tabs }),
        panels.map((panel, index) =>
          h.div
            .class("docs-switcher-panel")
            .attr("role", "tabpanel")
            .attr("id", tabs[index]?.panel)
            .attr("aria-labelledby", tabs[index]?.id)
            .attr("data-tab-value", tabs[index]?.value)
            .attr("hidden", index === 0 ? undefined : "")
            .children(childrenOf(h, panel, context))
        )
      )
  ]
}

// GitHub Docsのコードのタブ。ページの中のすべての組が、同じ言語で切り替わる。
const codeTabs: Render = (h, node, context) => {
  const base = nextId(context, "codetabs")
  const panels = childElements(node).filter((child) => classesOf(child.properties).includes("ghd-codetab"))
  const tabs = panels.map((panel, index) => {
    const language = stringOf(panel.properties, "dataLang")
    return { value: language, label: codeTabLabel(language), id: `${base}-tab-${index}`, panel: `${base}-panel-${index}` }
  })
  return [
    h.div.class("ghd-codetabs").children(
      islandSlot(h, "tabs", { group: "codetabs", look: "github", tabs }),
      panels.map((panel, index) =>
        h.div
          .class("ghd-codetab")
          .attr("role", "tabpanel")
          .attr("tabindex", "0")
          .attr("id", tabs[index]?.panel)
          .attr("aria-labelledby", tabs[index]?.id)
          .attr("data-lang", tabs[index]?.value)
          .attr("hidden", index === 0 ? undefined : "")
          .children(childrenOf(h, panel, context))
      )
    )
  ]
}

// VS Codeのキー割り当て。読者のOSのキーを出す島にする。島が動くまでは、原文のサイトと同じく3つのOSのキーを並べる。
const keybinding: Render = (h, node) => [
  islandSlot(
    h,
    "keybinding",
    {
      command: stringOf(node.properties, "dataCommand"),
      osx: stringOf(node.properties, "dataOsx"),
      win: stringOf(node.properties, "dataWin"),
      linux: stringOf(node.properties, "dataLinux")
    },
    true
  )
]

const CHEVRON = "M7.976 10.072l4.357-4.357.62.618L8.284 11h-.618L3 6.333l.619-.618 4.357 4.357z"

// VS Codeの設定。原文のサイトと同じく、歯車の印と設定の名前で、押すとVS Codeの設定を開く。横の印から、Insidersでも開ける。
const setting: Render = (h, node, context) => {
  const id = stringOf(node.properties, "dataSettingId")
  const menu = nextId(context, "setting-menu")
  return [
    h.span.class("setting").children(
      h.span
        .class("setting-dropdown")
        .attr("data-setting-id", id)
        .children(
          h.a
            .class("setting-link-main")
            .attr("href", settingUrl("stable", id))
            .attr("title", "VS Codeで設定を開く")
            .children(h.span.class("codicon codicon-settings-gear").attr("aria-hidden", "true"), childrenOf(h, node, context)),
          h.button
            .class("setting-dropdown-trigger")
            .attr("type", "button")
            .attr("popovertarget", menu)
            .attr("aria-label", `設定 ${id} を開くVS Codeを選ぶ`)
            .children(
              h.svg
                .class("setting-dropdown-chevron")
                .attr("viewBox", "0 0 16 16")
                .attr("fill", "currentColor")
                .attr("aria-hidden", "true")
                .children(h.path.attr("d", CHEVRON))
            ),
          h.span
            .class("setting-dropdown-menu")
            .attr("id", menu)
            .attr("popover", "")
            .attr("role", "menu")
            .children(editionLinks(h, (edition) => settingUrl(edition, id), "menuitem"))
        )
    )
  ]
}

// VS Codeの機能の状態。原文のサイトと同じく印だけを出し、押すと説明を出す。
const featureStatus: Render = (h, node, context) => {
  const popover = nextId(context, "feature-status")
  const status = stringOf(node.properties, "dataStatus")
  const label = textOf(node).trim()
  return [
    h.span
      .class(classValue(attributeValue(node.properties["className"]) ?? "") ?? "")
      .attr("data-feature", stringOf(node.properties, "dataFeature"))
      .attr("data-status", status)
      .children(
        h.button
          .class("docs-feature-lifecycle-trigger")
          .attr("type", "button")
          .attr("popovertarget", popover)
          .attr("aria-label", `${label}: 機能の状態。説明を表示`)
          .children(h.span.class("codicon codicon-beaker").attr("aria-hidden", "true")),
        h.span
          .class("docs-feature-lifecycle-popover")
          .attr("id", popover)
          .attr("popover", "")
          .attr("role", "dialog")
          .children(stringOf(node.properties, "dataDescription"))
      )
  ]
}

// VS Codeのaction-card。原文のサイトの「Related」の札と同じく、題名と説明とリンクを囲む。
const actionCard: Render = (h, node, context) => [
  h.aside
    .class("action-card sidebar-action-card")
    .children(
      h.p.class("sidebar-action-heading").children(h.span.class("codicon codicon-play").attr("aria-hidden", "true"), " Related"),
      h.p.class("sidebar-action-title").children(stringOf(node.properties, "dataTitle")),
      h.div.class("sidebar-action-body").children(childrenOf(h, node, context))
    )
]

/** GitHub DocsのOcticons。`label`が空なら飾りとして支援技術から隠す。図形が無ければ何も出さない。 */
export const octiconView = <M>(h: Html.H<M>, icon: Icon | undefined, name: string, label: string) =>
  icon === undefined
    ? null
    : h.svg
        .class(`octicon octicon-${name}`)
        .attr("viewBox", `0 0 ${icon.width} ${icon.height}`)
        .attr("width", String(icon.width))
        .attr("height", String(icon.height))
        .attr("fill", "currentColor")
        .attr("role", label === "" ? undefined : "img")
        .attr("aria-label", label === "" ? undefined : label)
        .attr("aria-hidden", label === "" ? "true" : undefined)
        .children(icon.paths.map((path) => h.path.attr("d", path.d).attr("fill-rule", path.fillRule).attr("clip-rule", path.clipRule)))

const octicon: Render = (h, node, context) => {
  const name = stringOf(node.properties, "dataOcticon")
  const view = octiconView(h, context.icons.get(name), name, stringOf(node.properties, "ariaLabel"))
  return view === null ? [] : [view]
}

const COMPONENTS: ReadonlyArray<readonly [tag: string, className: string | undefined, render: Render]> = [
  ["pre", undefined, codeBlock],
  ["div", "docs-switcher", switcher],
  ["div", "ghd-codetabs", codeTabs],
  ["span", "dynamic-keybinding", keybinding],
  ["span", "setting", setting],
  ["span", "docs-feature-lifecycle-inline", featureStatus],
  ["div", "action-card", actionCard],
  ["span", "octicon", octicon]
]

const componentOf = (node: Element): Render | undefined => {
  const classes = classesOf(node.properties)
  return COMPONENTS.find(([tag, className]) => node.tagName === tag && (className === undefined || classes.includes(className)))?.[2]
}

const toView = <M>(h: Html.H<M>, node: RootContent | ElementContent, context: Context): View.Children<M, never> => {
  if (node.type === "text") {
    return [node.value]
  }
  if (node.type !== "element" || DROPPED.has(node.tagName)) {
    return []
  }
  if (!ALLOWED.has(node.tagName)) {
    return childrenOf(h, node, context)
  }
  const component = componentOf(node)
  return component === undefined ? [generic(h, node, context)] : component(h, node, context)
}

/** 描画した訳文の木を、effect/uiの子要素にする。 */
export const hastView = <M>(h: Html.H<M>, nodes: ReadonlyArray<RootContent>, options: HastViewOptions): View.Children<M, never> => {
  const context: Context = { ...options, inCode: false, counter: { value: 0 } }
  return nodes.flatMap((node) => toView(h, node, context))
}

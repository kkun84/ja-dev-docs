import { differs, oracleProperty, pass, type Observation } from "@tanstack/oracles"
import * as fc from "fast-check"
import type { ElementContent, Properties, Root, RootContent } from "hast"
import rehypeRaw from "rehype-raw"
import { unified } from "unified"
import { fillRequestPage } from "./request-page.ts"

// 法則「リクエスト画面が壊れない」: 訳がまだ無いページの画面にページ名とTurnstileのサイトキーを埋めるとき、
// どんな文字のページ名とサイトキーでも、出力をHTMLとして読むと、島(data-island="request")の要素の
// data-pageとdata-site-keyが入力とまったく同じ値になり、島の外の文書(要素の並び、ほかの属性、テキスト)は
// テンプレートのままになる。テンプレートに島が無ければ、何も埋めずにundefinedを返す。
//
// 出力は、ブラウザと同じHTMLの仕様で書かれたパーサ(rehype-rawが使うparse5)で読み、hastの木にして確かめる。
// ブラウザではsite/client.tsが島の要素のdatasetからpageとsiteKeyを読むので、属性の値が入力と同じなら同じ値が届く。
//
// 範囲の外のこと。テンプレートは、サイトのビルド(site/chrome.tsのislandSlot)が書く形に限る。島は1つで、
// 属性は二重引用符で囲んで`data-island="request"`と書き、島の要素はdata-pageもdata-site-keyも持たない。
// `data-island="request"`という文字列が、島の属性のほかの場所(テキスト、コメント、ほかの属性名や値)に
// 現れるテンプレートは生成しない。ページ名とサイトキーは整形式のUnicode文字列で、対になっていない
// サロゲートは文字ではないので生成しない。WorkerがUTF-8で送ってブラウザが読む道のりは確かめず、
// メモリ上の文字列をパーサに渡す。

// テンプレートの形。島の要素は、入れ子になった入れ物(path)の一番内側に置き、前後にほかの節を置く。
type Attribute = readonly [name: string, value: string]

type Node =
  | {
      readonly kind: "element"
      readonly tag: string
      readonly attributes: ReadonlyArray<Attribute>
      readonly children: ReadonlyArray<Node>
    }
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "comment"; readonly text: string }

interface Wrapper {
  readonly tag: string
  readonly attributes: ReadonlyArray<Attribute>
  readonly before: ReadonlyArray<Node>
  readonly after: ReadonlyArray<Node>
}

// 島の要素。`data-island="request"`は、ほかの属性の`at`番目に置く。
interface Island {
  readonly tag: string
  readonly attributes: ReadonlyArray<Attribute>
  readonly at: number
  readonly children: ReadonlyArray<Node>
}

interface Template {
  // trueなら<!doctype html>から始まる文書、falseなら断片。パーサは前者を文書として、後者を断片として読む。
  readonly document: boolean
  readonly before: ReadonlyArray<Node>
  readonly path: ReadonlyArray<Wrapper>
  readonly island: Island | null
  readonly after: ReadonlyArray<Node>
}

interface History {
  readonly template: Template
  readonly page: string
  readonly siteKey: string
}

// 読んだ文書を比べる形。hastの要素、テキスト、コメント、文書型宣言から、位置の情報を除いたもの。
type Outline =
  | { readonly element: string; readonly properties: Properties; readonly children: ReadonlyArray<Outline> }
  | { readonly text: string }
  | { readonly comment: string }
  | { readonly doctype: true }

// 島の要素から取り出した値。属性が無ければnull。
interface Slot {
  readonly page: unknown
  readonly siteKey: unknown
}

interface Expected {
  readonly islands: ReadonlyArray<Slot> | null
  readonly document: ReadonlyArray<Outline> | null
}

const ISLAND_NAME = "request"
const HEAD_TITLE = "まだ日本語訳がありません"

// テンプレートを、サイトのビルドと同じく、属性を二重引用符で囲んで書く。
const escapeText = (text: string): string => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
const escapeAttribute = (value: string): string => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")

const writeAttributes = (attributes: ReadonlyArray<Attribute>): string =>
  attributes.map(([name, value]) => ` ${name}="${escapeAttribute(value)}"`).join("")

const writeNode = (node: Node): string => {
  if (node.kind === "text") {
    return escapeText(node.text)
  }

  if (node.kind === "comment") {
    return `<!--${node.text}-->`
  }

  return `<${node.tag}${writeAttributes(node.attributes)}>${node.children.map((child) => writeNode(child)).join("")}</${node.tag}>`
}

const islandAttributes = (island: Island): ReadonlyArray<Attribute> => {
  const at = Math.min(island.at, island.attributes.length)

  return [...island.attributes.slice(0, at), ["data-island", ISLAND_NAME], ...island.attributes.slice(at)]
}

// 島の要素を入れ物で包んだ節。島が無ければ、入れ物だけが残る。
const nest = (wrappers: ReadonlyArray<Wrapper>, island: Node | null): ReadonlyArray<Node> => {
  const [outer, ...rest] = wrappers

  if (outer === undefined) {
    return island === null ? [] : [island]
  }

  return [
    { kind: "element", tag: outer.tag, attributes: outer.attributes, children: [...outer.before, ...nest(rest, island), ...outer.after] }
  ]
}

const bodyOf = (template: Template, island: Node | null): ReadonlyArray<Node> => [
  ...template.before,
  ...nest(template.path, island),
  ...template.after
]

const HEAD_HTML = `<head><meta charset="utf-8"><title>${HEAD_TITLE}</title></head>`

const writeTemplate = (template: Template): string => {
  const island: Node | null =
    template.island === null
      ? null
      : { kind: "element", tag: template.island.tag, attributes: islandAttributes(template.island), children: template.island.children }

  const body = bodyOf(template, island)
    .map((node) => writeNode(node))
    .join("")

  return template.document ? `<!doctype html><html lang="ja">${HEAD_HTML}<body>${body}</body></html>` : body
}

// モデル。本番の置き換えも、パーサも使わない。テンプレートの木に、島の要素の属性を2つ足した木を、
// HTMLの仕様が属性とテキストをどう読むかの小さな規則で、そのまま読んだ形に直す。
// - 属性名はhastのプロパティ名になる。classは空白で区切った配列、charsetはcharSet、data-*とaria-*は
//   ハイフンの後を大文字にした名前で、それ以外はそのまま。
// - 隣り合うテキストは1つのテキストとして読まれる。
const camel = (name: string): string => name.replaceAll(/-([a-z])/g, (_match, letter: string) => letter.toUpperCase())

const propertyOf = (name: string): string => {
  if (name === "class") {
    return "className"
  }

  return name === "charset" ? "charSet" : camel(name)
}

const attributeValueOf = (name: string, value: string): string | Array<string> =>
  name === "class" ? value.split(/[\t\n\f\r ]+/).filter((token) => token !== "") : value

const propertiesOf = (attributes: ReadonlyArray<Attribute>): Properties =>
  Object.fromEntries(attributes.map(([name, value]) => [propertyOf(name), attributeValueOf(name, value)]))

const mergeTexts = (outlines: ReadonlyArray<Outline>): ReadonlyArray<Outline> => {
  const merged: Array<Outline> = []

  for (const outline of outlines) {
    const last = merged.at(-1)

    if (last !== undefined && "text" in last && "text" in outline) {
      merged[merged.length - 1] = { text: last.text + outline.text }
    } else {
      merged.push(outline)
    }
  }

  return merged
}

const expectNode = (node: Node): Outline => {
  if (node.kind === "text") {
    return { text: node.text }
  }

  if (node.kind === "comment") {
    return { comment: node.text }
  }

  return { element: node.tag, properties: propertiesOf(node.attributes), children: expectNodes(node.children) }
}

const expectNodes = (nodes: ReadonlyArray<Node>): ReadonlyArray<Outline> => mergeTexts(nodes.map((node) => expectNode(node)))

const model = ({ template, page, siteKey }: History): Expected => {
  if (template.island === null) {
    return { islands: null, document: null }
  }

  const island: Node = {
    kind: "element",
    tag: template.island.tag,
    attributes: [...islandAttributes(template.island), ["data-page", page], ["data-site-key", siteKey]],
    children: template.island.children
  }

  const body = expectNodes(bodyOf(template, island))

  const document: ReadonlyArray<Outline> = template.document
    ? [
        { doctype: true },
        {
          element: "html",
          properties: { lang: "ja" },
          children: [
            {
              element: "head",
              properties: {},
              children: [
                { element: "meta", properties: { charSet: "utf-8" }, children: [] },
                { element: "title", properties: {}, children: [{ text: HEAD_TITLE }] }
              ]
            },
            { element: "body", properties: {}, children: body }
          ]
        }
      ]
    : body

  return { islands: [{ page, siteKey }], document }
}

// 本番の出力を、HTMLのパーサで読む。<!doctype html>から始まれば文書として、そうでなければ断片として読む。
// rehype-rawは、木の最初の節が文書型宣言のときだけ文書として読むので、そのときは宣言の節を前に置く。
// 文字列の中の2つめの宣言は、HTMLの仕様どおり捨てられる。
const parseHtml = (html: string): Root =>
  unified()
    .use(rehypeRaw)
    .runSync({
      type: "root",
      children: html.startsWith("<!doctype html>") ? [{ type: "doctype" }, { type: "raw", value: html }] : [{ type: "raw", value: html }]
    })

const outlineOf = (node: RootContent | ElementContent): ReadonlyArray<Outline> => {
  if (node.type === "element") {
    return [{ element: node.tagName, properties: { ...node.properties }, children: node.children.flatMap((child) => outlineOf(child)) }]
  }

  if (node.type === "text") {
    return [{ text: node.value }]
  }

  if (node.type === "comment") {
    return [{ comment: node.value }]
  }

  return node.type === "doctype" ? [{ doctype: true }] : []
}

// 文書の中で、島として読まれる要素(data-islandが"request")の、data-pageとdata-site-keyの値。
const slotsOf = (outlines: ReadonlyArray<Outline>): ReadonlyArray<Slot> =>
  outlines.flatMap((outline) =>
    "element" in outline
      ? [
          ...(outline.properties["dataIsland"] === ISLAND_NAME
            ? [{ page: outline.properties["dataPage"] ?? null, siteKey: outline.properties["dataSiteKey"] ?? null }]
            : []),
          ...slotsOf(outline.children)
        ]
      : []
  )

// テンプレートの部品。島を探す文字列`data-island="request"`は、島の属性のほかには現れないようにする。
const TEXTS = [
  HEAD_TITLE,
  "a & b",
  "<not a tag>",
  `"quoted" and 'single'`,
  "&amp; stays text",
  " ",
  "\n",
  "😀 絵文字",
  'data-page="x"',
  "tab\there"
] as const

const COMMENTS = ["[/SitePage", "]/SitePage", "[/Search[search]", "]/Search[search]", " island ", "data-page", ""] as const

const VALUES = [
  "island",
  "island island-request",
  "site-header",
  "page page-simple",
  "site-footer",
  "main",
  "request",
  "ja",
  "まだ",
  `"quoted"`,
  "a&b",
  "&amp;",
  "<b>",
  "it's",
  "",
  " x  y "
] as const

const ATTRIBUTE_NAMES = ["class", "id", "title", "lang", "aria-label", "data-state", "data-island-state"] as const

// ほかの島。名前がrequestに似ていても、島を探す文字列とは一致しない。
const OTHER_ISLANDS = ["search", "model-switch", "request-status", "requests"] as const
const BLOCK_TAGS = ["div", "section", "main", "header", "footer", "nav", "aside", "article"] as const
const INLINE_TAGS = ["span", "em", "strong"] as const
const ISLAND_TAGS = ["div", "section", "span"] as const

const attribute: fc.Arbitrary<Attribute> = fc.tuple(fc.constantFrom(...ATTRIBUTE_NAMES), fc.constantFrom(...VALUES))
const attributes = fc.uniqueArray(attribute, { selector: ([name]) => name, maxLength: 3 })
const otherIslandAttribute: fc.Arbitrary<Attribute> = fc.tuple(fc.constant("data-island"), fc.constantFrom(...OTHER_ISLANDS))

// 島の外の要素の属性。ほかの島の印を持つこともある。
const elementAttributes = fc.uniqueArray(fc.oneof({ weight: 3, arbitrary: attribute }, { weight: 1, arbitrary: otherIslandAttribute }), {
  selector: ([name]) => name,
  maxLength: 3
})

const textNode: fc.Arbitrary<Node> = fc.record({ kind: fc.constant("text" as const), text: fc.constantFrom(...TEXTS) })
const commentNode: fc.Arbitrary<Node> = fc.record({ kind: fc.constant("comment" as const), text: fc.constantFrom(...COMMENTS) })

// 文の中の要素(span、em、strong)はテキストと文の中の要素だけを持ち、パーサが木を組み替えない形にする。
const { inline, block } = fc.letrec<{ inline: Node; block: Node }>((tie) => ({
  inline: fc.oneof(
    { depthSize: "small", withCrossShrink: true },
    textNode,
    commentNode,
    fc.record({
      kind: fc.constant("element" as const),
      tag: fc.constantFrom(...INLINE_TAGS),
      attributes: elementAttributes,
      children: fc.array(tie("inline"), { maxLength: 2 })
    })
  ),
  block: fc.oneof(
    { depthSize: "small", withCrossShrink: true },
    tie("inline"),
    fc.record({
      kind: fc.constant("element" as const),
      tag: fc.constantFrom(...BLOCK_TAGS),
      attributes: elementAttributes,
      children: fc.array(tie("block"), { maxLength: 3 })
    })
  )
}))

const siblings = fc.array(block, { maxLength: 3 })

const wrapper: fc.Arbitrary<Wrapper> = fc.record({
  tag: fc.constantFrom(...BLOCK_TAGS),
  attributes: elementAttributes,
  before: siblings,
  after: siblings
})

const island: fc.Arbitrary<Island> = fc.record({
  tag: fc.constantFrom(...ISLAND_TAGS),
  attributes,
  at: fc.nat({ max: 3 }),
  children: fc.array(inline, { maxLength: 2 })
})

const template: fc.Arbitrary<Template> = fc.record({
  document: fc.boolean(),
  before: siblings,
  path: fc.array(wrapper, { maxLength: 2 }),
  // 島の無いテンプレートも、ときどき混ぜる。
  island: fc.option(island, { freq: 6 }),
  after: siblings
})

// ページ名とサイトキーの文字。HTMLの区切りになる文字、実体参照に見える文字列、置き換えの特別な記法に見える文字列、空白と改行の類、
// サロゲートペアや結合文字を含む非ASCIIを、ふつうの文字に混ぜる。空文字列も生成する。
const PIECES = [
  '"',
  "'",
  "<",
  ">",
  "&",
  "&amp;",
  "&#34;",
  "&quot;",
  "&lt;",
  "&#x26;",
  "=",
  "/",
  "$",
  "$&",
  "$'",
  "$`",
  "$$",
  " ",
  "\t",
  "\n",
  "\r",
  "\r\n",
  "\f",
  " ",
  " ",
  "﻿",
  "😀",
  "𠮷",
  "日本語",
  "é",
  'data-island="request"',
  "<!--",
  "-->",
  "</div>",
  "<script>",
  "code.visualstudio.com/docs/a"
] as const

// NULは生成しない。理由は法則のlimitsに書いた(2026-12-10に利用者が承認)。
const name = fc.string({
  unit: fc.oneof(
    fc.constantFrom(...PIECES),
    fc.string({ unit: "grapheme", minLength: 1, maxLength: 1 }).filter((grapheme) => !grapheme.includes("\u0000"))
  ),
  maxLength: 40
})

const history: fc.Arbitrary<History> = fc.record({ template, page: name, siteKey: name })

// 固定の履歴の部品。ビルドが書く画面に近い形。
const SITE_HEADER: Node = {
  kind: "element",
  tag: "header",
  attributes: [["class", "site-header"]],
  children: [
    { kind: "element", tag: "div", attributes: [["data-island", "search"]], children: [{ kind: "comment", text: "[/Search[search]" }] }
  ]
}

const BUILT: Template = {
  document: true,
  before: [{ kind: "comment", text: "[/SitePage" }],
  path: [
    {
      tag: "div",
      attributes: [["class", "page page-simple"]],
      before: [SITE_HEADER],
      after: [{ kind: "element", tag: "footer", attributes: [["class", "site-footer"]], children: [{ kind: "text", text: "a & b" }] }]
    },
    {
      tag: "main",
      attributes: [["id", "main"]],
      before: [{ kind: "element", tag: "header", attributes: [], children: [{ kind: "text", text: HEAD_TITLE }] }],
      after: []
    }
  ],
  island: { tag: "div", attributes: [["class", "island island-request"]], at: 1, children: [] },
  after: [{ kind: "comment", text: "]/SitePage" }]
}

const BARE: Template = { document: false, before: [], path: [], island: { tag: "div", attributes: [], at: 0, children: [] }, after: [] }

const SAME_VALUE = "the page name and the site key come back unchanged"
const SAME_DOCUMENT = "the document around the island is unchanged"

oracleProperty({
  id: "request-page-fill",
  law: {
    statement:
      "For every request page template written as the site build writes it and every page name and site key: " +
      "when the template has the request island, parsing fillRequestPage's output as HTML gives exactly one request island, " +
      "whose data-page and data-site-key attributes equal the page name and the site key character for character, " +
      "and every other node of the document (elements, their order, their other attributes, text and comments) is the same as in the template; " +
      "when the template has no request island, fillRequestPage returns undefined.",
    authority:
      "Approved by the user as the law 「リクエスト画面が壊れない」 (2026-12-10); src/core/request-page.ts fillRequestPage, " +
      "site/client.ts (requestIsland reads slot.dataset page and siteKey) and site/chrome.ts islandSlot",
    limits:
      'Templates have one request island written with the double-quoted attribute data-island="request" and without data-page or data-site-key, ' +
      'and the text data-island="request" appears nowhere else in them. ' +
      "Templates use a small set of elements (div, section, main, header, footer, nav, aside, article, span, em, strong) nested so that the parser does not rearrange them, " +
      "and text without carriage returns or NUL. Page names and site keys are well-formed Unicode: lone surrogates are not generated. " +
      "Page names and site keys do not contain NUL (approved by the user on 2026-12-10): HTML cannot carry NUL in an attribute at all " +
      "(the parser turns it, and &#0;, into U+FFFD), and NUL never reaches fillRequestPage, because the URL parser percent-encodes it " +
      "in the path the page name comes from and the site key is configuration. " +
      "The output is parsed in memory by parse5 through rehype-raw, not encoded as UTF-8 by the Worker and parsed by a browser."
  },
  histories: {
    arbitrary: history,
    runs: 200,
    fixedSeeds: [20261210],
    fixed: [
      {
        name: "the built page with a plain page name",
        history: { template: BUILT, page: "code.visualstudio.com/docs/a", siteKey: "site-key" }
      },
      { name: "an empty page name and an empty site key", history: { template: BARE, page: "", siteKey: "" } },
      {
        name: "a page name that closes the attribute and opens a script",
        history: { template: BUILT, page: 'x"><script>', siteKey: "k'&" }
      },
      { name: "a page name that looks like character references", history: { template: BARE, page: "&amp;&#34;&quot;", siteKey: "&lt;" } },
      { name: "a page name with a surrogate pair and combining marks", history: { template: BUILT, page: "😀𠮷日本語é", siteKey: " " } },
      { name: "a page name with a line feed and a tab", history: { template: BARE, page: "a\nb\tc", siteKey: "\f" } },
      { name: "a page name with replacement patterns", history: { template: BARE, page: "$`a$$b", siteKey: "$&$'" } },
      { name: "a page name with a carriage return", history: { template: BARE, page: "a\r\nb\rc", siteKey: "k" } },
      {
        name: "the island as the first attribute of a span between other islands",
        history: {
          template: {
            document: false,
            before: [{ kind: "element", tag: "div", attributes: [["data-island", "request-status"]], children: [] }],
            path: [],
            island: {
              tag: "span",
              attributes: [
                ["id", "request"],
                ["class", "island"]
              ],
              at: 0,
              children: [{ kind: "text", text: "<not a tag>" }]
            },
            after: [{ kind: "element", tag: "div", attributes: [["data-island", "requests"]], children: [] }]
          },
          page: "p",
          siteKey: "k"
        }
      },
      {
        name: "a template without the request island",
        history: { template: { ...BUILT, island: null }, page: "code.visualstudio.com/docs/a", siteKey: "site-key" }
      }
    ]
  },
  owns: ["src/core/request-page.ts"],
  model: (input) => model(input),
  // 本番の入口にテンプレートを書いた文字列を渡し、出力をパーサで読んで、島の値と文書の形を記録する。
  driver: (input, observe) => {
    const filled = fillRequestPage(writeTemplate(input.template), input.page, input.siteKey)

    if (filled === undefined) {
      observe("islands", null)
      observe("document", null)

      return
    }

    const document = parseHtml(filled).children.flatMap((node) => outlineOf(node))
    observe("islands", slotsOf(document))
    observe("document", document)
  },
  check: (_input, observations: ReadonlyArray<Observation>, expected) => {
    const valueOf = (checkpoint: string) => observations.find((observation) => observation.checkpoint === checkpoint)?.value

    return (
      differs("islands", SAME_VALUE, valueOf("islands"), expected.islands) ??
      differs("document", SAME_DOCUMENT, valueOf("document"), expected.document) ??
      pass
    )
  },
  calibrations: [
    {
      name: "writing the page name into the attribute without escaping",
      law: SAME_VALUE,
      history: { fixed: "a page name that closes the attribute and opens a script" },
      driver: (input, observe) => {
        const filled = writeTemplate(input.template).replace(
          'data-island="request"',
          `data-island="request" data-page="${input.page}" data-site-key="${input.siteKey}"`
        )

        const document = parseHtml(filled).children.flatMap((node) => outlineOf(node))
        observe("islands", slotsOf(document))
        observe("document", document)
      }
    },
    {
      name: "escaping the quotes but not the ampersands",
      law: SAME_VALUE,
      history: { fixed: "a page name that looks like character references" },
      driver: (input, observe) => {
        const quote = (text: string) => text.replaceAll('"', "&quot;")

        const filled = writeTemplate(input.template).replace(
          'data-island="request"',
          `data-island="request" data-page="${quote(input.page)}" data-site-key="${quote(input.siteKey)}"`
        )

        const document = parseHtml(filled).children.flatMap((node) => outlineOf(node))
        observe("islands", slotsOf(document))
        observe("document", document)
      }
    },
    {
      name: "swapping the page name and the site key",
      law: SAME_VALUE,
      history: { fixed: "the built page with a plain page name" },
      corrupt: (trace) =>
        trace.map((observation) =>
          observation.checkpoint === "islands"
            ? { ...observation, value: [{ page: "site-key", siteKey: "code.visualstudio.com/docs/a" }] }
            : observation
        )
    },
    {
      name: "dropping the footer after the island",
      law: SAME_DOCUMENT,
      history: { fixed: "the built page with a plain page name" },
      driver: (input, observe) => {
        const filled = fillRequestPage(writeTemplate(input.template), input.page, input.siteKey)?.replace(/<footer.*<\/footer>/, "")
        const document = filled === undefined ? null : parseHtml(filled).children.flatMap((node) => outlineOf(node))
        observe("islands", document === null ? null : slotsOf(document))
        observe("document", document)
      }
    }
  ]
})

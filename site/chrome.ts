// このサイト独自の部品。画面を囲む枠(上の帯、台座)と、その中に置く印や道具。
// 訳したページでは、枠に開いた穴の奥に原文のサイトと同じ作りの本文を置く。枠の上にあるものが、このサイトのもの。
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"

export const SITE_NAME = "開発者ドキュメント日本語訳"

/** サイトのリポジトリ。台座から案内する。 */
const REPOSITORY = "https://github.com/kkun84/ja-dev-docs"

/** 検索の窓(popover)のID。上の帯のボタンと、キーボードの近道(site/client.ts)が開く。 */
const SEARCH_POPOVER = "search"

/** 訳についての説明の窓(popover)のID。 */
const ABOUT_POPOVER = "about"

/**
 * 島(ブラウザで動かす部品)を置く場所。ビルドのときに、島をサーバーで描画した結果を差し込む。
 * 島に渡す値は`props`で持たせる。段落の中に置く島は`span`にする。
 */
export const islandSlot = <M>(h: Html.H<M>, name: string, props?: unknown, inline = false) =>
  (inline ? h.span : h.div)
    .class(`island island-${name}`)
    .attr("data-island", name)
    .attr("data-island-props", props === undefined ? undefined : JSON.stringify(props))

// 線で描く小さな絵。24の升目に、線の太さを揃えて描く。
const ICONS = {
  search: ["M10.5 3.5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z", "m20.5 20.5-5-5"],
  external: ["M8 7h9v9", "M17 7 6.5 17.5"],
  list: ["M8.5 6.5h11", "M8.5 12h11", "M8.5 17.5h11", "M4.5 6.5h.01", "M4.5 12h.01", "M4.5 17.5h.01"],
  chevron: ["m7 10 5 5 5-5"],
  arrow: ["M5 12h14", "m13 6 6 6-6 6"]
} as const

/** 線で描く絵。飾りなので、支援技術には読ませない。 */
export const icon = <M>(h: Html.H<M>, name: keyof typeof ICONS, className = "icon") =>
  h
    .el("svg")
    .attr("class", className)
    .attr("viewBox", "0 0 24 24")
    .attr("width", "24")
    .attr("height", "24")
    .attr("fill", "none")
    .attr("stroke", "currentColor")
    .attr("stroke-width", "1.9")
    .attr("stroke-linecap", "round")
    .attr("stroke-linejoin", "round")
    .attr("aria-hidden", "true")
    .children(ICONS[name].map((d) => h.el("path").attr("d", d)))

/** サイトの印。朱肉で押した「訳」の判。トップへ戻る。 */
const Mark = <M>(h: Html.H<M>, withName: boolean) =>
  h.a
    .class("mark")
    .attr("href", "/")
    .attr("aria-label", withName ? undefined : `${SITE_NAME}のトップへ`)
    .children(
      h.span.class("mark-seal").attr("aria-hidden", "true").children("訳"),
      withName ? h.span.class("mark-name").children(SITE_NAME) : null
    )

/** 検索の窓を開くボタン。 */
const SearchButton = <M>(h: Html.H<M>) =>
  h.button
    .class("tool tool-search")
    .attr("type", "button")
    .attr("popovertarget", SEARCH_POPOVER)
    .attr("aria-keyshortcuts", "/ Control+K Meta+K")
    .children(icon(h, "search"), h.span.class("tool-label").children("検索"), h.kbd.attr("aria-hidden", "true").children("/"))

/** 検索の窓。開くと入力欄にフォーカスが移る。 */
const SearchPopover = <M>(h: Html.H<M>) =>
  h.div
    .class("pop pop-search")
    .attr("id", SEARCH_POPOVER)
    .attr("popover", "")
    .attr("aria-label", "原文のURLから開く、または訳したページを探す")
    .children(islandSlot(h, "search", { autofocus: true }))

/** 上の帯から行ける、このサイトの場所。 */
const SiteLinks = <M>(h: Html.H<M>, current: "home" | "list" | "other") =>
  h.a
    .class("tool")
    .attr("href", "/list/")
    .attr("aria-current", current === "list" ? "page" : undefined)
    .children(icon(h, "list"), h.span.class("tool-label").children("訳したページ"))

/**
 * このサイト独自のページ(トップ、一覧、翻訳のリクエスト)の上の帯。
 * トップは入力欄が画面の主役なので、検索のボタンを置かない。
 */
export const SiteBar = <M>(h: Html.H<M>, current: "home" | "list" | "other") => [
  h.header.class("bar bar-own").children(
    Mark(h, true),
    h.nav
      .class("bar-tools")
      .attr("aria-label", "サイト")
      .children(SiteLinks(h, current), current === "home" ? null : SearchButton(h))
  ),
  current === "home" ? null : SearchPopover(h)
]

/** 訳したページの上の帯に出す、原文と訳の情報。 */
export interface BarSource {
  /** 原文のURL。 */
  readonly url: string
  /** 原文のサイトの名前。 */
  readonly label: string
  /** 訳したモデル。既定の訳を先頭にする。 */
  readonly models: ReadonlyArray<{ readonly model: string; readonly label: string }>
}

/**
 * 訳したページの上の帯。枠の上の辺を少し太くして、非公式の機械翻訳であることと、原文への道を置く。
 * `about`は、訳についての説明の窓の中身。
 */
export const ArticleBar = <M, C extends View.Children<M, never>>(h: Html.H<M>, source: BarSource, about: C) => {
  const address = source.url.replace(/^https:\/\//, "")
  return [
    h.header.class("bar bar-article").children(
      Mark(h, false),
      h.button
        .class("notice")
        .attr("type", "button")
        .attr("popovertarget", ABOUT_POPOVER)
        .children(
          h.span.class("notice-lamp").attr("aria-hidden", "true"),
          h.span.class("notice-text").children("非公式の機械翻訳"),
          source.models.map(({ model, label }, index) =>
            h.span
              .class("notice-model")
              .attr("data-model", model)
              .attr("hidden", index > 0 ? "" : undefined)
              .children(label)
          ),
          icon(h, "chevron")
        ),
      h.a
        .class("source")
        .attr("href", source.url)
        .children(h.span.class("source-label").children("原文"), h.span.class("source-address").children(address), icon(h, "external")),
      h.nav.class("bar-tools").attr("aria-label", "サイト").children(SiteLinks(h, "other"), SearchButton(h)),
      h.div.class("bar-progress").attr("aria-hidden", "true")
    ),
    h.div.class("pop pop-about").attr("id", ABOUT_POPOVER).attr("popover", "").attr("aria-label", "この訳について").children(about),
    SearchPopover(h)
  ]
}

/**
 * 穴の角1つ。円弧ではなく、直線から曲率が連続して変わる曲線(スクワークル)で、枠の面を角の形に埋める。
 * `border-radius`では描けない形なので、角ごとに置いた要素をSVGのマスクで切り抜く。
 */
const Corner = <M>(h: Html.H<M>, at: "tl" | "tr" | "bl" | "br") => h.span.class(`corner corner-${at}`)

/** 枠に開いた穴。画面に固定し、枠の面と穴の縁を本文の上に描く。持つのは四隅の角だけ。 */
export const Hole = <M>(h: Html.H<M>) =>
  h.div.class("hole").attr("aria-hidden", "true").children(Corner(h, "tl"), Corner(h, "tr"), Corner(h, "bl"), Corner(h, "br"))

/** 穴の下の縁。ページの最後で、台座の上の辺と穴の下の角になる。穴の奥(`.well`)の最後に置く。 */
export const HoleFoot = <M>(h: Html.H<M>) => h.div.class("hole-foot").attr("aria-hidden", "true").children(Corner(h, "bl"), Corner(h, "br"))

/**
 * 台座。ページの最後で枠の下の辺が広がり、このサイトとして伝えることを載せる。
 * `children`は、ページごとに足す内容(訳したページの帰属表示)。
 */
export const Plinth = <M, C extends View.Children<M, never>>(h: Html.H<M>, children: C) =>
  h.footer
    .class("plinth")
    .attr("data-pagefind-ignore", "all")
    .children(
      h.div
        .class("plinth-inner")
        .children(
          children,
          h.div
            .class("plinth-site")
            .children(
              h.p.children(
                h.span.class("mark-seal mark-seal-small").attr("aria-hidden", "true").children("訳"),
                `${SITE_NAME}は、開発者向けの公式ドキュメントを機械翻訳で読むための、非公式のサイトです。原文のサイトの運営者とは関係ありません。誤りがありうるので、正確な内容は原文を確認してください。`
              ),
              h.ul.children(
                h.li.children(h.a.attr("href", "/").children("トップ")),
                h.li.children(h.a.attr("href", "/list/").children("訳したページ")),
                h.li.children(h.a.attr("href", "/#shortcuts").children("すばやく開く")),
                h.li.children(h.a.attr("href", REPOSITORY).children("GitHub"))
              )
            )
        )
    )

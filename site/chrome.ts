// このサイト独自の部品。画面を囲む枠、上の帯の道具、帯から開く窓。
// 枠の上にあるものが、このサイトのもの。訳したページは、枠に開いた穴の中に浮かせる(site/article.ts)。
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { SKINS } from "./skins.ts"

export const SITE_NAME = "開発者ドキュメント日本語訳"

/** サイトのリポジトリ。 */
export const REPOSITORY = "https://github.com/kkun84/ja-dev-docs"

/** 帯から開く窓(popover)のID。帯のボタンと、キーボードの近道(site/client.ts)が開く。 */
const POPOVERS = { search: "search", about: "about", skins: "skins", settings: "settings" } as const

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
  back: ["m14 6-6 6 6 6"],
  arrow: ["M5 12h14", "m13 6 6 6-6 6"],
  sun: [
    "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
    "M12 2.5v2",
    "M12 19.5v2",
    "M4.6 4.6 6 6",
    "M18 18l1.4 1.4",
    "M2.5 12h2",
    "M19.5 12h2",
    "M4.6 19.4 6 18",
    "M18 6l1.4-1.4"
  ],
  moon: ["M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"],
  still: ["M5 12h14"],
  wave: ["M3 12c2.2-4.5 4.4-4.5 6.6 0s4.4 4.5 6.6 0 2.9-3 4.8-1.6"],
  dice: [
    "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z",
    "M8.5 8.5h.01",
    "M15.5 8.5h.01",
    "M12 12h.01",
    "M8.5 15.5h.01",
    "M15.5 15.5h.01"
  ],
  sliders: ["M4 7h10", "M18 7h2", "M4 17h2", "M10 17h10", "M16 5v4", "M8 15v4"]
} as const

type IconName = keyof typeof ICONS

/** 線で描く絵。飾りなので、支援技術には読ませない。 */
export const icon = <M>(h: Html.H<M>, name: IconName, className = "icon") =>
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

/** サイトの印。「訳」の判。トップへ戻る。 */
export const Seal = <M>(h: Html.H<M>, label: string | null = `${SITE_NAME}のトップへ`) =>
  label === null
    ? h.span.class("seal").attr("aria-hidden", "true").children("訳")
    : h.a
        .class("seal")
        .attr("href", "/")
        .children(h.span.attr("aria-hidden", "true").children("訳"), h.span.class("visually-hidden").children(label))

/** 探す窓を開くボタン。 */
const SearchButton = <M>(h: Html.H<M>) =>
  h.button
    .class("tool")
    .attr("type", "button")
    .attr("popovertarget", POPOVERS.search)
    .attr("aria-label", "訳したページを探す")
    .attr("aria-keyshortcuts", "/ Control+K Meta+K")
    .children(icon(h, "search"))

/** 2つの絵のどちらかを選ぶ切り替え。`pref`は、site/head.tsが<html>に書く設定の名前。 */
const Switch = <M>(h: Html.H<M>, pref: "motion" | "theme", label: string, off: IconName, on: IconName) =>
  h.button
    .class("switch")
    .attr("type", "button")
    .attr("role", "switch")
    .attr("aria-checked", "false")
    .attr("aria-label", label)
    .attr("title", label)
    .attr("data-pref", pref)
    .children(h.span.class("switch-side").children(icon(h, off)), h.span.class("switch-side").children(icon(h, on)))

const MotionSwitch = <M>(h: Html.H<M>) => Switch(h, "motion", "動き", "still", "wave")
const ThemeSwitch = <M>(h: Html.H<M>) => Switch(h, "theme", "ダークモード", "sun", "moon")

/** 見た目の色見本を並べる。最後にランダム。押すと、site/client.tsが見た目を変える。 */
const SkinGrid = <M>(h: Html.H<M>) =>
  h.ul.class("skin-grid").children(
    SKINS.map((skin) =>
      h.li.children(
        h.button
          .class("skin")
          .attr("type", "button")
          .attr("data-skin-choice", skin.id)
          .attr("aria-pressed", "false")
          .children(h.span.class("skin-preview").attr("data-preview", skin.id), skin.label)
      )
    ),
    h.li.children(
      h.button
        .class("skin skin-random")
        .attr("type", "button")
        .attr("data-skin-choice", "random")
        .children(h.span.class("skin-preview").children(icon(h, "dice")), "ランダム")
    )
  )

const skinsHeading = <M>(h: Html.H<M>) => h.h2.children("見た目", h.small.children("この端末に保存します"))

/** 見た目を選ぶボタン。今の見た目の色見本と名前を出す。名前はsite/client.tsが書く。 */
const SkinButton = <M>(h: Html.H<M>) =>
  h.button
    .class("tool wide-only")
    .attr("type", "button")
    .attr("popovertarget", POPOVERS.skins)
    .children(
      h.span.class("swatch").attr("aria-hidden", "true"),
      h.span.class("visually-hidden").children("見た目: "),
      h.span.class("skin-name").children(SKINS[0]?.label ?? "")
    )

/** 帯の右の道具。狭い画面では、見た目と配色と動きを設定の窓へ移す。 */
const Tools = <M>(h: Html.H<M>, options: { readonly search: boolean; readonly list: string }) =>
  h.nav
    .class("bar-tools")
    .attr("aria-label", "サイト")
    .children(
      options.search ? SearchButton(h) : null,
      h.a
        .class("tool tool-list")
        .attr("href", options.list)
        .attr("aria-label", "訳したページの一覧")
        .children(icon(h, "list"), h.span.class("tool-text wide-only").children("一覧")),
      SkinButton(h),
      h.span.class("wide-only").children(MotionSwitch(h)),
      h.span.class("wide-only").children(ThemeSwitch(h)),
      h.button
        .class("tool narrow-only")
        .attr("type", "button")
        .attr("popovertarget", POPOVERS.settings)
        .attr("aria-label", "見た目と配色と動き")
        .children(icon(h, "sliders"))
    )

/** 帯から開く窓。 */
const Pop = <M, C extends View.Children<M, never>>(h: Html.H<M>, id: string, label: string, className: string, children: C) =>
  h.div.class(`pop ${className}`).attr("id", id).attr("popover", "").attr("role", "dialog").attr("aria-label", label).children(children)

/** どの画面にもある窓。見た目と、狭い画面の設定。探す窓は、トップには無い(入力欄が画面にある)。 */
const CommonPops = <M>(h: Html.H<M>, search: boolean, list: string) => [
  search
    ? Pop(h, POPOVERS.search, "原文のURLから開く、または訳したページを探す", "pop-search", [
        islandSlot(h, "search", { autofocus: true }),
        h.p
          .class("pop-hint")
          .children(h.kbd.children("/"), "キーか、", h.kbd.children("Ctrl+K"), "(macOSでは", h.kbd.children("Command+K"), ")でも開けます。")
      ])
    : null,
  Pop(h, POPOVERS.skins, "見た目", "skins", [skinsHeading(h), SkinGrid(h)]),
  Pop(h, POPOVERS.settings, "見た目と配色と動き", "skins", [
    skinsHeading(h),
    SkinGrid(h),
    h.div
      .class("settings-rows")
      .children(
        h.div.class("settings-row").children(h.span.children("ダークモード"), ThemeSwitch(h)),
        h.div.class("settings-row").children(h.span.children("動き"), MotionSwitch(h))
      ),
    // 狭い画面では、訳したページの帯から一覧のボタンを外す。一覧へは、ここから行ける。
    h.a.class("button settings-list").attr("href", list).children(icon(h, "list"), "訳したページの一覧")
  ])
]

/** キーボードで最初に届く、本文へ飛ぶリンク。フォーカスしたときだけ見える。 */
const SkipLink = <M>(h: Html.H<M>) => h.a.class("skip").attr("href", "#main").children("本文へ移動")

/** 画面に固定する地と、帯の下に入った中身を隠す面。 */
const Ground = <M>(h: Html.H<M>) => [h.div.class("backdrop").attr("aria-hidden", "true"), h.div.class("frame").attr("aria-hidden", "true")]

/** このサイトの画面(トップ、一覧、翻訳のリクエスト、開けないURL)の枠と帯。トップには探すボタンを置かない。 */
export const OwnChrome = <M>(h: Html.H<M>, page: "home" | "list" | "other") => [
  SkipLink(h),
  ...Ground(h),
  h.header.class("bar").children(
    Seal(h, page === "home" ? null : `${SITE_NAME}のトップへ`),
    // 狭い画面では、<wbr>の所で2行に折る(site/styles/own.css)。読み上げの名前は1語のまま。
    h.a
      .class("bar-name")
      .attr("href", "/")
      .children(h.span.children("開発者ドキュメント", h.el("wbr"), "日本語訳")),
    h.span.class("bar-gap"),
    Tools(h, { search: page !== "home", list: "/list/" })
  ),
  ...CommonPops(h, page !== "home", "/list/")
]

/** 訳したページの帯に出す、原文の情報。 */
interface Source {
  /** 原文のURL。 */
  readonly url: string
  /** 訳したページの一覧(そのサイトのもの)。 */
  readonly list: string
}

/**
 * 訳したページの枠と帯。帯には「非公式の機械翻訳 | 原文の場所」の一文と、原文への道を置く。
 * 一文を押すと、この訳についての窓(`about`)が開く。
 */
export const ArticleChrome = <M, C extends View.Children<M, never>>(h: Html.H<M>, source: Source, about: C) => {
  const { host, pathname } = new URL(source.url)
  return [
    SkipLink(h),
    ...Ground(h),
    h.div.class("rim").attr("aria-hidden", "true"),
    h.header.class("bar").children(
      Seal(h),
      h.button
        .class("label")
        .attr("type", "button")
        .attr("popovertarget", POPOVERS.about)
        .children(
          h.span.class("label-notice").children(h.span.class("lamp").attr("aria-hidden", "true"), "非公式の機械翻訳"),
          h.span.class("label-rule").attr("aria-hidden", "true"),
          h.span.class("label-address").children(h.b.children(host), pathname)
        ),
      h.a
        .class("tool source")
        .attr("href", source.url)
        .attr("aria-label", "原文(英語)を開く")
        .children(h.span.class("tool-text").children("原文"), icon(h, "external")),
      h.span.class("bar-gap"),
      Tools(h, { search: true, list: source.list })
    ),
    Pop(h, POPOVERS.about, "この訳について", "pop-about", about),
    ...CommonPops(h, true, source.list)
  ]
}

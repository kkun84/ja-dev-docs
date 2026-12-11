// このサイト独自の部品。画面を囲む枠、上の帯の道具、帯から開く窓。
// 枠の上にあるものが、このサイトのもの。訳したページは、枠に開いた穴の中に浮かせる(site/article.ts)。
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import { SKINS } from "./skins.ts"

export const SITE_NAME = "ドキュメントを和訳します！"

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

/** 印の「あ」の形。Zen Maru Gothic Blackの字形を、64四方の枠からはみ出す大きさと位置で写した。 */
const SEAL_GLYPH =
  "M51.84 76.8Q49.39 77.37 47.06 76.31Q44.73 75.25 44.08 72.8Q43.43 70.43 44.73 68.31Q46.04 66.19 48.41 65.53Q54.69 63.66 57.63 60.31Q60.57 56.96 60.57 51.49Q60.57 47.66 58.41 44.72Q56.25 41.78 51.92 40.23Q50.61 46.02 48.12 51.25Q45.63 56.47 42.29 60.8Q42.45 61.04 42.61 61.29Q42.78 61.53 42.86 61.78Q44.24 63.82 43.8 66.31Q43.35 68.8 41.22 70.19Q39.43 71.33 37.31 71.09Q35.18 70.84 33.71 69.37Q29.96 72.15 25.96 73.7Q21.96 75.25 17.88 75.25Q11.59 75.25 7.67 71.82Q3.75 68.39 3.75 60.55Q3.75 54.43 6.37 49.13Q8.98 43.82 13.51 39.66Q18.04 35.49 23.67 32.72Q23.67 29.04 23.92 25.13Q17.14 25.53 11.43 25.37Q9.06 25.37 7.43 23.53Q5.8 21.7 5.88 19.33Q6.04 16.88 7.84 15.29Q9.63 13.7 12 13.78Q15.1 13.86 18.41 13.78Q21.71 13.7 25.14 13.62Q25.39 12.15 25.67 10.72Q25.96 9.29 26.29 7.82Q26.78 5.37 28.82 3.98Q30.86 2.6 33.31 3.17Q35.84 3.66 37.14 5.78Q38.45 7.9 37.88 10.35Q37.8 10.92 37.67 11.49Q37.55 12.06 37.39 12.72Q40.49 12.39 43.39 12.02Q46.29 11.66 48.82 11.33Q51.18 10.92 53.18 12.27Q55.18 13.62 55.59 15.98Q56 18.35 54.61 20.39Q53.22 22.43 50.86 22.76Q43.92 23.74 35.59 24.39Q35.51 25.53 35.43 26.64Q35.35 27.74 35.27 28.88Q39.1 28.15 43.02 28.15Q52.65 28.15 59.14 31.13Q65.63 34.11 68.94 39.37Q72.25 44.64 72.25 51.49Q72.25 61.21 67.35 67.82Q62.45 74.43 51.84 76.8ZM19.02 63.98Q21.14 63.98 23.59 62.76Q26.04 61.53 28.49 59.41Q27.18 56.07 26.24 52.31Q25.31 48.55 24.65 44.55Q20.33 47.58 17.8 51.74Q15.27 55.9 15.27 60.23Q15.35 62.51 16.16 63.25Q16.98 63.98 19.02 63.98ZM36.98 48.47Q39.51 43.98 40.82 39Q39.43 39.09 38.08 39.29Q36.73 39.49 35.43 39.82Q35.67 42.11 36.04 44.23Q36.41 46.35 36.98 48.47Z"

/** 印の絵。枠の外にはみ出した所は、.sealの角丸で切る(site/styles/own.css)。 */
const sealGlyph = <M>(h: Html.H<M>) =>
  h.el("svg").attr("viewBox", "0 0 64 64").attr("aria-hidden", "true").children(h.el("path").attr("d", SEAL_GLYPH))

/** サイトの印。オレンジの角丸から白い「あ」がはみ出す。飾りなので、名前は隣の文字や、囲むリンクが持つ。 */
export const Seal = <M>(h: Html.H<M>) => h.span.class("seal").attr("aria-hidden", "true").children(sealGlyph(h))

/**
 * 帯の左端の名乗り。印とサイトの名前を1つのリンクにして、どの画面でも同じ形で置く。
 * 狭い画面では名前を<wbr>の所で2行に折る。訳したページでは、一文に場所を譲って名前を見た目から省く(site/styles/own.css)。
 */
const Brand = <M>(h: Html.H<M>, current: boolean) =>
  h.a
    .class("brand")
    .attr("href", "/")
    .attr("aria-current", current ? "page" : undefined)
    .children(Seal(h), h.span.class("brand-name").children(h.span.children("ドキュメントを", h.el("wbr"), "和訳します！")))

/**
 * 探すボタン。どの画面でも帯の同じ場所に置く。
 * トップでは入力欄が本文にあるので、窓を開かずに、その入力欄へ移る(site/client.ts)。
 */
const SearchButton = <M>(h: Html.H<M>, inPage: boolean) =>
  h.button
    .class("tool")
    .attr("type", "button")
    .attr("popovertarget", inPage ? undefined : POPOVERS.search)
    .attr("data-search-in-page", inPage ? "" : undefined)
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

/** 帯の右の道具。どの画面でも同じものを同じ順に置く。狭い画面では、見た目と配色と動きを設定の窓へ移す。 */
const Tools = <M>(h: Html.H<M>, searchInPage: boolean) =>
  h.nav
    .class("bar-tools")
    .attr("aria-label", "サイト")
    .children(
      SearchButton(h, searchInPage),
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
const CommonPops = <M>(h: Html.H<M>, search: boolean) => [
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
      )
  ])
]

/** キーボードで最初に届く、本文へ飛ぶリンク。フォーカスしたときだけ見える。 */
const SkipLink = <M>(h: Html.H<M>) => h.a.class("skip").attr("href", "#main").children("本文へ移動")

/** 画面に固定する地と、帯の下に入った中身を隠す面。 */
const Ground = <M>(h: Html.H<M>) => [h.div.class("backdrop").attr("aria-hidden", "true"), h.div.class("frame").attr("aria-hidden", "true")]

/** このサイトの画面(トップ、一覧、翻訳のリクエスト、開けないURL)の枠と帯。 */
export const OwnChrome = <M>(h: Html.H<M>, page: "home" | "list" | "other") => [
  SkipLink(h),
  ...Ground(h),
  h.header.class("bar").children(Brand(h, page === "home"), h.div.class("bar-end").children(Tools(h, page === "home"))),
  ...CommonPops(h, page !== "home")
]

/** 訳したページの帯に出す、原文の情報。 */
interface Source {
  /** 原文のURL。 */
  readonly url: string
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
      Brand(h, false),
      h.button
        .class("label")
        .attr("type", "button")
        .attr("popovertarget", POPOVERS.about)
        .children(
          h.span.class("label-notice").children(h.span.class("lamp").attr("aria-hidden", "true"), "非公式の機械翻訳"),
          h.span.class("label-rule").attr("aria-hidden", "true"),
          h.span.class("label-address").children(h.b.children(host), pathname)
        ),
      // 原文への道は、ページによって変わる唯一の道具。右の道具の手前に置き、ほかの道具の位置をずらさない。
      h.div
        .class("bar-end")
        .children(
          h.a
            .class("tool source")
            .attr("href", source.url)
            .attr("aria-label", "原文(英語)を開く")
            .children(h.span.class("tool-text").children("原文"), icon(h, "external")),
          Tools(h, false)
        )
    ),
    Pop(h, POPOVERS.about, "この訳について", "pop-about", about),
    ...CommonPops(h, true)
  ]
}

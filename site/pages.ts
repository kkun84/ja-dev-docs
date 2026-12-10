// このサイト独自の画面。トップ、訳したページの一覧、翻訳のリクエスト、開けないURL。
// どれも枠と同じ面の上に、凹凸のある部品を並べる。原文のサイトの作りは、訳したページ(site/article.ts)の穴の中だけに出す。
import { Schema } from "effect"
import { Head, type View } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import type { SiteCatalogEntry as CatalogEntry, SiteCatalogHost as CatalogHost, SITES, usageOf } from "../src/entrypoints/site/pages.ts"
import { icon, islandSlot, Plinth, SITE_NAME, SiteBar } from "./chrome.ts"

const ownPage = <M, C extends View.Children<M, never>>(h: Html.H<M>, current: Parameters<typeof SiteBar>[1], name: string, children: C) =>
  h.div
    .class(`page page-own page-${name}`)
    .children(SiteBar(h, current), h.main.class("own").attr("id", "main").children(children), Plinth(h, []))

const headOf = (title: string, description: string) => [
  Head.title(title),
  HtmlHead.lang("ja"),
  HtmlHead.meta({ name: "description", content: description })
]

const SitePage = Html.component({ name: "SitePage", model: Schema.Struct({}), message: Schema.Never })

/** 原文のURLから開く、または訳したページを探す入力欄。トップと開けないURLの画面では、画面の主役として大きく出す。 */
const Lookup = <M>(h: Html.H<M>) => islandSlot(h, "search", { autofocus: false })

/** トップの画面に載せるもの。 */
export interface Home {
  readonly usage: ReturnType<typeof usageOf>
  readonly sites: typeof SITES
  readonly catalog: ReadonlyArray<CatalogHost>
  readonly recent: ReadonlyArray<CatalogEntry>
}

const pageLink = <M>(h: Html.H<M>, page: CatalogEntry, host: string) =>
  h.a
    .class("row")
    .attr("href", `/${page.id}/`)
    .children(h.span.class("row-title").children(page.title), h.span.class("row-path").children(page.id.slice(host.length)))

// 原文のサイトごとの札。訳したページの数と、最近訳したページを載せる。
const SiteCard = <M>(h: Html.H<M>, host: CatalogHost, home: Home) => {
  const recent = home.recent.filter((page) => page.id.startsWith(`${host.host}/`)).slice(0, 3)
  return h.section
    .class("card site-card")
    .children(
      h.header.children(
        h.h3.children(host.label),
        h.p.class("site-card-host").children(host.host),
        h.p.class("count").children(h.span.class("count-number").children(String(host.count)), "ページ")
      ),
      recent.length === 0
        ? h.p.class("empty").children("訳したページは、まだありません。原文のURLを貼ると、最初の1ページになります。")
        : h.ul.class("rows").children(recent.map((page) => h.li.children(pageLink(h, page, host.host)))),
      host.count === 0
        ? null
        : h.a.class("more").attr("href", `/list/#${host.host}`).children(`${host.label}の訳したページをすべて見る`, icon(h, "arrow"))
    )
}

// 開き方の1つ。番号の付いた札。
const Shortcut = <M, C extends View.Children<M, never>>(h: Html.H<M>, title: string, children: C) =>
  h.li.class("card shortcut").children(h.h3.children(title), children)

const field = <M>(h: Html.H<M>, label: string, value: string) =>
  h.div.class("field").children(h.dt.children(label), h.dd.children(h.code.class("copyable").children(value)))

// すばやく開く方法。原文を読んでいる途中から、このサイトを経ずに開く3つの道。
const Shortcuts = <M>(h: Html.H<M>, usage: Home["usage"], example: string) =>
  h.section
    .class("band")
    .attr("aria-labelledby", "shortcuts")
    .children(
      h.h2.attr("id", "shortcuts").children("すばやく開く"),
      h.p.class("band-lead").children("原文を読んでいる途中で、このサイトに来なくても日本語訳を開けます。"),
      h.ol.class("shortcuts").children(
        Shortcut(h, "URLの前に付ける", [
          h.p
            .class("address")
            .attr("role", "img")
            .attr("aria-label", `${usage.host}/${example}`)
            .children(
              h.span.class("address-prefix").attr("aria-hidden", "true").children(`${usage.host}/`),
              h.span.class("address-rest").attr("aria-hidden", "true").children(example)
            ),
          h.p.children(
            "アドレスバーで、原文のURLの前に ",
            h.code.class("copyable").children(`${usage.host}/`),
            " を付けます。",
            h.code.children("https://"),
            " は、あってもなくても開けます。"
          )
        ]),
        Shortcut(h, "アドレスバーの検索に登録する", [
          h.p.children("ChromeやEdgeの設定の「検索エンジン」にある「サイト内検索」に、次の内容で追加します。"),
          h.dl.class("fields").children(field(h, "ショートカット", "ja"), field(h, "URL", `${usage.site}/%s`)),
          h.p.children(
            "アドレスバーに ",
            h.kbd.children("ja"),
            " と入れて ",
            h.kbd.children("Tab"),
            " を押し、原文のURLを貼って ",
            h.kbd.children("Enter"),
            " を押すと開けます。"
          )
        ]),
        Shortcut(h, "ブックマークから開く", [
          h.p.children("次のボタンを、ブックマークバーまでドラッグして登録します。"),
          h.p.children(h.a.class("bookmarklet").attr("href", usage.bookmarklet).children("日本語訳で開く")),
          h.p.children("原文のページを開いた状態で、登録したブックマークを押すと、そのページの日本語訳を開きます。")
        ])
      )
    )

// しくみと、訳についての断り。
const About = <M>(h: Html.H<M>) =>
  h.section
    .class("band")
    .attr("aria-labelledby", "about")
    .children(
      h.h2.attr("id", "about").children("しくみ"),
      h.ol
        .class("steps")
        .children(
          h.li.children(
            h.h3.children("開く"),
            h.p.children("訳があるページは、すぐに表示します。原文のサイトと同じ作りのまま、日本語で読めます。")
          ),
          h.li.children(
            h.h3.children("リクエストする"),
            h.p.children(
              "まだ訳が無いページは、ボタンを押すと翻訳の順番待ちに入ります。ふつうは数分でできあがり、待っている画面がそのまま日本語訳に切り替わります。"
            )
          ),
          h.li.children(
            h.h3.children("原文と行き来する"),
            h.p.children("訳したページを囲む枠が、このサイトの部分です。枠の上の辺から、いつでも原文を開けます。")
          )
        ),
      h.ul
        .class("notes")
        .children(
          h.li.children("訳はすべて機械翻訳です。誤りがありうるので、正確な内容は原文で確認してください。"),
          h.li.children("原文のサイトの運営者とは関係のない、非公式のサイトです。"),
          h.li.children(
            "原文のライセンスは、GitHub DocsがCC BY 4.0、VS CodeのドキュメントがCC BY 3.0 USです。訳したページの最後に、原文と翻訳の情報を載せています。"
          )
        )
    )

/** トップの画面。原文のURLを貼る入力欄を主役に、訳したページ、すばやく開く方法、しくみを載せる。 */
export const homePage = (home: Home) => {
  const { usage } = home
  const names = home.sites.map((site) => site.label).join("、")
  const example = home.recent[0]?.id ?? "code.visualstudio.com/docs/editing/codebasics"
  return SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(`${SITE_NAME}(非公式)`, `${names}の公式ドキュメントを、読みたいページから日本語の機械翻訳で読めるサイトです。`),
    view: (h) =>
      ownPage(h, "home", "home", [
        h.section
          .class("hero")
          .children(
            h.h1.children(h.span.children("英語の公式ドキュメントを、"), h.span.children("日本語で読む")),
            h.p
              .class("hero-lead")
              .children(`${names}のページを、読みたいところから機械翻訳します。原文のURLを貼るか、訳したページを言葉で探してください。`),
            Lookup(h),
            h.p.class("hero-example").children("たとえば ", h.a.attr("href", `/${example}/`).children(example))
          ),
        h.section
          .class("band")
          .attr("aria-labelledby", "pages")
          .children(
            h.h2.attr("id", "pages").children("訳したページ"),
            h.div.class("site-cards").children(home.catalog.map((host) => SiteCard(h, host, home)))
          ),
        Shortcuts(h, usage, example),
        About(h)
      ])
  })
}

/** 訳したページの一覧の画面。原文のサイトごと、節ごとに並べる。 */
export const listPage = (catalog: ReadonlyArray<CatalogHost>) => {
  const total = catalog.reduce((sum, host) => sum + host.count, 0)
  return SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(`訳したページ | ${SITE_NAME}`, "日本語訳があるページの一覧です。"),
    view: (h) =>
      ownPage(h, "list", "list", [
        h.header.class("page-head").children(
          h.h1.children("訳したページ"),
          h.p.children(`いま読める日本語訳は${total}ページです。ここに無いページも、原文のURLから開いて翻訳をリクエストできます。`),
          catalog.length > 1
            ? h.nav
                .class("jump")
                .attr("aria-label", "原文のサイト")
                .children(
                  catalog.map((host) =>
                    h.a.attr("href", `#${host.host}`).children(host.label, h.span.class("jump-count").children(String(host.count)))
                  )
                )
            : null
        ),
        ...catalog.map((host) =>
          h.section
            .class("band")
            .attr("aria-labelledby", host.host)
            .children(
              h.h2.attr("id", host.host).children(host.label, h.span.class("heading-host").children(host.host)),
              host.count === 0 ? h.p.class("empty").children("訳したページは、まだありません。") : null,
              host.sections.map((section) =>
                h.section.class("card listing").children(
                  h.h3.children(section.name),
                  h.ul.class("rows").children(
                    section.pages.map((page) =>
                      h.li.children(
                        h.a
                          .class("row")
                          .attr("href", `/${page.id}/`)
                          .children(
                            h.span.class("row-title").children(page.title),
                            h.span.class("row-path").children(page.id.slice(host.host.length + section.name.length + 1))
                          )
                      )
                    )
                  )
                )
              )
            )
        )
      ])
  })
}

/**
 * 訳がまだ無いページの画面。どのページでも同じものを1つだけ作り、Workerが返す。
 * どのページかとTurnstileのサイトキーは、Workerが島の場所に属性で埋め、ブラウザの島が読む。
 */
export const requestPage = () =>
  SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => [
      ...headOf(`まだ日本語訳がありません | ${SITE_NAME}(非公式)`, "このページの日本語訳は、まだありません。"),
      HtmlHead.meta({ name: "robots", content: "noindex" })
    ],
    view: (h) =>
      ownPage(h, "other", "request", [
        h.header.class("page-head").children(h.h1.children("まだ日本語訳がありません")),
        islandSlot(h, "request")
      ])
  })

/** 開けないURLの画面。対象外のサイトや、解釈できないURLを開いたときに、Workerが返す。 */
export const notFoundPage = (sites: typeof SITES) =>
  SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => [
      ...headOf(`このURLは開けません | ${SITE_NAME}(非公式)`, "このURLのページは、このサイトでは開けません。"),
      HtmlHead.meta({ name: "robots", content: "noindex" })
    ],
    view: (h) =>
      ownPage(h, "other", "not-found", [
        h.header
          .class("page-head")
          .children(
            h.h1.children("このURLは開けません"),
            h.p.children("このサイトで日本語訳を開けるのは、次のサイトのドキュメントです。原文のURLを確かめて、もう一度入れてください。"),
            h.ul
              .class("supported")
              .children(sites.map((site) => h.li.children(h.a.attr("href", site.home).children(site.label), h.span.children(site.host))))
          ),
        Lookup(h)
      ])
  })

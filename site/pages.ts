// このサイト独自の画面。トップ、訳したページの一覧(全体とサイトごと)、翻訳のリクエスト、開けないURL。
// どれも枠と同じ地の上に、平らな部品を並べる。影を落とすのは、訳したページの縮小図だけ。
//
// 対応するサイトやページが増えても、画面の大きさが増えないようにする。トップに置くのは、件数の決まったもの
// (入力欄、最近の翻訳、上位のサイト)だけにし、ページの一覧はサイトごとの画面に分ける。
import { Schema } from "effect"
import { Head, type View } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import type { SiteCatalogEntry as CatalogEntry, SiteCatalogHost as CatalogHost, SITES, usageOf } from "../src/entrypoints/site/pages.ts"
import { icon, islandSlot, OwnChrome, Seal, SITE_NAME } from "./chrome.ts"

const SitePage = Html.component({ name: "SitePage", model: Schema.Struct({}), message: Schema.Never })

const headOf = (title: string, description: string) => [
  Head.title(title),
  HtmlHead.lang("ja"),
  HtmlHead.meta({ name: "description", content: description })
]

const ownPage = <M, C extends View.Children<M, never>>(h: Html.H<M>, page: Parameters<typeof OwnChrome>[1], name: string, children: C) =>
  h.div.class(`page page-${name}`).children(OwnChrome(h, page), h.main.class("own").attr("id", "main").children(children))

/** 原文のサイトの印と、縮小図の作り。知らないサイトは、ホスト名の頭の2文字と灰色にする。 */
const SITE_LOOKS: ReadonlyMap<string, { readonly mark: string; readonly color: string; readonly thumb: string }> = new Map([
  ["code.visualstudio.com", { mark: "VS", color: "#0078d4", thumb: "vscode" }],
  ["docs.github.com", { mark: "GH", color: "#1f2328", thumb: "github" }],
  ["mermaid.js.org", { mark: "MM", color: "#d6245f", thumb: "mermaid" }],
  ["blog.github.com", { mark: "GB", color: "#6639ba", thumb: "plain" }],
  ["claude.com", { mark: "CL", color: "#c6613f", thumb: "plain" }],
  ["platform.claude.com", { mark: "API", color: "#c6613f", thumb: "plain" }]
])

const lookOf = (host: string) => SITE_LOOKS.get(host) ?? { mark: host.slice(0, 2).toUpperCase(), color: "#5b5f66", thumb: "plain" }

const SiteIcon = <M>(h: Html.H<M>, host: string, large = false) =>
  h.i
    .class(large ? "site-icon site-icon-large" : "site-icon")
    .attr("aria-hidden", "true")
    .attr("style", `--site:${lookOf(host).color}`)
    .children(lookOf(host).mark)

const DAY = new Intl.DateTimeFormat("ja-JP", { timeZone: "Asia/Tokyo", year: "numeric", month: "long", day: "numeric" })

/** 訳した日。日本の日付で書く。 */
const dayOf = (iso: string): string => (iso === "" ? "" : DAY.format(new Date(iso)))

const hostOfPage = (id: string): string => id.split("/")[0] ?? ""

const latestOf = (host: CatalogHost): string =>
  host.sections.flatMap((section) => section.pages.map((page) => page.translatedAt)).reduce((latest, at) => (at > latest ? at : latest), "")

/** 1つのサイトの、訳したページの一覧の場所。 */
export const siteListPath = (host: string): string => `/list/${host}/`

/** 原文のページの縮小図。頭、左の目次、題名、本文の行を線で描く。訳したページと同じく浮かせる。 */
const Thumb = <M>(h: Html.H<M>, host: string) =>
  h.span
    .class(`thumb thumb-${lookOf(host).thumb}`)
    .attr("aria-hidden", "true")
    .children(
      h.i.class("t-head"),
      h.i.class("t-logo"),
      h.i.class("t-button"),
      [24, 30, 36, 42, 48].map((top) => h.i.class("t-nav").attr("style", `top:${top}%`)),
      h.i.class("t-title"),
      [
        [38, 56],
        [45, 50],
        [52, 54],
        [63, 44],
        [70, 52],
        [77, 38]
      ].map(([top, width]) => h.i.class("t-line").attr("style", `top:${top}%;width:${width}%`))
    )

/**
 * 最近の翻訳の1件。いちばん新しい1件(`featured`)は、縮小図を付けた札で大きく出す。
 * 残りは、線で区切った行にする。縮小図は、トップから訳したページへの移り変わりの起点にもなる(site/head.ts)。
 */
const RecentItem = <M>(h: Html.H<M>, page: CatalogEntry, label: string, featured: boolean) => {
  const host = hostOfPage(page.id)
  const day = `${dayOf(page.translatedAt)}に翻訳`

  return h.li.children(
    h.a
      .class(featured ? "card" : "row")
      .attr("href", `/${page.id}/`)
      .children(
        featured
          ? [
              Thumb(h, host),
              h.span.class("card-title").children(page.title),
              h.span.class("card-meta").children(SiteIcon(h, host), `${label}、${day}`)
            ]
          : [
              SiteIcon(h, host),
              h.span.class("row-main").children(h.span.class("row-title").children(page.title), h.span.class("row-sub").children(label)),
              h.span.class("row-end").children(day)
            ]
      )
  )
}

const SiteRow = <M>(h: Html.H<M>, host: CatalogHost) =>
  h.li.attr("data-filter-text", `${host.label} ${host.host}`).children(
    h.a
      .class("row")
      .attr("href", siteListPath(host.host))
      .children(
        SiteIcon(h, host.host),
        h.span.class("row-main").children(h.span.class("row-title").children(host.label), h.span.class("row-sub").children(host.host)),
        h.span
          .class("row-end")
          .children(host.count === 0 ? "まだありません" : `${host.count.toLocaleString("ja-JP")}ページ、${dayOf(latestOf(host))}に更新`)
      )
  )

/**
 * 一覧を絞り込む欄。site/preferences.tsが、`data-filter-text`を持つ項目を入力で絞り、残った数を読み上げの欄に書く。
 * 名前は、入力すると消える薄い字ではなく、欄の上に見える字で書く。
 */
const Filter = <M>(h: Html.H<M>, label: string, target: string) =>
  h.div
    .class("filter-block")
    .children(
      h.label.class("filter-name").attr("for", `filter-${target}`).children(label),
      h.div
        .class("filter")
        .children(
          icon(h, "search"),
          h.input
            .attr("id", `filter-${target}`)
            .attr("type", "search")
            .attr("placeholder", "題名やURLの一部")
            .attr("autocomplete", "off")
            .attr("data-filter", target)
        ),
      h.p.class("visually-hidden").attr("role", "status").attr("data-filter-status", target)
    )

/** これより多いサイトがあれば、絞り込みの欄を出す。 */
const FILTER_FROM = 12

/** トップに出すサイトの数。これを超える分は、一覧の画面で見る。 */
const HOME_SITES = 12

/** トップの画面に載せるもの。 */
interface Home {
  readonly usage: ReturnType<typeof usageOf>
  readonly sites: typeof SITES
  readonly catalog: ReadonlyArray<CatalogHost>
  readonly recent: ReadonlyArray<CatalogEntry>
}

const field = <M>(h: Html.H<M>, label: string, value: string) => h.div.children(h.dt.children(label), h.dd.children(h.code.children(value)))

// 原文を読んでいる途中から、このサイトを経ずに開く道。URLの前に名前を付ける道は、トップの頭で見せる。
const Shortcuts = <M>(h: Html.H<M>, usage: Home["usage"]) =>
  h.section
    .class("section")
    .attr("aria-labelledby", "shortcuts")
    .children(
      h.div.class("section-head").children(h.h2.attr("id", "shortcuts").children("すばやく開く")),
      h.ul
        .class("shortcuts")
        .children(
          h.li
            .class("shortcut")
            .children(
              h.h3.children("アドレスバーの検索に登録する"),
              h.p.children("ChromeやEdgeの設定の「検索エンジン」にある「サイト内検索」に、次の内容で追加します。"),
              h.dl.class("fields").children(field(h, "ショートカット", "ja"), field(h, "URL", `${usage.site}/%s`)),
              h.p.children(
                "アドレスバーに ",
                h.kbd.children("ja"),
                " と入れて ",
                h.kbd.children("Tab"),
                " を押し、原文のURLを貼って開きます。"
              )
            ),
          h.li
            .class("shortcut")
            .children(
              h.h3.children("ブックマークから開く"),
              h.p.children(
                "次のボタンを、ブックマークバーまでドラッグして登録します。原文のページで押すと、そのページの日本語訳を開きます。"
              ),
              h.a.class("bookmarklet").attr("href", usage.bookmarklet).children("日本語訳で開く")
            )
        )
    )

const Colophon = <M>(h: Html.H<M>) =>
  h.footer
    .class("colophon")
    .children(
      h.p.children(
        `「${SITE_NAME}」は、開発者向けの公式ドキュメントを機械翻訳で読むための、非公式のサイトです。原文のサイトの運営者とは関係ありません。訳には誤りがありうるので、正確な内容は原文で確かめてください。`
      ),
      h.ul.children(
        h.li.children(h.a.attr("href", "/").children("トップ")),
        h.li.children(h.a.attr("href", "/list/").children("訳したページの一覧"))
      )
    )

const byCount = (catalog: ReadonlyArray<CatalogHost>) =>
  catalog.toSorted((left, right) => right.count - left.count || left.label.localeCompare(right.label))

/** トップの画面。入力欄を主役に、最近の翻訳、対応しているサイト、すばやく開く方法を載せる。 */
export const homePage = (home: Home) => {
  const names = home.sites.map((site) => site.label).join("、")
  const total = home.catalog.reduce((sum, host) => sum + host.count, 0)
  const example = "https://code.visualstudio.com/docs/editing/codebasics"
  const sites = byCount(home.catalog)

  return SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(`${SITE_NAME}(非公式)`, `${names}の公式ドキュメントを、機械翻訳で日本語にして読めるサイトです。`),
    view: (h) =>
      ownPage(h, "home", "home", [
        h.section.class("hero").children(
          h.h1.children("開発者のドキュメントを、日本語で読む"),
          h.p
            .class("hero-lead")
            .children(
              `${names}の公式ドキュメントを機械翻訳した、非公式のサイトです。原文のURLを入れると、その日本語訳が開きます。訳がまだ無いページは、その場で翻訳をリクエストできます。`
            ),
          islandSlot(h, "search", { autofocus: false }),
          // このサイトの仕組みそのもの。原文のURLの前に、このサイトの名前を付けると日本語訳になる。
          h.figure
            .class("hero-how")
            .children(
              h.figcaption.children("原文のURLの前に、このサイトの名前を付けても開けます。"),
              h.p.children(h.span.class("hero-how-label").children("原文"), h.code.children(example)),
              h.p.children(
                h.span.class("hero-how-label").children("日本語訳"),
                h.a
                  .attr("href", `/${example.replace("https://", "")}/`)
                  .children(h.code.children(h.mark.children(`${home.usage.host}/`), example.replace("https://", "")))
              )
            )
        ),
        home.recent.length === 0
          ? null
          : h.section
              .class("section")
              .attr("aria-labelledby", "recent")
              .children(
                h.div
                  .class("section-head")
                  .children(
                    h.h2.attr("id", "recent").children("最近の翻訳"),
                    h.p.children(`新しい順に${home.recent.length}件`),
                    h.a.attr("href", "/list/").children(`すべて見る(${total.toLocaleString("ja-JP")}ページ)`)
                  ),
                // いちばん新しい1件を縮小図で大きく出し、残りは線で区切った行にする。
                h.ul
                  .class("recent")
                  .attr("style", `--rest:${home.recent.length - 1}`)
                  .children(
                    home.recent.map((page, index) => {
                      const label = home.catalog.find((host) => host.host === hostOfPage(page.id))?.label ?? hostOfPage(page.id)

                      return RecentItem(h, page, label, index === 0)
                    })
                  )
              ),
        h.section
          .class("section")
          .attr("aria-labelledby", "sites")
          .children(
            h.div
              .class("section-head")
              .children(
                h.h2.attr("id", "sites").children("対応しているサイト"),
                h.p.children(`${sites.length}サイトの${total.toLocaleString("ja-JP")}ページ`),
                sites.length > HOME_SITES ? h.a.attr("href", "/list/").children(`すべてのサイトを表示(${sites.length})`) : null
              ),
            h.ul.class("rows").children(sites.slice(0, HOME_SITES).map((host) => SiteRow(h, host)))
          ),
        Shortcuts(h, home.usage),
        Colophon(h)
      ])
  })
}

/** 訳したページの一覧の入口。対応しているサイトを並べ、サイトごとの一覧へ案内する。 */
export const listPage = (catalog: ReadonlyArray<CatalogHost>) => {
  const total = catalog.reduce((sum, host) => sum + host.count, 0)
  const sites = byCount(catalog)

  return SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(`訳したページの一覧 | ${SITE_NAME}`, "日本語訳がある原文のサイトと、ページの数の一覧です。"),
    view: (h) =>
      ownPage(h, "list", "list", [
        h.div
          .class("site-head")
          .children(
            h.div.children(
              h.h1.children("訳したページの一覧"),
              h.p.children(
                `${sites.length}サイトの、${total.toLocaleString("ja-JP")}ページを日本語で読めます。サイトを選ぶと、そのサイトの訳したページを節ごとに並べます。`
              )
            )
          ),
        sites.length > FILTER_FROM ? Filter(h, "サイトを絞り込む", "sites") : null,
        h.ul
          .class("rows")
          .attr("data-filter-list", "sites")
          .children(sites.map((host) => SiteRow(h, host))),
        h.p.class("empty").attr("data-filter-empty", "sites").attr("hidden", "").children("合うサイトはありません。"),
        Colophon(h)
      ])
  })
}

/** 節の中で、最初に見せる行の数。残りは「残りを表示」で開く。 */
const SECTION_ROWS = 40

const PageRow = <M>(h: Html.H<M>, page: CatalogEntry, host: string) =>
  h.li.attr("data-filter-text", `${page.title} ${page.id}`).children(
    h.a
      .class("row")
      .attr("href", `/${page.id}/`)
      .children(
        h.span
          .class("row-main")
          .children(h.span.class("row-title").children(page.title), h.span.class("row-sub").children(page.id.slice(host.length))),
        h.span.class("row-end").children(dayOf(page.translatedAt))
      )
  )

/**
 * 一覧の章。ページが1つだけの節は、上の階層(docsやupdatesなど)にまとめる。
 * リリースノートのように版ごとに節が分かれるものが、1ページずつの章として並ばないようにする。
 */
const chaptersOf = (host: CatalogHost): ReadonlyArray<{ readonly name: string; readonly pages: ReadonlyArray<CatalogEntry> }> => {
  const chapters = new Map<string, Array<CatalogEntry>>()

  for (const section of host.sections) {
    const name = section.pages.length === 1 ? (section.name.split("/")[0] ?? section.name) : section.name
    chapters.set(name, [...(chapters.get(name) ?? []), ...section.pages])
  }

  return [...chapters].map(([name, pages]) => ({ name, pages }))
}

/** 1つのサイトの、訳したページの一覧。節ごとに畳み、多い節は先頭だけを見せる。 */
export const siteListPage = (host: CatalogHost, home: string | undefined) =>
  SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(`${host.label}の訳したページ | ${SITE_NAME}`, `${host.label}のドキュメントのうち、日本語訳があるページの一覧です。`),
    view: (h) =>
      ownPage(h, "list", "site", [
        h.a.class("back").attr("href", "/list/").children(icon(h, "back"), "訳したページの一覧"),
        h.div
          .class("site-head")
          .children(
            SiteIcon(h, host.host, true),
            h.div.children(
              h.h1.children(host.label),
              h.p.children(
                home === undefined ? host.host : h.a.attr("href", home).children(host.host),
                `の${host.count.toLocaleString("ja-JP")}ページを翻訳済みです。`,
                host.count === 0 ? null : `最終更新は${dayOf(latestOf(host))}です。`
              )
            )
          ),
        ...(host.count === 0
          ? [h.p.class("empty").children("訳したページは、まだありません。原文のURLをトップの入力欄に入れると、翻訳をリクエストできます。")]
          : [
              Filter(h, `${host.label}の訳したページを絞り込む`, "pages"),
              h.div.attr("data-filter-list", "pages").children(
                chaptersOf(host).map((section) =>
                  h.details
                    .class("chapter")
                    .attr("open", "")
                    .children(
                      h.summary.children(
                        icon(h, "chevron"),
                        section.name,
                        h.span.class("chapter-count").children(`${section.pages.length}ページ`)
                      ),
                      h.ul.class("rows").children(section.pages.slice(0, SECTION_ROWS).map((page) => PageRow(h, page, host.host))),
                      section.pages.length > SECTION_ROWS
                        ? h.details
                            .class("more")
                            .children(
                              h.summary.children(`残りの${section.pages.length - SECTION_ROWS}ページを表示`),
                              h.ul.class("rows").children(section.pages.slice(SECTION_ROWS).map((page) => PageRow(h, page, host.host)))
                            )
                        : null
                    )
                )
              ),
              h.p.class("empty").attr("data-filter-empty", "pages").attr("hidden", "").children("合うページはありません。")
            ]),
        Colophon(h)
      ])
  })

/**
 * 訳がまだ無いページの画面。どのページでも同じものを1つだけ作り、Workerが返す。
 * どのページかとTurnstileのサイトキーは、Workerが島の場所に属性で埋め、ブラウザの島が読む。
 */
export const requestPage = () =>
  SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => [...headOf(`まだ日本語訳がありません | ${SITE_NAME}(非公式)`, "このページの日本語訳は、まだありません。")],
    view: (h) =>
      ownPage(h, "other", "request", [
        h.div
          .class("notice")
          .children(
            Seal(h),
            h.h1.children("まだ日本語訳がありません"),
            h.p.children("このページは、まだ翻訳していません。リクエストすると翻訳を始め、終わるとこのURLで読めるようになります。"),
            islandSlot(h, "request")
          )
      ])
  })

/** 開けないURLの画面。対象外のサイトや、解釈できないURLを開いたときに、Workerが返す。 */
export const notFoundPage = (sites: typeof SITES) =>
  SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => [...headOf(`このURLは開けません | ${SITE_NAME}(非公式)`, "このURLのページは、このサイトでは開けません。")],
    view: (h) =>
      ownPage(h, "other", "not-found", [
        h.div.class("notice").children(
          Seal(h),
          h.h1.children("このURLは開けません"),
          h.p.children("日本語訳を開けるのは、次のサイトのドキュメントです。原文のURLを確かめて、もう一度入れてください。"),
          h.ul.class("rows supported").children(
            sites.map((site) =>
              h.li.children(
                h.a
                  .class("row")
                  .attr("href", site.home)
                  .children(
                    SiteIcon(h, site.host),
                    h.span
                      .class("row-main")
                      .children(h.span.class("row-title").children(site.label), h.span.class("row-sub").children(site.host))
                  )
              )
            )
          ),
          islandSlot(h, "search", { autofocus: false })
        )
      ])
  })

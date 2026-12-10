// 訳したページの画面。最上位のヘッダーの下に、原文のサイトと同じ作りで本文を出す。
// VS Codeは左のナビゲーション、本文、右の「このページの内容」。GitHub Docsはパンくずリスト、左のナビゲーション、題名と導入文、本文と目次。
import { Schema } from "effect"
import { HtmlHead } from "effect/ui/html"
import { Head } from "effect/ui"
import { Html } from "effect/ui/html"
import type { Article } from "../src/entrypoints/site/pages.ts"
import { islandSlot, SITE_NAME, SiteFooter, SiteHeader } from "./chrome.ts"
import { hastView } from "./hast.ts"
import { hrefOf, NavList } from "./nav.ts"
import { GithubHeader, VscodeHeader } from "./origin-header.ts"

type Variant = Article["variants"][number]

const Attribution = <M>(h: Html.H<M>, { attribution }: Variant) =>
  h.aside
    .class("attribution")
    .children(
      h.p.children(
        "このページは、",
        h.a.attr("href", attribution.url).children(attribution.url),
        " を日本語に機械翻訳したものです。原著者は",
        attribution.license.author,
        "、ライセンスは",
        h.a.attr("href", attribution.license.url).children(attribution.license.name),
        "です。"
      ),
      h.p.children(
        `翻訳: ${attribution.model}、${attribution.date}。原文のコミット: `,
        attribution.commit === undefined ? "不明" : h.a.attr("href", attribution.commit.url).children(attribution.commit.short),
        "。誤りがありうるので、正確な内容は原文を確認してください。"
      )
    )

// モデルごとの訳。既定以外は隠し、検索の索引にも入れない。切り替えは島(ModelSwitch)が行う。
const Variants = <M>(h: Html.H<M>, article: Article) =>
  article.variants.map((variant, index) =>
    h.div
      .class("variant markdown-body")
      .attr("data-model", variant.model)
      .attr("data-pagefind-ignore", index > 0 ? "all" : undefined)
      .attr("hidden", index > 0 ? "" : undefined)
      .children(hastView(h, variant.rendered.tree.children, { stashIds: index > 0 }), Attribution(h, variant))
  )

const ModelSlot = <M>(h: Html.H<M>, article: Article) => (article.variants.length > 1 ? islandSlot(h, "model-switch") : null)

const Toc = <M>(h: Html.H<M>, article: Article, label: string, className: string) => {
  const toc = article.variants[0]?.rendered.toc ?? []
  return toc.length === 0
    ? null
    : h.nav
        .class(className)
        .attr("aria-label", label)
        .children(
          h.h2.children(label),
          h.ul.children(toc.map((entry) => h.li.children(h.a.attr("href", `#${entry.id}`).children(entry.text))))
        )
}

const OriginalLink = <M>(h: Html.H<M>, article: Article) =>
  h.p.class("original-link").children(h.a.attr("href", article.url).children("原文(英語)を読む"))

// 原文のサイトと同じく、リリースノートの題名の下に日付とエディション、ダウンロードの一覧を出す。文言とリンクは原文のまま。
const DOWNLOADS: ReadonlyArray<{ readonly platform: string; readonly links: ReadonlyArray<readonly [string, string]> }> = [
  {
    platform: "Windows",
    links: [
      ["x64", "win32-x64-user"],
      ["Arm64", "win32-arm64-user"]
    ]
  },
  {
    platform: "macOS",
    links: [
      ["Universal", "darwin-universal-dmg"],
      ["Intel", "darwin-x64-dmg"],
      ["Apple silicon", "darwin-arm64-dmg"]
    ]
  },
  {
    platform: "Linux",
    links: [
      [".deb", "linux-deb-x64"],
      [".rpm", "linux-rpm-x64"],
      [".tar.gz", "linux-x64"],
      ["Snap", "linux-snap-x64"]
    ]
  }
]

const ReleaseInfo = <M>(h: Html.H<M>, article: Article) => {
  const { release } = article
  if (release === undefined) {
    return null
  }
  const { version } = release
  return [
    h.p
      .class("release-metadata")
      .children(
        h.span.children(`Release date: ${release.date}`),
        release.edition === undefined ? null : h.span.class("release-channel").children(release.edition)
      ),
    version === undefined
      ? null
      : h.details
          .class("release-downloads")
          .attr("data-pagefind-ignore", "all")
          .children(
            h.summary.children(`Downloads for ${version}`),
            h.dl.children(
              DOWNLOADS.map(({ platform, links }) =>
                h.div
                  .class("release-downloads-platform")
                  .children(
                    h.dt.children(platform),
                    h.dd.children(
                      links.map(([label, target]) =>
                        h.a.attr("href", `https://update.code.visualstudio.com/${version}/${target}/stable`).children(label)
                      )
                    )
                  )
              )
            )
          )
  ]
}

const Approved = <M>(h: Html.H<M>, article: Article) =>
  article.approved === undefined ? null : h.div.class("body-footer").children(article.approved)

const vscodeView = <M>(h: Html.H<M>, article: Article) =>
  h.div.class("layout layout-vscode").children(
    h.aside
      .class("side-nav")
      .attr("data-pagefind-ignore", "all")
      .children(
        h.nav
          .attr("aria-label", "トピック")
          .children(h.h2.class("side-nav-title").children(article.nav.title), NavList(h, article.nav, article.id, article.trail))
      ),
    h.main
      .class("content")
      .attr("id", "main")
      .children(
        h.article
          .attr("data-pagefind-body", "")
          .children(
            h.h1.children(article.title),
            ReleaseInfo(h, article),
            h.div.class("article-tools").attr("data-pagefind-ignore", "all").children(ModelSlot(h, article), OriginalLink(h, article)),
            Variants(h, article),
            Approved(h, article)
          )
      ),
    h.aside
      .class("page-toc")
      .attr("data-pagefind-ignore", "all")
      .children(Toc(h, article, "このページの内容", "toc"))
  )

const Breadcrumbs = <M>(h: Html.H<M>, article: Article) => {
  const product = article.nav.page === undefined ? [] : [{ title: article.nav.title, page: article.nav.page, url: undefined }]
  const crumbs = [...product, ...article.trail.filter((item) => item.page !== article.nav.page)]
  return h.nav
    .class("breadcrumbs")
    .attr("aria-label", "パンくずリスト")
    .attr("data-pagefind-ignore", "all")
    .children(
      h.ol.children(
        h.li.children(h.a.attr("href", "/list/").children("ホーム")),
        crumbs.map((item) => {
          const href = hrefOf(item)
          return h.li.children(
            href === undefined || item.page === article.id
              ? h.span.attr("aria-current", item.page === article.id ? "page" : undefined).children(item.title)
              : h.a.attr("href", href).children(item.title)
          )
        })
      )
    )
}

const githubView = <M>(h: Html.H<M>, article: Article) => {
  const navTitleHref = article.nav.page === undefined ? undefined : `/${article.nav.page}/`
  return h.div.class("layout layout-github").children(
    Breadcrumbs(h, article),
    h.aside
      .class("side-nav")
      .attr("data-pagefind-ignore", "all")
      .children(
        h.nav
          .attr("aria-label", "製品のナビゲーション")
          .children(
            h.h2
              .class("side-nav-title")
              .children(navTitleHref === undefined ? article.nav.title : h.a.attr("href", navTitleHref).children(article.nav.title)),
            NavList(h, article.nav, article.id, article.trail)
          )
      ),
    h.main
      .class("content")
      .attr("id", "main")
      .children(
        h.article.attr("data-pagefind-body", "").children(
          h.div
            .class("article-head")
            .children(
              h.h1.children(article.title),
              article.description === undefined ? null : h.p.class("lead").children(article.description),
              h.div.class("article-tools").attr("data-pagefind-ignore", "all").children(ModelSlot(h, article), OriginalLink(h, article))
            ),
          h.div.class("article-grid").children(
            h.div
              .class("article-toc")
              .attr("data-pagefind-ignore", "all")
              .children(Toc(h, article, "この記事の内容", "toc")),
            h.div.class("article-body").children(Variants(h, article))
          )
        )
      )
  )
}

/** 1ページの画面を作る。サーバーでだけ描画し、ブラウザでは島だけを動かす。 */
export const articlePage = (article: Article) =>
  Html.component({ name: "ArticlePage", model: Schema.Struct({}), message: Schema.Never }).make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => [
      Head.title(`${article.title} | ${SITE_NAME}`),
      HtmlHead.lang("ja"),
      ...(article.description === undefined ? [] : [HtmlHead.meta({ name: "description", content: article.description })])
    ],
    view: (h) =>
      h.div
        .class(`page page-${article.flavor}`)
        .children(
          SiteHeader(h),
          article.flavor === "github" ? GithubHeader(h) : VscodeHeader(h),
          article.flavor === "github" ? githubView(h, article) : vscodeView(h, article),
          SiteFooter(h)
        )
  })

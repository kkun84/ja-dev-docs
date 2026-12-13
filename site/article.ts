// 訳したページの画面。このサイトの枠に開いた穴の奥に、原文のサイトと同じ作りで本文を出す。
// VS CodeとMermaidは左のナビゲーション、本文、右の「このページの内容」。GitHub Docsはパンくずリスト、左のナビゲーション、題名と導入文、本文と目次。
// GitHub Blogは分類、題名と導入文、日付と著者、本文と目次。GitHub Changelogの一覧も、ここで作る。
// 原文への道、訳したモデルの切り替え、帰属表示のような、このサイトのものは枠(上の帯と台座)に置き、穴の中には置かない。
import { Schema } from "effect"
import { HtmlHead } from "effect/ui/html"
import { Head, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import type { RenderedMarkdown } from "../src/entrypoints/site/markdown.ts"
import { CHANGELOG_DIRECTORY, type Article, type SiteChangelogMonth as ChangelogMonth } from "../src/entrypoints/site/pages.ts"
import { ArticleChrome, icon, islandSlot, Seal, SITE_NAME } from "./chrome.ts"
import { hastView, octiconView } from "./hast.ts"
import { hrefOf, NavList } from "./nav.ts"
import { BLOG_HOME, BlogHeader, ClaudeHeader, GithubHeader, MermaidHeader, VscodeHeader } from "./origin-header.ts"

type Variant = Article["variants"][number]

type BlogMeta = NonNullable<Article["blog"]>

// 訳した原文のコミットか更新日。分からなければ「不明」。
const versionView = <M>(h: Html.H<M>, { attribution: { version } }: Variant) =>
  version.text === undefined ? "不明" : version.url === undefined ? version.text : h.a.attr("href", version.url).children(version.text)

// 原著者とライセンス。ライセンスの無い原文(GitHub Blog)は、著作権者だけを出す。
const rightsText = <M>(h: Html.H<M>, { attribution: { rights } }: Variant) =>
  rights.license === undefined
    ? [`原文の著作権は${rights.author}にあります。`]
    : ["原著者は", rights.author, "、ライセンスは", h.a.attr("href", rights.license.url).children(rights.license.name), "です。"]

// 帰属表示。訳したページの最後に、このサイトの注記として訳ごとに出す。見せるのは表示中の訳のものだけで、切り替えは島(ModelSwitch)が行う。
const Attributions = <M>(h: Html.H<M>, article: Article) =>
  h.footer
    .class("attribution-block")
    .attr("data-pagefind-ignore", "all")
    .children(
      Seal(h),
      h.div.children(
        article.variants.map((variant, index) => {
          const { attribution } = variant

          return h.div
            .class("attribution")
            .attr("data-model", variant.model)
            .attr("hidden", index > 0 ? "" : undefined)
            .children(
              h.p.children(
                "このページは、",
                h.a.attr("href", attribution.url).children(attribution.url),
                " を日本語に機械翻訳したものです。",
                ...rightsText(h, variant)
              ),
              h.p.children(`翻訳: ${attribution.model}、${attribution.date}。${attribution.version.label}: `, versionView(h, variant), "。")
            )
        }),
        h.p.children(`「${SITE_NAME}」は非公式のサイトです。原文のサイトの運営者とは関係ありません。`)
      )
    )

const rightsFacts = <M>(h: Html.H<M>, { attribution: { rights } }: Variant) =>
  rights.license === undefined
    ? [h.div.children(h.dt.children("原文の著作権者"), h.dd.children(rights.author))]
    : [
        h.div.children(h.dt.children("原著者"), h.dd.children(rights.author)),
        h.div.children(h.dt.children("ライセンス"), h.dd.children(h.a.attr("href", rights.license.url).children(rights.license.name)))
      ]

// 上の帯の「非公式の機械翻訳」を押すと開く説明。原文への道と、訳したモデルの切り替えもここに置く。
const About = <M>(h: Html.H<M>, article: Article) => [
  h.h2.children("この訳について"),
  h.p.children(
    `${article.source}のページを機械翻訳した、非公式の日本語訳です。原文のサイトの運営者とは関係ありません。誤りがありうるので、正確な内容は原文を確認してください。`
  ),
  // 狭い画面の帯では、原文のURLを途中で省く。全文はここで読める。
  h.p.class("about-url").children(article.url),
  h.div
    .class("actions")
    .children(h.a.class("button button-primary").attr("href", article.url).children("原文(英語)を開く", icon(h, "external"))),
  article.variants.length > 1 ? islandSlot(h, "model-switch") : null,
  ...article.variants.map((variant, index) =>
    h.dl
      .class("facts")
      .attr("data-model", variant.model)
      .attr("hidden", index > 0 ? "" : undefined)
      .children(
        h.div.children(h.dt.children("翻訳したモデル"), h.dd.children(variant.attribution.model)),
        h.div.children(h.dt.children("翻訳した日"), h.dd.children(variant.attribution.date)),
        h.div.children(h.dt.children(variant.attribution.version.label), h.dd.children(versionView(h, variant))),
        ...rightsFacts(h, variant)
      )
  )
]

// モデルごとの訳。既定以外は隠し、検索の索引にも入れない。切り替えは島(ModelSwitch)が行う。
const Variants = <M>(h: Html.H<M>, article: Article) =>
  article.variants.map((variant, index) =>
    h.div
      .class("variant markdown-body")
      .attr("data-model", variant.model)
      .attr("data-pagefind-ignore", index > 0 ? "all" : undefined)
      .attr("hidden", index > 0 ? "" : undefined)
      .children(
        hastView(h, variant.rendered.tree.children, {
          stashIds: index > 0,
          flavor: article.flavor,
          prefix: `v${index}`,
          icons: variant.rendered.icons
        })
      )
  )

/** 本文の周りに出す短い文。既定の訳の本文と同じ部品で描く。 */
const snippetView = <M>(h: Html.H<M>, article: Article, rendered: RenderedMarkdown, prefix: string) =>
  hastView(h, rendered.tree.children, { stashIds: false, flavor: article.flavor, prefix, icons: rendered.icons })

// 題名の下の導入文。
const Lead = <M>(h: Html.H<M>, article: Article) =>
  article.snippets.lead === undefined
    ? null
    : h.div
        .class("lead")
        .attr("data-testid", "lead")
        .children(snippetView(h, article, article.snippets.lead, "lead"))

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

// 狭い画面で、左のナビゲーションを開くボタン。原文のサイトと同じく、本文の上に置く。JavaScriptを使わず、HTMLの`popover`で開く。
const SIDE_NAV = "side-nav"

const NavOpener = <M>(h: Html.H<M>, label: string) =>
  h.button
    .class("nav-opener")
    .attr("type", "button")
    .attr("popovertarget", SIDE_NAV)
    .attr("data-pagefind-ignore", "all")
    .children(h.span.class("nav-opener-icon").attr("aria-hidden", "true"), label)

const SideNav = <M, C extends View.Children<M, never>>(h: Html.H<M>, children: C) =>
  h.aside.class("side-nav").attr("id", SIDE_NAV).attr("popover", "").attr("data-pagefind-ignore", "all").children(children)

// 原文のサイトと同じく、リリースノートの題名の下に日付とエディション、ダウンロードの一覧を出す。文言、リンク、aria-labelは原文のまま。
// `target`がURLなら、版によらないそのURLへのリンク(Linuxで使うArmの説明)。
interface Download {
  readonly label: string
  readonly target: string
  /** 原文のサイトのaria-labelの、版の後ろ。 */
  readonly describe: string
}

const DOWNLOADS: ReadonlyArray<{ readonly platform: string; readonly links: ReadonlyArray<Download> }> = [
  {
    platform: "Windows",
    links: [
      { label: "x64", target: "win32-x64-user", describe: "for 64-bit Windows" },
      { label: "Arm64", target: "win32-arm64-user", describe: "for Arm64 Windows" }
    ]
  },
  {
    platform: "macOS",
    links: [
      { label: "Universal", target: "darwin-universal-dmg", describe: "Universal for macOS" },
      { label: "Intel", target: "darwin-x64-dmg", describe: "for macOS on Intel" },
      { label: "Apple silicon", target: "darwin-arm64-dmg", describe: "for macOS on Apple silicon" }
    ]
  },
  {
    platform: "Linux",
    links: [
      { label: ".deb", target: "linux-deb-x64", describe: "for 64-bit Linux as a deb package" },
      { label: ".rpm", target: "linux-rpm-x64", describe: "for 64-bit Linux as an rpm package" },
      { label: ".tar.gz", target: "linux-x64", describe: "for 64-bit Linux as a tarball" },
      {
        label: "Arm instructions",
        target: "https://code.visualstudio.com/docs/supporting/faq#_previous-release-versions",
        describe: "Linux Arm download instructions"
      },
      { label: "Snap", target: "linux-snap-x64", describe: "for 64-bit Linux as a Snap package" }
    ]
  }
]

const downloadLink = <M>(h: Html.H<M>, version: string, { label, target, describe }: Download) =>
  target.startsWith("https://")
    ? h.a.attr("href", target).attr("aria-label", `View ${describe} for VS Code ${version}`).children(label)
    : h.a
        .attr("href", `https://update.code.visualstudio.com/${version}/${target}/stable`)
        .attr("aria-label", `Download VS Code ${version} ${describe}`)
        .children(label)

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
          .attr("aria-labelledby", "release-downloads-heading")
          .attr("data-pagefind-ignore", "all")
          .children(
            h.summary.children(h.h2.attr("id", "release-downloads-heading").children(`Downloads for ${version}`)),
            h.dl.children(
              DOWNLOADS.map(({ platform, links }) =>
                h.div
                  .class("release-downloads-platform")
                  .children(h.dt.children(platform), h.dd.children(links.map((link) => downloadLink(h, version, link))))
              )
            )
          )
  ]
}

const Approved = <M>(h: Html.H<M>, article: Article) =>
  article.approved === undefined ? null : h.div.class("body-footer").children(article.approved)

// 本文。Pagefindが索引にするのは、この中だけ。
const Content = <M, C extends View.Children<M, never>>(h: Html.H<M>, children: C) =>
  h.main.class("content").attr("id", "main").children(h.article.attr("data-pagefind-body", "").children(children))

// VS Code、Mermaid(VitePress)、Claudeのドキュメントは、どれも左のナビゲーション、本文、右の「このページの内容」の3列。
// 見た目はCSSで分ける。Claudeのドキュメントだけは、原文のサイトと同じく題名の下に導入文を出す。
const sidebarView = <M>(h: Html.H<M>, article: Article) =>
  h.div.class(`layout layout-${article.flavor}`).children(
    NavOpener(h, article.nav.title),
    SideNav(h, [
      h.nav
        .attr("aria-label", "トピック")
        .children(h.h2.class("side-nav-title").children(article.nav.title), NavList(h, article.nav, article.id, article.trail))
    ]),
    Content(h, [
      h.h1.children(article.title),
      article.flavor === "claude" ? Lead(h, article) : null,
      ...(ReleaseInfo(h, article) ?? []),
      ...Variants(h, article),
      Approved(h, article)
    ]),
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
          const current = item.page === article.id
          // 原文のサイトと同じく、今のページは短い題名(shortTitle)で出す。
          const title = current ? (article.shortTitle ?? item.title) : item.title

          return h.li.children(
            href === undefined || current
              ? h.span.attr("aria-current", current ? "page" : undefined).children(title)
              : h.a.attr("href", href).children(title)
          )
        })
      )
    )
}

// GitHub Docsの「Who can use this feature?」。原文のサイトと同じく、導入文の下に使える人と製品を囲んで出す。
const PermissionsCallout = <M>(h: Html.H<M>, article: Article) => {
  const { permissions, product } = article.snippets
  const icons: RenderedMarkdown["icons"] = article.variants[0]?.rendered.icons ?? new Map()

  const statement = (className: string, octicon: string, rendered: RenderedMarkdown | undefined) =>
    rendered === undefined
      ? null
      : h.div
          .class(className)
          .attr("data-testid", className)
          .children(octiconView(h, icons.get(octicon), octicon, ""), h.div.children(snippetView(h, article, rendered, className)))

  return permissions === undefined && product === undefined
    ? null
    : h.div
        .class("permissions-callout")
        .attr("data-testid", "permissions-callout")
        .children(
          h.h2.children("この機能を使用できるユーザー"),
          statement("permissions-statement", "person", permissions),
          statement("product-statement", "briefcase", product)
        )
}

// GitHub Docsのプラットフォームとツールの切り替え。本文にあるものだけを、原文のサイトと同じく本文の上に並べる。
const Pickers = <M>(h: Html.H<M>, article: Article) =>
  (article.variants[0]?.rendered.pickers ?? []).map((picker) =>
    islandSlot(h, "picker", {
      scope: picker.scope,
      choices: picker.choices,
      defaultValue: picker.scope === "platform" ? article.defaults.platform : article.defaults.tool
    })
  )

// GitHub Docsのカテゴリのページの、下のページの一覧。原文のサイトと同じく、本文の後ろに題名のリンクと導入文を並べる。
const ChildPages = <M>(h: Html.H<M>, article: Article) =>
  article.snippets.children === undefined
    ? null
    : h.div
        .class("table-of-contents")
        .attr("data-testid", "table-of-contents")
        .children(snippetView(h, article, article.snippets.children, "children"))

const githubView = <M>(h: Html.H<M>, article: Article) => {
  const navTitleHref = article.nav.page === undefined ? undefined : `/${article.nav.page}/`

  return h.div.class("layout layout-github").children(
    h.div.class("crumbs-row").children(NavOpener(h, article.nav.title), Breadcrumbs(h, article)),
    SideNav(h, [
      h.nav
        .attr("aria-label", "製品のナビゲーション")
        .children(
          h.h2
            .class("side-nav-title")
            .children(navTitleHref === undefined ? article.nav.title : h.a.attr("href", navTitleHref).children(article.nav.title)),
          NavList(h, article.nav, article.id, article.trail)
        )
    ]),
    Content(h, [
      h.div
        .class("article-head")
        .children(h.h1.children(article.title), Lead(h, article), PermissionsCallout(h, article), Pickers(h, article)),
      h.div.class("article-grid").children(
        h.div
          .class("article-toc")
          .attr("data-pagefind-ignore", "all")
          .children(Toc(h, article, "この記事の内容", "toc")),
        h.div.class("article-body").children(Variants(h, article), ChildPages(h, article))
      )
    ])
  )
}

// GitHub Blogの記事の上のパンくずリスト。分類は記事のURLの1つ目と2つ目の階層で、原文のサイトの分類のページへつなぐ。
// 変更履歴の記事は、このサイトの変更履歴の一覧へつなぐ。
const BlogCrumbs = <M>(h: Html.H<M>, article: Article, blog: BlogMeta) => {
  const [first = "", second = ""] = new URL(article.url).pathname.split("/").filter((part) => part !== "")

  const crumbs = blog.changelog
    ? [{ title: "Changelog", href: `/${CHANGELOG_DIRECTORY}/` }]
    : [
        ...(blog.category === undefined ? [] : [{ title: blog.category, href: `${BLOG_HOME}${first}/` }]),
        ...(blog.subcategory === undefined ? [] : [{ title: blog.subcategory, href: `${BLOG_HOME}${first}/${second}/` }])
      ]

  return crumbs.length === 0
    ? null
    : h.nav
        .class("blog-crumbs")
        .attr("aria-label", "パンくずリスト")
        .attr("data-pagefind-ignore", "all")
        .children(h.ol.children(crumbs.map((crumb) => h.li.children(h.a.attr("href", crumb.href).children(crumb.title)))))
}

// 公開した日と著者。変更履歴の記事は、種類(`Release`など)とラベルも出す。
const BlogByline = <M>(h: Html.H<M>, blog: BlogMeta) =>
  h.div
    .class("blog-byline")
    .attr("data-pagefind-ignore", "all")
    .children(
      blog.changeType === undefined ? null : h.span.class("blog-change-type").children(blog.changeType),
      blog.published === undefined ? null : h.span.class("blog-date").children(blog.published),
      blog.authors.length === 0 ? null : h.span.class("blog-authors").children(blog.authors.join(", ")),
      blog.labels.length === 0 ? null : h.ul.class("blog-labels").children(blog.labels.map((label) => h.li.children(label)))
    )

// GitHub Blogの記事。分類、題名、導入文、日付と著者を上に並べ、本文の横に目次を置く。
const blogView = <M>(h: Html.H<M>, article: Article) =>
  h.div.class("layout layout-blog").children(
    Content(h, [
      h.div
        .class("article-head")
        .children(
          article.blog === undefined ? null : BlogCrumbs(h, article, article.blog),
          h.h1.children(article.title),
          Lead(h, article),
          article.blog === undefined ? null : BlogByline(h, article.blog)
        ),
      h.div.class("article-grid").children(
        h.div.class("article-body").children(Variants(h, article)),
        h.aside
          .class("article-toc")
          .attr("data-pagefind-ignore", "all")
          .children(Toc(h, article, "この記事の内容", "toc"))
      )
    ])
  )

// 原文のサイトのヘッダーと、穴の中の作り。
const originOf = <M>(h: Html.H<M>, article: Article) => {
  if (article.flavor === "github") {
    return [GithubHeader(h), githubView(h, article)]
  }

  if (article.flavor === "blog") {
    return [BlogHeader(h), blogView(h, article)]
  }

  if (article.flavor === "claude") {
    return [ClaudeHeader(h, { label: article.source, home: article.home }), sidebarView(h, article)]
  }

  return [article.flavor === "mermaid" ? MermaidHeader(h) : VscodeHeader(h), sidebarView(h, article)]
}

// サーバーでだけ描画する画面。ブラウザでは島だけを動かす。
const ServerPage = Html.component({ name: "ArticlePage", model: Schema.Struct({}), message: Schema.Never })

// 題名と説明。説明が無ければmetaを出さない。
const headOf = (title: string, description: string | undefined) => [
  Head.title(`${title} | ${SITE_NAME}`),
  HtmlHead.lang("ja"),
  ...(description === undefined ? [] : [HtmlHead.meta({ name: "description", content: description })])
]

/** 1ページの画面を作る。サーバーでだけ描画し、ブラウザでは島だけを動かす。 */
export const articlePage = (article: Article) =>
  ServerPage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(article.title, article.description),
    view: (h) =>
      h.div.class("page page-article").children(
        ArticleChrome(h, { url: article.url }, About(h, article)),
        h.div
          .class(`sheet well well-${article.flavor}`)
          .attr("id", "sheet")
          .children(...originOf(h, article), Attributions(h, article))
      )
  })

// GitHub Changelogの一覧(原文の https://blog.github.com/changelog/)。原文の一覧のJSONは無いので、訳した記事だけを、
// 原文の一覧と同じく月ごとに新しい順に並べ、日付、種類、題名、ラベルを出す。
const CHANGELOG_URL = `${BLOG_HOME}changelog/`

const ChangelogAbout = <M>(h: Html.H<M>) => [
  h.h2.children("この訳について"),
  h.p.children(
    "GitHub Blogの変更履歴(Changelog)の記事のうち、日本語に機械翻訳したものを並べた、非公式の一覧です。原文のサイトの運営者とは関係ありません。新しい記事は自動で訳して加えます。まだ訳していない記事は、原文の一覧で読めます。"
  ),
  h.p.class("about-url").children(CHANGELOG_URL),
  h.div
    .class("actions")
    .children(h.a.class("button button-primary").attr("href", CHANGELOG_URL).children("原文(英語)を開く", icon(h, "external")))
]

const ChangelogEntries = <M>(h: Html.H<M>, month: ChangelogMonth) =>
  h.ol
    .class("changelog-entries")
    .children(
      month.entries.map(({ entry, day }) =>
        h.li
          .class("changelog-entry")
          .children(
            h.p
              .class("changelog-meta")
              .children(
                h.span.class("blog-date").children(day),
                entry.changeType === undefined ? null : h.span.class("blog-change-type").children(entry.changeType)
              ),
            h.h3.children(h.a.attr("href", `/${entry.id}/`).children(entry.title)),
            entry.labels.length === 0 ? null : h.ul.class("blog-labels").children(entry.labels.map((label) => h.li.children(label)))
          )
      )
    )

const ChangelogAttribution = <M>(h: Html.H<M>) =>
  h.footer
    .class("attribution-block")
    .children(
      Seal(h),
      h.div.children(
        h.div
          .class("attribution")
          .children(
            h.p.children(
              "この一覧は、",
              h.a.attr("href", CHANGELOG_URL).children(CHANGELOG_URL),
              " の記事のうち、日本語に機械翻訳したものの題名を並べたものです。原文の著作権はGitHub, Inc.にあります。"
            )
          ),
        h.p.children(`「${SITE_NAME}」は非公式のサイトです。原文のサイトの運営者とは関係ありません。`)
      )
    )

/** GitHub Changelogの一覧の画面を作る。 */
export const changelogPage = (months: ReadonlyArray<ChangelogMonth>) =>
  ServerPage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf("Changelog", "GitHub Changelogの記事のうち、日本語訳があるものの一覧です。"),
    view: (h) =>
      h.div.class("page page-article").children(
        ArticleChrome(h, { url: CHANGELOG_URL }, ChangelogAbout(h)),
        h.div
          .class("sheet well well-blog")
          .attr("id", "sheet")
          .children(
            BlogHeader(h),
            h.div.class("layout layout-blog layout-changelog").children(
              h.main
                .class("content")
                .attr("id", "main")
                .children(
                  h.div.class("article-head").children(h.h1.children("Changelog")),
                  months.length === 0
                    ? h.p.class("changelog-empty").children("訳した記事は、まだありません。")
                    : months.map((month) =>
                        h.section.class("changelog-month").children(h.h2.children(month.name), ChangelogEntries(h, month))
                      )
                )
            ),
            ChangelogAttribution(h)
          )
      )
  })

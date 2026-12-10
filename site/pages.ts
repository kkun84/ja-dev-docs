// トップと一覧の画面。どちらも最上位のヘッダーの下に、1段の本文を出す。
import { Schema } from "effect"
import { Head, type View } from "effect/ui"
import { Html, HtmlHead } from "effect/ui/html"
import type { usageOf } from "../src/entrypoints/site/pages.ts"
import { islandSlot, SITE_NAME, SiteFooter, SiteHeader } from "./chrome.ts"

const simplePage = <M, C extends View.Children<M, never>>(h: Html.H<M>, children: C) =>
  h.div.class("page page-simple").children(SiteHeader(h), h.main.class("simple").attr("id", "main").children(children), SiteFooter(h))

const headOf = (title: string, description: string) => [
  Head.title(title),
  HtmlHead.lang("ja"),
  HtmlHead.meta({ name: "description", content: description })
]

const SitePage = Html.component({ name: "SitePage", model: Schema.Struct({}), message: Schema.Never })

/** トップの画面。サイトの説明と開き方。 */
export const homePage = (usage: ReturnType<typeof usageOf>) =>
  SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(`${SITE_NAME}(非公式)`, "VS CodeとGitHubの公式ドキュメントを、読みたいページから機械翻訳して読めるサイトです。"),
    view: (h) =>
      simplePage(h, [
        h.h1.children(`${SITE_NAME}(非公式)`),
        h.p.children(
          "VS CodeとGitHubの公式ドキュメントを、日本語で読むためのサイトです。読みたいページのURLの前に、このサイトのURLを付けると開けます。まだ訳が無いページは、その場で翻訳をリクエストできます。"
        ),
        h.h2.attr("id", "usage").children("開き方"),
        h.ol.children(
          h.li.children(
            h.strong.children("URLの前に付ける"),
            ": ",
            h.code.children(`${usage.host}/`),
            " を原文のURLの前に付けます。例: ",
            h.a
              .attr("href", `${usage.site}/code.visualstudio.com/docs/agents/overview`)
              .children(h.code.children(`${usage.host}/code.visualstudio.com/docs/agents/overview`)),
            "(",
            h.code.children("https://"),
            " は付けても付けなくても開けます)"
          ),
          h.li.children(
            h.strong.children("Chromeのアドレスバーから"),
            ": 設定の「検索エンジン」→「サイト内検索」で追加し、URLを ",
            h.code.children(`${usage.site}/%s`),
            "、ショートカットを ",
            h.code.children("ja"),
            " にします。アドレスバーに ",
            h.code.children("ja"),
            "、スペース、原文のURLの順に入れると開けます。"
          ),
          h.li.children(
            h.strong.children("ブックマークレット"),
            ": 次のリンクをブックマークバーにドラッグします。原文のページで押すと、そのページの日本語訳を開きます。",
            h.a.attr("href", usage.bookmarklet).children("日本語訳を開く")
          )
        ),
        h.h2.children("対象のサイト"),
        h.ul.children(
          h.li.children(h.a.attr("href", "https://code.visualstudio.com/docs").children("Visual Studio Code Docs")),
          h.li.children(h.a.attr("href", "https://docs.github.com/en").children("GitHub Docs"))
        ),
        h.h2.children("このサイトについて"),
        h.ul.children(
          h.li.children("訳はすべて機械翻訳です。誤りがありうるので、正確な内容は原文で確認してください。"),
          h.li.children("GitHubおよびMicrosoftとは関係のない、非公式のサイトです。"),
          h.li.children(
            "原文のライセンスは、GitHub DocsがCC BY 4.0、VS CodeのドキュメントがCC BY 3.0 USです。各ページの末尾に原文と翻訳の情報を載せています。"
          )
        )
      ])
  })

/** 一覧の1項目。 */
export interface ListedPage {
  readonly id: string
  readonly title: string
}

/** 訳したページの一覧の画面。 */
export const listPage = (hosts: ReadonlyArray<{ readonly label: string; readonly pages: ReadonlyArray<ListedPage> }>) =>
  SitePage.make({
    init: () => ({}),
    update: ($) => $.model,
    head: () => headOf(`訳したページの一覧 | ${SITE_NAME}`, "日本語訳があるページの一覧です。"),
    view: (h) =>
      simplePage(h, [
        h.h1.children("訳したページの一覧"),
        ...hosts.flatMap((host) => [
          h.h2.children(host.label),
          h.ul.children(host.pages.map((page) => h.li.children(h.a.attr("href", `/${page.id}/`).children(page.title))))
        ])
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
    head: () => [
      ...headOf(`まだ日本語訳がありません | ${SITE_NAME}(非公式)`, "このページの日本語訳は、まだありません。"),
      HtmlHead.meta({ name: "robots", content: "noindex" })
    ],
    view: (h) => simplePage(h, [h.h1.children("まだ日本語訳がありません"), islandSlot(h, "request")])
  })

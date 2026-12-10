// すべての画面に共通の部品。最上位のヘッダーは、どのページでも同じものを出す。
import type { Html } from "effect/ui/html"

export const SITE_NAME = "開発者ドキュメント日本語訳"

/**
 * 島(ブラウザで動かす部品)を置く場所。ビルドのときに、島をサーバーで描画した結果を差し込む。
 * 本文の中の島は、ページに複数あるので、島に渡す値を`props`で持たせる。段落の中に置く島は`span`にする。
 */
export const islandSlot = <M>(h: Html.H<M>, name: string, props?: unknown, inline = false) =>
  (inline ? h.span : h.div)
    .class(`island island-${name}`)
    .attr("data-island", name)
    .attr("data-island-props", props === undefined ? undefined : JSON.stringify(props))

/** 最上位のヘッダー。サイトの名前、一覧への道、検索。 */
export const SiteHeader = <M>(h: Html.H<M>) =>
  h.header
    .class("site-header")
    .children(
      h.a.class("site-brand").attr("href", "/").children(SITE_NAME, h.span.class("site-badge").children("非公式")),
      h.nav
        .class("site-links")
        .attr("aria-label", "サイト")
        .children(h.a.attr("href", "/list/").children("訳したページ"), h.a.attr("href", "/#usage").children("開き方")),
      islandSlot(h, "search")
    )

/** 最下部。原文との関係を断る。 */
export const SiteFooter = <M>(h: Html.H<M>) =>
  h.footer
    .class("site-footer")
    .children(
      h.p.children(
        "VS CodeとGitHubの公式ドキュメントの非公式の機械翻訳です。MicrosoftおよびGitHubとは関係ありません。正確な内容は原文を確認してください。"
      )
    )

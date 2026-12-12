// 左側のナビゲーション。原文のサイトと同じ並びで、今のページまでの節を開いておく。
import type { View } from "effect/ui"
import type { Html } from "effect/ui/html"
import type { SiteNavItem as NavItem, SiteNavTree as NavTree } from "../src/entrypoints/site/pages.ts"

/** 項目のリンク先。訳が無いページも、このサイトのURLにする。開くと翻訳をリクエストする画面になる。 */
export const hrefOf = (item: { readonly page: string | undefined; readonly url: string | undefined }): string | undefined =>
  item.page === undefined ? item.url : `/${item.page}/`

const itemView = <M>(h: Html.H<M>, item: NavItem, current: string, trail: ReadonlySet<NavItem>): View.Children<M, never> => {
  const href = hrefOf(item)

  const link =
    href === undefined
      ? h.span.class("nav-heading").children(item.title)
      : h.a
          .attr("href", href)
          .attr("aria-current", item.page === current ? "page" : undefined)
          .class(item.page === current ? "nav-current" : undefined)
          .children(item.title)

  if (item.children.length === 0) {
    return [h.li.children(link)]
  }

  const children = h.ul.children(item.children.flatMap((child) => itemView(h, child, current, trail)))
  const open = trail.has(item) ? "" : undefined

  // リンクを開閉のボタン(summary)の中に入れると、操作できる要素が入れ子になり、支援技術で扱えなくなる。
  // リンクがある項目は、リンクを外に出し、開閉は右端の印だけにする。
  return href === undefined
    ? [h.li.children(h.details.attr("open", open).children(h.summary.children(link), children))]
    : [
        h.li
          .class("nav-group")
          .children(
            link,
            h.details.attr("open", open).children(h.summary.class("nav-toggle").attr("aria-label", `${item.title}の項目`), children)
          )
      ]
}

/** ナビゲーションの項目の並び。 */
export const NavList = <M>(h: Html.H<M>, tree: NavTree, current: string, trail: ReadonlyArray<NavItem>) =>
  h.ul.class("nav-list").children(tree.items.flatMap((item) => itemView(h, item, current, new Set(trail))))

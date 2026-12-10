// サイトの画面(site/)から使う、訳文の読み方。画面には表示だけを書き、計算はここを通してsrc/coreに任せる。
import { Effect, Schema } from "effect"
import { fallbackNav, localizeNav, navFor, NavTreeSchema, pathTo, type NavItem, type NavTree } from "../../core/nav.ts"

import { modelLabel } from "../../core/model.ts"
import type { TranslationRecord } from "../../core/record.ts"
import {
  bookmarklet,
  groupPages,
  hostLabel,
  hostOf,
  licenseOf,
  sourceFileUrl,
  type License,
  type Page,
  type Release
} from "../../core/site.ts"
import { loadTranslations } from "../../services/site.ts"
import { TranslationStore } from "../../services/ports.ts"
import { storeLayer } from "../node/runtime.ts"

export { REQUEST_PAGE_DIRECTORY } from "../../core/request-page.ts"
import { renderMarkdown, type RenderedMarkdown } from "./markdown.ts"

/** ナビゲーションの1項目。 */
export type SiteNavItem = NavItem
/** 1つのナビゲーション。 */
export type SiteNavTree = NavTree

/** 1ページの、モデルごとの訳の1つのデータ。 */
export interface VariantData {
  /** ページの場所。 */
  readonly page: string
  readonly title: string
  readonly description: string | undefined
  readonly release: Release | undefined
  readonly approved: string | undefined
  readonly record: TranslationRecord
}

/** 1ページの、モデルごとの訳の1つ。 */
export interface Variant {
  readonly data: VariantData
  readonly rendered: RenderedMarkdown
}

export type SitePage = Page<Variant>

/** サイトに載せるもの。 */
export interface Site {
  readonly pages: ReadonlyArray<SitePage>
  /** 原文のサイトのナビゲーション。訳があるページは訳の題名にしてある。 */
  readonly navs: ReadonlyArray<NavTree>
}

const readSite = Effect.gen(function* () {
  const translations = yield* loadTranslations()
  const translated = new Set(translations.map((translation) => translation.page))
  const variants = yield* Effect.forEach(translations, ({ page, record, origin, display }) =>
    Effect.promise(() =>
      renderMarkdown(display.markdown, { origin: { page: origin, file: record.file }, originalHeadings: display.headings, translated })
    ).pipe(
      Effect.map((rendered): Variant => ({
        data: {
          page,
          title: display.title ?? page,
          description: display.description,
          release: display.release,
          approved: display.approved,
          record
        },
        rendered
      }))
    )
  )
  const pages = groupPages(variants, (variant) => variant.data)
  const titles = new Map(pages.map((page) => [page.id, page.primary.data.title]))
  const navs = yield* Effect.forEach(yield* (yield* TranslationStore).navs, (json) =>
    Schema.decodeEffect(Schema.fromJsonString(NavTreeSchema))(json)
  )
  const site: Site = { pages, navs: navs.map((nav) => localizeNav(nav, titles)) }
  return site
}).pipe(Effect.withSpan("readSite"))

/** 保存してある訳文とナビゲーションを読み、訳文を描画して、ページごとにまとめる。 */
export const loadSite = readSite.pipe(Effect.provide(storeLayer))

/** 場所の順に並べた、原文のサイトごとのページの一覧。 */
export const pagesByHost = (
  pages: ReadonlyArray<SitePage>
): ReadonlyArray<{ readonly label: string; readonly pages: ReadonlyArray<SitePage> }> =>
  [
    ...Map.groupBy(
      pages.toSorted((left, right) => left.id.localeCompare(right.id)),
      (page) => hostOf(page.id)
    )
  ].map(([host, grouped]) => ({
    label: hostLabel(host),
    pages: grouped
  }))

/** ページの左側のナビゲーション。原文のナビゲーションに載っていなければ、同じ節の訳したページを並べる。 */
const navOf = (site: Site, page: string): NavTree =>
  navFor(site.navs, page) ??
  fallbackNav(
    site.pages.map((each) => ({ id: each.id, title: each.primary.data.title })),
    page
  )

/** ナビゲーションの中の、ページまでの項目の並び。 */
const trailOf = (nav: NavTree, page: string): ReadonlyArray<NavItem> => pathTo(nav.items, page)

/** 帰属表示に出す内容。 */
export interface Attribution {
  readonly url: string
  readonly license: License
  readonly model: string
  /** 訳した日。 */
  readonly date: string
  readonly commit: { readonly short: string; readonly url: string } | undefined
}

const SHORT_COMMIT_LENGTH = 7
const DATE_LENGTH = 10

const attributionOf = ({ record }: VariantData): Attribution => {
  const url = sourceFileUrl(record)
  return {
    url: record.url,
    license: licenseOf(record.url),
    model: modelLabel(record.model),
    date: record.translatedAt.slice(0, DATE_LENGTH),
    commit: record.commit === undefined || url === undefined ? undefined : { short: record.commit.slice(0, SHORT_COMMIT_LENGTH), url }
  }
}

/** 開き方の説明に出す、サイトのURLから作る値。 */
export const usageOf = (origin: string): { readonly site: string; readonly host: string; readonly bookmarklet: string } => {
  const site = origin.replace(/\/$/, "")
  return { site, host: new URL(site).host, bookmarklet: bookmarklet(site) }
}

/** 原文のサイトの種類。画面の作りを原文のサイトに合わせて変える。 */
export type Flavor = "vscode" | "github"

/** 1ページの画面に要るもの。 */
export interface Article {
  readonly id: string
  readonly flavor: Flavor
  readonly title: string
  readonly description: string | undefined
  /** VS Codeのリリースノートの版の情報。 */
  readonly release: Release | undefined
  /** VS Codeの文書の、本文の最後に出す日付。 */
  readonly approved: string | undefined
  /** 原文のURL。 */
  readonly url: string
  readonly nav: NavTree
  /** ナビゲーションの中の、このページまでの項目。 */
  readonly trail: ReadonlyArray<NavItem>
  /** 既定の訳を先頭にした、モデルごとの訳。 */
  readonly variants: ReadonlyArray<{
    readonly model: string
    readonly label: string
    readonly rendered: RenderedMarkdown
    readonly attribution: Attribution
  }>
}

/** 1ページの画面に要るものを集める。 */
export const articleOf = (site: Site, page: SitePage): Article => {
  const nav = navOf(site, page.id)
  const { data } = page.primary
  return {
    id: page.id,
    flavor: hostOf(page.id) === "docs.github.com" ? "github" : "vscode",
    title: data.title,
    description: data.description,
    release: data.release,
    approved: data.approved,
    url: data.record.url,
    nav,
    trail: trailOf(nav, page.id),
    variants: page.variants.map((variant) => ({
      model: variant.data.record.model,
      label: modelLabel(variant.data.record.model),
      rendered: variant.rendered,
      attribution: attributionOf(variant.data)
    }))
  }
}

// サイトの画面(site/)から使う、訳文の読み方。画面には表示だけを書き、計算はここを通してsrc/coreに任せる。
import { Effect, Schema } from "effect"
import { fallbackNav, localizeNav, navFor, NavTreeSchema, pathTo, type NavItem, type NavTree } from "../../core/nav.ts"
import { childPagesMarkdown, releaseMinor, releaseNotesNav } from "../../core/presentation.ts"

import { modelLabel } from "../../core/model.ts"
import type { TranslationRecord } from "../../core/record.ts"
import {
  bookmarklet,
  catalogOf,
  CHANGELOG_LIST,
  changelogMonths,
  groupPages,
  hostLabel,
  hostOf,
  recentOf,
  rightsOf,
  SOURCE_SITES,
  sourceFileUrl,
  type CatalogEntry,
  type ChangelogMonth,
  type BlogMeta,
  type CatalogHost,
  type Page,
  type Release,
  type Rights
} from "../../core/site.ts"
import { loadTranslations } from "../../services/site.ts"
import { TranslationStore } from "../../services/ports.ts"
import { storeLayer } from "../node/runtime.ts"

export { NOT_FOUND_PAGE_DIRECTORY, REQUEST_PAGE_DIRECTORY } from "../../core/request-page.ts"

import { flavorOf, renderMarkdown, textOf, type Flavor, type RenderedMarkdown } from "./markdown.ts"

/** ナビゲーションの1項目。 */
export type SiteNavItem = NavItem

/** 1つのナビゲーション。 */
export type SiteNavTree = NavTree

/** 1ページの、モデルごとの訳の1つのデータ。 */
interface VariantData {
  /** ページの場所。 */
  readonly page: string
  readonly title: string
  readonly description: string | undefined
  readonly release: Release | undefined
  readonly approved: string | undefined
  readonly shortTitle: string | undefined
  readonly defaultPlatform: string | undefined
  readonly defaultTool: string | undefined
  readonly blog: BlogMeta | undefined
  readonly record: TranslationRecord
}

/** 本文の周りに出す、Markdownで書かれた短い文。 */
interface Snippets {
  /** 題名の下の導入文。 */
  readonly lead: RenderedMarkdown | undefined
  /** GitHub Docsの「Who can use this feature?」の、使える人と製品。 */
  readonly permissions: RenderedMarkdown | undefined
  readonly product: RenderedMarkdown | undefined
  /** GitHub Docsのカテゴリのページの、下のページの一覧。 */
  readonly children: RenderedMarkdown | undefined
}

/** 1ページの、モデルごとの訳の1つ。 */
interface Variant {
  readonly data: VariantData
  readonly rendered: RenderedMarkdown
  readonly snippets: Snippets
}

type SitePage = Page<Variant>

/** サイトに載せるもの。 */
interface Site {
  readonly pages: ReadonlyArray<SitePage>
  /** 原文のサイトのナビゲーション。訳があるページは訳の題名にしてある。 */
  readonly navs: ReadonlyArray<NavTree>
}

const readSite = Effect.gen(function* () {
  const translations = yield* loadTranslations()
  const translated = new Set(translations.map((translation) => translation.page))

  const variants = yield* Effect.forEach(translations, ({ page, record, origin, display }) => {
    const render = (markdown: string, originalHeadings: ReadonlyArray<string>) =>
      renderMarkdown(markdown, { origin: { page: origin, file: record.file }, originalHeadings, translated })

    // 無い文は描画せず、`Promise.all`が`undefined`のまま返す。
    const snippet = (markdown: string | undefined) => (markdown === undefined ? undefined : render(markdown, []))

    return Effect.promise(() =>
      Promise.all([
        render(display.markdown, display.headings),
        snippet(display.description),
        snippet(display.permissions),
        snippet(display.product),
        snippet(display.children === undefined ? undefined : childPagesMarkdown(display.children))
      ])
    ).pipe(
      Effect.map(([rendered, lead, permissions, product, children]): Variant => ({
        data: {
          page,
          title: display.title ?? page,
          // 検索結果やmetaに出す説明は、Markdownの記号を除いた文字にする。
          description: lead === undefined ? undefined : textOf(lead.tree).trim(),
          release: display.release,
          approved: display.approved,
          shortTitle: display.shortTitle,
          defaultPlatform: display.defaultPlatform,
          defaultTool: display.defaultTool,
          blog: display.blog,
          record
        },
        rendered,
        snippets: { lead, permissions, product, children }
      }))
    )
  })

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

const entriesOf = (pages: ReadonlyArray<SitePage>): ReadonlyArray<CatalogEntry> =>
  pages.map((page) => ({ id: page.id, title: page.primary.data.title, translatedAt: page.primary.data.record.translatedAt }))

/** 原文のサイトごと、節ごとにまとめた、訳したページの一覧。 */
export const catalogFor = (pages: ReadonlyArray<SitePage>): ReadonlyArray<CatalogHost> => catalogOf(entriesOf(pages))

/** 最近訳したページ。新しい順に`limit`件。 */
export const recentFor = (pages: ReadonlyArray<SitePage>, limit: number): ReadonlyArray<CatalogEntry> => recentOf(entriesOf(pages), limit)

/** GitHub Changelogの一覧の画面を置くディレクトリ。 */
export const CHANGELOG_DIRECTORY: string = CHANGELOG_LIST

/** 訳したGitHub Changelogの記事を、原文の一覧と同じく月ごとに新しい順に並べる。 */
export const changelogFor = (pages: ReadonlyArray<SitePage>): ReadonlyArray<ChangelogMonth> =>
  changelogMonths(
    pages.flatMap(({ id, primary: { data } }) =>
      data.blog?.changelog === true
        ? [{ id, title: data.title, publishedAt: data.blog.publishedAt, changeType: data.blog.changeType, labels: data.blog.labels }]
        : []
    )
  )

/** GitHub Changelogの一覧の、月1つ分。 */
export type SiteChangelogMonth = ChangelogMonth

/** 対象の原文のサイト。 */
export const SITES = SOURCE_SITES

/** 一覧の1ページ。 */
export type SiteCatalogEntry = CatalogEntry

/** 一覧の、原文のサイト1つ分。 */
export type SiteCatalogHost = CatalogHost

/**
 * ページの左側のナビゲーション。VS Codeのリリースノートは、原文のサイトと同じく版の一覧にする。
 * 原文のナビゲーションに載っていなければ、同じ節の訳したページを並べる。
 */
const navOf = (site: Site, page: string): NavTree =>
  (releaseMinor(page) === undefined ? undefined : releaseNotesNav(site.pages.map((each) => each.id))) ??
  navFor(site.navs, page) ??
  fallbackNav(
    site.pages.map((each) => ({ id: each.id, title: each.primary.data.title })),
    page
  )

/** ナビゲーションの中の、ページまでの項目の並び。 */
const trailOf = (nav: NavTree, page: string): ReadonlyArray<NavItem> => pathTo(nav.items, page)

/**
 * 訳した原文の版。原文のリポジトリのサイトはコミット、記事のサイトは記事の更新日。
 * 更新日を出さないサイト(Claudeのドキュメント)は、原文を取得した日(訳した日)。
 */
interface SourceVersion {
  readonly label: "原文のコミット" | "原文の更新日" | "原文の取得日"
  /** 分からなければ`undefined`。 */
  readonly text: string | undefined
  readonly url: string | undefined
}

/** 帰属表示に出す内容。 */
interface Attribution {
  readonly url: string
  readonly rights: Rights
  readonly model: string
  /** 訳した日。 */
  readonly date: string
  readonly version: SourceVersion
}

const SHORT_COMMIT_LENGTH = 7
const DATE_LENGTH = 10

const versionOf = (record: TranslationRecord): SourceVersion => {
  if (record.modifiedAt !== undefined) {
    return { label: "原文の更新日", text: record.modifiedAt.slice(0, DATE_LENGTH), url: undefined }
  }

  if (record.repo === undefined) {
    return { label: "原文の取得日", text: record.translatedAt.slice(0, DATE_LENGTH), url: undefined }
  }

  const url = sourceFileUrl(record)

  return {
    label: "原文のコミット",
    text: url === undefined ? undefined : record.commit?.slice(0, SHORT_COMMIT_LENGTH),
    url
  }
}

const attributionOf = ({ record }: VariantData): Attribution => ({
  url: record.url,
  rights: rightsOf(record.url),
  model: modelLabel(record.model),
  date: record.translatedAt.slice(0, DATE_LENGTH),
  version: versionOf(record)
})

interface Usage {
  readonly site: string
  readonly host: string
  readonly bookmarklet: string
}

/** 開き方の説明に出す、サイトのURLから作る値。 */
export const usageOf = (origin: string): Usage => {
  const site = origin.replace(/\/$/, "")

  return { site, host: new URL(site).host, bookmarklet: bookmarklet(site) }
}

/** 1ページの画面に要るもの。 */
export interface Article {
  readonly id: string
  readonly flavor: Flavor
  /** 原文のサイトの名前。 */
  readonly source: string
  /** 原文のサイトの、文書の入口のURL。 */
  readonly home: string
  readonly title: string
  /** パンくずリストの最後に出す、短い題名。 */
  readonly shortTitle: string | undefined
  /** metaに出す説明。Markdownの記号を除いた文字。 */
  readonly description: string | undefined
  /** 題名の下の導入文と、GitHub Docsの「Who can use this feature?」。既定の訳のもの。 */
  readonly snippets: Snippets
  /** GitHub Docsのプラットフォームとツールの切り替えの既定。 */
  readonly defaults: { readonly platform: string | undefined; readonly tool: string | undefined }
  /** VS Codeのリリースノートの版の情報。 */
  readonly release: Release | undefined
  /** VS Codeの文書の、本文の最後に出す日付。 */
  readonly approved: string | undefined
  /** GitHub Blogの記事の、題名の周りに出す情報。 */
  readonly blog: BlogMeta | undefined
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
    flavor: flavorOf(hostOf(page.id)),
    source: hostLabel(hostOf(page.id)),
    home: SOURCE_SITES.find((source) => source.host === hostOf(page.id))?.home ?? data.record.url,
    title: data.title,
    shortTitle: data.shortTitle,
    description: data.description,
    snippets: page.primary.snippets,
    defaults: { platform: data.defaultPlatform, tool: data.defaultTool },
    release: data.release,
    approved: data.approved,
    blog: data.blog,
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

// サイトの画面(site/)から使う、訳文の読み方。画面には表示だけを書き、計算はここを通してsrc/coreに任せる。
import { Effect, Schema } from "effect"
import { fallbackNav, localizeNav, navFor, navPages, NavTreeSchema, pathTo, type NavItem, type NavTree } from "../../core/nav.ts"
import { childPagesMarkdown, latestReleases, releaseMinor, releaseNotesNav, releasePage } from "../../core/presentation.ts"

import { modelLabel } from "../../core/model.ts"
import type { TranslationRecord } from "../../core/record.ts"
import {
  bookmarklet,
  catalogOf,
  groupPages,
  hostLabel,
  hostOf,
  licenseOf,
  SOURCE_SITES,
  sourceFileUrl,
  type CatalogEntry,
  type CatalogHost,
  type License,
  type Page,
  type Release
} from "../../core/site.ts"
import { loadTranslations } from "../../services/site.ts"
import { TranslationStore } from "../../services/ports.ts"
import { storeLayer } from "../node/runtime.ts"

export { NOT_FOUND_PAGE_DIRECTORY, REQUEST_PAGE_DIRECTORY } from "../../core/request-page.ts"
import { renderMarkdown, textOf, type Flavor, type RenderedMarkdown } from "./markdown.ts"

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

/** トップに並べる、VS Codeの版1つ。 */
export interface ReleaseEntry {
  /** 例: `1.150`。 */
  readonly version: string
  /** このサイトでの場所。訳が無ければ、開くと訳のリクエストの画面になる。 */
  readonly url: string
  /** 出た日。例: `2026年12月9日`。訳が無い版は分からないので`undefined`。 */
  readonly day: string | undefined
  readonly translated: boolean
}

const japaneseDay = (day: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day)
  return match === null ? day : `${match[1]}年${Number(match[2])}月${Number(match[3])}日`
}

/** 訳した中で最新の版から新しい順に、`count`個の版。訳していない版も間を飛ばさずに入れる。 */
export const releasesFor = (pages: ReadonlyArray<SitePage>, count: number): ReadonlyArray<ReleaseEntry> => {
  const byId = new Map(pages.map((page) => [page.id, page]))
  return latestReleases([...byId.keys()], count).map((minor) => {
    const page = releasePage(minor)
    const release = byId.get(page)?.primary.data.release
    return {
      version: `1.${minor}`,
      url: `/${page}/`,
      day: release === undefined ? undefined : japaneseDay(release.day),
      translated: byId.has(page)
    }
  })
}

/** 検索で見つけられるようにする、訳していないページ1つ。開くと訳のリクエストの画面になる。 */
export interface UntranslatedEntry {
  readonly url: string
  /** 原文の題名。 */
  readonly title: string
  /** 原文のサイトの名前と、ナビゲーションの見出しの並び。例: `VS Code › ドキュメント › Terminal`。 */
  readonly trail: string
}

/** 検索で探せるリリースノートの版の数。ページの左の「Updates」と同じ。 */
const SEARCHABLE_RELEASES = 20

/**
 * 原文のナビゲーションに載っていて、まだ訳していないページと、訳した版の間の、訳していない版のリリースノート。
 * 訳したページはPagefindが本文から索引を作るので、ここには入れない。
 */
export const untranslatedFor = (site: Site): ReadonlyArray<UntranslatedEntry> => {
  const translated = new Set(site.pages.map((page) => page.id))
  const listed = site.navs.flatMap((nav) =>
    navPages(nav).map((entry) => ({
      page: entry.page,
      title: entry.title,
      trail: [hostLabel(hostOf(entry.page)), ...entry.trail].join(" › ")
    }))
  )
  const releases = latestReleases([...translated], SEARCHABLE_RELEASES).map((minor) => ({
    page: releasePage(minor),
    title: `Visual Studio Code 1.${minor}`,
    trail: "VS Code › リリースノート"
  }))
  const seen = new Set(translated)
  return [...listed, ...releases].flatMap((entry) => {
    if (seen.has(entry.page)) {
      return []
    }
    seen.add(entry.page)
    return [{ url: `/${entry.page}/`, title: entry.title, trail: entry.trail }]
  })
}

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

/** 帰属表示に出す内容。 */
interface Attribution {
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

/** 1ページの画面に要るもの。 */
export interface Article {
  readonly id: string
  readonly flavor: Flavor
  /** 原文のサイトの名前。 */
  readonly source: string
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
    source: hostLabel(hostOf(page.id)),
    title: data.title,
    shortTitle: data.shortTitle,
    description: data.description,
    snippets: page.primary.snippets,
    defaults: { platform: data.defaultPlatform, tool: data.defaultTool },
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

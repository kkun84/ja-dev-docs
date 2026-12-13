import { parseXml, XmlElement } from "@rgrove/parse-xml"

/** フィードの項目1つ。 */
export interface FeedEntry {
  /** 項目のページのURL。 */
  readonly link: string
  /** 公開した日時のミリ秒。フィードに無いか読めなければ`undefined`。 */
  readonly published: number | undefined
}

const childElements = (element: XmlElement, name: string): ReadonlyArray<XmlElement> =>
  element.children.filter((child): child is XmlElement => child instanceof XmlElement && child.name === name)

const textOf = (element: XmlElement, name: string): string | undefined => {
  const text = childElements(element, name)[0]?.text.trim()

  return text === undefined || text === "" ? undefined : text
}

// RSS 2.0の`pubDate`(RFC 822)と、Atomの`published`や`updated`(RFC 3339)。
const timeOf = (text: string | undefined): number | undefined => {
  const time = text === undefined ? Number.NaN : Date.parse(text)

  return Number.isNaN(time) ? undefined : time
}

const rssEntries = (rss: XmlElement): ReadonlyArray<FeedEntry> =>
  childElements(rss, "channel")
    .flatMap((channel) => childElements(channel, "item"))
    .flatMap((item) => {
      const link = textOf(item, "link")

      return link === undefined ? [] : [{ link, published: timeOf(textOf(item, "pubDate")) }]
    })

// Atomの項目のページは、`rel`が無いか`alternate`の`link`の`href`。
const atomLink = (entry: XmlElement): string | undefined =>
  childElements(entry, "link")
    .find((link) => (link.attributes["rel"] ?? "alternate") === "alternate")
    ?.attributes["href"]?.trim()

const atomEntries = (feed: XmlElement): ReadonlyArray<FeedEntry> =>
  childElements(feed, "entry").flatMap((entry) => {
    const link = atomLink(entry)

    return link === undefined || link === "" ? [] : [{ link, published: timeOf(textOf(entry, "published") ?? textOf(entry, "updated")) }]
  })

/**
 * RSS 2.0かAtomのフィードの項目を、フィードに並んだ順に返す。リンクの無い項目は除く。
 * XMLとして読めないとき、RSS 2.0でもAtomでもないときは`undefined`。
 */
export const feedEntries = (xml: string): ReadonlyArray<FeedEntry> | undefined => {
  let root: XmlElement | null

  try {
    root = parseXml(xml).root
  } catch {
    return undefined
  }

  if (root?.name === "rss") {
    return rssEntries(root)
  }

  return root?.name === "feed" ? atomEntries(root) : undefined
}

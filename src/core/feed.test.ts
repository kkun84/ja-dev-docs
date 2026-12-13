import { describe, expect, it } from "vitest"
import { feedEntries } from "./feed.ts"

// GitHub Changelogのフィードと同じ形の、テスト用のRSS 2.0。題名とURLはこのテストのために書いたもの。
const RSS = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>GitHub Changelog</title>
    <link>https://blog.github.com/changelog/</link>
    <item>
      <title>Newer entry</title>
      <link>https://blog.github.com/changelog/2026-12-02-newer/</link>
      <pubDate>Wed, 02 Dec 2026 18:00:00 +0000</pubDate>
      <guid isPermaLink="false">https://github.blog/changelog/2026-12-02-newer/</guid>
    </item>
    <item>
      <title>No link</title>
    </item>
    <item>
      <title>Older entry</title>
      <link>
        https://blog.github.com/changelog/2026-12-01-older/
      </link>
      <pubDate>not a date</pubDate>
    </item>
  </channel>
</rss>`

// VS Codeのフィードと同じ形の、テスト用のAtom。題名とURLはこのテストのために書いたもの。
const ATOM = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>Visual Studio Code</title>
  <link href="https://code.visualstudio.com/feed.xml" rel="self"/>
  <entry>
    <title>Visual Studio Code 1.150</title>
    <link href="https://code.visualstudio.com/updates/v1_150"/>
    <updated>2026-12-09T17:00:00.000Z</updated>
  </entry>
  <entry>
    <title>A blog post</title>
    <link rel="related" href="https://example.com/related"/>
    <link rel="alternate" href="https://code.visualstudio.com/blogs/2026/12/10/post"/>
    <published>2026-12-10T00:00:00.000Z</published>
    <updated>2026-12-11T00:00:00.000Z</updated>
  </entry>
  <entry>
    <title>No page</title>
    <link rel="related" href="https://example.com/related"/>
  </entry>
</feed>`

describe("feedEntries", () => {
  it("RSS 2.0の項目のリンクと公開日時を、フィードに並んだ順に返す。リンクの無い項目は除き、読めない日時はundefined", () => {
    expect(feedEntries(RSS)).toStrictEqual([
      { link: "https://blog.github.com/changelog/2026-12-02-newer/", published: Date.UTC(2026, 11, 2, 18) },
      { link: "https://blog.github.com/changelog/2026-12-01-older/", published: undefined }
    ])
  })

  it("Atomの項目のページのリンクと、公開日時(無ければ更新日時)を返す", () => {
    expect(feedEntries(ATOM)).toStrictEqual([
      { link: "https://code.visualstudio.com/updates/v1_150", published: Date.UTC(2026, 11, 9, 17) },
      { link: "https://code.visualstudio.com/blogs/2026/12/10/post", published: Date.UTC(2026, 11, 10) }
    ])
  })

  it("項目が無ければ空の配列を返す", () => {
    expect(feedEntries('<rss version="2.0"><channel><title>t</title></channel></rss>')).toStrictEqual([])
  })

  it("XMLとして読めないとき、RSS 2.0でもAtomでもないときはundefined", () => {
    expect(feedEntries("<html><body>Not Found</body></html>")).toBeUndefined()
    expect(feedEntries("<rss><channel>")).toBeUndefined()
    expect(feedEntries("")).toBeUndefined()
  })
})

import { describe, expect, it } from "vitest"
import { Option, Schema } from "effect"
import {
  fallbackNav,
  githubNavEntry,
  localizeNav,
  navFor,
  navItem,
  navPages,
  NavTreeSchema,
  pathTo,
  vscodeNav,
  type NavTree
} from "./nav.ts"

const leaf = navItem("Leaf", { page: "docs.github.com/en/a/b/leaf" })
const branch = navItem("Branch", { page: "docs.github.com/en/a/b" }, [leaf])
const tree: NavTree = { title: "A", page: "docs.github.com/en/a", items: [branch, navItem("Other", { url: "https://example.com/" })] }

describe("NavTreeSchema", () => {
  it("無い場所をnullで書き、読むとundefinedに戻す", () => {
    const json = Schema.encodeSync(Schema.fromJsonString(NavTreeSchema))(tree)

    expect(json).toContain('"url":null')
    expect(Schema.decodeSync(Schema.fromJsonString(NavTreeSchema))(json)).toStrictEqual(tree)
  })
})

describe("vscodeNav", () => {
  it("節を一番上に並べ、サイトのパスをページの場所に、外のURLはそのまま、#以降は除く", () => {
    const nav = vscodeNav([
      {
        name: "Get Started",
        topics: [
          ["Overview", "/docs/getstarted/overview#setup", { secondary: true }],
          ["Videos", "https://www.youtube.com/"],
          ["Top", "/"]
        ]
      }
    ])

    expect(nav.items).toStrictEqual([
      navItem("Get Started", {}, [
        navItem("Overview", { page: "code.visualstudio.com/docs/getstarted/overview" }),
        navItem("Videos", { url: "https://www.youtube.com/" }),
        navItem("Top", {})
      ])
    ])
  })
})

describe("navFor", () => {
  it("ページが載っているナビゲーションを選ぶ。一番上のページも載っているとみなす", () => {
    const other: NavTree = { title: "B", page: "docs.github.com/en/b", items: [] }

    expect(navFor([other, tree], "docs.github.com/en/a/b/leaf")).toBe(tree)
    expect(navFor([other, tree], "docs.github.com/en/b")).toBe(other)
    expect(navFor([other, tree], "docs.github.com/en/c")).toBeUndefined()
  })
})

describe("localizeNav", () => {
  it("訳があるページだけ、訳の題名にする", () => {
    const titles = new Map([
      ["docs.github.com/en/a", "エー"],
      ["docs.github.com/en/a/b/leaf", "葉"]
    ])

    const localized = localizeNav(tree, titles)

    expect(localized.title).toBe("エー")
    expect(localized.items.map((item) => item.title)).toStrictEqual(["Branch", "Other"])
    expect(localized.items[0]?.children[0]?.title).toBe("葉")
  })

  it("場所の無いナビゲーションは、元の題名のまま", () => {
    expect(localizeNav({ ...tree, page: undefined }, new Map([["docs.github.com/en/a", "エー"]])).title).toBe("A")
  })
})

describe("navPages", () => {
  it("ページのある項目を載っている順に並べ、上の見出しを添え、2度目に載ったページは除く", () => {
    const again = navItem("Again", { page: "docs.github.com/en/a/b/leaf" })
    const nav: NavTree = { ...tree, items: [branch, navItem("Heading", {}, [again])] }

    expect(navPages(nav)).toStrictEqual([
      { page: "docs.github.com/en/a/b", title: "Branch", trail: ["A"] },
      { page: "docs.github.com/en/a/b/leaf", title: "Leaf", trail: ["A", "Branch"] }
    ])
  })
})

describe("pathTo", () => {
  it("一番上からページまでの項目を返し、無ければ空", () => {
    expect(pathTo(tree.items, "docs.github.com/en/a/b/leaf")).toStrictEqual([branch, leaf])
    expect(pathTo(tree.items, "docs.github.com/en/z")).toStrictEqual([])
  })
})

describe("fallbackNav", () => {
  it("同じ節の訳したページだけを、場所の順に並べる", () => {
    const pages = [
      { id: "code.visualstudio.com/docs/editing/b", title: "B" },
      { id: "code.visualstudio.com/docs/terminal/c", title: "C" },
      { id: "code.visualstudio.com/docs/editing/a", title: "A" }
    ]

    const nav = fallbackNav(pages, "code.visualstudio.com/docs/editing/b")

    expect(nav.page).toBeUndefined()
    expect(nav.items.map((item) => item.title)).toStrictEqual(["A", "B"])
  })
})

describe("githubNavEntry", () => {
  it("shortTitleを優先し、childrenを取り出す", () => {
    expect(githubNavEntry("---\ntitle: Long title\nshortTitle: Short\nchildren:\n  - /a\n---\n本文\n")).toStrictEqual(
      Option.some({ title: "Short", children: ["/a"] })
    )
    expect(githubNavEntry("---\ntitle: Only\n---\n")).toStrictEqual(Option.some({ title: "Only", children: [] }))
  })

  it("フロントマターが無いか、読めなければNone", () => {
    expect(githubNavEntry("本文だけ\n")).toStrictEqual(Option.none())
    expect(githubNavEntry("---\ntitle: [壊れた\n---\n")).toStrictEqual(Option.none())
    expect(githubNavEntry("---\nchildren: 1\n---\n")).toStrictEqual(Option.none())
  })
})

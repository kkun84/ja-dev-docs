import { describe, expect, it } from "vitest"
import {
  childHref,
  childPagesMarkdown,
  inFreeProTeam,
  liquidFields,
  readFrontMatter,
  replaceFields,
  versionFeatures
} from "./front-matter.ts"

// 原文の`content/repositories/creating-and-managing-repositories/renaming-a-repository.md`を元にしたもの。
const front = [
  "title: Renaming a repository",
  "intro: You can rename a repository if you're either an organization owner or have admin permissions for the repository.",
  "permissions: '{% data reusables.permissions.repo-admin %}'",
  "product: >-",
  "  {% data reusables.gated-features.example %}",
  "  More",
  "versions:",
  "  fpt: '*'",
  "  ghes: '*'",
  "topics:",
  "  - Repositories"
].join("\n")

describe("readFrontMatter", () => {
  it("訳すキーと版を読む", () => {
    const parsed = readFrontMatter(front)

    expect(parsed?.permissions).toBe("{% data reusables.permissions.repo-admin %}")
    expect(parsed?.product).toBe("{% data reusables.gated-features.example %} More")
    expect(parsed === undefined ? undefined : [...liquidFields(parsed).keys()]).toStrictEqual(["title", "intro", "permissions", "product"])
  })

  it("YAMLとして読めないか、形が違えばundefined", () => {
    expect(readFrontMatter("title: [")).toBeUndefined()
    expect(readFrontMatter("title: 1")).toBeUndefined()
    expect(readFrontMatter("- a")).toBeUndefined()
  })
})

describe("replaceFields", () => {
  it("複数行の値も1行のJSONの文字列にし、無いキーは末尾に足す", () => {
    const replaced = replaceFields(
      front,
      new Map([
        ["permissions", "People with admin access"],
        ["product", 'Available with "Pro"'],
        ["childPages", "* [A](/a)"]
      ])
    )

    expect(replaced.split("\n")).toStrictEqual([
      "title: Renaming a repository",
      "intro: You can rename a repository if you're either an organization owner or have admin permissions for the repository.",
      'permissions: "People with admin access"',
      'product: "Available with \\"Pro\\""',
      "versions:",
      "  fpt: '*'",
      "  ghes: '*'",
      "topics:",
      "  - Repositories",
      'childPages: "* [A](/a)"'
    ])
  })
})

describe("読者の版", () => {
  const read = (yaml: string) => readFrontMatter(yaml) ?? {}

  it("fptか、有効な機能の版にあるページを読者の版にあるとする", () => {
    expect(inFreeProTeam(read("versions:\n  fpt: '*'\n"), () => false)).toBe(true)
    expect(inFreeProTeam(read("versions:\n  feature: copilot\n"), (name) => name === "copilot")).toBe(true)
    expect(inFreeProTeam(read("versions:\n  ghes: '*'\n"), () => true)).toBe(false)
    expect(inFreeProTeam(read("title: x\n"), () => true)).toBe(false)
  })

  it("versionsのfeatureから機能の名前を取り出す", () => {
    expect(versionFeatures(read("versions:\n  feature: [a, 1, b]\n"))).toStrictEqual(["a", "b"])
    expect(versionFeatures(read("versions:\n  feature: 3\n"))).toStrictEqual([])
  })
})

describe("下のページ", () => {
  it("題名のリンクと、字下げした導入文のリストにする", () => {
    expect(
      childPagesMarkdown([
        { href: "/a/b", title: "B", intro: "Line one.\nLine two." },
        { href: "/a/c", title: "C", intro: undefined }
      ])
    ).toBe("* [B](/a/b)\n\n  Line one.\n  Line two.\n* [C](/a/c)")
  })

  it("親のパスと、親からの相対パスをつなぐ", () => {
    expect(childHref("en/get-started", "/learning-about-github/")).toBe("/get-started/learning-about-github")
    expect(childHref("en", "/get-started")).toBe("/get-started")
  })
})

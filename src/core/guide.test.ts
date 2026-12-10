import { describe, expect, it } from "vitest"
import { guideFor, titleOf } from "./guide.ts"

describe("guideFor", () => {
  it("サイトの名前と題名、渡す断片に出てくる用語を入れる", () => {
    const guide = guideFor("code.visualstudio.com", "Basic editing", [{ id: 1, text: "Open the Command Palette." }])

    expect(guide.document).toBe("Visual Studio Code documentation: Basic editing")
    expect(guide.terms.map((term) => term.en)).toStrictEqual(["Command Palette"])
  })

  it("題名が無ければサイトの名前だけ、知らないサイトはホスト名", () => {
    expect(guideFor("docs.github.com", undefined, []).document).toBe("GitHub Docs")
    expect(guideFor("example.com", "", []).document).toBe("example.com")
  })
})

describe("titleOf", () => {
  it("フロントマターの題名を、無ければ最初の見出しを使う", () => {
    expect(titleOf(["intro: x", 'title: "About Git"'], ["Heading"])).toBe("About Git")
    expect(titleOf(["PageTitle: Editing"], [])).toBe("Editing")
    expect(titleOf(undefined, ["Heading"])).toBe("Heading")
    expect(titleOf([], [])).toBeUndefined()
  })
})

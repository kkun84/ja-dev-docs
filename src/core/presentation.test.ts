import { describe, expect, it } from "vitest"
import {
  childPagesMarkdown,
  codeTabLabel,
  githubLanguageLabel,
  latestReleases,
  promptAgent,
  promptUrl,
  releaseMinor,
  releaseNotesNav,
  settingUrl,
  vscodeLanguageLabel,
  youtubeWatchUrl
} from "./presentation.ts"

describe("言語名", () => {
  it("GitHub Docsはcode-languages.ymlの名前を出し、無ければ書かれたまま", () => {
    expect(githubLanguageLabel("shell")).toBe("Shell")
    expect(githubLanguageLabel("csharp")).toBe("C#")
    expect(githubLanguageLabel("nix")).toBe("nix")
  })

  it("コードのタブは.NETなどの表記を出す", () => {
    expect(codeTabLabel("dotnet")).toBe(".NET")
    expect(codeTabLabel("go")).toBe("Go")
    expect(codeTabLabel("yaml")).toBe("YAML")
  })

  it("VS Codeはサイトの表の名前を出し、無ければ先頭を大文字にする", () => {
    expect(vscodeLanguageLabel("ts")).toBe("TypeScript")
    expect(vscodeLanguageLabel("JSON")).toBe("JSON")
    expect(vscodeLanguageLabel("prompt-ask")).toBe("Prompt (Ask)")
    expect(vscodeLanguageLabel("nix")).toBe("Nix")
  })
})

describe("プロンプト", () => {
  it("promptはagent、prompt-名前はその名前のエージェントで開く", () => {
    expect(promptAgent("prompt")).toBe("agent")
    expect(promptAgent("Prompt-Ask")).toBe("ask")
    expect(promptAgent("prompt-")).toBeUndefined()
    expect(promptAgent("bash")).toBeUndefined()
  })

  it("VS Codeのサイトと同じURLを作る", () => {
    expect(promptUrl("stable", "agent", "Add a test & run it")).toBe(
      "vscode://GitHub.Copilot-Chat/chat?agent=agent%26prompt=Add%20a%20test%20%26%20run%20it"
    )
    expect(promptUrl("insiders", "ask", "x")).toBe("vscode-insiders://GitHub.Copilot-Chat/chat?agent=ask%26prompt=x")
  })

  it("設定はsettingsのURLで開く", () => {
    expect(settingUrl("stable", "editor.fontSize")).toBe("vscode://settings/editor.fontSize")
    expect(settingUrl("insiders", "editor.fontSize")).toBe("vscode-insiders://settings/editor.fontSize")
  })
})

describe("youtubeWatchUrl", () => {
  it("YouTubeの埋め込みだけを、YouTubeで見るURLにする", () => {
    expect(youtubeWatchUrl("https://www.youtube-nocookie.com/embed/abc_D-1?rel=0")).toBe("https://www.youtube.com/watch?v=abc_D-1")
    expect(youtubeWatchUrl("https://youtube.com/embed/xyz")).toBe("https://www.youtube.com/watch?v=xyz")
    expect(youtubeWatchUrl("https://evil.example/embed/xyz")).toBeUndefined()
    expect(youtubeWatchUrl("https://www.youtube.com.evil.example/embed/xyz")).toBeUndefined()
  })
})

describe("リリースノート", () => {
  it("リリースノートのページから版の番号を取り出す", () => {
    expect(releaseMinor("code.visualstudio.com/updates/v1_146")).toBe(146)
    expect(releaseMinor("code.visualstudio.com/docs/editing/codebasics")).toBeUndefined()
  })

  it("Insiders、訳した最新から新しい順に20の版、全リリースへのリンクを並べる", () => {
    const nav = releaseNotesNav(["code.visualstudio.com/updates/v1_146", "code.visualstudio.com/updates/v1_147", "docs.github.com/en/x"])
    const titles = nav?.items.map((item) => item.title) ?? []
    expect(titles[0]).toBe("Insiders")
    expect(nav?.items[0]?.page).toBe("code.visualstudio.com/updates/v1_148")
    expect(titles.slice(1, 3)).toStrictEqual(["1.147", "1.146"])
    expect(titles).toHaveLength(22)
    expect(titles.at(-2)).toBe("1.128")
    expect(nav?.items.at(-1)).toMatchObject({ title: "View All Releases", url: "https://code.visualstudio.com/updates/archive" })
  })

  it("古い版しか無ければ1.1までにする。リリースノートが無ければ作らない", () => {
    expect(releaseNotesNav(["code.visualstudio.com/updates/v1_2"])?.items.map((item) => item.title)).toStrictEqual([
      "Insiders",
      "1.2",
      "1.1",
      "View All Releases"
    ])
    expect(releaseNotesNav(["docs.github.com/en/x"])).toBeUndefined()
  })

  it("訳した最新の版から新しい順に、訳していない版も飛ばさずに、指定した数の版を並べる", () => {
    const pages = ["code.visualstudio.com/updates/v1_146", "code.visualstudio.com/updates/v1_150", "code.visualstudio.com/updates/v1_149"]

    expect(latestReleases(pages, 6)).toStrictEqual([150, 149, 148, 147, 146, 145])
    expect(latestReleases(["docs.github.com/en/x"], 6)).toStrictEqual([])
  })
})

describe("childPagesMarkdown", () => {
  it("題名のリンクと、字下げした導入文のリストにする", () => {
    expect(
      childPagesMarkdown([
        { path: "/get-started/a", title: "A [beta]", intro: "一行目\n二行目" },
        { path: "/get-started/b", title: "B", intro: undefined }
      ])
    ).toBe("- [A \\[beta\\]](/get-started/a)\n\n  一行目\n  二行目\n- [B](/get-started/b)")
  })
})

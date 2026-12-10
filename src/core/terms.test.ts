import { describe, expect, it } from "vitest"
import { maskFixedTerms, polish, termsIn } from "./terms.ts"

describe("polish", () => {
  it("原文にある用語の、決まった誤りの訳を直す", () => {
    expect(polish("Create a pull request from the Command Palette.", "コマンドパレットからプルリクエストを作成します。")).toBe(
      "Command Paletteからpull requestを作成します。"
    )
  })

  it("原文に用語が無ければ、誤りの訳に見える語も直さない", () => {
    expect(polish("Show the status bar of the browser.", "ブラウザーのステータスバーを表示します。")).toBe(
      "ブラウザーのステータスバーを表示します。"
    )
  })

  it("語末の長音を付ける。後ろにカタカナが続く語は別の語なので直さない", () => {
    expect(polish("", "サーバとユーザのフォルダ。ユーザビリティとフィルタリング、サーバー。")).toBe(
      "サーバーとユーザーのフォルダー。ユーザビリティとフィルタリング、サーバー。"
    )
  })

  it("「することができ」を「でき」にする", () => {
    expect(polish("", "設定を変更することができます。")).toBe("設定を変更できます。")
  })

  it("全角英数字を半角にし、和文の中の半角のカンマとピリオドを句読点にする", () => {
    expect(polish("", "ＶＳ Ｃｏｄｅ１を開きます, 次に閉じます. 設定.jsonは残します")).toBe(
      "VS Code1を開きます、次に閉じます。設定.jsonは残します"
    )
  })

  it("目印とHTMLのタグは変えない", () => {
    expect(polish("", '⟦K7QM⟧を<a href="x">開きます</a>。')).toBe('⟦K7QM⟧を<a href="x">開きます</a>。')
  })
})

describe("termsIn", () => {
  it("文頭の大文字と複数形も同じ語として探し、目印とタグの中は探さない", () => {
    const found = termsIn(["Pull requests and repositories.", '⟦K7QM⟧ <span data-x="workspace">x</span>']).map((term) => term.en)

    expect(found).toStrictEqual(["pull request", "repository"])
  })

  it("大文字で始まる名前は、大文字と小文字を区別して探す", () => {
    expect(termsIn(["open the command palette"]).map((term) => term.en)).toStrictEqual([])
    expect(termsIn(["Open the Command Palette"]).map((term) => term.en)).toStrictEqual(["Command Palette"])
  })

  it("語の一部には一致しない", () => {
    expect(termsIn(["Runners are fast. Tokenizer works."]).map((term) => term.en)).toStrictEqual(["runner"])
  })
})

describe("maskFixedTerms", () => {
  it("英語のまま残す名前を、長い名前を先にして目印にする。目印とHTMLのタグの中は変えない", () => {
    const masked = maskFixedTerms(
      'Open the Chat view in GitHub Copilot Chat. ⟦K7QM⟧ <a title="Chat view">Pull requests</a>',
      (term) => `[${term}]`
    )

    expect(masked).toBe('Open the [Chat view] in [GitHub Copilot Chat]. ⟦K7QM⟧ <a title="Chat view">[Pull requests]</a>')
  })
})

import { describe, expect, it } from "vitest"
import { displayInline } from "./inline.ts"

describe("displayInline", () => {
  it("VS Codeのキーの表記を、コードではなくキーとして出す", () => {
    expect(displayInline('`kbstyle(Alt+Click)`を使用して、`<kbd title="macOS: ⌥⌘Down">Ctrl+Alt+Down</kbd>`を押す')).toBe(
      '<kbd>Alt+Click</kbd>を使用して、<kbd title="macOS: ⌥⌘Down">Ctrl+Alt+Down</kbd>を押す'
    )
  })

  it("キーの表記の中のHTMLの文字はエスケープする", () => {
    expect(displayInline("`kbstyle(Ctrl+<)`")).toBe("<kbd>Ctrl+&#60;</kbd>")
  })

  it("設定の名前を、コードとして出す", () => {
    expect(displayInline("`setting(editor.multiCursorModifier)`[設定](/docs/configure/settings.md)で")).toBe(
      "`editor.multiCursorModifier`[設定](/docs/configure/settings.md)で"
    )
  })

  it("日本語に挟まれた_強調_を、強調になる*強調*に直す", () => {
    expect(displayInline("には、_リポジトリ所有者_と_コラボレーター_という")).toBe("には、*リポジトリ所有者*と*コラボレーター*という")
    expect(displayInline("_所有者_、_請求マネージャー_、または_メンバー_のロール")).toBe(
      "*所有者*、*請求マネージャー*、または*メンバー*のロール"
    )
  })

  it("片側だけ日本語に接する_強調_も直し、英語の中の_は変えない", () => {
    expect(displayInline("これは _important_です")).toBe("これは *important*です")
    expect(displayInline("snake_case_name と _emphasis_ と a_b_c")).toBe("snake_case_name と _emphasis_ と a_b_c")
  })

  it("コードスパンとコードブロックの中は変えない", () => {
    const markdown = "`_所有者_`と`kbstyle(A)`\n```\n日本_語_です `kbstyle(B)`\n```\n日本_語_です"
    expect(displayInline(markdown)).toBe("`_所有者_`と<kbd>A</kbd>\n```\n日本_語_です `kbstyle(B)`\n```\n日本*語*です")
  })
})

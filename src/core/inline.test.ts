import { describe, expect, it } from "vitest"
import { displayInline } from "./inline.ts"

describe("displayInline", () => {
  it("VS Codeのキーの表記を、原文のサイトと同じくコードではなくキーとして出す。以前の訳文の<kbd>も、コードにしない", () => {
    expect(displayInline('`kbstyle(Alt+Click)`を使用して、`<kbd title="macOS: ⌥⌘Down">Ctrl+Alt+Down</kbd>`を押す')).toBe(
      '<span class="keybinding">Alt+Click</span>を使用して、<kbd title="macOS: ⌥⌘Down">Ctrl+Alt+Down</kbd>を押す'
    )
  })

  it("キーの表記の中のHTMLとMarkdownの文字は文字参照にする", () => {
    expect(displayInline("`kbstyle(Ctrl+<)`と`kbstyle(Ctrl+[)`と`kbstyle(Ctrl+\\)`")).toBe(
      '<span class="keybinding">Ctrl+&#60;</span>と<span class="keybinding">Ctrl+&#91;</span>と<span class="keybinding">Ctrl+&#92;</span>'
    )
  })

  it("設定の名前を、設定の名前の印を付けたコードとして出す", () => {
    expect(displayInline("`setting(editor.multiCursorModifier)`[設定](/docs/configure/settings.md)で")).toBe(
      '<span class="setting" data-setting-id="editor.multiCursorModifier"><code>editor.multiCursorModifier</code></span>' +
        "[設定](/docs/configure/settings.md)で"
    )
    expect(displayInline("`setting(files.auto_save)`")).toBe(
      '<span class="setting" data-setting-id="files.auto&#95;save"><code>files.auto&#95;save</code></span>'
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
    expect(displayInline(markdown)).toBe('`_所有者_`と<span class="keybinding">A</span>\n```\n日本_語_です `kbstyle(B)`\n```\n日本*語*です')
  })
})

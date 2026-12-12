import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { formatKeys, keybindingFile, keybindingHtml, keybindingTable, type KeybindingOs } from "./keybinding.ts"

const fixture = (name: string): string =>
  readFileSync(new URL(`../../test/fixtures/microsoft_vscode-docs_main_${name}`, import.meta.url), "utf8")

const keybindingJson = (os: KeybindingOs): string => fixture(`build_keybindings_doc.keybindings.${os}.json`)

describe("formatKeys", () => {
  it("WindowsとLinuxは名前を+でつなぎ、macOSは修飾キーを記号にしてJSONの順に並べる", () => {
    expect(formatKeys("ctrl+shift+p", "win")).toBe("Ctrl+Shift+P")
    expect(formatKeys("shift+alt+f", "osx")).toBe("⇧⌥F")
    expect(formatKeys("alt+cmd+l", "osx")).toBe("⌥⌘L")
    expect(formatKeys("ctrl+k ctrl+s", "linux")).toBe("Ctrl+K Ctrl+S")
  })

  it("macOSは矢印を記号にし、ほかのOSは名前にする。PageUpとPageDownは原文のサイトと同じ大文字にする", () => {
    expect(formatKeys("alt+cmd+down", "osx")).toBe("⌥⌘↓")
    expect(formatKeys("ctrl+alt+down", "win")).toBe("Ctrl+Alt+Down")
    expect(formatKeys("shift+pagedown", "osx")).toBe("⇧PageDown")
    expect(formatKeys("ctrl+pageup", "linux")).toBe("Ctrl+PageUp")
    expect(formatKeys("escape escape", "osx")).toBe("Escape Escape")
  })

  it("キーそのものが+の割り当ても読む", () => {
    expect(formatKeys("ctrl++", "win")).toBe("Ctrl++")
    expect(formatKeys("cmd++", "osx")).toBe("⌘+")
  })
})

describe("keybindingTable", () => {
  const win = JSON.stringify([
    { key: "f1", command: "workbench.action.showCommands" },
    { key: "ctrl+shift+p", command: "workbench.action.showCommands" },
    { key: "alt+up", command: "onlyWindows" }
  ])

  const osx = JSON.stringify([
    { key: "f1", command: "workbench.action.showCommands" },
    { key: "shift+cmd+p", command: "workbench.action.showCommands" }
  ])

  const linux = JSON.stringify([{ key: "ctrl+shift+p", command: "workbench.action.showCommands" }])
  const table = keybindingTable(win, osx, linux)

  it("コマンドごとに、最後に出てきた割り当てを使う", () => {
    expect(table("workbench.action.showCommands")).toStrictEqual({ osx: "⇧⌘P", win: "Ctrl+Shift+P", linux: "Ctrl+Shift+P" })
  })

  it("あるOSに無い割り当ては、ほかのOSの割り当てを、そのOSの書き方で使う", () => {
    expect(table("onlyWindows")).toStrictEqual({ osx: "⌥↑", win: "Alt+Up", linux: "Alt+Up" })
  })

  it("割り当ての無いコマンドと、読めないJSONは、割り当て無しにする", () => {
    expect(table("unknown")).toBeUndefined()
    expect(keybindingTable("not json", "not json")("workbench.action.showCommands")).toBeUndefined()
  })
})

// 原文のサイト(code.visualstudio.com)が2026-12-10に出したHTMLの、data-osx、data-win、data-linuxの値。
// 原文の写し(test/fixtures)のキー割り当てのJSONと同じ版から作られたもの。
const ORIGINAL_SITE: ReadonlyArray<readonly [command: string, osx: string, win: string, linux: string]> = [
  ["editor.action.insertCursorBelow", "⌥⌘↓", "Ctrl+Alt+Down", "Shift+Alt+Down"],
  ["editor.action.insertCursorAbove", "⌥⌘↑", "Ctrl+Alt+Up", "Shift+Alt+Up"],
  ["editor.action.addSelectionToNextFindMatch", "⌘D", "Ctrl+D", "Ctrl+D"],
  ["editor.action.moveSelectionToNextFindMatch", "⌘K ⌘D", "Ctrl+K Ctrl+D", "Ctrl+K Ctrl+D"],
  ["editor.action.selectHighlights", "⇧⌘L", "Ctrl+Shift+L", "Ctrl+Shift+L"],
  ["editor.action.smartSelect.shrink", "⌃⇧⌘←", "Shift+Alt+Left", "Shift+Alt+Left"],
  ["editor.action.smartSelect.expand", "⌃⇧⌘→", "Shift+Alt+Right", "Shift+Alt+Right"],
  ["cursorColumnSelectDown", "⇧↓", "Shift+Down", "Shift+Down"],
  ["cursorColumnSelectUp", "⇧↑", "Shift+Up", "Shift+Up"],
  ["cursorColumnSelectLeft", "⇧←", "Shift+Left", "Shift+Left"],
  ["cursorColumnSelectRight", "⇧→", "Shift+Right", "Shift+Right"],
  ["cursorColumnSelectPageDown", "⇧PageDown", "Shift+PageDown", "Shift+PageDown"],
  ["cursorColumnSelectPageUp", "⇧PageUp", "Shift+PageUp", "Shift+PageUp"],
  ["workbench.action.files.save", "⌘S", "Ctrl+S", "Ctrl+S"],
  ["actions.find", "⌘F", "Ctrl+F", "Ctrl+F"],
  ["editor.action.nextMatchFindAction", "Enter", "Enter", "Enter"],
  ["editor.action.previousMatchFindAction", "⇧Enter", "Shift+Enter", "Shift+Enter"],
  ["toggleFindInSelection", "⌥⌘L", "Alt+L", "Alt+L"],
  ["workbench.view.search", "⇧⌘F", "Ctrl+Shift+F", "Ctrl+Shift+F"],
  ["workbench.action.search.toggleQueryDetails", "⇧⌘J", "Ctrl+Shift+J", "Ctrl+Shift+J"],
  ["workbench.action.showCommands", "⇧⌘P", "Ctrl+Shift+P", "Ctrl+Shift+P"],
  ["history.showNext", "↓", "Down", "Down"],
  ["history.showPrevious", "↑", "Up", "Up"],
  ["editor.action.revealDefinition", "F12", "F12", "F12"],
  ["editor.action.revealDefinitionAside", "⌘K F12", "Ctrl+K F12", "Ctrl+K F12"],
  ["editor.action.triggerSuggest", "⌃Space", "Ctrl+Space", "Ctrl+Space"],
  ["editor.action.formatDocument", "⇧⌥F", "Shift+Alt+F", "Ctrl+Shift+I"],
  ["editor.action.formatSelection", "⌘K ⌘F", "Ctrl+K Ctrl+F", "Ctrl+K Ctrl+F"],
  ["editor.fold", "⌥⌘[", "Ctrl+Shift+[", "Ctrl+Shift+["],
  ["editor.unfold", "⌥⌘]", "Ctrl+Shift+]", "Ctrl+Shift+]"],
  ["editor.toggleFold", "⌘K ⌘L", "Ctrl+K Ctrl+L", "Ctrl+K Ctrl+L"],
  ["editor.foldRecursively", "⌘K ⌘[", "Ctrl+K Ctrl+[", "Ctrl+K Ctrl+["],
  ["editor.unfoldRecursively", "⌘K ⌘]", "Ctrl+K Ctrl+]", "Ctrl+K Ctrl+]"],
  ["editor.foldAll", "⌘K ⌘0", "Ctrl+K Ctrl+0", "Ctrl+K Ctrl+0"],
  ["editor.unfoldAll", "⌘K ⌘J", "Ctrl+K Ctrl+J", "Ctrl+K Ctrl+J"],
  ["editor.foldLevel2", "⌘K ⌘2", "Ctrl+K Ctrl+2", "Ctrl+K Ctrl+2"],
  ["editor.foldAllBlockComments", "⌘K ⌘/", "Ctrl+K Ctrl+/", "Ctrl+K Ctrl+/"],
  ["editor.foldAllMarkerRegions", "⌘K ⌘8", "Ctrl+K Ctrl+8", "Ctrl+K Ctrl+8"],
  ["editor.unfoldAllMarkerRegions", "⌘K ⌘9", "Ctrl+K Ctrl+9", "Ctrl+K Ctrl+9"],
  ["editor.createFoldingRangeFromSelection", "⌘K ⌘,", "Ctrl+K Ctrl+,", "Ctrl+K Ctrl+,"],
  ["editor.removeManualFoldingRanges", "⌘K ⌘.", "Ctrl+K Ctrl+.", "Ctrl+K Ctrl+."],
  ["editor.action.toggleOvertypeInsertMode", "⌥⌘O", "Insert", "Insert"],
  ["workbench.files.action.compareWithClipboard", "⌘K C", "Ctrl+K C", "Ctrl+K C"],
  ["workbench.files.action.compareWithSaved", "⌘K D", "Ctrl+K D", "Ctrl+K D"],
  ["editor.action.toggleWordWrap", "⌥Z", "Alt+Z", "Alt+Z"],
  ["workbench.action.chat.open", "⌃⌘I", "Ctrl+Alt+I", "Ctrl+Alt+I"],
  ["workbench.view.agentSessions.changesContainer", "⌃⇧G", "Ctrl+Shift+G", "Ctrl+Shift+G"]
]

describe("原文のサイトと同じキー割り当て", () => {
  const table = keybindingTable(keybindingJson("win"), keybindingJson("osx"), keybindingJson("linux"))
  const expected = new Map(ORIGINAL_SITE.map(([command, osx, win, linux]) => [command, { osx, win, linux }]))

  // codebasicsに47件、quickstartに3件。overviewにはkb()が無い。
  const occurrences = ["docs_editing_codebasics.md", "docs_agents_overview.md", "docs_agents_quickstart.md"].flatMap((name) =>
    [...fixture(name).matchAll(/kb\(([\w.-]+)\)/g)].map((match) => match[1] ?? "")
  )

  it("3ページのkb()をすべて、原文のサイトのHTMLにある値と比べる", () => {
    expect(occurrences).toHaveLength(50)
    expect(new Set(occurrences)).toStrictEqual(new Set(expected.keys()))
  })

  it.each(occurrences.map((command) => [command]))("%s", (command) => {
    expect(table(command)).toStrictEqual(expected.get(command))
  })
})

describe("keybindingHtml", () => {
  it("3つのOSのキーを属性に持ち、JavaScriptなしでは原文と同じくmacOSを主にWindowsとLinuxを添える", () => {
    expect(keybindingHtml("editor.action.insertCursorBelow", { osx: "⌥⌘↓", win: "Ctrl+Alt+Down", linux: "Shift+Alt+Down" })).toBe(
      '<span class="dynamic-keybinding" data-command="editor.action.insertCursorBelow" data-osx="⌥⌘↓" data-win="Ctrl+Alt+Down" ' +
        'data-linux="Shift+Alt+Down"><span class="keybinding">⌥⌘↓</span> (Windows <span class="keybinding">Ctrl+Alt+Down</span>, ' +
        'Linux <span class="keybinding">Shift+Alt+Down</span>)</span>'
    )
  })

  it("WindowsとLinuxが同じなら1つにまとめ、3つとも同じならキーだけを出す", () => {
    expect(keybindingHtml("workbench.action.chat.open", { osx: "⌃⌘I", win: "Ctrl+Alt+I", linux: "Ctrl+Alt+I" })).toContain(
      '<span class="keybinding">⌃⌘I</span> (Windows, Linux <span class="keybinding">Ctrl+Alt+I</span>)</span>'
    )
    expect(keybindingHtml("editor.action.revealDefinition", { osx: "F12", win: "F12", linux: "F12" })).toMatch(
      /">(<span class="keybinding">F12<\/span>)<\/span>$/
    )
  })

  it("Markdownの記号は文字参照にし、2つのキーの`が行内コードにならないようにする", () => {
    const html = keybindingHtml("workbench.action.terminal.toggleTerminal", { osx: "⌃`", win: "Ctrl+`", linux: "Ctrl+[" })
    expect(html).not.toMatch(/[`[]/)
    expect(html).toContain('data-osx="⌃&#96;"')
  })
})

describe("keybindingFile", () => {
  it("原文のリポジトリでのパスを返す", () => {
    expect(keybindingFile("linux")).toBe("build/keybindings/doc.keybindings.linux.json")
  })
})

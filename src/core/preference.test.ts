import { describe, expect, it } from "vitest"
import {
  ALL_TOOLS,
  chooseTab,
  choosePlatform,
  chooseTool,
  choicesOf,
  keyFor,
  keyOsOfUserAgent,
  osOfUserAgent,
  PLATFORMS,
  tabValue,
  toggleOf
} from "./preference.ts"

const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
const LINUX = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36"
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15"
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36"

describe("toggleOf", () => {
  it("ghd-toolは、プラットフォームの名前を先に見る", () => {
    expect(toggleOf(["ghd-tool", "cli", "mac"])).toStrictEqual({ scope: "platform", value: "mac" })
    expect(toggleOf(["ghd-tool", "webui"])).toStrictEqual({ scope: "tool", value: "webui" })
  })

  it("platform-とtool-の接頭辞のclassを読む", () => {
    expect(toggleOf(["platform-linux"])).toStrictEqual({ scope: "platform", value: "linux" })
    expect(toggleOf(["other", "tool-vimneovim"])).toStrictEqual({ scope: "tool", value: "vimneovim" })
  })

  it("知らない名前では切り替えの対象にしない", () => {
    expect(toggleOf(["ghd-tool", "unknown"])).toBeUndefined()
    expect(toggleOf(["platform-plan9", "tool-unknown"])).toBeUndefined()
    expect(toggleOf([])).toBeUndefined()
  })
})

describe("choicesOf", () => {
  it("本文の順ではなく、原文のサイトの一覧の順に並べる", () => {
    expect(choicesOf("platform", new Set(["linux", "mac"])).map((choice) => choice.value)).toStrictEqual(["mac", "linux"])
    expect(choicesOf("tool", new Set(["desktop", "webui", "cli"])).map((choice) => choice.label)).toStrictEqual([
      "GitHub CLI",
      "Web browser",
      "Desktop"
    ])
  })

  it("ツールの一覧は原文のallToolsの全キーを持つ", () => {
    expect(ALL_TOOLS).toHaveLength(25)
    expect(PLATFORMS.map((choice) => choice.value)).toStrictEqual(["mac", "windows", "linux"])
  })
})

describe("osOfUserAgent", () => {
  it("原文のサイトと同じく、iPhoneはmacにし、AndroidはLinuxにしない", () => {
    expect(osOfUserAgent(MAC)).toBe("mac")
    expect(osOfUserAgent(IPHONE)).toBe("mac")
    expect(osOfUserAgent(WINDOWS)).toBe("windows")
    expect(osOfUserAgent(LINUX)).toBe("linux")
    expect(osOfUserAgent(ANDROID)).toBe("android")
    expect(osOfUserAgent("Mozilla/5.0 (X11; CrOS x86_64 14541.0.0)")).toBe("cros")
    expect(osOfUserAgent("curl/8.0")).toBe("other")
  })
})

describe("choosePlatform", () => {
  const choices = PLATFORMS
  const none = { query: undefined, cookie: undefined, defaultValue: undefined, os: "other" }

  it("クエリ、前付けの既定、cookie、OS、最後の選択肢の順に見る", () => {
    expect(choosePlatform(choices, { ...none, query: "windows", defaultValue: "linux", cookie: "mac", os: "mac" })).toBe("windows")
    expect(choosePlatform(choices, { ...none, defaultValue: "linux", cookie: "mac", os: "mac" })).toBe("linux")
    expect(choosePlatform(choices, { ...none, cookie: "windows", os: "mac" })).toBe("windows")
    expect(choosePlatform(choices, { ...none, os: "mac" })).toBe("mac")
    expect(choosePlatform(choices, none)).toBe("linux")
  })

  it("選択肢に無いクエリ、cookie、OSは使わない", () => {
    const two = choices.filter((choice) => choice.value !== "linux")
    expect(choosePlatform(two, { ...none, query: "linux", cookie: "linux", os: "linux" })).toBe("windows")
    expect(choosePlatform(two, { ...none, defaultValue: "" })).toBe("windows")
    expect(choosePlatform([], none)).toBe("")
  })
})

describe("chooseTool", () => {
  const choices = choicesOf("tool", new Set(["cli", "webui", "desktop"]))
  const none = { query: undefined, cookie: undefined, defaultValue: undefined }

  it("クエリ、cookie、本文にある既定、webui、cli、先頭の順に見る", () => {
    expect(chooseTool(choices, { query: "desktop", cookie: "cli", defaultValue: "webui" })).toBe("desktop")
    expect(chooseTool(choices, { ...none, cookie: "cli", defaultValue: "desktop" })).toBe("cli")
    expect(chooseTool(choices, { ...none, defaultValue: "desktop" })).toBe("desktop")
    expect(chooseTool(choices, { ...none, defaultValue: "vscode" })).toBe("webui")
    expect(chooseTool(choicesOf("tool", new Set(["curl", "cli"])), none)).toBe("cli")
    expect(chooseTool(choicesOf("tool", new Set(["curl", "javascript"])), none)).toBe("curl")
    expect(chooseTool([], none)).toBe("")
  })
})

describe("chooseTab", () => {
  const choices = [
    { value: "chat-view", label: "Chat view" },
    { value: "agents-window", label: "Agents window" }
  ]

  it("クエリ、保存した値、先頭の順に見る", () => {
    expect(chooseTab(choices, { query: "agents-window", cookie: "chat-view" })).toBe("agents-window")
    expect(chooseTab(choices, { query: "other", cookie: "agents-window" })).toBe("agents-window")
    expect(chooseTab(choices, { query: undefined, cookie: "other" })).toBe("chat-view")
    expect(chooseTab([], { query: undefined, cookie: undefined })).toBe("")
  })
})

describe("tabValue", () => {
  it("原文のサイトと同じく、名前を小文字のハイフン区切りにする", () => {
    expect(tabValue("Chat view", 0)).toBe("chat-view")
    expect(tabValue("  Agents window!", 1)).toBe("agents-window")
  })

  it("名前から作れなければ順番から作る", () => {
    expect(tabValue("チャットビュー", 1)).toBe("tab-1")
  })
})

describe("keyOsOfUserAgent", () => {
  it("Macintosh、Windows、Linuxの順に探す", () => {
    expect(keyOsOfUserAgent(MAC)).toBe("osx")
    expect(keyOsOfUserAgent(WINDOWS)).toBe("win")
    expect(keyOsOfUserAgent(LINUX)).toBe("linux")
    expect(keyOsOfUserAgent(IPHONE)).toBeUndefined()
  })
})

describe("keyFor", () => {
  const keys = { command: "editor.action.copyLinesDownAction", osx: "⇧⌥↓", win: "Shift+Alt+Down", linux: "Ctrl+Shift+Alt+Down" }

  it("読者のOSのキーを出し、ほかのOSのキーをtitleに並べる", () => {
    expect(keyFor("osx", keys)).toStrictEqual({ text: "⇧⌥↓", title: "Windows: Shift+Alt+Down, Linux: Ctrl+Shift+Alt+Down" })
    expect(keyFor("win", keys)).toStrictEqual({ text: "Shift+Alt+Down", title: "macOS: ⇧⌥↓, Linux: Ctrl+Shift+Alt+Down" })
    expect(keyFor("linux", keys)).toStrictEqual({ text: "Ctrl+Shift+Alt+Down", title: "macOS: ⇧⌥↓, Windows: Shift+Alt+Down" })
  })

  it("割り当てがあるほかのOSだけをtitleに出す", () => {
    expect(keyFor("osx", { ...keys, linux: "" })).toStrictEqual({ text: "⇧⌥↓", title: "Windows: Shift+Alt+Down" })
    expect(keyFor("osx", { ...keys, win: "" })).toStrictEqual({ text: "⇧⌥↓", title: "Linux: Ctrl+Shift+Alt+Down" })
  })

  it("読者のOSに割り当てが無ければ、コマンドの名前を出す", () => {
    expect(keyFor("osx", { ...keys, osx: "" })).toStrictEqual({
      text: keys.command,
      title: "Windows: Shift+Alt+Down, Linux: Ctrl+Shift+Alt+Down"
    })
    expect(keyFor("win", { command: "x.y", osx: "", win: "", linux: "" })).toStrictEqual({ text: "x.y", title: "x.y" })
    expect(keyFor("win", { command: "", osx: "⌘K", win: "", linux: "" })).toStrictEqual({ text: "unassigned", title: "macOS: ⌘K" })
    expect(keyFor("win", { command: "", osx: "", win: "", linux: "" })).toStrictEqual({ text: "unassigned", title: "" })
    expect(keyFor("win", { command: "", osx: "", win: "Ctrl+K", linux: "" })).toStrictEqual({ text: "Ctrl+K", title: "" })
  })
})

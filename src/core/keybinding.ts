/**
 * VS Codeの`kb(コマンド)`を、既定のキー割り当てに変える表と、原文のサイトと同じ表示のHTML。
 *
 * 原文のリポジトリの`build/keybindings`にある、OSごとのキー割り当てのJSONから作る。
 * キーの書き方は、原文のサイトのHTMLに出る値に合わせる。macOSは修飾キーを記号にしてJSONの順に並べ、矢印も記号にする。
 * WindowsとLinuxは名前を`+`でつなぐ。
 */
import { Option, Schema } from "effect"
import type { Keybinding } from "./segment.ts"
import { escapeForMarkdownHtml } from "./text.ts"

const Bindings = Schema.fromJsonString(Schema.Array(Schema.Struct({ key: Schema.String, command: Schema.String })))
const decodeBindings = Schema.decodeUnknownOption(Bindings)

/** キー割り当てのJSONがあるOS。原文のサイトの`data-osx`などの属性の名前と同じ。 */
export type KeybindingOs = "osx" | "win" | "linux"

const MAC_MODIFIERS: ReadonlyMap<string, string> = new Map([
  ["ctrl", "⌃"],
  ["shift", "⇧"],
  ["alt", "⌥"],
  ["cmd", "⌘"],
  ["meta", "⌘"]
])

const MAC_KEYS: ReadonlyMap<string, string> = new Map([
  ["up", "↑"],
  ["down", "↓"],
  ["left", "←"],
  ["right", "→"]
])

// 先頭を大文字にするだけでは原文と同じにならない名前。
const KEY_NAMES: ReadonlyMap<string, string> = new Map([
  ["pageup", "PageUp"],
  ["pagedown", "PageDown"]
])

const capitalize = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1)

const keyName = (key: string): string => KEY_NAMES.get(key) ?? (key.length === 1 ? key.toUpperCase() : capitalize(key))

// `ctrl++`のように、キーそのものが`+`のことがある。最後の`+`の後ろが空なら、`+`をキーとみなす。
interface Chord {
  readonly modifiers: ReadonlyArray<string>
  readonly key: string
}

const splitChord = (chord: string): Chord => {
  const parts = chord.endsWith("++") ? [...chord.slice(0, -2).split("+"), "+"] : chord.split("+")
  const key = parts.at(-1) ?? ""

  return { modifiers: parts.slice(0, -1), key }
}

const formatChord = (chord: string, os: KeybindingOs): string => {
  const { modifiers, key } = splitChord(chord)

  if (os !== "osx") {
    return [...modifiers.map((modifier) => capitalize(modifier)), keyName(key)].join("+")
  }

  return modifiers.map((modifier) => MAC_MODIFIERS.get(modifier) ?? capitalize(modifier)).join("") + (MAC_KEYS.get(key) ?? keyName(key))
}

/** `ctrl+shift+p`の形のキー割り当てを、読者に見せる形にする。 */
export const formatKeys = (binding: string, os: KeybindingOs): string =>
  binding
    .split(" ")
    .map((chord) => formatChord(chord, os))
    .join(" ")

// コマンドごとに、最後に出てきた割り当てを使う。原文のサイトと同じ。読めないJSONは、割り当てが無いものとして扱う。
const lastBindings = (json: string | undefined): ReadonlyMap<string, string> => {
  const bindings = json === undefined ? [] : Option.getOrElse(decodeBindings(json), () => [])

  return new Map(bindings.map(({ key, command }) => [command, key]))
}

const OS_ORDER: ReadonlyArray<KeybindingOs> = ["win", "linux", "osx"]

/**
 * OSごとのキー割り当てのJSONから、コマンドを割り当てに変える関数を作る。取得できなかったOSのJSONは`undefined`。
 * あるOSに割り当てが無ければ、ほかのOSの割り当てを、そのOSの書き方で使う。どのOSにも無ければ`undefined`。
 */
export const keybindingTable = (
  win: string | undefined,
  osx: string | undefined,
  linux?: string
): ((command: string) => Keybinding | undefined) => {
  const tables = new Map<KeybindingOs, ReadonlyMap<string, string>>([
    ["win", lastBindings(win)],
    ["osx", lastBindings(osx)],
    ["linux", lastBindings(linux)]
  ])

  return (command) => {
    const found = OS_ORDER.map((os) => tables.get(os)?.get(command)).find((key) => key !== undefined)
    const keysFor = (os: KeybindingOs): string => formatKeys(tables.get(os)?.get(command) ?? found ?? "", os)

    return found === undefined ? undefined : { osx: keysFor("osx"), win: keysFor("win"), linux: keysFor("linux") }
  }
}

/** キー割り当てのJSONの、原文のリポジトリでのパス。 */
export const keybindingFile = (os: KeybindingOs): string => `build/keybindings/doc.keybindings.${os}.json`

const keyLabel = (keys: string): string => `<span class="keybinding">${escapeForMarkdownHtml(keys)}</span>`

// 原文のサイトがJavaScriptなしで見せる形。macOSのキーを主に、WindowsとLinuxを括弧に添える。同じキーはまとめる。
const fallbackText = (keys: Keybinding): string => {
  if (keys.osx === keys.win && keys.win === keys.linux) {
    return keyLabel(keys.osx)
  }

  return keys.win === keys.linux
    ? `${keyLabel(keys.osx)} (Windows, Linux ${keyLabel(keys.win)})`
    : `${keyLabel(keys.osx)} (Windows ${keyLabel(keys.win)}, Linux ${keyLabel(keys.linux)})`
}

/** `kb(コマンド)`を、原文のサイトと同じく3つのOSのキーを持つHTMLにする。表示するOSは、サイトの島が選ぶ。 */
export const keybindingHtml = (command: string, keys: Keybinding): string =>
  `<span class="dynamic-keybinding" data-command="${escapeForMarkdownHtml(command)}" data-osx="${escapeForMarkdownHtml(keys.osx)}" ` +
  `data-win="${escapeForMarkdownHtml(keys.win)}" data-linux="${escapeForMarkdownHtml(keys.linux)}">${fallbackText(keys)}</span>`

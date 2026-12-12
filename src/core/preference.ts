/**
 * 読者ごとに変わる表示の選び方。原文のサイトの配信JSと同じ規則で、どのプラットフォーム、ツール、コードの言語、タブ、
 * キー割り当てを見せるかを決める。ブラウザの島が、URL、cookie、保存領域、UAから読んだ値を渡して使う。
 */

/** 選択肢の1つ。`value`は原文のサイトのクエリやcookieに書く値、`label`はタブに出す名前。 */
export interface Choice {
  readonly value: string
  readonly label: string
}

/** GitHub Docsのプラットフォーム。原文のサイトと同じく、この順に並べる(src/tools/components/PlatformPicker.tsx)。 */
export const PLATFORMS: ReadonlyArray<Choice> = [
  { value: "mac", label: "Mac" },
  { value: "windows", label: "Windows" },
  { value: "linux", label: "Linux" }
]

/** GitHub Docsのツール。原文のサイトの`allTools`(src/tools/lib/all-tools.ts)と同じ順と名前。タブもこの順に並ぶ。 */
export const ALL_TOOLS: ReadonlyArray<Choice> = [
  { value: "vscode", label: "Visual Studio Code" },
  { value: "jetbrains", label: "JetBrains IDEs" },
  { value: "visualstudio", label: "Visual Studio" },
  { value: "cli", label: "GitHub CLI" },
  { value: "webui", label: "Web browser" },
  { value: "eclipse", label: "Eclipse" },
  { value: "desktop", label: "Desktop" },
  { value: "vimneovim", label: "Vim/Neovim" },
  { value: "azure_data_studio", label: "Azure Data Studio" },
  { value: "xcode", label: "Xcode" },
  { value: "curl", label: "curl" },
  { value: "javascript", label: "JavaScript" },
  { value: "windowsterminal", label: "Windows Terminal" },
  { value: "codespaces", label: "Codespaces" },
  { value: "api", label: "API" },
  { value: "mobile", label: "Mobile" },
  { value: "copilotcli", label: "Copilot CLI" },
  { value: "bash", label: "Bash" },
  { value: "powershell", label: "PowerShell" },
  { value: "skillsets", label: "Skillsets" },
  { value: "agents", label: "Agents" },
  { value: "jetbrains_beta", label: "JetBrains IDEs (Beta)" },
  { value: "github_mobile", label: "GitHub Mobile" },
  { value: "ides", label: "IDEs" },
  { value: "importer_cli", label: "GitHub Enterprise Importer CLI" }
]

/** 切り替えの種類。GitHub Docsのクエリの名前(`?platform=`、`?tool=`)と同じ。 */
export type Scope = "platform" | "tool"

/** 本文の要素が、どの切り替えのどの値のときに見えるか。 */
interface Toggle {
  readonly scope: Scope
  readonly value: string
}

const CHOICES: Readonly<Record<Scope, ReadonlyArray<Choice>>> = { platform: PLATFORMS, tool: ALL_TOOLS }

const known = (scope: Scope, value: string): boolean => CHOICES[scope].some((choice) => choice.value === value)

const prefixed = (name: string): Toggle | undefined => {
  for (const scope of ["platform", "tool"] as const) {
    const value = name.slice(scope.length + 1)

    if (name.startsWith(`${scope}-`) && known(scope, value)) {
      return { scope, value }
    }
  }

  return undefined
}

/**
 * 要素のclassから、切り替えの対象かを判定する。原文のサイトの`classifyToggleClass`と同じく、
 * `ghd-tool`はプラットフォームの名前を先に見て、次にツールの名前を見る。`platform-mac`や`tool-cli`のような
 * 接頭辞のclassは、最初に当てはまったものを使う。知らない名前では隠さない。
 */
export const toggleOf = (classes: ReadonlyArray<string>): Toggle | undefined => {
  if (classes.includes("ghd-tool")) {
    const platform = classes.find((name) => known("platform", name))

    if (platform !== undefined) {
      return { scope: "platform", value: platform }
    }

    const tool = classes.find((name) => known("tool", name))

    return tool === undefined ? undefined : { scope: "tool", value: tool }
  }

  for (const name of classes) {
    const toggle = prefixed(name)

    if (toggle !== undefined) {
      return toggle
    }
  }

  return undefined
}

/** 本文に出てきた値から、タブに並べる選択肢を作る。並びは本文の順ではなく、原文のサイトの一覧の順。 */
export const choicesOf = (scope: Scope, found: ReadonlySet<string>): ReadonlyArray<Choice> =>
  CHOICES[scope].filter((choice) => found.has(choice.value))

/** ブラウザのUAから、原文のサイトの`parseUserAgent`と同じ規則でOSの名前を取り出す。iPhoneとiPadは`mac`にする。 */
export const osOfUserAgent = (userAgent: string): string => {
  const ua = userAgent.toLowerCase()

  const patterns: ReadonlyArray<readonly [RegExp, string]> = [
    [/(?:iphone os|ipad os|cpu os) [^);]+/, "mac"],
    [/mac os x [^);]+/, "mac"],
    [/windows [^);]+/, "windows"],
    [/android [^);]+/, "android"],
    [/cros [^);]+/, "cros"],
    [/linux [^);]+/, "linux"]
  ]

  return patterns.find(([pattern]) => pattern.test(ua))?.[1] ?? "other"
}

/** 読者の側から読んだ値。無いものは`undefined`。 */
interface Signals {
  /** URLのクエリの値。 */
  readonly query: string | undefined
  /** cookieの値。 */
  readonly cookie: string | undefined
}

const valid = (choices: ReadonlyArray<Choice>, value: string | undefined): value is string =>
  value !== undefined && choices.some((choice) => choice.value === value)

/**
 * 見せるプラットフォームを決める。原文のサイトの`InArticlePicker`と`PlatformPicker`と同じく、
 * クエリ、前付けの`defaultPlatform`、cookie(`os_preferred`)、読者のOS、選択肢の最後の順に見る。
 */
export const choosePlatform = (
  choices: ReadonlyArray<Choice>,
  signals: Signals & { readonly defaultValue: string | undefined; readonly os: string }
): string => {
  if (valid(choices, signals.query)) {
    return signals.query
  }

  if (signals.defaultValue !== undefined && signals.defaultValue !== "") {
    return signals.defaultValue
  }

  if (valid(choices, signals.cookie)) {
    return signals.cookie
  }

  return valid(choices, signals.os) ? signals.os : (choices.at(-1)?.value ?? "")
}

/**
 * 見せるツールを決める。原文のサイトの`ToolPicker`と同じく、クエリ、cookie(`tool_preferred`)、
 * 本文にあれば前付けの`defaultTool`、`webui`、`cli`、選択肢の先頭の順に見る。
 */
export const chooseTool = (choices: ReadonlyArray<Choice>, signals: Signals & { readonly defaultValue: string | undefined }): string => {
  if (valid(choices, signals.query)) {
    return signals.query
  }

  if (valid(choices, signals.cookie)) {
    return signals.cookie
  }

  const fallback = [signals.defaultValue, "webui", "cli"].find((value) => valid(choices, value))

  return fallback ?? choices[0]?.value ?? ""
}

/** タブの組で見せるタブを決める。保存した値(cookieか保存領域)がこの組にあればそれを、無ければ先頭。 */
export const chooseTab = (choices: ReadonlyArray<Choice>, signals: Signals): string => {
  if (valid(choices, signals.query)) {
    return signals.query
  }

  return valid(choices, signals.cookie) ? signals.cookie : (choices[0]?.value ?? "")
}

/**
 * VS Codeのタブの値。原文のサイトは、タブの名前を小文字にして記号をハイフンにした値を`data-tab-value`にし、
 * URLのクエリと保存領域に書く。名前から値が作れなければ、順番から作る。
 */
export const tabValue = (label: string, index: number): string => {
  const value = label
    .toLowerCase()
    .replaceAll(/[^a-z0-9]+/g, "-")
    .replaceAll(/^-|-$/g, "")

  return value === "" ? `tab-${index}` : value
}

/** VS Codeのキー割り当ての、OSの名前。原文のサイトの`data-osx`、`data-win`、`data-linux`の接尾辞。 */
export type KeyOs = "osx" | "win" | "linux"

/** VS CodeのサイトのJSと同じく、UAに`Macintosh`、`Windows`、`Linux`の順で探してOSを決める。分からなければ`undefined`。 */
export const keyOsOfUserAgent = (userAgent: string): KeyOs | undefined => {
  if (userAgent.includes("Macintosh")) {
    return "osx"
  }

  if (userAgent.includes("Windows")) {
    return "win"
  }

  return userAgent.includes("Linux") ? "linux" : undefined
}

/** 1つのコマンドの、OSごとのキー。割り当てが無いOSは空文字列。 */
interface Keys {
  readonly command: string
  readonly osx: string
  readonly win: string
  readonly linux: string
}

const OTHERS: Readonly<Record<KeyOs, readonly [[KeyOs, string], [KeyOs, string]]>> = {
  osx: [
    ["win", "Windows"],
    ["linux", "Linux"]
  ],
  win: [
    ["osx", "macOS"],
    ["linux", "Linux"]
  ],
  linux: [
    ["osx", "macOS"],
    ["win", "Windows"]
  ]
}

interface KeyLabel {
  readonly text: string
  readonly title: string
}

/**
 * 読者のOSのキーと、ほかのOSのキーを並べた`title`。VS Codeのサイトの`/dist/index.js`と同じ書き方にする。
 * 読者のOSに割り当てが無ければ、コマンドの名前を出す。
 */
export const keyFor = (os: KeyOs, keys: Keys): KeyLabel => {
  const own = keys[os]
  const others = OTHERS[os].flatMap(([other, name]) => (keys[other] === "" ? [] : [`${name}: ${keys[other]}`]))

  if (others.length > 0) {
    return { text: own === "" ? keys.command || "unassigned" : own, title: others.join(", ") }
  }

  return own === "" ? { text: keys.command || "unassigned", title: keys.command } : { text: own, title: "" }
}

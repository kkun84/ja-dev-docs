/**
 * 原文のサイトが本文に足す部品の文言とリンク。コードブロックの言語名、VS Codeで開くリンク、動画のリンク、
 * リリースノートの一覧を、原文のサイトと同じ規則で作る。
 */
import { navItem, type NavTree } from "./nav.ts"

// GitHub Docsのコードブロックの見出しに出す言語名(data/code-languages.yml)。
const GITHUB_LANGUAGES: ReadonlyMap<string, string> = new Map([
  ["bash", "Bash"],
  ["bicep", "Bicep"],
  ["copilot", "Copilot prompt"],
  ["csharp", "C#"],
  ["dockerfile", "Dockerfile"],
  ["golang", "Go"],
  ["graphql", "GraphQL"],
  ["groovy", "Groovy"],
  ["html", "HTML"],
  ["http", "HTTP"],
  ["java", "Java"],
  ["javascript", "JavaScript"],
  ["json", "JSON"],
  ["jsonc", "JSONC"],
  ["markdown", "Markdown"],
  ["mermaid", "Mermaid"],
  ["perl", "Perl"],
  ["powershell", "PowerShell"],
  ["python", "Python"],
  ["ruby", "Ruby"],
  ["rust", "Rust"],
  ["scss", "SCSS"],
  ["shell", "Shell"],
  ["sql", "SQL"],
  ["swift", "Swift"],
  ["text", "Text"],
  ["typescript", "TypeScript"],
  ["xml", "XML"],
  ["yaml", "YAML"]
])

/** GitHub Docsのコードブロックの見出しの言語名。一覧に無い言語は、書かれたまま出す。 */
export const githubLanguageLabel = (language: string): string => GITHUB_LANGUAGES.get(language) ?? language

// GitHub Docsのコードのタブの名前。原文のサイトは、言語の名前を前付けの無いこの表記で出す。
const CODE_TABS: ReadonlyMap<string, string> = new Map([
  ["typescript", "TypeScript"],
  ["python", "Python"],
  ["go", "Go"],
  ["rust", "Rust"],
  ["dotnet", ".NET"],
  ["java", "Java"]
])

/** GitHub Docsのコードのタブ(`{% codetab %}`)の名前。 */
export const codeTabLabel = (language: string): string => CODE_TABS.get(language) ?? githubLanguageLabel(language)

// VS Codeのサイトのコードブロックの言語名(/dist/index.jsの表)。
const VSCODE_LANGUAGES: ReadonlyMap<string, string> = new Map([
  ["js", "JavaScript"],
  ["javascript", "JavaScript"],
  ["ts", "TypeScript"],
  ["typescript", "TypeScript"],
  ["py", "Python"],
  ["python", "Python"],
  ["java", "Java"],
  ["cpp", "C++"],
  ["c", "C"],
  ["cs", "C#"],
  ["csharp", "C#"],
  ["php", "PHP"],
  ["rb", "Ruby"],
  ["ruby", "Ruby"],
  ["go", "Go"],
  ["rs", "Rust"],
  ["rust", "Rust"],
  ["swift", "Swift"],
  ["kt", "Kotlin"],
  ["kotlin", "Kotlin"],
  ["scala", "Scala"],
  ["sh", "Shell"],
  ["bash", "Bash"],
  ["zsh", "Zsh"],
  ["ps1", "PowerShell"],
  ["powershell", "PowerShell"],
  ["sql", "SQL"],
  ["html", "HTML"],
  ["xml", "XML"],
  ["css", "CSS"],
  ["scss", "SCSS"],
  ["sass", "Sass"],
  ["less", "Less"],
  ["json", "JSON"],
  ["yaml", "YAML"],
  ["yml", "YAML"],
  ["toml", "TOML"],
  ["md", "Markdown"],
  ["markdown", "Markdown"],
  ["dockerfile", "Dockerfile"],
  ["makefile", "Makefile"],
  ["vim", "Vim"],
  ["r", "R"],
  ["matlab", "MATLAB"],
  ["lua", "Lua"],
  ["perl", "Perl"],
  ["diff", "Diff"],
  ["text", "Text"],
  ["plaintext", "Text"],
  ["prompt", "Prompt"]
])

const capitalize = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()

/** VS Codeのコードブロックの言語名。`prompt-ask`は`Prompt (Ask)`のように書く。 */
export const vscodeLanguageLabel = (language: string): string => {
  const lower = language.toLowerCase()
  const known = VSCODE_LANGUAGES.get(lower)
  if (known !== undefined) {
    return known
  }
  return lower.startsWith("prompt-") ? `Prompt (${capitalize(language.slice("prompt-".length))})` : capitalize(language)
}

/** VS Codeのチャットに渡すプロンプトのコードブロックなら、チャットのエージェントの名前。`prompt`は`agent`。 */
export const promptAgent = (language: string): string | undefined => {
  const lower = language.toLowerCase()
  if (lower === "prompt") {
    return "agent"
  }
  return lower.startsWith("prompt-") && lower.length > "prompt-".length ? lower.slice("prompt-".length) : undefined
}

/** VS Codeの版。安定版とInsiders。 */
type Edition = "stable" | "insiders"

const SCHEMES: Readonly<Record<Edition, string>> = { stable: "vscode", insiders: "vscode-insiders" }

/** プロンプトをVS Codeのチャットで開くURL。VS Codeのサイトと同じく、`prompt`の前の`&`は`%26`のまま書く。 */
export const promptUrl = (edition: Edition, agent: string, prompt: string): string =>
  `${SCHEMES[edition]}://GitHub.Copilot-Chat/chat?agent=${encodeURIComponent(agent)}%26prompt=${encodeURIComponent(prompt)}`

/** 設定をVS Codeの設定エディターで開くURL。 */
export const settingUrl = (edition: Edition, id: string): string => `${SCHEMES[edition]}://settings/${id}`

const YOUTUBE_EMBED = /^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]+)/

/**
 * YouTubeの埋め込みのURLから、YouTubeで見るURLを作る。埋め込みでなければ`undefined`。
 * このサイトは他のサイトのフレームを本文に入れないので、動画はYouTubeへのリンクにする。
 */
export const youtubeWatchUrl = (src: string): string | undefined => {
  const id = YOUTUBE_EMBED.exec(src)?.[1]
  return id === undefined ? undefined : `https://www.youtube.com/watch?v=${id}`
}

const RELEASE_NOTE = /^code\.visualstudio\.com\/updates\/v1_(\d+)$/

/** VS Codeのリリースノートのページなら、1.の後の版の番号。 */
export const releaseMinor = (page: string): number | undefined => {
  const match = RELEASE_NOTE.exec(page)
  return match?.[1] === undefined ? undefined : Number(match[1])
}

/** 原文のサイトの左の「Updates」に並ぶ版の数。Insidersと「View All Releases」は別。 */
const LISTED_RELEASES = 20

/**
 * VS Codeのリリースノートの左の「Updates」。原文のサイトと同じく、Insiders、新しい順の版、全リリースへのリンクを並べる。
 * 原文のサイトの最新の版はビルドのときには分からないので、訳した中で最新の版を最新とみなす。
 */
export const releaseNotesNav = (pages: ReadonlyArray<string>): NavTree | undefined => {
  const versions = latestReleases(pages, LISTED_RELEASES)
  const latest = versions[0]
  if (latest === undefined) {
    return undefined
  }
  return {
    title: "Updates",
    page: undefined,
    items: [
      navItem("Insiders", { page: releasePage(latest + 1) }),
      ...versions.map((minor) => navItem(`1.${minor}`, { page: releasePage(minor) })),
      navItem("View All Releases", { url: "https://code.visualstudio.com/updates/archive" })
    ]
  }
}

/** VS Codeのリリースノートのページの場所。 */
export const releasePage = (minor: number): string => `code.visualstudio.com/updates/v1_${minor}`

/**
 * 訳した中で最新の版から古い方へ、`count`個の版の番号。訳していない版も、間を飛ばさずに入れる。1.1より古くはしない。
 * リリースノートが無ければ空。
 */
export const latestReleases = (pages: ReadonlyArray<string>, count: number): ReadonlyArray<number> => {
  const minors = pages.flatMap((page) => {
    const minor = releaseMinor(page)
    return minor === undefined ? [] : [minor]
  })
  const latest = Math.max(0, ...minors)
  return Array.from({ length: Math.min(count, latest) }, (_, index) => latest - index)
}

/** カテゴリのページの、下のページ1つ。 */
interface ChildPage {
  readonly path: string
  readonly title: string
  readonly intro: string | undefined
}

/**
 * GitHub Docsのカテゴリのページに出す、下のページの一覧のMarkdown。原文のサイトと同じく、題名のリンクと導入文を並べる。
 * リンクの書き換えは、ほかの本文と同じく描画した後に行う。
 */
export const childPagesMarkdown = (children: ReadonlyArray<ChildPage>): string =>
  children
    .map((child) => {
      const link = `- [${child.title.replaceAll(/[[\]\\]/g, (char) => `\\${char}`)}](${child.path})`
      const intro = child.intro?.trim() ?? ""
      return intro === "" ? link : `${link}\n\n${intro.replaceAll(/^/gm, "  ")}`
    })
    .join("\n")

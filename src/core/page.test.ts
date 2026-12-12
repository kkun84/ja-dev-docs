import { readdirSync, readFileSync } from "node:fs"
import type { Nodes } from "mdast"
import { describe, expect, it } from "vitest"
import { parseMarkdown } from "./markdown.ts"
import { tokenIds } from "./mask.ts"
import {
  judge,
  legendFor,
  planPage,
  renderPage,
  splitFrontMatter,
  unresolvedLiquid,
  untranslatedIds,
  type PlanOptions,
  type RenderOptions
} from "./page.ts"
import type { Keybinding, Segment } from "./segment.ts"

const directory = new URL("../../test/fixtures/", import.meta.url)
const fixtures = readdirSync(directory).filter((name) => name.endsWith(".md") && name !== "README.md")

type Translate = (segments: ReadonlyArray<Segment>) => ReadonlyMap<number, string>

// 断片の文頭に「訳」を付けるだけの偽の翻訳。目印やHTMLタグは保つ。
// HTMLの行では、先頭のタグの後ろに付ける(本物の訳も、先頭のタグはそのまま残す)。
// 番号と空白で始まる断片(番号付きの見出し)では、番号の後ろに付ける。番号の前に付けると、番号付きリストの形が崩れるため。
const fake: Translate = (segments) =>
  new Map(segments.map((segment) => [segment.id, segment.text.replace(/^((?:<[^>]+>)*(?:\d+\.[ \t])?)/, "$1訳")]))

const nothing: Translate = () => new Map()
const echo: Translate = (segments) => new Map(segments.map((segment) => [segment.id, segment.text]))

// 断片の原文(目印入り)から訳を作る。
const rewrite =
  (translate: (text: string) => string): Translate =>
  (segments) =>
    new Map(segments.map((segment) => [segment.id, translate(segment.text)]))

const constant =
  (text: string): Translate =>
  (segments) =>
    new Map(segments.map((segment) => [segment.id, text]))

// 値を決められない変数や、割り当ての無いコマンド。
const NO_VALUES: ReadonlyMap<string, string> = new Map()
const NO_KEYS: ReadonlyMap<string, Keybinding> = new Map()
const unknownVariable = (path: string): string | undefined => NO_VALUES.get(path)
const unknownCommand = (command: string): Keybinding | undefined => NO_KEYS.get(command)
const keybinding = (): Keybinding => ({ osx: "⇧⌘P", win: "Ctrl+Shift+P", linux: "Ctrl+Shift+P" })

const variables = (path: string): string | undefined => (path === "product.prodname_copilot_short" ? "Copilot" : undefined)

const run = (text: string, translate: Translate, options: Partial<PlanOptions & RenderOptions> = {}) => {
  const plan = planPage(text, { seed: "test", variables, ...options })
  const verdict = judge(plan, plan.segments, translate(plan.segments))

  return {
    plan,
    verdict,
    markdown: renderPage(plan, verdict.accepted, { glossary: {}, ...options }),
    untranslated: untranslatedIds(plan, verdict.accepted)
  }
}

const INLINE_TYPES: ReadonlySet<string> = new Set(["text", "inlineCode", "emphasis", "strong", "link", "html", "break"])

const describeNode = (node: Nodes, depth: number): string => {
  const level = "depth" in node ? String(node.depth) : ""
  const code = node.type === "code" ? `:${node.value}` : ""
  const rows = node.type === "table" ? `:${node.children.length}` : ""

  return `${depth}:${node.type}${level}${code}${rows}`
}

// 見出し、リスト、表、コードブロックの並び。文の中身は含めない。
const structure = (markdown: string): ReadonlyArray<string> => {
  const walk = (node: Nodes, depth: number): ReadonlyArray<string> => [
    ...(INLINE_TYPES.has(node.type) ? [] : [describeNode(node, depth)]),
    ...("children" in node ? node.children.flatMap((child) => walk(child, depth + 1)) : [])
  ]

  return walk(parseMarkdown(splitFrontMatter(markdown).body), 0)
}

// VS Codeのタブとaction-cardのタグの行と、それを直したHTMLの行。
const BLOCK_TAG = /^[ \t]*\{%-?\s*\/?(?:tabs|tab|action-card)\b/m

const BLOCK_TAG_LINE =
  /^[ \t]*(?:\{%-?\s*\/?(?:tabs|tab|action-card)\b.*%\}|<div class="(?:docs-switcher|docs-switcher-panel|action-card)"[^>]*>|<\/div>)[ \t]*$/

// ブロックのタグの行と空行を除く。タグをHTMLにすると、前後に空行が入るため。
const withoutBlockTags = (markdown: string): string =>
  markdown
    .split("\n")
    .filter((line) => line.trim() !== "" && !BLOCK_TAG_LINE.test(line))
    .join("\n")

describe.each(fixtures)("%s", (name) => {
  const text = readFileSync(new URL(name, directory), "utf8")

  it("訳が無ければ本文を原文のまま組み立て直す。ブロックのタグだけは、前後に空行を置いたHTMLにする", () => {
    const result = run(text, nothing, { variables: unknownVariable })
    const body = splitFrontMatter(result.markdown).body

    expect(withoutBlockTags(body)).toBe(withoutBlockTags(splitFrontMatter(text).body))

    if (!BLOCK_TAG.test(text)) {
      expect(body).toBe(splitFrontMatter(text).body)
    }

    expect(result.untranslated).toHaveLength(result.plan.segments.length)
  })

  // ブロックのタグがあるページは、タグをHTMLにした分だけ原文と形が違うので、訳さずに組み立てたものと比べる。
  it("訳しても見出し、リスト、表、コードブロックの構造は原文と同じ", () => {
    const result = run(text, fake)
    const expected = BLOCK_TAG.test(text) ? run(text, nothing).markdown : text

    expect(result.untranslated).toStrictEqual([])
    expect(structure(result.markdown)).toStrictEqual(structure(expected))
    // 大きな原文を2度組み立てるので、カバレッジを取りながら並べて動かすと既定の5秒を超えることがある。
  }, 30_000)
})

describe("モデルの出力を信用しない", () => {
  it.each([
    ["引用になる", "This is a sentence with words.\n", "> これは文です。", "block structure"],
    ["リストになる", "This is a sentence with words.\n", "1. Foo これは文です。", "block structure"],
    ["リンクを足す", "This is a sentence with words.\n", "これは[文](javascript:alert(1))です。", "new link"],
    ["閉じていないタグを足す", "This is a sentence with words.\n", "これは<img src=x onerror=alert(1) 文です。", "html tag"],
    ["改行を足す", "This is a sentence with words.\n", "これは\n文です。", "newline"],
    ["知らない目印を足す", "This is a sentence with words.\n", "これは⟦ZZZZ⟧文です。", "placeholder"],
    ["目印の括弧を壊す", "This is a sentence with words.\n", "これは⟦文です。", "broken placeholder"],
    ["表のセルに|を足す", "| a |\n| - |\n| This is the cell text. |\n", "これは | セルです。", "table pipe"]
  ])("%s訳は採らない", (_name, source, output, error) => {
    const result = run(
      source,
      (segments) => new Map(segments.map((segment) => [segment.id, /sentence|cell/.test(segment.text) ? output : `訳${segment.text}`]))
    )

    expect(result.untranslated).toHaveLength(1)
    expect(result.verdict.failed[0]?.errors).toContain(error)
  })

  it("返ってこなかった断片は、原文のまま残す", () => {
    const result = run("First sentence here.\n\nSecond sentence here.\n", (segments) => new Map(fake(segments.slice(0, 1))))

    expect(result.verdict.failed).toStrictEqual([{ id: 2, errors: ["missing"] }])
    expect(result.markdown).toBe("訳First sentence here.\n\nSecond sentence here.\n")
  })

  it("目印を落とした訳は採らない", () => {
    const result = run("Run `git push` to push.\n", constant("目印を落とした訳です"))

    expect(result.verdict.failed).toStrictEqual([{ id: 1, errors: ["placeholder"] }])
  })

  it("1文字だけ書き間違えた目印は直して採る", () => {
    const result = run("Run `git push` to push.\n", (segments) => {
      const [id = ""] = tokenIds(segments[0]?.text ?? "")

      return new Map([[1, `⟦${id.slice(0, 3)}${id.endsWith("A") ? "B" : "A"}⟧を実行してpushします。`]])
    })

    expect(result.markdown).toBe("`git push`を実行してpushします。\n")
  })

  it("英文のまま返した断片は訳し漏れとして落とす", () => {
    expect(run("This sentence has more than four words.\n", echo).untranslated).toStrictEqual([1])
  })

  it("製品名だけの断片は英語のままでよい", () => {
    expect(run("Visual Studio Code 1.147 (Insiders)\n", echo).untranslated).toStrictEqual([])
  })

  it("リンクだけの断片は、題名を英語のまま残してよい", () => {
    expect(run("* [Roles in an organization](/organizations/roles)\n", echo).untranslated).toStrictEqual([])
  })
})

describe("組み立て", () => {
  it("Setext見出しの下線を残す", () => {
    expect(run("Getting started here\n====\n\nBody text.\n", fake).markdown).toBe("訳Getting started here\n====\n\n訳Body text.\n")
  })

  it("ATX見出しの記号と、閉じの#を残す", () => {
    expect(run("## Getting started ##\n", fake).markdown).toBe("## 訳Getting started ##\n")
  })

  it("<pre>の中は訳さない", () => {
    expect(run("<div>\n<p>Some text here.</p>\n<pre>\nkeep this line\n</pre>\n</div>\n", fake).markdown).toBe(
      "<div>\n<p>訳Some text here.</p>\n<pre>\nkeep this line\n</pre>\n</div>\n"
    )
  })

  it("硬い改行を保つ", () => {
    expect(run("> First line  \n> second line\n", fake).markdown).toBe("> 訳First line  \n> second line\n")
  })

  it("アラートの種類の行を残し、中身だけを訳す", () => {
    expect(run("> [!NOTE]\n> Read this first.\n", fake).markdown).toBe("> [!NOTE]\n> 訳Read this first.\n")
  })

  it("表のセルの中身だけを訳す", () => {
    expect(run("| Name | Use |\n| --- | --- |\n| `a` | Does things |\n", fake).markdown).toBe(
      "| 訳Name | 訳Use |\n| --- | --- |\n| `a` | 訳Does things |\n"
    )
  })

  it("コードブロックとHTMLコメントはそのまま残す", () => {
    const text = "```js\nconst words = 1\n```\n\n<!-- keep this comment -->\n\nSome text here.\n"

    expect(run(text, fake).markdown).toBe(text.replace("Some text", "訳Some text"))
  })

  it("裸のURLの前後の空白を残す", () => {
    const result = run(
      "See https://example.com/docs for the details.\n",
      (segments) => new Map([[1, `詳細は⟦${tokenIds(segments[0]?.text ?? "")[0]}⟧を参照してください。`]])
    )

    expect(result.markdown).toBe("詳細は https://example.com/docs を参照してください。\n")
  })

  it("日本語と英数字の間の空白を除く", () => {
    expect(run("This is the tenth feature of Copilot.\n", constant("これは Copilot の 10 個目の機能です。")).markdown).toBe(
      "これはCopilotの10個目の機能です。\n"
    )
  })

  it("番号で始まる見出しは、番号の後ろの空白を残す", () => {
    expect(run("## 1. Create a project folder\n", constant("1. プロジェクトのフォルダーを作る")).markdown).toBe(
      "## 1. プロジェクトのフォルダーを作る\n"
    )
  })

  it("kb()を、3つのOSの既定のキー割り当てを持つHTMLにする。行内コードに書いたkb()も、コードにしない", () => {
    const html =
      '<span class="dynamic-keybinding" data-command="workbench.action.showCommands" data-osx="⇧⌘P" data-win="Ctrl+Shift+P" ' +
      'data-linux="Ctrl+Shift+P"><span class="keybinding">⇧⌘P</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+P</span>)</span>'

    expect(run("Press kb(workbench.action.showCommands) to open it.\n", fake, { keybinding }).markdown).toBe(
      `訳Press ${html} to open it.\n`
    )
    expect(run("Press `kb(workbench.action.showCommands)` to open it.\n", fake, { keybinding }).markdown).toBe(
      `訳Press ${html} to open it.\n`
    )
  })

  it("割り当ての無いkb()は、コマンドの名前をコードとして出す", () => {
    expect(run("Press kb(some.command) to open it.\n", fake, { keybinding: unknownCommand }).markdown).toBe(
      "訳Press `some.command` to open it.\n"
    )
  })

  it("変数は値に戻し、用語集に訳語があればその訳語で戻す", () => {
    const text = "Use {% data variables.product.prodname_copilot_short %} today.\n"

    expect(run(text, fake).markdown).toBe("訳Use Copilot today.\n")
    expect(run(text, fake, { glossary: { "product.prodname_copilot_short": "コパイロット" } }).markdown).toBe("訳Use コパイロット today.\n")
  })

  it("値を決められない変数とLiquidのタグは、原文のまま戻す", () => {
    const text = "Use {% data variables.product.unknown %} and {{ site.name }} today.\n"

    expect(run(text, fake).markdown).toBe(`訳${text}`)
  })
})

describe("VS Codeのタブ、action-card、機能の状態", () => {
  const VSCODE_VARIABLES = new Map([
    ["copilot.chat_view", "Chat view"],
    ["product.prodname_vscode_shortname", "VS Code"]
  ])

  const vscodeVariables = (path: string): string | undefined => VSCODE_VARIABLES.get(path)

  const tabs = [
    "Pick one.",
    '{% tabs id="agent-surface" %}',
    '{% tab label="{% data variables.copilot.chat_view %}" %}',
    "",
    "1. Open the view.",
    "{% /tab %}",
    '{% tab label="Agents window" %}',
    "Open the window.",
    "{% /tab %}",
    "{% /tabs %}",
    ""
  ].join("\n")

  it("タブを、ラベルの変数を値か訳語にしたHTMLのブロックにし、中のMarkdownは訳す", () => {
    const result = run(tabs, fake, { variables: vscodeVariables, glossary: { "copilot.chat_view": "チャットビュー" } })

    expect(result.markdown).toBe(
      [
        "訳Pick one.",
        "",
        '<div class="docs-switcher" data-switcher-id="agent-surface">',
        "",
        "",
        '<div class="docs-switcher-panel" data-label="チャットビュー">',
        "",
        "",
        "1. 訳Open the view.",
        "",
        "</div>",
        "",
        "",
        '<div class="docs-switcher-panel" data-label="Agents window">',
        "",
        "訳Open the window.",
        "",
        "</div>",
        "",
        "",
        "</div>",
        "",
        ""
      ].join("\n")
    )
  })

  it("タブのタグは、そのまま返した訳でも、ページ全体の構造の検査で落ちない", () => {
    const result = run(tabs, echo, { variables: vscodeVariables })

    expect(result.verdict.failed.filter((failed) => failed.errors.includes("page structure"))).toStrictEqual([])
    expect(tokenIds(result.markdown)).toStrictEqual([])
    expect(result.markdown).not.toContain("{%")
  })

  it("リストの直後の閉じタグも、リストの外のHTMLのブロックにする", () => {
    const text = [
      '{% action-card title="Learn {% data variables.product.prodname_vscode_shortname %} features" display="sidebar" %}',
      "Get familiar with the editor.",
      "",
      "* [Start the tutorial](/docs/editing/getting-started/editor-tutorial.md)",
      "{% /action-card %}",
      ""
    ].join("\n")

    const markdown = run(text, fake, { variables: vscodeVariables }).markdown
    const html = parseMarkdown(markdown).children.filter((node) => node.type === "html")

    expect(markdown).toContain('<div class="action-card" data-title="Learn VS Code features" data-display="sidebar">\n\n訳Get familiar')
    expect(html.map((node) => node.value)).toStrictEqual([
      '<div class="action-card" data-title="Learn VS Code features" data-display="sidebar">',
      "</div>"
    ])
  })

  it("displayの無いaction-cardは、原文と同じく本文の中に出すものにする", () => {
    expect(run('{% action-card title="Try it" %}\nTry the feature.\n{% /action-card %}\n', fake).markdown).toContain(
      '<div class="action-card" data-title="Try it" data-display="inline">'
    )
  })

  it("コードブロックの中のタグは変えない", () => {
    const text = '```markdown\n{% tabs id="x" %}\n{% /tabs %}\n```\n'

    expect(run(text, fake).markdown).toBe(text)
  })

  it("feature()を、機能の状態のバッジにする。状態の分からない機能は原文のまま残す", () => {
    const feature = (id: string) =>
      id === "cloud-sessions" ? { state: "experimental" as const, label: "Cloud sessions", message: undefined, date: undefined } : undefined

    const text = "Use cloud sessions `feature(cloud-sessions)` or `feature(unknown)` today.\n"

    expect(run(text, fake, { feature }).markdown).toBe(
      "訳Use cloud sessions " +
        '<span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--experimental" data-feature="cloud-sessions" ' +
        'data-status="experimental" data-description="Cloud sessionsは試験的な機能です。変わったり、削除されたりすることがあります。">試験的</span>' +
        " or `feature(unknown)` today.\n"
    )
  })

  it("タブとaction-cardのタグは、展開できずに残ったタグに数えない", () => {
    // 変数はすべて値があるものとし、タグだけを見る。
    const everyVariable = (path: string): string => path
    expect(unresolvedLiquid(tabs, everyVariable)).toStrictEqual([])
    expect(unresolvedLiquid('{% action-card title="x" %}\n{% /action-card %}\n', everyVariable)).toStrictEqual([])
  })
})

describe("リンクとHTML", () => {
  it("自動リンクと行内のHTMLタグを保つ", () => {
    expect(run('See <https://example.com/a> and <a href="/docs/x">the guide</a> now.\n', fake).markdown).toBe(
      '訳See <https://example.com/a> and <a href="/docs/x">the guide</a> now.\n'
    )
  })

  it("HTMLタグのリンク先を書き換えた訳は採らない", () => {
    const result = run('Read <a href="/docs/x">the guide</a> now.\n', constant('<a href="https://evil.example/">ガイド</a>を読みます。'))

    expect(result.verdict.failed[0]?.errors).toStrictEqual(["html tag", "new link"])
  })

  it("画像と参照リンクの定義は、参照先を変えない", () => {
    const text = "![Screenshot of the panel](images/panel.png)\n\nSee [the docs][docs] here.\n\n[docs]: https://example.com/docs\n"

    expect(run(text, fake).markdown).toBe(
      "訳![Screenshot of the panel](images/panel.png)\n\n訳See [the docs][docs] here.\n\n[docs]: https://example.com/docs\n"
    )
  })

  it("引用の中のHTMLブロックは、行頭の>を残して行ごとに訳す", () => {
    expect(run("> <div>\n> Some text here.\n> </div>\n", fake).markdown).toBe("> <div>\n> 訳Some text here.\n> </div>\n")
  })

  it("複数行の段落は1つの断片にし、行頭の字下げは渡さない", () => {
    const plan = planPage("- First line of the item\n  second line of the item\n", { seed: "test", variables })

    expect(plan.segments.map((segment) => segment.text)).toStrictEqual(["First line of the item second line of the item"])
  })
})

describe("フロントマター", () => {
  const text = `---\ntitle: About the thing\nshortTitle: 'The thing'\nintro: "Learn about {% data variables.product.prodname_copilot_short %}."\nversions:\n  fpt: '*'\nredirect_from: [a]\nMetaDescription: >-\n---\nBody text here.\n`

  it("訳すキーの1行の値だけを訳し、JSONの文字列として書き戻す", () => {
    expect(run(text, fake).markdown).toBe(
      `---\ntitle: "訳About the thing"\nshortTitle: "訳The thing"\nintro: "訳Learn about Copilot."\nversions:\n  fpt: '*'\nredirect_from: [a]\nMetaDescription: >-\n---\n訳Body text here.\n`
    )
  })

  it("訳せなかった値は原文の行のまま残す", () => {
    expect(run(text, nothing).markdown).toBe(text)
  })

  it("導入文、使える人、下のページの一覧はMarkdownとして断片に分けて訳す", () => {
    const children = JSON.stringify("* [Child page](/a/b)\n\n  About the child.")
    const result = run(`---\npermissions: "Owners and **admins**."\nchildPages: ${children}\n---\nBody text here.\n`, fake)

    expect(result.plan.segments.map((segment) => segment.text)).toHaveLength(4)
    expect(result.markdown).toBe(
      `---\npermissions: "訳Owners and **admins**."\nchildPages: ${JSON.stringify("* 訳[Child page](/a/b)\n\n  訳About the child.")}\n---\n訳Body text here.\n`
    )
  })

  it("フロントマターのMarkdownの構造を変える訳は採らない", () => {
    const page = `---\nintro: ${JSON.stringify("First line here\\\nand the second line.")}\n---\nBody text here.\n`

    const result = run(
      page,
      rewrite((source) => source.replaceAll(/(⟦\w+⟧)|[A-Za-z ]+/g, (_all, mark?: string) => (mark === undefined ? "訳" : `${mark}- Step `)))
    )

    expect(result.verdict.failed.map((failure) => failure.errors)).toStrictEqual([["page structure"]])
    expect(result.markdown).toBe(page.replace("Body text here.", "訳."))
  })

  it("引用符が閉じていない値は訳さない", () => {
    expect(run("---\ntitle: 'broken\n---\nBody text here.\n", fake).markdown).toBe("---\ntitle: 'broken\n---\n訳Body text here.\n")
  })
})

describe("対応表", () => {
  it("送る断片に含まれる目印の中身だけを入れる", () => {
    const plan = planPage("Use {% data variables.product.prodname_copilot_short %} with `code`.\n\nRun `other` now.\n", {
      seed: "test",
      variables
    })

    expect(Object.values(legendFor(plan, plan.segments.slice(0, 1))).toSorted()).toStrictEqual(["Copilot", "`code`"])
    expect(Object.values(legendFor(plan, plan.segments))).toHaveLength(3)
  })
})

describe("unresolvedLiquid", () => {
  it("展開できずに残ったタグの名前を、重複なく返す", () => {
    expect(
      unresolvedLiquid("{% ifversion x %}{% data variables.a.b %}{% raw %}{% endraw %}{% endif %}{% ifversion y %}", variables)
    ).toStrictEqual(["ifversion", "endif", "data variables.a.b"])
  })

  it("展開したときに記録したタグがあれば、それを使う", () => {
    expect(unresolvedLiquid("{% data variables.product.prodname_copilot_short %}", variables, ["for"])).toStrictEqual(["for"])
  })
})

describe("ページ全体の文書構造", () => {
  const structureFailed = (result: ReturnType<typeof run>): ReadonlyArray<ReadonlyArray<string>> =>
    result.verdict.failed.map((failure) => failure.errors)

  it("硬い改行の直後に-を置いて箇条書きにした訳は採らず、原文のまま残す", () => {
    const text = "First line here\\\nand the second line.\n"

    const result = run(
      text,
      rewrite((source) => source.replaceAll(/(⟦\w+⟧)|[A-Za-z ]+/g, (_all, mark?: string) => (mark === undefined ? "訳" : `${mark}- Step `)))
    )

    expect(structureFailed(result)).toStrictEqual([["page structure"]])
    expect(result.markdown).toBe(text)
  })

  it("裸のURLの直後に記号を置いてURLを伸ばした訳は採らない", () => {
    const text = "Visit https://example.com/docs for more.\n"

    const result = run(
      text,
      rewrite((source) => `${/⟦\w+⟧/.exec(source)?.[0] ?? ""}!を参照してください。`)
    )

    expect(structureFailed(result)).toStrictEqual([["page structure"]])
    expect(result.markdown).toBe(text)
  })

  it("リンクを画像に変えた訳は採らない", () => {
    const text = "See [the docs](https://example.com/a) here.\n"

    const result = run(
      text,
      rewrite((source) =>
        source
          .replace("[the docs]", "![資料]")
          .replace(/^See /, "")
          .replace(/ here\.$/, "を参照してください。")
      )
    )

    expect(structureFailed(result)).toStrictEqual([["page structure"]])
  })

  it("構造を変えない訳と、変える訳が同じページにあれば、変える訳だけを外す", () => {
    const text = "First paragraph with words.\n\nSee [the docs](https://example.com/a) here.\n"

    const result = run(
      text,
      rewrite((source) => (source.includes("[") ? source.replace("[the docs]", "![資料]") : "最初の段落です。"))
    )

    expect(result.verdict.accepted.size).toBe(1)
    expect(structureFailed(result)).toStrictEqual([["page structure"]])
    expect(result.markdown).toBe("最初の段落です。\n\nSee [the docs](https://example.com/a) here.\n")
  })
})

import { describe, expect, it } from "vitest"
import {
  EMPTY_LIQUID_DATA,
  expandLiquid,
  featureEnabled,
  frontMatterTitle,
  isSatisfied,
  parseDataFile,
  restApiVersions,
  type LiquidData
} from "./liquid.ts"

const data: LiquidData = {
  features: new Map([
    ["copilot", true],
    ["old-feature", false]
  ]),
  reusables: new Map<string, string | undefined>([
    ["a/one", "One line."],
    ["a/multi", "First.\n\nSecond.\n"],
    ["a/nested", "Has {% data reusables.a.one %}"],
    ["a/loop", "Again {% data reusables.a.loop %}"],
    ["a/gone", undefined],
    ["a/steps", "1. Step one.\n1. Step two.\n"]
  ]),
  titles: new Map<string, string | undefined>([
    ["/get-started/x", "About X"],
    ["/get-started/liquid", "About {% ifversion fpt %}Free{% endif %}"],
    ["/get-started/gone", undefined]
  ]),
  files: new Map<string, unknown>([
    ["tables", undefined],
    [
      "tables/langs",
      {
        languages: [
          { name: "Go", ok: true },
          { name: "Rust", ok: false }
        ]
      }
    ],
    ["tables/matrix", undefined],
    ["tables/matrix/vs-code", { features: { Chat: "✓" } }],
    ["glossaries", undefined],
    [
      "glossaries/external",
      [{ term: "Zeta", description: "Last {% ifversion fpt %}one{% endif %}" }, { term: "alpha", description: "First" }, "skip"]
    ]
  ]),
  apiVersions: ["2022-11-28", "2026-03-10"]
}

const expand = (text: string): string => expandLiquid(text, data).text
const unresolvedOf = (text: string): ReadonlyArray<string> => expandLiquid(text, data).unresolved

describe("ifversionと再利用部品", () => {
  it("読者の版(fpt)でifversionを評価する", () => {
    expect(expand("{% ifversion fpt or ghec %}A{% else %}B{% endif %}")).toBe("A")
    expect(expand("{% ifversion ghes %}A{% elsif copilot %}C{% else %}B{% endif %}")).toBe("C")
    expect(expand("{% ifversion not ghes %}A{% endif %}")).toBe("A")
    expect(expand("{% ifversion ghes > 3.10 %}A{% endif %}x")).toBe("x")
    expect(expand("{% ifversion fpt %}{% ifversion ghes %}A{% else %}B{% endif %}{% endif %}")).toBe("B")
    expect(expand("{% ifversion fpt and old-feature %}A{% endif %}x")).toBe("x")
    expect(expand("{% ifversion ??? %}A{% endif %}x")).toBe("x")
  })

  it("対応の取れないendifと、閉じていない囲みは文字として残す", () => {
    expect(expand("A{% endif %}B")).toBe("A{% endif %}B")
    expect(expand("{% ifversion fpt %}A{% else %}B")).toBe("{% ifversion fpt %}A{% else %}B")
  })

  it("再利用部品を埋め込み、リストの中では字下げを合わせる", () => {
    expect(expand("{% data reusables.a.nested %}")).toBe("Has One line.")
    expect(expand("1. {% data reusables.a.multi %}\n")).toBe("1. First.\n\n   Second.\n")
  })

  it("自分を含む部品は、決めた深さで展開をやめ、記録する", () => {
    const expanded = expandLiquid("{% data reusables.a.loop %}", data)

    expect(expanded.text).toBe(`${"Again ".repeat(5)}{% data reusables.a.loop %}`)
    expect(expanded.unresolved).toStrictEqual(["data reusables.a.loop"])
  })

  it("原文に無い部品と題名は、そのまま残して記録する", () => {
    const expanded = expandLiquid("{% data reusables.a.gone %} [AUTOTITLE](/get-started/gone)", data)

    expect(expanded.text).toBe("{% data reusables.a.gone %} [AUTOTITLE](/get-started/gone)")
    expect(expanded.unresolved).toStrictEqual(["data reusables.a.gone", "AUTOTITLE"])
  })

  it("{%-と-%}で前後の改行を除き、表が切れない", () => {
    expect(expand("| a | b |\n{%- ifversion ghes %}\n| c | d |\n{%- endif %}\n| e | f |\n")).toBe("| a | b |\n| e | f |\n")
  })

  it("同じ行の2つの再利用部品と、引用の中の複数行の部品を展開する", () => {
    expect(expand("{% data reusables.a.one %} {% data reusables.a.one %}")).toBe("One line. One line.")
    expect(expand("> {% data reusables.a.multi %}\n")).toBe("> First.\n>\n> Second.\n")
  })

  it("indented_data_referenceは、部品のすべての行を字下げする", () => {
    expect(expand("1. Do:\n{% indented_data_reference reusables.a.steps spaces=3 %}\n")).toBe("1. Do:\n   1. Step one.\n   1. Step two.\n")
    expect(expand("{% indented_data_reference reusables.a.one %}")).toBe("  One line.")
    expect(unresolvedOf("{% indented_data_reference reusables.a.gone %}")).toStrictEqual(["indented_data_reference"])
  })

  it("変数は残し、記録しない", () => {
    const expanded = expandLiquid("{% data variables.product.prodname_copilot %}", data)

    expect(expanded.text).toBe("{% data variables.product.prodname_copilot %}")
    expect(expanded.unresolved).toStrictEqual([])
  })

  it("rawの中は展開しない", () => {
    expect(expand("{% raw %}{% ifversion fpt %}{{ x }}{% endraw %}")).toBe("{% ifversion fpt %}{{ x }}")
  })

  it("条件分岐が残した3つ続きの改行を2つにする", () => {
    expect(expand("A\n\n{% ifversion ghes %}\nB\n{% endif %}\nC")).toBe("A\n\nC")
  })
})

describe("AUTOTITLE", () => {
  it("リンク先の題名にし、クエリとアンカーはリンクに残す", () => {
    expect(expand("See [AUTOTITLE](/get-started/x#y) and [AUTOTITLE](/get-started/x?tool=vscode).")).toBe(
      "See [About X](/get-started/x#y) and [About X](/get-started/x?tool=vscode)."
    )
  })

  it("題名の中のLiquidも展開する", () => {
    expect(expand("[AUTOTITLE](/get-started/liquid)")).toBe("[About Free](/get-started/liquid)")
  })
})

describe("サイトが描画する囲み", () => {
  it("行を占めるツールの切り替えは、divで囲んで前後に空行を入れる", () => {
    expect(expand("{% webui %}\n\nA\n\n{% endwebui %}\n\n{% cli %}\n\nB\n\n{% endcli %}\n")).toBe(
      '<div class="ghd-tool webui">\n\nA\n\n</div>\n\n<div class="ghd-tool cli">\n\nB\n\n</div>\n'
    )
  })

  it("リストの中のツールの切り替えは、字下げを合わせる", () => {
    expect(expand("1. Step\n\n   {% mac %}\n\n   A\n\n   {% endmac %}\n")).toBe(
      '1. Step\n\n   <div class="ghd-tool mac">\n\n   A\n\n   </div>\n'
    )
  })

  it("段落の中のツールの切り替えはspanにする", () => {
    expect(expand("Press {% mac %}Cmd{% endmac %}{% windows %}Ctrl{% endwindows %}.")).toBe(
      'Press <span class="ghd-tool mac">Cmd</span><span class="ghd-tool windows">Ctrl</span>.'
    )
  })

  it("文の途中から段落をまたぐ切り替えは、行を分けてdivにする", () => {
    expect(expand("Text {% mac %}A\n\nB{% endmac %} after")).toBe('Text \n\n<div class="ghd-tool mac">\n\nA\n\nB\n\n</div>\n\nafter')
  })

  it("コードのタブは、言語と表示名を付けて囲む", () => {
    expect(expand("{% codetabs %}\n\n{% codetab dotnet %}\n\n```csharp\nx\n```\n\n{% endcodetab %}\n\n{% endcodetabs %}\n")).toBe(
      '<div class="ghd-codetabs">\n\n<div class="ghd-codetab" data-lang="dotnet" data-label=".NET">\n\n```csharp\nx\n```\n\n</div>\n\n</div>\n'
    )
    expect(expand('{% codetab go "Golang" %}\nx\n{% endcodetab %}\n')).toContain('data-lang="go" data-label="Golang"')
    expect(unresolvedOf("{% codetab cobol %}\nx\n{% endcodetab %}\n")).toStrictEqual(["codetab"])
  })

  it("行見出しの表を囲む", () => {
    expect(expand("{% rowheaders %}\n\n| a | b |\n\n{% endrowheaders %}\n")).toBe('<div class="ghd-rowheaders">\n\n| a | b |\n\n</div>\n')
  })

  it("プロンプトは行内コードと、Copilot Chatで開くリンクにする", () => {
    expect(expand("{% prompt %}Explain `x` & y{% endprompt %}")).toBe(
      '``Explain `x` & y``<a class="ghd-prompt" href="https://github.com/copilot?prompt=Explain%20%60x%60%20%26%20y" aria-label="Run this prompt in Copilot Chat"></a>'
    )
    expect(expand("{% prompt %}`x`{% endprompt %}")).toContain("`` `x` ``")
  })

  it("アイコンは名前と説明を付けたspanにし、名前の変わったものは今の名前にする", () => {
    expect(expand('{% octicon "plus" aria-label="Add file" %}')).toBe(
      '<span class="octicon" data-octicon="plus" aria-label="Add file"></span>'
    )
    expect(expand('{% octicon "trashcan" %}')).toBe('<span class="octicon" data-octicon="trash" aria-label="trash icon"></span>')
    expect(expand('{% octicon "kebab-horizontal" height="16" %}')).toContain('aria-label="kebab horizontal icon"')
    expect(unresolvedOf("{% octicon plus %}")).toStrictEqual(["octicon"])
  })

  it("表示に関わらない囲みのタグは除き、知らないタグは残して記録する", () => {
    const expanded = expandLiquid("{% note %}\n\nA\n\n{% endnote %}\n{% unknown %}\n", data)

    expect(expanded.text).toBe("\n\nA\n\n\n{% unknown %}\n".replaceAll(/(\r?\n){3}/g, "\n\n"))
    expect(expanded.unresolved).toStrictEqual(["unknown"])
  })
})

describe("if、for、assign、caseと出力", () => {
  it("原文のデータの表を並べる", () => {
    const template = [
      "{% for lang in tables.langs.languages %}",
      "{{ forloop.index }}. {{ lang.name }}{% if lang.ok %} ✓{% else %} ✗{% endif %}",
      "{% endfor %}"
    ].join("")

    expect(expand(template)).toBe("1. Go ✓2. Rust ✗")
  })

  it("ディレクトリのパスを変数に入れ、後でファイルまで伸ばす", () => {
    expect(expand('{% assign matrix = tables.matrix %}{% assign key = "vs-code" %}{{ matrix[key].features.Chat }}')).toBe("✓")
  })

  it("オブジェクトはキーと値の組で並べ、limit、offset、reversedを効かせる", () => {
    expect(expand("{% for pair in tables.matrix.vs-code.features %}{{ pair[0] }}={{ pair[1] }}{% endfor %}")).toBe("Chat=✓")
    expect(expand("{% for i in (1..5) limit: 2 offset: 1 %}{{ i }}{% endfor %}")).toBe("23")
    expect(expand("{% for i in (1..3) reversed %}{{ i }}{% unless forloop.last %},{% endunless %}{% endfor %}")).toBe("3,2,1")
    expect(expand("{% for i in tables.langs.none %}x{% else %}empty{% endfor %}")).toBe("empty")
  })

  it("caseとcaptureとcommentを扱う", () => {
    expect(expand('{% assign t = "b" %}{% case t %}{% when "a" %}A{% when "b", "c" %}B{% else %}E{% endcase %}')).toBe("B")
    expect(expand('{% case "z" %}{% when "a" %}A{% else %}E{% endcase %}')).toBe("E")
    expect(expand('{% case "z" %}{% when "a" %}A{% endcase %}')).toBe("")
    expect(expand("{% capture greeting %}Hi {{ currentVersion }}{% endcapture %}{{ greeting | upcase }}")).toBe("HI FREE-PRO-TEAM@LATEST")
    expect(expand("A{% comment %}hidden{% endcomment %}B")).toBe("AB")
  })

  it("絞り込みと比較を評価する", () => {
    expect(expand('{{ "a,b,c" | split: "," | last }}{{ "a,b" | split: "," | join: "-" }}{{ " X " | strip | downcase }}')).toBe("ca-bx")
    expect(
      expand('{{ tables.langs.missing | default: "d" }}{{ tables.langs.languages | size }}{{ tables.langs.languages.first.name }}')
    ).toBe("d2Go")
    expect(
      expand(
        '{% if "abc" contains "b" and 2 > 1 or false %}Y{% endif %}{% if tables.langs.languages != empty %}E{% endif %}{% if "" == blank %}B{% endif %}'
      )
    ).toBe("YEB")
  })

  it("REST APIの版と、現在の版の変数を値にする", () => {
    expect(expand("{{ initialRestVersioningReleaseDate }} {{ defaultRestApiVersion }} {{ initialRestVersioningReleaseDateLong }}")).toBe(
      "2026-03-10 2022-11-28 Tue, 10 Mar 2026"
    )
    expect(expand('{{ allVersions[currentVersion].apiVersions | join: ", " }}')).toBe("2026-03-10, 2022-11-28")
  })

  it("用語集は説明を展開し、用語の順に並べる", () => {
    expect(expand("{% for g in glossaries %}{{ g.term }}: {{ g.description }}\n{% endfor %}")).toBe("alpha: First\nZeta: Last one\n")
  })

  it("原文のURLのクエリは無いものとして評価する", () => {
    expect(expand("{% if query.tool %}T{% else %}N{% endif %}")).toBe("N")
  })

  it("決められない値のタグは、原文の字面のまま残して記録する", () => {
    const expanded = expandLiquid(
      [
        "{{ unknown_var }}",
        "{% if unknown_var %}A{% endif %}",
        "{% for r in enterpriseServerReleases %}x{% endfor %}",
        "{% assign v = unknown_var %}",
        "{% case unknown_var %}{% when 1 %}A{% endcase %}",
        '{{ "a" | date: "%Y" }}'
      ].join("\n"),
      data
    )

    expect(expanded.text).toBe(
      '{{ unknown_var }}\n{% if unknown_var %}A{% endif %}\n{% for r in enterpriseServerReleases %}x{% endfor %}\n{% assign v = unknown_var %}\n{% case unknown_var %}{% when 1 %}A{% endcase %}\n{{ "a" | date: "%Y" }}'
    )
    expect(expanded.unresolved).toStrictEqual(["{{ unknown_var }}", "if", "for", "assign", "case", '{{ "a" | date: "%Y" }}'])
  })
})

describe("足りない値", () => {
  it("手元に無い値は展開せずに残し、キーを返す", () => {
    const { text, needs } = expandLiquid(
      "{% ifversion some-feature %}A{% endif %}{% data reusables.a.one %} [AUTOTITLE](/x/y){{ tables.copilot.models[0] }}{{ defaultRestApiVersion }}",
      EMPTY_LIQUID_DATA
    )

    expect(text).toBe("{% data reusables.a.one %} [AUTOTITLE](/x/y){{ tables.copilot.models[0] }}{{ defaultRestApiVersion }}")
    expect([...needs.features]).toStrictEqual(["some-feature"])
    expect([...needs.reusables]).toStrictEqual(["a/one"])
    expect([...needs.titles]).toStrictEqual(["/x/y"])
    expect([...needs.files]).toStrictEqual(["tables"])
    expect(needs.apiVersions).toBe(true)
    expect(isSatisfied(needs)).toBe(false)
  })

  it("すべて手元にあれば、足りない値は無い", () => {
    expect(isSatisfied(expandLiquid("{% ifversion copilot %}A{% endif %}{{ tables.langs.languages.size }}", data).needs)).toBe(true)
  })

  it("ファイルにならない区切りは取得を求めない", () => {
    const { needs, unresolved } = expandLiquid('{{ tables.matrix["a b"] }}', data)

    expect(isSatisfied(needs)).toBe(true)
    expect(unresolved).toStrictEqual(['{{ tables.matrix["a b"] }}'])
  })
})

describe("原文のリポジトリのファイルの解釈", () => {
  it("機能がfptで有効かを決める", () => {
    expect(featureEnabled("versions:\n  fpt: '*'\n  ghec: '*'\n")).toBe(true)
    expect(featureEnabled("versions:\n  ghes: '>3.10'\n")).toBe(false)
    expect(featureEnabled("- a\n")).toBe(false)
    expect(featureEnabled(new Map<string, string>().get("missing"))).toBe(false)
  })

  it("フロントマターから題名を取り出す", () => {
    expect(frontMatterTitle("---\ntitle: 'About X'\nintro: y\n---\n")).toBe("About X")
    expect(frontMatterTitle("---\ntitle: About X \n---\n")).toBe("About X")
    expect(frontMatterTitle("# no front matter\n")).toBeUndefined()
  })

  it("データのYAMLを値にし、読めなければundefinedにする", () => {
    expect(parseDataFile("a: 1\n")).toStrictEqual({ a: 1 })
    expect(parseDataFile("")).toBeUndefined()
    expect(parseDataFile("a: [\n")).toBeUndefined()
    expect(parseDataFile(new Map<string, string>().get("missing"))).toBeUndefined()
  })

  it("REST APIの設定から、fptの版を取り出す", () => {
    expect(restApiVersions('{"api-versions":{"fpt":["2022-11-28"],"ghec":[]}}')).toStrictEqual(["2022-11-28"])
    expect(restApiVersions("{")).toStrictEqual([])
    expect(restApiVersions(new Map<string, string>().get("missing"))).toStrictEqual([])
  })
})

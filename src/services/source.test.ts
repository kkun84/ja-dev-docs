import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "@effect/vitest"
import { Effect } from "effect"
import { judge, planPage, renderPage } from "../core/page.ts"
import { displayPage } from "../core/site.ts"
import { parsePageUrl, type PageRef, type RepositorySource } from "../core/source.ts"
import { testLayer, type TestOptions } from "../layers/test/index.ts"
import { expandGithubLiquid, loadVariables } from "./source.ts"

const GITHUB = "github/docs"
const directory = new URL("../../test/fixtures/docs-liquid/", import.meta.url)

// 原文のリポジトリの写し。キーは`github/docs:<パス>`。
const fixtures: Readonly<Record<string, string>> = Object.fromEntries(
  readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const path = `${entry.parentPath}/${entry.name}`.slice(directory.pathname.length)

      return [`${GITHUB}:${path}`, readFileSync(new URL(path, directory), "utf8")]
    })
)

const refOf = (url: string): PageRef<RepositorySource> => {
  const ref = parsePageUrl(url)

  if (ref?.source.kind !== "repository") {
    throw new Error(`unsupported URL in the test: ${url}`)
  }

  return { source: ref.source, path: ref.path }
}

const expandPage = (url: string, options: TestOptions = {}) => {
  const ref = refOf(url)
  const file = ref.source.candidates(ref.path).find((candidate) => `${GITHUB}:${candidate}` in (options.files ?? fixtures)) ?? ""
  const text = (options.files ?? fixtures)[`${GITHUB}:${file}`] ?? ""

  return expandGithubLiquid(text, ref, "main").pipe(Effect.provide(testLayer({ files: fixtures, ...options })))
}

const echo = (segments: ReadonlyArray<{ readonly id: number; readonly text: string }>) =>
  new Map(segments.map((segment) => [segment.id, segment.text]))

const fake = (segments: ReadonlyArray<{ readonly id: number; readonly text: string }>) =>
  new Map(segments.map((segment) => [segment.id, segment.text.replace(/^((?:<[^>]+>)*)/, "$1訳")]))

// 訳して組み立て直す。断片ごとの検査とページの構造の検査で落ちた断片を返す。
const NO_VALUES: ReadonlyMap<string, string> = new Map()

const translateWith = (text: string, translate: typeof echo) => {
  const plan = planPage(text, { seed: "test", variables: (path) => NO_VALUES.get(path) })
  const verdict = judge(plan, plan.segments, translate(plan.segments))

  return { verdict, markdown: renderPage(plan, verdict.accepted, { glossary: {} }) }
}

const tags = (text: string): ReadonlyArray<string> => [...text.matchAll(/<\/?(?:div|span|a)\b[^>]*>/g)].map((match) => match[0])

describe("expandGithubLiquid: 原文のページ", () => {
  it.effect("ツールとプラットフォームの切り替えを囲みにし、すべてのLiquidを展開する", () =>
    Effect.gen(function* () {
      const page = yield* expandPage("docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository")

      expect(page.unresolved).toStrictEqual([])
      expect(page.text).toContain('<div class="ghd-tool webui">')
      expect(page.text).toContain('<div class="ghd-tool cli">')
      expect(page.text).toContain('<div class="ghd-tool desktop">')
      expect(page.text).toContain("[About GitHub CLI](/github-cli/github-cli/about-github-cli)")
      expect(page.text.replaceAll(/\{%-? data variables\.[\w.-]+ -?%\}/g, "")).not.toMatch(/\{%|\{\{|AUTOTITLE/)
    })
  )

  it.effect("囲みは訳しても残り、ページの構造の検査を通る", () =>
    Effect.gen(function* () {
      const page = yield* expandPage("docs.github.com/en/repositories/creating-and-managing-repositories/cloning-a-repository")

      const echoed = translateWith(page.text, echo)
      const faked = translateWith(page.text, fake)

      // 原文のまま返した断片は訳し漏れとして落ちるが、構造の検査には掛からない。
      expect(new Set(echoed.verdict.failed.flatMap((failure) => failure.errors))).toStrictEqual(new Set(["untranslated"]))
      expect(tags(echoed.markdown)).toStrictEqual(tags(page.text))
      expect(faked.verdict.failed).toStrictEqual([])
      expect(tags(faked.markdown)).toStrictEqual(tags(page.text))
    })
  )

  it.effect("プロンプトはCopilot Chatで開くリンクを付け、訳しても残る", () =>
    Effect.gen(function* () {
      const page = yield* expandPage(
        "docs.github.com/en/copilot/how-tos/copilot-on-github/copilot-for-github-tasks/using-the-github-mcp-server-from-copilot-chat"
      )

      const { verdict, markdown } = translateWith(page.text, fake)

      expect(page.unresolved).toStrictEqual([])
      expect(page.text).toContain(
        '`Create a new branch called [BRANCH-NAME] in the repository [OWNER/REPO-NAME].`<a class="ghd-prompt" href="https://github.com/copilot?prompt=Create%20a%20new%20branch%20called%20%5BBRANCH-NAME%5D%20in%20the%20repository%20%5BOWNER%2FREPO-NAME%5D." aria-label="Run this prompt in Copilot Chat"></a>'
      )
      expect(verdict.failed).toStrictEqual([])
      expect(tags(markdown)).toStrictEqual(tags(page.text))
    })
  )

  it.effect("フロントマターのpermissionsはMarkdownとして訳す", () =>
    Effect.gen(function* () {
      const page = yield* expandPage(
        "docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-branches-in-your-repository/renaming-a-branch"
      )

      const { markdown } = translateWith(page.text, fake)

      expect(page.unresolved).toStrictEqual([])
      expect(displayPage(markdown, []).permissions).toMatch(/^訳People with write permissions to a repository can rename a branch/)
    })
  )

  it.effect("分類のページは、productの部品を展開し、読者の版にある下のページの一覧を足す", () =>
    Effect.gen(function* () {
      const page = yield* expandPage("docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets")
      const shown = displayPage(translateWith(page.text, echo).markdown, [])

      expect(page.unresolved).toStrictEqual([])
      expect(shown.product).toMatch(/^Rulesets are available in public repositories with/)
      expect(shown.children?.map((child) => child.path)).toStrictEqual([
        "/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets",
        "/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/creating-rulesets-for-a-repository",
        "/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository",
        "/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/converting-branch-protections-to-rulesets",
        "/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets",
        "/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/troubleshooting-rules"
      ])
      expect(shown.children?.[0]).toMatchObject({ title: "About rulesets" })
    })
  )
})

describe("expandGithubLiquid: 下のページ", () => {
  it.effect("読者の版に無いページと、原文に無いページは一覧に入れない", () =>
    Effect.gen(function* () {
      const page = yield* expandPage("docs.github.com/en/a", {
        files: {
          [`${GITHUB}:content/a/index.md`]: "---\ntitle: A\nchildren:\n  - /b\n  - /c\n  - /d\n  - /e\n---\n",
          [`${GITHUB}:content/a/b.md`]:
            "---\ntitle: B\nintro: 'Intro {% ifversion fpt %}for you{% endif %}'\nversions:\n  feature: on\n---\n",
          [`${GITHUB}:content/a/c/index.md`]: "---\ntitle: C\nversions:\n  ghes: '*'\n---\n",
          [`${GITHUB}:content/a/d.md`]: "---\ntitle: D\nversions:\n  feature: off\n---\n",
          [`${GITHUB}:data/features/on.yml`]: "versions:\n  fpt: '*'\n"
        }
      })

      expect(displayPage(page.text, []).children).toStrictEqual([{ path: "/a/b", title: "B", intro: "Intro for you" }])
    })
  )
})

describe("expandGithubLiquid: リンク先の題名", () => {
  const files = {
    [`${GITHUB}:content/x.md`]:
      "---\ntitle: X\n---\nSee [AUTOTITLE](/enterprise-cloud@latest/copilot/old?tool=vscode#models) and [AUTOTITLE](/copilot/gone).\n",
    [`${GITHUB}:content/copilot/new.md`]: "---\ntitle: 'New {% ifversion fpt %}place{% endif %}'\n---\n"
  }

  it.effect("移動したページは、原文のサイトの転送先で題名を引く", () =>
    Effect.gen(function* () {
      const page = yield* expandPage("docs.github.com/en/x", {
        files,
        redirects: { "https://docs.github.com/en/copilot/old": "/en/copilot/new" }
      })

      expect(page.text).toBe(
        '---\ntitle: "X"\n---\nSee [New place](/enterprise-cloud@latest/copilot/old?tool=vscode#models) and [AUTOTITLE](/copilot/gone).\n'
      )
      expect(page.unresolved).toStrictEqual(["AUTOTITLE"])
    })
  )
})

describe("loadVariables", () => {
  const files = {
    [`${GITHUB}:data/variables/product.yml`]:
      "github: GitHub\nprodname: '{% ifversion fpt %}{% data variables.product.github %} Pro{% else %}Server{% endif %}'\n",
    [`${GITHUB}:data/variables/copilot.yml`]: "broken: '{% unknowntag %}'\n"
  }

  it.effect("値のLiquidを読者の版で展開し、展開できない値は決めない", () =>
    Effect.gen(function* () {
      const ref = refOf("docs.github.com/en/x")

      const resolve = yield* loadVariables(
        "{% data variables.product.prodname %} {% data variables.copilot.broken %}",
        ref.source,
        "main"
      ).pipe(Effect.provide(testLayer({ files })))

      expect(resolve("product.prodname")).toBe("GitHub Pro")
      expect(resolve("copilot.broken")).toBeUndefined()
    })
  )
})

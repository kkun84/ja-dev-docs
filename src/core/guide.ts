/**
 * 断片と一緒にモデルに渡す、訳し方の手がかり。ページの題名と、渡す断片に出てくる用語
 */
import type { Segment } from "./segment.ts"
import { termsIn, type Term } from "./terms.ts"

export interface Guide {
  /** どの文書の断片か。`VS Code documentation: Basic editing`の形 */
  readonly document: string
  readonly terms: ReadonlyArray<Term>
}

const SITE_NAMES: ReadonlyMap<string, string> = new Map([
  ["code.visualstudio.com", "Visual Studio Code documentation"],
  ["docs.github.com", "GitHub Docs"]
])

/** 渡す断片に合わせた手がかり。用語は渡す断片に出てくるものだけにする。全部を渡すと、小さなモデルでは指示が埋もれるため */
export const guideFor = (host: string, title: string | undefined, segments: ReadonlyArray<Segment>): Guide => {
  const site = SITE_NAMES.get(host) ?? host
  return {
    document: title === undefined || title === "" ? site : `${site}: ${title}`,
    terms: termsIn(segments.map((segment) => segment.text))
  }
}

const TITLE_LINE = /^(?:title|PageTitle):[ \t]+["']?(.+?)["']?[ \t]*$/

/** ページの題名。フロントマターの題名、無ければ最初の見出し */
export const titleOf = (frontLines: ReadonlyArray<string> | undefined, headings: ReadonlyArray<string>): string | undefined =>
  (frontLines ?? []).map((line) => TITLE_LINE.exec(line)?.[1]).find((title) => title !== undefined) ?? headings[0]

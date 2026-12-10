import { describe, expect, it } from "vitest"
import { qualityIssues } from "./quality.ts"

describe("qualityIssues", () => {
  it("問題の無い訳は空", () => {
    expect(qualityIssues("Open the Command Palette and wait 30 seconds.", "Command Paletteを開き、30秒待ちます。")).toStrictEqual([])
  })

  it("原文の数値が訳に無ければ返す。桁区切りのカンマは比べない", () => {
    expect(qualityIssues("Wait 30 seconds, and send 1,000 requests.", "少し待って1000件送ります。")).toStrictEqual(["number:30"])
  })

  it("目印とタグの中の数値は見ない", () => {
    expect(qualityIssues('See ⟦K7QM⟧ and <h2 id="a1">this</h2>.', '⟦K7QM⟧と<h2 id="a1">これ</h2>を見ます。')).toStrictEqual([])
  })

  it("である調の文末と、読者を「あなた」と呼ぶ文を文体の問題にする。見出しは見ない", () => {
    expect(qualityIssues("This is a file.", "これはファイルである。")).toStrictEqual(["style"])
    expect(qualityIssues("You can open it.", "あなたは開けます。")).toStrictEqual(["style"])
    expect(qualityIssues("This is a file.", "これはファイルだ。", "heading")).toStrictEqual([])
  })

  it("長い原文に対して、訳が極端に短いか長いと、長さの問題にする", () => {
    const source = "This sentence explains in some detail how the editor saves your files automatically after a delay."

    expect(qualityIssues(source, "保存します。")).toStrictEqual(["length"])
    expect(qualityIssues(source, "保存します。".repeat(60))).toStrictEqual(["length"])
    expect(
      qualityIssues(source, "このエディターは、少し時間をおいてからファイルを自動で保存します。その仕組みを詳しく説明します。")
    ).toStrictEqual([])
    expect(qualityIssues("Short.", "")).toStrictEqual([])
  })
})

/**
 * 目印を、訳文に書く形に戻す。変数は訳語か値に、`kb()`はキーの表記に、`feature()`は機能の状態に、ブロックのタグはHTMLにする。
 * ほかの目印は原文に戻す。
 */
import { directiveHtml } from "./directive.ts"
import { featureHtml, type FeatureStatus } from "./feature.ts"
import { keybindingHtml } from "./keybinding.ts"
import type { Masked, Masker } from "./mask.ts"
import type { Keybinding } from "./segment.ts"
import { capture } from "./text.ts"

export interface RenderOptions {
  /** 変数ごとの訳語。書いていない変数は値(英語)のまま。 */
  readonly glossary: Readonly<Record<string, string>>
  readonly keybinding?: ((command: string) => Keybinding | undefined) | undefined
  /** VS Codeの`feature(名前)`の、機能の状態。 */
  readonly feature?: ((id: string) => FeatureStatus | undefined) | undefined
}

const renderKeybinding = (masked: Masked, options: RenderOptions): string => {
  const command = capture(/kb\(([\w.-]+)\)/.exec(masked.original), 1)
  const keys = options.keybinding?.(command)

  return keys === undefined ? `\`${command}\`` : keybindingHtml(command, keys)
}

const renderFeature = (masked: Masked, options: RenderOptions): string => {
  const id = capture(/feature\(([\w-]+)\)/.exec(masked.original), 1)
  const status = options.feature?.(id)

  return status === undefined ? masked.original : featureHtml(id, status)
}

// 目印を、訳文に書く形に戻す関数。ブロックのタグの属性の中の目印も、同じ関数で戻す。
const renderMasked = (options: RenderOptions, masker: Masker): ((masked: Masked) => string) => {
  const render = (masked: Masked): string => {
    if (masked.kind === "kbd") {
      return renderKeybinding(masked, options)
    }

    if (masked.kind === "feature") {
      return renderFeature(masked, options)
    }

    if (masked.kind === "directive") {
      return directiveHtml(masked.original, (value) => masker.unmask(value, render)) ?? masked.original
    }

    if (masked.kind !== "variable") {
      return masked.original
    }

    const path = capture(/variables\.([\w.-]+)/.exec(masked.original), 1)

    return options.glossary[path] ?? masked.meaning
  }

  return render
}

/** 訳文のMarkdownの目印を、書く形に戻す関数。 */
export const unmaskWith = (masker: Masker, options: RenderOptions): ((text: string) => string) => {
  const render = renderMasked(options, masker)

  return (text) => masker.unmask(text, render)
}

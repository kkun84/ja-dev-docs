// 読者が選べる見た目。値はsite/styles/base.cssに、見た目ごとに書く。先頭が既定。
// 帯の窓(site/chrome.ts)、描く前に設定を当てるスクリプト(site/head.ts)、切り替え(site/client.ts)が使う。

export const SKINS = [
  { id: "ink", label: "墨と橙" },
  { id: "aurora", label: "極光" },
  { id: "obsidian", label: "黒曜" },
  { id: "mat", label: "額装" },
  { id: "vermilion", label: "彩" },
  { id: "grid", label: "方眼" },
  { id: "chassis", label: "筐体" },
  { id: "bold", label: "太線" }
] as const

export type SkinId = (typeof SKINS)[number]["id"]

/** 保存領域に置く、読者の設定の名前。 */
export const PREFERENCE_KEYS = { skin: "skin", theme: "theme", motion: "motion" } as const

export const isSkin = (value: string | null | undefined): value is SkinId => SKINS.some((skin) => skin.id === value)

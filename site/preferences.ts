// 帯の設定(見た目、配色、動き)と、一覧の絞り込み。どれもページの中だけで済むので、島にせず、DOMを直接触る。
// 設定は保存領域に書き、次のページではsite/head.tsが描く前に<html>へ当てる。
import { isSkin, PREFERENCE_KEYS, SKINS, type SkinId } from "./skins.ts"

const root = document.documentElement

const save = (key: string, value: string): void => {
  try {
    globalThis.localStorage.setItem(key, value)
  } catch {
    // 覚えられなくても、今のページの表示は変わっている。
  }
}

const reducedMotion = globalThis.matchMedia("(prefers-reduced-motion: reduce)")
const darkScheme = globalThis.matchMedia("(prefers-color-scheme: dark)")

const moving = (): boolean => root.dataset["motion"] === "on" || (root.dataset["motion"] !== "off" && !reducedMotion.matches)
const dark = (): boolean => (root.dataset["theme"] === undefined ? darkScheme.matches : root.dataset["theme"] === "dark")
const currentSkin = (): SkinId => {
  const skin = root.dataset["skin"]
  return isSkin(skin) ? skin : SKINS[0].id
}

/** 帯の切り替えと色見本を、今の設定に合わせる。 */
const sync = (): void => {
  for (const control of document.querySelectorAll<HTMLElement>("[data-pref]")) {
    const on = control.dataset["pref"] === "motion" ? moving() : dark()
    control.setAttribute("aria-checked", String(on))
  }
  const skin = currentSkin()
  for (const choice of document.querySelectorAll<HTMLElement>("[data-skin-choice]")) {
    if (choice.dataset["skinChoice"] !== "random") {
      choice.setAttribute("aria-pressed", String(choice.dataset["skinChoice"] === skin))
    }
  }
  const label = SKINS.find((entry) => entry.id === skin)?.label ?? ""
  for (const name of document.querySelectorAll(".skin-name")) {
    name.textContent = label
  }
}

/** 押した所から円く広げて、画面を新しい設定に描き替える。動きを止めていれば、すぐに描き替える。 */
const reveal = (from: Element, update: () => void): void => {
  if (!moving() || document.startViewTransition === undefined) {
    update()
    sync()
    return
  }
  const box = from.getBoundingClientRect()
  root.style.setProperty("--vx", `${box.left + box.width / 2}px`)
  root.style.setProperty("--vy", `${box.top + box.height / 2}px`)
  document.startViewTransition({
    update: () => {
      update()
      sync()
    },
    types: ["reveal"]
  })
}

const pickSkin = (choice: string, from: Element): void => {
  const others = SKINS.map((skin) => skin.id).filter((id) => id !== currentSkin())
  // ランダムは、今と違う見た目から選ぶ。
  const skin = choice === "random" ? others[Math.floor(Math.random() * others.length)] : choice
  if (!isSkin(skin)) {
    return
  }
  reveal(from, () => {
    root.dataset["skin"] = skin
    save(PREFERENCE_KEYS.skin, skin)
  })
}

const toggle = (control: HTMLElement): void => {
  if (control.dataset["pref"] === "motion") {
    const next = moving() ? "off" : "on"
    root.dataset["motion"] = next
    save(PREFERENCE_KEYS.motion, next)
    sync()
    return
  }
  const next = dark() ? "light" : "dark"
  reveal(control, () => {
    root.dataset["theme"] = next
    save(PREFERENCE_KEYS.theme, next)
  })
}

const normalize = (text: string): string => text.normalize("NFKC").toLowerCase()

/** 絞り込みの欄の入力で、一覧の項目を絞る。畳んだ節や「残りを表示」は、絞り込む間だけ開く。 */
const filter = (input: HTMLInputElement): void => {
  const target = input.dataset["filter"] ?? ""
  const list = document.querySelector(`[data-filter-list="${CSS.escape(target)}"]`)
  if (list === null) {
    return
  }
  const words = normalize(input.value)
    .split(/\s+/)
    .filter((word) => word !== "")
  let shown = 0
  for (const item of list.querySelectorAll<HTMLElement>("[data-filter-text]")) {
    const text = normalize(item.dataset["filterText"] ?? "")
    const match = words.every((word) => text.includes(word))
    item.hidden = !match
    shown += match ? 1 : 0
  }
  for (const details of list.querySelectorAll<HTMLDetailsElement>("details")) {
    const any = details.querySelector("[data-filter-text]:not([hidden])") !== null
    details.hidden = words.length > 0 && !any
    if (words.length > 0 && any) {
      details.open = true
    }
  }
  report(target, words.length > 0, shown)
}

/** 絞り込んだ結果を伝える。合うものが無ければ見える文で、件数は読み上げの欄で。絞っていないときは何も言わない。 */
const report = (target: string, filtering: boolean, shown: number): void => {
  const empty = document.querySelector<HTMLElement>(`[data-filter-empty="${CSS.escape(target)}"]`)
  if (empty !== null) {
    empty.hidden = shown > 0
  }
  const status = document.querySelector(`[data-filter-status="${CSS.escape(target)}"]`)
  if (status !== null) {
    status.textContent = filtering ? (shown === 0 ? "合うものはありません。" : `${shown}件あります。`) : ""
  }
}

/**
 * 窓を開いたら、フォーカスを窓の中へ移す。選んでいる見た目があればそれに、無ければ最初の押せる物に。
 * 探す窓は、入力欄のautofocusで移る。閉じると、ブラウザが開いたボタンへフォーカスを戻す。
 */
const focusInto = (event: Event): void => {
  const pop = event.target
  if (!(event instanceof ToggleEvent) || event.newState !== "open" || !(pop instanceof HTMLElement) || !pop.classList.contains("pop")) {
    return
  }
  if (pop.contains(document.activeElement)) {
    return
  }
  const first = pop.querySelector<HTMLElement>('[autofocus], [aria-pressed="true"], a[href], button, input, select')
  first?.focus()
}

/** 帯の設定と、一覧の絞り込みを動かす。 */
export const startPreferences = (): void => {
  sync()
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null
    const control = target?.closest<HTMLElement>("[data-pref]")
    if (control !== null && control !== undefined) {
      toggle(control)
      return
    }
    const choice = target?.closest<HTMLElement>("[data-skin-choice]")
    if (choice !== null && choice !== undefined) {
      pickSkin(choice.dataset["skinChoice"] ?? "", choice)
    }
  })
  document.addEventListener("input", (event) => {
    if (event.target instanceof HTMLInputElement && event.target.dataset["filter"] !== undefined) {
      filter(event.target)
    }
  })
  // toggleは泡立たないので、捕獲で受ける。
  document.addEventListener("toggle", focusInto, true)
  reducedMotion.addEventListener("change", sync)
  darkScheme.addEventListener("change", sync)
}

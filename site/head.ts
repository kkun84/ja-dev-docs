// 描く前に動かすスクリプト。scripts/document.tsが、ビルドしたものを<head>に直接埋め込む。
// 1.保存した設定(見た目、配色、動き)を<html>に書く。描いてから変えると、一瞬だけ別の見た目が見えてしまうため。
// 2.ページをまたぐ移り変わり(CSSの@view-transition)を整える。トップや一覧の札を押して訳したページを開くときは、
//    札の縮小図が穴の形に広がる。戻るときは、その逆。動きを止めているときは、移り変わりを飛ばす。
// 3.一覧の画面へ戻ったとき、描く前に、離れたときのスクロールの位置へ戻す。
import { isSkin, PREFERENCE_KEYS } from "./skins.ts"

const root = document.documentElement

const read = (key: string, storage: () => Storage = () => globalThis.localStorage): string | null => {
  try {
    return storage().getItem(key)
  } catch {
    return null
  }
}

const skin = read(PREFERENCE_KEYS.skin)
if (isSkin(skin)) {
  root.dataset["skin"] = skin
}
const theme = read(PREFERENCE_KEYS.theme)
if (theme === "light" || theme === "dark") {
  root.dataset["theme"] = theme
}
const motion = read(PREFERENCE_KEYS.motion)
if (motion === "on" || motion === "off") {
  root.dataset["motion"] = motion
}

const moving = (): boolean =>
  root.dataset["motion"] === "on" ||
  (root.dataset["motion"] !== "off" && !globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches)

/** 移り変わりの間だけ、訳したページを穴の大きさに切り詰め、穴の形のまま移せるようにする。 */
const CLAMP = "vt-clamp"
const NAME = "sheet"

const isArticle = (): boolean => document.querySelector(".sheet") !== null
const isListing = (path: string): boolean => path === "/" || path.startsWith("/list/")

const pathOf = (url: string | undefined): string | undefined => {
  if (url === undefined || url === "") {
    return undefined
  }
  const parsed = new URL(url)
  return parsed.origin === globalThis.location.origin ? parsed.pathname : undefined
}

/** 札の縮小図のうち、画面に見えているもの。 */
const thumbFor = (path: string): HTMLElement | undefined => {
  for (const card of document.querySelectorAll<HTMLAnchorElement>("a.card")) {
    const thumb = card.querySelector<HTMLElement>(".thumb")
    if (new URL(card.href).pathname !== path || thumb === null) {
      continue
    }
    const box = thumb.getBoundingClientRect()
    if (box.bottom > 0 && box.top < globalThis.innerHeight) {
      return thumb
    }
  }
  return undefined
}

const nameSheet = (): HTMLElement | undefined => {
  const sheet = document.querySelector<HTMLElement>(".sheet")
  if (sheet === null || globalThis.scrollY > 4) {
    return undefined
  }
  root.classList.add(CLAMP)
  sheet.style.viewTransitionName = NAME
  return sheet
}

const clear = (element: HTMLElement | undefined): void => {
  root.classList.remove(CLAMP)
  if (element !== undefined) {
    element.style.viewTransitionName = ""
  }
}

// 一覧の画面を離れたときのスクロールの位置を、履歴の項目ごとに残す鍵。
const SCROLL_KEY = "scroll:"
const session = () => globalThis.sessionStorage

const saveScroll = (): void => {
  const key = globalThis.navigation?.currentEntry?.key
  if (key === undefined || !isListing(globalThis.location.pathname)) {
    return
  }
  try {
    session().setItem(`${SCROLL_KEY}${key}`, String(globalThis.scrollY))
  } catch {
    // 残せなければ、ブラウザが戻す位置のままにする。
  }
}

/**
 * 戻ったり進んだりして一覧の画面を開いたとき、離れたときの位置へスクロールを戻す。
 * Chromeは、描く前にはまだ位置を戻し終えていないことがある。読み込みが終わるまでページの一番下に置き、
 * その後で元の位置へ動かすこともあった。そのままでは、戻る移り変わりが縮む先の縮小図を画面の外と見て飛ばし、
 * 読者には一番下が一瞬見える。
 */
const restoreScroll = (): void => {
  const activation = globalThis.navigation?.activation
  if (activation?.navigationType !== "traverse" || !isListing(globalThis.location.pathname)) {
    return
  }
  const saved = Number(read(`${SCROLL_KEY}${activation.entry.key}`, session) ?? Number.NaN)
  if (Number.isFinite(saved)) {
    globalThis.scrollTo(0, saved)
  }
}

// 移る前の画面。
globalThis.addEventListener("pageswap", (event: PageSwapEvent) => {
  saveScroll()
  const transition = event.viewTransition
  if (transition === null) {
    return
  }
  if (!moving()) {
    transition.skipTransition()
    return
  }
  const to = pathOf(event.activation?.entry?.url ?? undefined)
  if (to === undefined) {
    return
  }
  if (!isArticle() && !isListing(to)) {
    const thumb = thumbFor(to)
    if (thumb !== undefined) {
      thumb.style.viewTransitionName = NAME
      transition.types.add("open")
    }
  } else if (isArticle() && isListing(to) && nameSheet() !== undefined) {
    transition.types.add("close")
  }
})

// 移った後の画面。描く前に呼ばれる。
globalThis.addEventListener("pagereveal", (event: PageRevealEvent) => {
  restoreScroll()
  const transition = event.viewTransition
  if (transition === null) {
    return
  }
  if (!moving()) {
    transition.skipTransition()
    return
  }
  const from = pathOf(globalThis.navigation?.activation?.from?.url ?? document.referrer)
  if (from === undefined) {
    return
  }
  if (isArticle() && isListing(from)) {
    const sheet = nameSheet()
    if (sheet !== undefined) {
      transition.types.add("open")
      void transition.finished.finally(() => {
        clear(sheet)
      })
    }
  } else if (!isArticle() && !isListing(from)) {
    const thumb = thumbFor(from)
    if (thumb !== undefined) {
      thumb.style.viewTransitionName = NAME
      transition.types.add("close")
      void transition.finished.finally(() => {
        clear(thumb)
      })
    }
  }
})

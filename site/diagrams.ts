// Mermaidのページで、図を描く場所(src/entrypoints/site/enhance.tsのmarkDiagrams)を、Mermaidで図にする。
// Mermaidは大きいので、Mermaidのページでだけ読み込む。図は見える位置に来てから描き、配色を変えたら描き直す。
// 描けなかった図は、図の書き方のまま残す。
import mermaid from "mermaid"

const root = document.documentElement
const darkScheme = globalThis.matchMedia("(prefers-color-scheme: dark)")
const dark = (): boolean => (root.dataset["theme"] === undefined ? darkScheme.matches : root.dataset["theme"] === "dark")

const places = [...document.querySelectorAll<HTMLElement>(".mermaid-diagram")]

// 図の書き方。描いた図に置き換えた後も、描き直すために覚えておく。
const sources = new Map(places.map((place) => [place, place.textContent]))

// 図ごとに描いた配色。配色が変わったら描き直す。
const drawn = new Map<HTMLElement, boolean>()
let count = 0
let queue: Promise<void> = Promise.resolve()

const render = async (place: HTMLElement, source: string, isDark: boolean): Promise<void> => {
  // 描けなかったときに、Mermaidが誤りの図をページの末尾に足さないようにする。
  mermaid.initialize({ startOnLoad: false, securityLevel: "strict", suppressErrorRendering: true, theme: isDark ? "dark" : "default" })
  count += 1

  try {
    const { svg } = await mermaid.render(`mermaid-diagram-${count}`, source)
    place.innerHTML = svg
    place.dataset["drawn"] = ""
  } catch {
    drawn.delete(place)
  }
}

const draw = (place: HTMLElement): void => {
  const source = sources.get(place)
  const isDark = dark()

  if (source === undefined || drawn.get(place) === isDark) {
    return
  }

  drawn.set(place, isDark)
  // Mermaidの描画は設定を共有するので、1つずつ順に描く。
  queue = queue.then(() => render(place, source, isDark))
}

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.target instanceof HTMLElement) {
        draw(entry.target)
      }
    }
  },
  { rootMargin: "50% 0px" }
)

for (const place of places) {
  observer.observe(place)
}

// 配色が変わったら、見えている図から描き直す。見えていない図は、見えたときに描き直す。
const redraw = (): void => {
  for (const place of places) {
    observer.unobserve(place)
    observer.observe(place)
  }
}

darkScheme.addEventListener("change", redraw)

new MutationObserver(redraw).observe(root, { attributes: true, attributeFilter: ["data-theme"] })

// ブラウザの入口。サーバーで描画した島(モデルの切り替え、検索、本文のタブやコピーのボタンなど)を、そのまま引き継いで動かす。
// 本文は静的なHTMLのままにし、島だけにJavaScriptを使う。島が触る本文の表示、URL、cookie、保存領域は、ここのサービスにまとめる。
import { Effect, Layer, Option, PubSub, Schema, Stream } from "effect"
import { BrowserHost, HtmlHydrate } from "effect/ui/html"
import { display, type ToggleScope as Scope } from "../src/entrypoints/site/display.ts"
import { CodeClipboard, CopyButton, Keybinding, Picker, PickerPreference, ReaderOs, TabGroups, Tabs } from "./islands/body.ts"
import { ModelPreference, ModelSwitch } from "./islands/model-switch.ts"
import { RequestPanel } from "./islands/request.ts"
import { PageOpener, Search, SearchFailed, SiteIndex, type SearchHit } from "./islands/search.ts"
import { browserRequestApi, browserTurnstile } from "./request-browser.ts"
import { startPreferences } from "./preferences.ts"

const MODEL_KEY = "model"

// プライベートブラウズなどで保存領域を使えないときは、選択を覚えないだけで、表示は続ける。
const storage = (): Storage | undefined => {
  try {
    return globalThis.localStorage
  } catch {
    return undefined
  }
}

const HEADINGS = "h1,h2,h3,h4,h5,h6"

const showVariant = (model: string): void => {
  const blocks = [...document.querySelectorAll<HTMLElement>("[data-model]")]

  if (!blocks.some((block) => block.dataset["model"] === model)) {
    return
  }

  for (const block of blocks) {
    const visible = block.dataset["model"] === model
    block.hidden = !visible

    // 見えている訳だけが見出しのIDを持つ。
    for (const heading of block.querySelectorAll<HTMLElement>(HEADINGS)) {
      if (visible && heading.dataset["id"] !== undefined) {
        heading.id = heading.dataset["id"]
        delete heading.dataset["id"]
      } else if (!visible && heading.id !== "") {
        heading.dataset["id"] = heading.id
        heading.removeAttribute("id")
      }
    }
  }
}

const browserModelPreference = Layer.succeed(ModelPreference, {
  saved: Effect.sync(() => Option.fromNullOr(storage()?.getItem(MODEL_KEY) ?? null)),
  show: (model, remember) =>
    Effect.sync(() => {
      showVariant(model)

      if (remember) {
        try {
          storage()?.setItem(MODEL_KEY, model)
        } catch {
          // 覚えられなくても、切り替えは済んでいる。
        }
      }
    })
})

// cookieの値。無ければ`undefined`。
const readCookie = (name: string): string | undefined => {
  for (const pair of document.cookie.split(";")) {
    const [key = "", ...rest] = pair.trim().split("=")

    if (key === name) {
      try {
        return decodeURIComponent(rest.join("="))
      } catch {
        return undefined
      }
    }
  }

  return undefined
}

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365

const writeCookie = (name: string, value: string): void => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`
}

const queryOf = (name: string): string | undefined => new URL(globalThis.location.href).searchParams.get(name) ?? undefined

// URLのクエリを書き換える。原文のサイトと同じく、ページを読み直さずに、選んだ値をURLに残す。
const writeQuery = (name: string, value: string): void => {
  const url = new URL(globalThis.location.href)
  url.searchParams.set(name, value)
  globalThis.history.replaceState(globalThis.history.state, "", url)
}

// GitHub Docsのプラットフォームとツール。原文のサイトと同じcookieの名前。
const PICKER_COOKIES: Readonly<Record<Scope, string>> = { platform: "os_preferred", tool: "tool_preferred" }

// 本文の、プラットフォームかツールで見せ分ける要素(`ghd-tool`、`platform-mac`、`tool-cli`など)。
const TOGGLED = ".ghd-tool, [class*='platform-'], [class*='tool-']"

const showPicked = (scope: Scope, value: string): void => {
  for (const element of document.querySelectorAll<HTMLElement>(`main ${TOGGLED}`)) {
    const toggle = display.toggleOf([...element.classList])

    if (toggle?.scope === scope) {
      element.hidden = toggle.value !== value
    }
  }
}

const browserPickerPreference = Layer.succeed(PickerPreference, {
  read: (scope) =>
    Effect.sync(() => ({
      query: queryOf(scope),
      cookie: readCookie(PICKER_COOKIES[scope]),
      os: display.osOfUserAgent(globalThis.navigator.userAgent)
    })),
  show: (scope, value, remember) =>
    Effect.sync(() => {
      showPicked(scope, value)

      if (remember) {
        writeCookie(PICKER_COOKIES[scope], value)
        writeQuery(scope, value)
      }
    })
})

// 本文のタブの組。VS Codeのタブは`switcher:ID`、GitHub Docsのコードのタブは`codetabs`。
const SWITCHER = "switcher:"

// GitHub Docsのコードのタブの言語を覚えるcookie。原文のサイトと同じ名前。
const CODE_LANGUAGE_COOKIE = "code_sample_language_preferred"

// VS Codeのタブを覚える保存領域の鍵の接頭辞。原文のサイトと同じ。
const SWITCHER_STORAGE = "docs-switcher:"

// 組のすべての本文の区画。
const panelsOf = (group: string): ReadonlyArray<HTMLElement> =>
  group.startsWith(SWITCHER)
    ? [...document.querySelectorAll<HTMLElement>(".docs-switcher > .docs-switcher-panel")].filter(
        (panel) => panel.parentElement?.dataset["switcherId"] === group.slice(SWITCHER.length)
      )
    : [...document.querySelectorAll<HTMLElement>(".ghd-codetabs > .ghd-codetab")]

const panelValue = (panel: HTMLElement): string | undefined => panel.dataset["tabValue"] ?? panel.dataset["lang"]

// URLのハッシュが指す要素。
const hashTarget = (): HTMLElement | undefined => {
  const id = globalThis.location.hash.slice(1)

  if (id === "") {
    return undefined
  }

  try {
    return document.querySelector<HTMLElement>(`#${CSS.escape(decodeURIComponent(id))}`) ?? undefined
  } catch {
    return undefined
  }
}

// ハッシュが指す要素を含むVS Codeのタブの、組と値。原文のサイトと同じく、そのタブを開いて見せる。
const hashedTab = (): { readonly group: string; readonly value: string } | undefined => {
  const panel = hashTarget()?.closest<HTMLElement>(".docs-switcher-panel")
  const switcher = panel?.parentElement
  const id = switcher?.dataset["switcherId"]
  const value = panel === null || panel === undefined ? undefined : panelValue(panel)

  return id === undefined || value === undefined ? undefined : { group: `${SWITCHER}${id}`, value }
}

const showTab = (group: string, value: string): void => {
  const panels = panelsOf(group)

  // その値の区画が無い組(コードのタブで言語が無いものなど)は、そのままにする。
  for (const container of new Set(panels.map((panel) => panel.parentElement))) {
    const own = panels.filter((panel) => panel.parentElement === container)

    if (own.some((panel) => panelValue(panel) === value)) {
      for (const panel of own) {
        panel.hidden = panelValue(panel) !== value
      }
    }
  }
}

const rememberTab = (group: string, value: string): void => {
  if (group.startsWith(SWITCHER)) {
    try {
      storage()?.setItem(`${SWITCHER_STORAGE}${group.slice(SWITCHER.length)}`, value)
    } catch {
      // 覚えられなくても、切り替えは済んでいる。
    }

    writeQuery(group.slice(SWITCHER.length), value)
  } else {
    writeCookie(CODE_LANGUAGE_COOKIE, value)
  }
}

// ページの中のすべてのタブの島が、同じ層を共有する(同じ層の値は、1回の組み立ての中で1つだけ作られる)。
const browserTabGroups = Layer.effect(
  TabGroups,
  Effect.gen(function* () {
    const selections = yield* PubSub.unbounded<{ readonly group: string; readonly value: string }>()
    const publish = (group: string, value: string) => PubSub.publish(selections, { group, value })

    // ハッシュが変わったら、そのタブを開き、指す要素まで動かす。
    const followHash = Effect.gen(function* () {
      const hashed = hashedTab()

      if (hashed !== undefined) {
        showTab(hashed.group, hashed.value)
        hashTarget()?.scrollIntoView()
        yield* publish(hashed.group, hashed.value)
      }
    })

    yield* Stream.fromEventListener(globalThis, "hashchange").pipe(
      Stream.runForEach(() => followHash),
      Effect.forkScoped
    )

    return {
      read: (group: string) =>
        Effect.sync(() => {
          const hashed = hashedTab()

          if (hashed?.group === group) {
            return { query: hashed.value, cookie: undefined }
          }

          if (group.startsWith(SWITCHER)) {
            const id = group.slice(SWITCHER.length)

            return { query: queryOf(id), cookie: storage()?.getItem(`${SWITCHER_STORAGE}${id}`) ?? undefined }
          }

          return { query: undefined, cookie: readCookie(CODE_LANGUAGE_COOKIE) }
        }),
      select: (group: string, value: string, remember: boolean) =>
        Effect.gen(function* () {
          showTab(group, value)

          if (remember) {
            rememberTab(group, value)
            yield* publish(group, value)
          } else if (hashedTab()?.group === group) {
            // 開いたときにハッシュが隠れたタブの中を指していたら、タブを開いた後に、指す要素まで動かす。
            hashTarget()?.scrollIntoView()
          }
        }),
      changes: (group: string) =>
        Stream.fromPubSub(selections).pipe(
          Stream.filter((selection) => selection.group === group),
          Stream.map((selection) => selection.value)
        )
    }
  })
)

const browserReaderOs = Layer.succeed(ReaderOs, {
  keyOs: Effect.sync(() => Option.fromUndefinedOr(display.keyOsOfUserAgent(globalThis.navigator.userAgent)))
})

const browserCodeClipboard = Layer.succeed(CodeClipboard, {
  copy: (block) => {
    const code = document.querySelector(`pre[data-code-block="${CSS.escape(block)}"]`)?.textContent ?? ""

    return Effect.tryPromise(() => globalThis.navigator.clipboard.writeText(code.replace(/\n$/, ""))).pipe(
      Effect.as(true),
      Effect.orElseSucceed(() => false)
    )
  }
})

// Pagefindの索引は、ビルドのときに/pagefind/に作る。バンドルに含めず、検索するときに、開いているサイトから読み込む。
const PAGEFIND = "/pagefind/pagefind.js"
const pagefindUrl = (): string => new URL(PAGEFIND, globalThis.location.origin).href
const MAX_HITS = 8

const PagefindResults = Schema.Struct({ results: Schema.Array(Schema.Unknown) })

const PagefindData = Schema.Struct({
  url: Schema.String,
  excerpt: Schema.String,
  meta: Schema.Struct({ title: Schema.optional(Schema.String) })
})

// Pagefindの関数が返すと書かれている形。読み込んだJSが本当にそう返すかは、decodeで確かめる。
interface Pagefind {
  readonly search: (query: string) => Promise<typeof PagefindResults.Encoded>
}

const isPagefind = (value: unknown): value is Pagefind =>
  typeof value === "object" && value !== null && "search" in value && typeof value.search === "function"

interface PagefindResult {
  readonly data: () => Promise<typeof PagefindData.Encoded>
}

const isResult = (value: unknown): value is PagefindResult =>
  typeof value === "object" && value !== null && "data" in value && typeof value.data === "function"

const plainText = (html: string): string => new DOMParser().parseFromString(html, "text/html").body.textContent

const failed = (cause: unknown) => new SearchFailed({ detail: String(cause) })

// SAFETY: 読み込んだモジュールの形は、すぐ後のisPagefindで確かめる
const loadPagefind = Effect.tryPromise({ try: () => import(pagefindUrl()) as Promise<unknown>, catch: failed }).pipe(
  Effect.filterOrFail(isPagefind, () => failed("pagefind is not loaded")),
  Effect.cached
)

const browserSiteIndex = Layer.effect(
  SiteIndex,
  Effect.gen(function* () {
    const pagefind = yield* loadPagefind

    return {
      search: (query: string) =>
        Effect.gen(function* () {
          const module = yield* pagefind
          const found = yield* Effect.tryPromise({ try: () => module.search(query), catch: failed })
          const { results } = yield* Schema.decodeEffect(PagefindResults)(found).pipe(Effect.mapError(failed))

          return yield* Effect.forEach(results.filter((result) => isResult(result)).slice(0, MAX_HITS), (result) =>
            Effect.tryPromise({ try: () => result.data(), catch: failed }).pipe(
              Effect.flatMap((data) => Schema.decodeEffect(PagefindData)(data).pipe(Effect.mapError(failed))),
              Effect.map((data): SearchHit => ({ url: data.url, title: data.meta.title ?? data.url, excerpt: plainText(data.excerpt) }))
            )
          )
        })
    }
  })
)

const browserPageOpener = Layer.succeed(PageOpener, {
  open: (url) =>
    Effect.sync(() => {
      globalThis.location.assign(url)
    })
})

const requestIsland = (slot: HTMLElement) => {
  const page = slot.dataset["page"]
  const siteKey = slot.dataset["siteKey"]

  return page === undefined || siteKey === undefined
    ? Layer.empty
    : BrowserHost.mount(RequestPanel, { page, siteKey }, slot).pipe(Layer.provide(Layer.mergeAll(browserRequestApi, browserTurnstile)))
}

// サーバーが島の後ろに置いた、描画の状態。
const RenderState = Schema.StructWithRest(
  Schema.Struct({
    "~deferred": Schema.optional(Schema.Array(Schema.String)),
    "~static": Schema.optional(Schema.Boolean),
    "~key": Schema.optional(Schema.String)
  }),
  [Schema.Record(Schema.String, Schema.Unknown)]
)

const stateOf = (slot: HTMLElement) => {
  const script = slot.nextElementSibling
  const text = script instanceof HTMLScriptElement && script.dataset["islandState"] !== undefined ? script.text : "{}"

  return Schema.decodeEffect(Schema.fromJsonString(RenderState))(text)
}

const hydrateIsland = (slot: HTMLElement) =>
  Effect.gen(function* () {
    const state = yield* stateOf(slot)

    switch (slot.dataset["island"] ?? "") {
      case "model-switch":
        return HtmlHydrate.hydrate(ModelSwitch, HtmlHydrate.decodeProps(ModelSwitch, state), slot, state).pipe(
          Layer.provide(browserModelPreference)
        )
      case "search":
        return HtmlHydrate.hydrate(Search, HtmlHydrate.decodeProps(Search, state), slot, state).pipe(
          Layer.provide(Layer.mergeAll(browserSiteIndex, browserPageOpener))
        )
      case "picker":
        return HtmlHydrate.hydrate(Picker, HtmlHydrate.decodeProps(Picker, state), slot, state).pipe(Layer.provide(browserPickerPreference))
      case "tabs":
        return HtmlHydrate.hydrate(Tabs, HtmlHydrate.decodeProps(Tabs, state), slot, state).pipe(Layer.provide(browserTabGroups))
      case "keybinding":
        return HtmlHydrate.hydrate(Keybinding, HtmlHydrate.decodeProps(Keybinding, state), slot, state).pipe(Layer.provide(browserReaderOs))
      case "copy":
        return HtmlHydrate.hydrate(CopyButton, HtmlHydrate.decodeProps(CopyButton, state), slot, state).pipe(
          Layer.provide(browserCodeClipboard)
        )
      // 翻訳のリクエストは、どのページかをWorkerが埋めるので、サーバーでは描画せずブラウザで作る。
      case "request":
        return requestIsland(slot)
      default:
        return Layer.empty
    }
  })

const main = Effect.forEach([...document.querySelectorAll<HTMLElement>("[data-island]")], hydrateIsland).pipe(
  Effect.flatMap((layers) => Layer.launch(Layer.mergeAll(Layer.empty, ...layers)))
)

// 入力欄への近道。`/`か、CtrlかCommandと`K`で、検索の窓を開く。窓の無い画面(トップ)では、本文の入力欄へ移る。
// 帯の探すボタンも、トップでは同じく本文の入力欄へ移る。
const SEARCH_POPOVER = "search"

const typing = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))

/** 検索の入力欄を出す。出せたかを返す。 */
const openSearch = (): boolean => {
  const popover = document.querySelector<HTMLElement>(`#${SEARCH_POPOVER}`)

  if (popover !== null) {
    popover.showPopover()

    return true
  }

  const input = document.querySelector<HTMLInputElement>(".lookup input")
  input?.focus()

  return input !== null
}

document.addEventListener("keydown", (event) => {
  const combo = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k"
  const slash = event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !typing(event.target)

  if ((combo || slash) && openSearch()) {
    event.preventDefault()
  }
})

document.querySelector("[data-search-in-page]")?.addEventListener("click", () => {
  openSearch()
})

// 枠の「原文」は、読んでいる見出しの位置で原文を開く。見出しのIDは原文のサイトと同じにしてある。
document.querySelector<HTMLAnchorElement>("a.source")?.addEventListener("click", (event) => {
  if (event.currentTarget instanceof HTMLAnchorElement) {
    event.currentTarget.hash = globalThis.location.hash
  }
})

startPreferences()

Effect.runFork(main)

// ブラウザの入口。サーバーで描画した島(モデルの切り替え、検索)を、そのまま引き継いで動かす。
// 本文は静的なHTMLのままにし、島だけにJavaScriptを使う。
import { Effect, Layer, Option, Schema } from "effect"
import { HtmlHydrate } from "effect/ui/html"
import { ModelPreference, ModelSwitch } from "./islands/model-switch.ts"
import { Search, SearchFailed, SiteIndex, type SearchHit } from "./islands/search.ts"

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

// Pagefindの索引は、ビルドのときに/pagefind/に作る。バンドルに含めず、検索するときに、開いているサイトから読み込む。
const PAGEFIND = "/pagefind/pagefind.js"
const pagefindUrl = (): string => new URL(PAGEFIND, globalThis.location.origin).href
const MAX_HITS = 8

interface Pagefind {
  readonly search: (query: string) => Promise<unknown>
}
const isPagefind = (value: unknown): value is Pagefind =>
  typeof value === "object" && value !== null && "search" in value && typeof value.search === "function"

interface PagefindResult {
  readonly data: () => Promise<unknown>
}
const isResult = (value: unknown): value is PagefindResult =>
  typeof value === "object" && value !== null && "data" in value && typeof value.data === "function"

const PagefindResults = Schema.Struct({ results: Schema.Array(Schema.Unknown) })
const PagefindData = Schema.Struct({
  url: Schema.String,
  excerpt: Schema.String,
  meta: Schema.Struct({ title: Schema.optional(Schema.String) })
})

const plainText = (html: string): string => new DOMParser().parseFromString(html, "text/html").body.textContent

const failed = (error: unknown) => new SearchFailed({ detail: String(error) })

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
          const { results } = yield* Schema.decodeUnknownEffect(PagefindResults)(found).pipe(Effect.mapError(failed))
          return yield* Effect.forEach(results.filter((result) => isResult(result)).slice(0, MAX_HITS), (result) =>
            Effect.tryPromise({ try: () => result.data(), catch: failed }).pipe(
              Effect.flatMap((data) => Schema.decodeUnknownEffect(PagefindData)(data).pipe(Effect.mapError(failed))),
              Effect.map((data): SearchHit => ({ url: data.url, title: data.meta.title ?? data.url, excerpt: plainText(data.excerpt) }))
            )
          )
        })
    }
  })
)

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
        return HtmlHydrate.hydrate(Search, {}, slot, state).pipe(Layer.provide(browserSiteIndex))
      default:
        return Layer.empty
    }
  })

const main = Effect.forEach([...document.querySelectorAll<HTMLElement>("[data-island]")], hydrateIsland).pipe(
  Effect.flatMap((layers) => Layer.launch(Layer.mergeAll(Layer.empty, ...layers)))
)

Effect.runFork(main)

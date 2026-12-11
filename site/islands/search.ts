// 原文のURLから訳を開き、ページを言葉で探す入力欄。
// URLの形の入力は、開くページとして解釈する。それ以外は、ビルドのときにPagefindが作った索引を、ブラウザだけで引く。
// 索引には、訳したページの本文と、原文のナビゲーションに載っている訳していないページの題名が入っている。
import { Context, Effect, Layer, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { display, type LookupResult } from "../../src/entrypoints/site/display.ts"

const SearchHitSchema = Schema.Struct({
  url: Schema.String,
  title: Schema.String,
  /** 訳したページは本文の抜き出し、訳していないページは原文のサイトでの見出しの並び。 */
  excerpt: Schema.String,
  /** 訳していないページは、開くと翻訳をリクエストする画面になる。 */
  translated: Schema.Boolean
})
export type SearchHit = typeof SearchHitSchema.Type

/** 検索の索引を引けなかった。 */
export class SearchFailed extends Schema.TaggedError<SearchFailed, { readonly brand: unique symbol }>()("SearchFailed", {
  detail: Schema.String
}) {}

/** 検索の索引。 */
export class SiteIndex extends Context.Service<
  SiteIndex,
  { readonly search: (query: string) => Effect.Effect<ReadonlyArray<SearchHit>, SearchFailed> }
>()("ja-dev-docs/SiteIndex") {}

/** ページを開く。 */
export class PageOpener extends Context.Service<PageOpener, { readonly open: (url: string) => Effect.Effect<void> }>()(
  "ja-dev-docs/PageOpener"
) {}

const SearchMessage = UiSchema.TaggedEnum({
  UpdatedQuery: { query: Schema.String },
  SucceededSearch: { query: Schema.String, hits: Schema.Array(SearchHitSchema) },
  FailedSearch: { query: Schema.String },
  SubmittedQuery: {},
  OpenedPage: {}
})

class RunSearch extends Command.Service<RunSearch>()("site/RunSearch", {
  args: { query: Schema.String },
  success: SearchMessage
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const index = yield* SiteIndex
      return ({ query }) =>
        index.search(query).pipe(
          Effect.match({
            onSuccess: (hits) => SearchMessage.SucceededSearch({ query, hits }),
            onFailure: () => SearchMessage.FailedSearch({ query })
          })
        )
    })
  )
}

class OpenPage extends Command.Service<OpenPage>()("site/OpenPage", { args: { url: Schema.String }, success: SearchMessage }) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const opener = yield* PageOpener
      return ({ url }) => opener.open(url).pipe(Effect.as(SearchMessage.OpenedPage()))
    })
  )
}

const Status = Schema.Literals(["idle", "searching", "done", "failed"])

/** 対象外のURLを入れたときに伝える文。 */
const describeUnsupported = (lookup: Extract<LookupResult, { readonly host: string }>): string =>
  lookup.kind === "unsupported-site"
    ? `${lookup.host}には、まだ対応していません。`
    : `${lookup.host}のこのURLは開けません。Enterpriseの版のページには、まだ対応していません。`

/** 入力が変わるたびに読み上げる、短い知らせ。 */
const announce = (
  model: { readonly query: string; readonly hits: ReadonlyArray<SearchHit>; readonly status: typeof Status.Type },
  page: string | undefined,
  unsupported: string | undefined
): string => {
  if (page !== undefined) {
    return "日本語訳を開けます。"
  }
  if (unsupported !== undefined) {
    return unsupported
  }
  if (model.query.trim() === "") {
    return ""
  }
  if (model.status === "searching") {
    return "探しています。"
  }
  if (model.status === "failed") {
    return "検索できませんでした。"
  }
  if (model.status === "done") {
    return model.hits.length === 0 ? "見つかりませんでした。" : `${model.hits.length}件見つかりました。`
  }
  return ""
}

/** 見つかったページの一覧。訳していないページには「英語のみ」の印を付け、開くとどうなるかを添える。 */
const HitList = <M>(h: Html.H<M>, hits: ReadonlyArray<SearchHit>) => [
  h.ul
    .attr("aria-label", "検索の結果")
    .children(
      hits.map((hit) =>
        h.li
          .key(hit.url)
          .children(
            h.a
              .attr("href", hit.url)
              .children(
                h.span.class("search-title").children(hit.title, hit.translated ? null : h.span.class("untranslated").children("英語のみ")),
                h.span.children(hit.excerpt)
              )
          )
      )
    ),
  hits.some((hit) => !hit.translated) ? h.p.class("lookup-note").children("英語のみのページは、開くと翻訳をリクエストできます。") : null
]

const SearchNoDeps = Html.component({
  name: "Search",
  props: Schema.Struct({
    /** 検索の窓の中に置くときは、窓を開いたときに入力欄へフォーカスを移す。 */
    autofocus: Schema.Boolean
  }),
  model: Schema.Struct({ query: Schema.String, hits: Schema.Array(SearchHitSchema), status: Status }),
  message: SearchMessage
}).make({
  init: () => ({ query: "", hits: [], status: "idle" as const }),
  update: {
    // URLの形なら探さない。開くページか、対象外の旨を、入力からそのまま見せる。
    UpdatedQuery: ($, { query }) =>
      query.trim() === "" || display.lookupOf(query).kind !== "words"
        ? $.evolve({ query, hits: [], status: "idle" })
        : $.evolve({ query, status: "searching" }).run(RunSearch.make({ query: query.trim() })),
    // 打ち進める間に古い検索の結果が後から届くことがある。今の入力の結果だけを使う。
    SucceededSearch: ($, { query, hits }) => (query === $.model.query.trim() ? $.evolve({ hits, status: "done" }) : $.model),
    FailedSearch: ($, { query }) => (query === $.model.query.trim() ? $.evolve({ hits: [], status: "failed" }) : $.model),
    // Enterキーか「開く」で、URLならそのページを、言葉なら先頭の結果を開く。
    SubmittedQuery: ($) => {
      const lookup = display.lookupOf($.model.query)
      const url = lookup.kind === "page" ? `/${lookup.page}/` : $.model.hits[0]?.url
      return url === undefined ? $.model : $.run(OpenPage.make({ url }))
    },
    OpenedPage: ($) => $.model
  },
  view: (h, model) => {
    const lookup = model.query.trim() === "" ? undefined : display.lookupOf(model.query)
    const page = lookup?.kind === "page" ? lookup.page : undefined
    const unsupported = lookup !== undefined && "host" in lookup ? describeUnsupported(lookup) : undefined
    return h.search.class("lookup").children(
      h.form
        .class("lookup-form")
        .on("submit", SearchMessage.SubmittedQuery())
        .children(
          h.label.class("lookup-field").children(
            h.span.class("lookup-label").children("原文のURL、または探す言葉"),
            h.input
              .attr("type", "text")
              .attr("inputmode", "url")
              .attr("enterkeyhint", "go")
              .attr("autocomplete", "off")
              .attr("autocapitalize", "off")
              .attr("spellcheck", "false")
              .attr("autofocus", h.props.autofocus ? "" : undefined)
              .attr("placeholder", "https://code.visualstudio.com/docs/…")
              .value(model.query)
              .on("input", ({ value }) => SearchMessage.UpdatedQuery({ query: value }))
          ),
          h.button.class("lookup-go").attr("type", "submit").children("開く")
        ),
      // 読み上げる知らせ。打つたびに結果の一覧を全部読まないよう、短い文だけを置き、欄は初めから置いておく。
      h.p
        .class("visually-hidden")
        .attr("role", "status")
        .children(announce(model, page, unsupported)),
      lookup === undefined
        ? null
        : h.div
            .class("lookup-results")
            .children(
              page === undefined
                ? null
                : h.a
                    .class("lookup-open")
                    .attr("href", `/${page}/`)
                    .children(h.span.class("search-title").children("日本語訳を開く"), h.span.children(page)),
              unsupported === undefined ? null : h.p.children(unsupported),
              model.status === "failed" ? h.p.children("検索できませんでした。") : null,
              model.status === "done" && model.hits.length === 0 ? h.p.children("見つかりませんでした。") : null,
              HitList(h, model.hits)
            )
    )
  }
})

export const Search = SearchNoDeps.pipe(Component.provide(Layer.mergeAll(RunSearch.layer, OpenPage.layer)))

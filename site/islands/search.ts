// サイト内の検索。ビルドのときにPagefindが作った索引を、ブラウザだけで引く。
import { Context, Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const SearchHitSchema = Schema.Struct({ url: Schema.String, title: Schema.String, excerpt: Schema.String })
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

const SearchMessage = UiSchema.TaggedEnum({
  UpdatedQuery: { query: Schema.String },
  SucceededSearch: { query: Schema.String, hits: Schema.Array(SearchHitSchema) },
  FailedSearch: { query: Schema.String }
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

const Status = Schema.Literals(["idle", "searching", "done", "failed"])

const SearchNoDeps = Html.component({
  name: "Search",
  model: Schema.Struct({ query: Schema.String, hits: Schema.Array(SearchHitSchema), status: Status }),
  message: SearchMessage
}).make({
  init: () => ({ query: "", hits: [], status: "idle" as const }),
  update: {
    UpdatedQuery: ($, { query }) =>
      query.trim() === ""
        ? $.evolve({ query, hits: [], status: "idle" })
        : $.evolve({ query, status: "searching" }).run(RunSearch.make({ query: query.trim() })),
    // 打ち進める間に古い検索の結果が後から届くことがある。今の入力の結果だけを使う。
    SucceededSearch: ($, { query, hits }) => (query === $.model.query.trim() ? $.evolve({ hits, status: "done" }) : $.model),
    FailedSearch: ($, { query }) => (query === $.model.query.trim() ? $.evolve({ hits: [], status: "failed" }) : $.model)
  },
  view: (h, model) =>
    h.search.class("site-search").children(
      h.input
        .attr("type", "search")
        .attr("aria-label", "サイト内を検索")
        .attr("placeholder", "訳したページを検索")
        .value(model.query)
        .on("input", ({ value }) => SearchMessage.UpdatedQuery({ query: value })),
      model.status === "idle"
        ? null
        : h.div
            .class("search-results")
            .attr("role", "status")
            .children(
              model.status === "failed" ? h.p.children("検索できませんでした。") : null,
              model.status === "done" && model.hits.length === 0 ? h.p.children("見つかりませんでした。") : null,
              h.ul.children(
                model.hits.map((hit) =>
                  h.li
                    .key(hit.url)
                    .children(
                      h.a.attr("href", hit.url).children(h.span.class("search-title").children(hit.title), h.span.children(hit.excerpt))
                    )
                )
              )
            )
    )
})

export const Search = SearchNoDeps.pipe(Component.provide(RunSearch.layer))

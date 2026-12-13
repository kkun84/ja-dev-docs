/**
 * GitHub Blogの記事を、訳す原文のMarkdownにする純関数。
 *
 * 原文のサイトは、記事ごとに、題名などの情報と本文のMarkdownをJSONで返す。
 * 題名と導入文はフロントマターの訳すキーにし、表示にだけ使う情報は訳さないキーにする。
 */
import { Effect, Schema } from "effect"

const NamedSchema = Schema.Struct({ slug: Schema.String, name: Schema.String })

const ArticleSchema = Schema.Struct({
  meta: Schema.Struct({
    /** 記事の種類。`blog`か`changelog`。 */
    collection: Schema.String,
    title: Schema.String,
    intro: Schema.optional(Schema.NullOr(Schema.String)),
    publishedAt: Schema.String,
    modifiedAt: Schema.String,
    authors: Schema.optional(Schema.Array(Schema.Struct({ name: Schema.String }))),
    categories: Schema.optional(
      Schema.Array(Schema.Struct({ slug: Schema.String, name: Schema.String, subcategory: Schema.optional(Schema.NullOr(NamedSchema)) }))
    ),
    changeTypes: Schema.optional(Schema.Array(NamedSchema)),
    labels: Schema.optional(Schema.Array(NamedSchema))
  }),
  body: Schema.String
})

/** 原文のサイトが返す、記事1つのJSON。 */
type Article = typeof ArticleSchema.Type

const decodeArticle = Schema.decodeUnknownEffect(Schema.fromJsonString(ArticleSchema))

/** 複数の名前を、フロントマターの1つの値にするときの区切り。 */
export const NAME_SEPARATOR = ", "

// 本文は、題名の見出しと導入文の段落で始まる。どちらもフロントマターに移すので、本文からは除く。
const stripLead = (body: string, intro: string | undefined): string => {
  const rest = body.replace(/^\s*# [^\n]*\n+/, "")
  const lead = intro?.trim()

  return lead !== undefined && lead !== "" && (rest === lead || rest.startsWith(`${lead}\n`))
    ? rest.slice(lead.length).replace(/^\n+/, "")
    : rest
}

const field = (key: string, value: string | undefined): ReadonlyArray<string> =>
  value === undefined || value === "" ? [] : [`${key}: ${JSON.stringify(value)}`]

const names = (items: ReadonlyArray<{ readonly name: string }> | undefined): string | undefined =>
  items?.map((item) => item.name).join(NAME_SEPARATOR)

/**
 * 記事を、フロントマター付きのMarkdownにする。
 *
 * `title`と`intro`は訳すキー。`collection`(記事の種類)、`published`(公開日時)、`author`、`category`、`subcategory`、
 * `changeType`(変更履歴の種類)、`labels`は、原文のサイトと同じく題名の周りに出すための、訳さないキー。
 */
const articleMarkdown = (article: Article): string => {
  const { meta } = article
  const intro = meta.intro ?? undefined
  const category = meta.categories?.[0]

  const front = [
    ...field("title", meta.title),
    ...field("intro", intro),
    ...field("collection", meta.collection),
    ...field("published", meta.publishedAt),
    ...field("author", names(meta.authors)),
    ...field("category", category?.name),
    ...field("subcategory", category?.subcategory?.name),
    ...field("changeType", meta.changeTypes?.[0]?.name),
    ...field("labels", names(meta.labels))
  ]

  return `---\n${front.join("\n")}\n---\n${stripLead(article.body, intro)}`
}

/** 記事のJSONを読み、訳す原文と、記事の最後の更新日時にする。 */
export const articleDocument = (body: string) =>
  decodeArticle(body).pipe(Effect.map((article) => ({ text: articleMarkdown(article), modifiedAt: article.meta.modifiedAt })))

// 原文のサイトだけの、行動を促す囲み(`> [!CTA]`)の目印の行。
const CTA_LINE = /^([ \t]*)>[ \t]?\[!CTA\][ \t]*\n(?=\1>)/gm

/**
 * GitHub Blogの原文を、訳す前に整える。
 *
 * 行動を促す囲みの目印(`> [!CTA]`)はGitHubのアラートの種類ではないので、目印の行を除いて、ふつうの引用にする。
 */
export const prepareBlog = (markdown: string): string => markdown.replaceAll(CTA_LINE, "")

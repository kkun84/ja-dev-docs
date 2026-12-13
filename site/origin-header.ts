// 原文のサイトのヘッダー。このサイトのヘッダーとは別に、その下に原文のサイトと同じ並びで出す。
// 項目は原文のサイトのままにし、リンク先も原文のサイトにする。このサイトの機能(検索など)には差し替えない。
import type { Html } from "effect/ui/html"

const VSCODE = "https://code.visualstudio.com"
const GITHUB_DOCS = "https://docs.github.com"
const MERMAID = "https://mermaid.js.org"

/** GitHub Blogのトップページ。末尾の`/`まで含む。 */
export const BLOG_HOME = "https://blog.github.com/"

// GitHubのマーク(Octicons、MITライセンス)。原文のサイトのヘッダーと同じもの。
const GITHUB_MARK =
  "M10.226 17.284c-2.965-.36-5.054-2.493-5.054-5.256 0-1.123.404-2.336 1.078-3.144-.292-.741-.247-2.314.09-2.965.898-.112 2.111.36 2.83 1.01.853-.269 1.752-.404 2.853-.404 1.1 0 1.999.135 2.807.382.696-.629 1.932-1.1 2.83-.988.315.606.36 2.179.067 2.942.72.854 1.101 2 1.101 3.167 0 2.763-2.089 4.852-5.098 5.234.763.494 1.28 1.572 1.28 2.807v2.336c0 .674.561 1.056 1.235.786 4.066-1.55 7.255-5.615 7.255-10.646C23.5 6.188 18.334 1 11.978 1 5.62 1 .5 6.188.5 12.545c0 4.986 3.167 9.12 7.435 10.669.606.225 1.19-.18 1.19-.786V20.63a2.9 2.9 0 0 1-1.078.224c-1.483 0-2.359-.808-2.987-2.313-.247-.607-.517-.966-1.034-1.033-.27-.023-.359-.135-.359-.27 0-.27.45-.471.898-.471.652 0 1.213.404 1.797 1.235.45.651.921.943 1.483.943.561 0 .92-.202 1.437-.719.382-.381.674-.718.944-.943"

const SEARCH_ICON =
  "M10.25 2a8.25 8.25 0 0 1 6.34 13.53l5.69 5.69a.749.749 0 0 1-.326 1.275.749.749 0 0 1-.734-.215l-5.69-5.69A8.25 8.25 0 1 1 10.25 2ZM3.5 10.25a6.75 6.75 0 1 0 13.5 0 6.75 6.75 0 0 0-13.5 0Z"

const icon = <M>(h: Html.H<M>, path: string, className: string) =>
  h
    .el("svg")
    .attr("class", className)
    .attr("viewBox", "0 0 24 24")
    .attr("width", "20")
    .attr("height", "20")
    .attr("fill", "currentColor")
    .attr("aria-hidden", "true")
    .children(h.el("path").attr("d", path))

const container = <M>(h: Html.H<M>, flavor: string, label: string) =>
  h.div
    .class(`origin-header origin-header-${flavor}`)
    .attr("role", "navigation")
    .attr("aria-label", label)
    .attr("data-pagefind-ignore", "all")

/** VS Codeのサイトのヘッダー。 */
export const VscodeHeader = <M>(h: Html.H<M>) =>
  container(h, "vscode", "Visual Studio Codeのサイト").children(
    h.div.class("origin-header-inner").children(
      h.a
        .class("origin-brand")
        .attr("href", `${VSCODE}/`)
        .children(
          h.img.attr("src", `${VSCODE}/assets/branding/code-stable.png`).attr("alt", "").attr("width", "28").attr("height", "28"),
          "Visual Studio Code"
        ),
      h.div
        .class("origin-links")
        .children(
          h.a.attr("href", `${VSCODE}/features/agents`).children("Features"),
          h.a.attr("href", `${VSCODE}/updates`).children("Release notes"),
          h.a.attr("href", `${VSCODE}/blogs`).children("Blog"),
          h.a.attr("href", `${VSCODE}/docs`).children("Resources")
        ),
      h.a
        .class("origin-search")
        .attr("href", `${VSCODE}/docs`)
        .attr("aria-label", "Search")
        .children(icon(h, SEARCH_ICON, "origin-icon")),
      h.a.class("origin-download").attr("href", `${VSCODE}/download`).children("Download")
    )
  )

/** GitHub Docsのサイトのヘッダー。 */
export const GithubHeader = <M>(h: Html.H<M>) =>
  container(h, "github", "GitHub Docsのサイト").children(
    h.div.class("origin-header-inner").children(
      h.a
        .class("origin-brand")
        .attr("href", `${GITHUB_DOCS}/en`)
        .children(icon(h, GITHUB_MARK, "origin-mark"), h.span.children("GitHub"), " ", h.span.class("origin-brand-sub").children("Docs")),
      h.div
        .class("origin-plan")
        .children(h.span.children("Select your plan:"), h.a.attr("href", `${GITHUB_DOCS}/en`).children("Free, Pro, & Team")),
      h.a
        .class("origin-search")
        .attr("href", `${GITHUB_DOCS}/en/search`)
        .children(icon(h, SEARCH_ICON, "origin-icon"), h.span.children("Search or ask Copilot")),
      h.a.class("origin-language").attr("href", `${GITHUB_DOCS}/en`).children("English"),
      h.a.class("origin-signup").attr("href", "https://github.com/signup").children("Sign up")
    )
  )

/** Mermaidのサイトのヘッダー。 */
export const MermaidHeader = <M>(h: Html.H<M>) =>
  container(h, "mermaid", "Mermaidのサイト").children(
    h.div.class("origin-header-inner").children(
      h.a
        .class("origin-brand")
        .attr("href", `${MERMAID}/`)
        .children(h.img.attr("src", `${MERMAID}/favicon.svg`).attr("alt", "").attr("width", "24").attr("height", "24"), "Mermaid"),
      h.a
        .class("origin-search")
        .attr("href", `${MERMAID}/intro/`)
        .attr("aria-label", "Search")
        .children(icon(h, SEARCH_ICON, "origin-icon"), h.span.children("Search")),
      h.div
        .class("origin-links")
        .children(
          h.a.attr("href", `${MERMAID}/intro/`).children("Docs"),
          h.a.attr("href", `${MERMAID}/ecosystem/tutorials.html`).children("Tutorials"),
          h.a.attr("href", `${MERMAID}/ecosystem/integrations-community.html`).children("Integrations"),
          h.a.attr("href", `${MERMAID}/community/intro.html`).children("Contributing"),
          h.a.attr("href", `${MERMAID}/news/announcements.html`).children("Latest News"),
          h.a.attr("href", "https://mermaid.live/edit").children("💻 Open Editor")
        )
    )
  )

/** GitHub Blogのサイトのヘッダー。 */
export const BlogHeader = <M>(h: Html.H<M>) =>
  container(h, "blog", "GitHub Blogのサイト").children(
    h.div.class("origin-header-inner").children(
      h.a
        .class("origin-brand")
        .attr("href", BLOG_HOME)
        .children(icon(h, GITHUB_MARK, "origin-mark"), h.span.children("Blog")),
      h.div
        .class("origin-links")
        .children(h.a.attr("href", `${BLOG_HOME}changelog/`).children("Changelog"), h.a.attr("href", `${GITHUB_DOCS}/`).children("Docs"))
    )
  )

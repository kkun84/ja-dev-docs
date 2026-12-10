/**
 * 訳がまだ無いページの画面。画面はサイトのビルドが作り、Workerはどのページかを埋めるだけにする。
 *
 * Workerを小さく保ち、訳したページが増えてもデプロイの上限に届かないようにするため。
 */

// HTMLのパーサは属性の値の中のCRを改行に揃えてしまうので、CRも文字参照にする。
const escapeAttribute = (text: string): string => text.replaceAll(/[&<>"'\r]/g, (character) => `&#${character.codePointAt(0)};`)

/** 訳がまだ無いページの画面を置く場所。サイトのビルドが`/_request/index.html`に書き、Workerが読む。 */
export const REQUEST_PAGE_DIRECTORY = "_request"

/** 開けないURLの画面を置く場所。サイトのビルドが`/_notfound/index.html`に書き、Workerが読む。 */
export const NOT_FOUND_PAGE_DIRECTORY = "_notfound"

const REQUEST_SLOT = 'data-island="request"'

/**
 * 訳がまだ無いページの画面に、どのページかとTurnstileのサイトキーを埋める。
 * 画面に翻訳をリクエストする場所が無ければ`undefined`。
 *
 * 置き換えは関数で渡す。文字列で渡すと、値の中の`$&`などが置き換えの記法として解釈される。
 */
export const fillRequestPage = (html: string, id: string, siteKey: string): string | undefined =>
  html.includes(REQUEST_SLOT)
    ? html.replace(REQUEST_SLOT, () => `${REQUEST_SLOT} data-page="${escapeAttribute(id)}" data-site-key="${escapeAttribute(siteKey)}"`)
    : undefined

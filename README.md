# ja-dev-docs

VS Code、GitHub、Mermaid、Claudeの公式ドキュメントと、GitHub Blogの記事を、日本語で読めるようにするサイトのプロジェクトです。

原文のURLの先頭を書き換えると、そのページの日本語訳を開けます。日本語訳がまだ無いページは、リクエストすると自動で訳されます。

設計は[`docs/design.md`](docs/design.md)にあります。サイトのコードと訳文も、このリポジトリに置きます。

## 原文

- GitHub Docs: [github/docs](https://github.com/github/docs)
- VS Code docs: [microsoft/vscode-docs](https://github.com/microsoft/vscode-docs)
- Mermaid: [mermaid-js/mermaid](https://github.com/mermaid-js/mermaid)
- GitHub Blog: [blog.github.com](https://blog.github.com/)の、記事ごとのJSON
- Claudeのドキュメント: [claude.com/docs](https://claude.com/docs)と[platform.claude.com/docs](https://platform.claude.com/docs)の、ページごとのMarkdown。公式の日本語版があるページは、日本語版へ案内します

## このリポジトリの中身

- [`docs/design.md`](docs/design.md) — 設計の正本
- `docs/` — 2026-11-11に書いた設計メモ。`docs/design.md`と食い違う箇所では、`docs/design.md`を優先します
- `src/` — 翻訳、翻訳リクエストの受付、サイトの表示のコード。Effect v4で書き、層に分けています
  - `src/core/` — 純粋な計算。原文のURLの解釈、Markdownの断片化、訳の検査、リンクの書き換え
  - `src/services/` — 手順。1ページの翻訳、翻訳のジョブ、リクエストの受付
  - `src/layers/` — 外部とのやりとりの実装。GitHub、Gemini、D1、ファイル、git
  - `src/entrypoints/` — 入口。翻訳のCLIとジョブ(`node/`)、Cloudflare Worker(`worker/`)、サイトのビルド(`site/`)
- `site/` — サイトの画面と部品(effect/ui)。`scripts/build-site.ts`が静的なHTMLに書き出す
- `content/` — 訳文。`<ホスト>/<パス>/<モデル>.md`が訳文、同じ名前の`.json`がその記録
- `data/glossary.yml` — 製品名などの変数を、訳文でどう書くかの決まり
- `migrations/` — D1の順番待ちの列と、翻訳モデルの呼び出し回数
- `.github/workflows/translate.yml` — 列から取り出して訳し、コミットする
- `.github/workflows/deploy.yml` — ビルドしてデプロイし、公開待ちのページを公開済みにする
- `.github/workflows/preview.yml` — main以外のブランチを、ブランチごとのURLで見られるプレビューとして出す。URLは実行結果の要約と、プルリクエストのコメントに出る
- `.github/workflows/new-pages.yml` — 1時間ごとに、原文のサイトのフィードに載った新しいページ(VS Codeのリリースノートとブログ、GitHub Blogの記事、GitHub Changelogの記事)を、まだ訳も列の行も無ければ順番待ちの列に入れる

## 開発

Node.js 24とpnpm 12を使います。tearのモデルテストにはBunも要ります。Nixがあれば`nix develop`で揃います。

```sh
pnpm install
hk install          # Gitのフックを入れる。最初に1度だけ。設定はhk.pkl
pnpm check          # lint、型検査、テストとカバレッジ、tearのモデルテスト、サイトのビルド、Workerの大きさの上限
pnpm test           # テストだけ
pnpm test:tear      # tearのモデルテストだけ
pnpm build          # サイトのビルド
pnpm preview        # ビルドしてローカルのworkerd(Miniflare)で動かす。D1にはマイグレーションを当てる
GEMINI_API_KEY=... pnpm translate https://code.visualstudio.com/docs/editing/codebasics
```

開発の決まりは[`AGENTS.md`](AGENTS.md)に、lintの設定の理由は[`docs/lint-history.md`](docs/lint-history.md)にあります。

## 公開の準備

GitHubのリポジトリの設定に、次を登録します。

| 種類         | 名前                    | 中身                                                                                                                                       |
| ------------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| シークレット | `GEMINI_API_KEY`        | Google AI StudioのAPIキー(登録済み)                                                                                                        |
| シークレット | `CLOUDFLARE_API_TOKEN`  | CloudflareのAPIトークン。Workers ScriptsとD1とWorkers Routesの編集、ゾーン`keke.works`の読み取りと設定とDNSとWAFの編集                     |
| シークレット | `CLOUDFLARE_ACCOUNT_ID` | CloudflareのアカウントID                                                                                                                   |
| 変数         | `TURNSTILE_SITE_KEY`    | `ja-dev-docs.keke.works`用のTurnstileのサイトキー                                                                                          |
| シークレット | `TURNSTILE_SECRET`      | 同じウィジェットの秘密鍵                                                                                                                   |
| シークレット | `DISPATCH_TOKEN`        | このリポジトリだけにActionsのRead and writeを持つfine-grained token。Workerがワークフローを起動するのに使う。期限は「No expiration」にする |

`DISPATCH_TOKEN`が切れると、リクエストは列に入っても翻訳が始まりません(Workerはログに残すだけです)。翻訳とデプロイのワークフローが`dispatch-token`のジョブで、トークンが使えて14日以内に切れないかを確かめ、だめなら失敗します。作り直したらシークレットを更新し、`deploy`を手で起動してWorkerに渡します。

登録したら、Actionsの`deploy`を手で起動します。D1のデータベースを作り、`ja-dev-docs.keke.works`にデプロイします。その後は、訳が無いページのリクエストで翻訳が動きます。

費用について:

- Cloudflare Workersの無料プランでは、上限を超えると課金されずにエラーになります。アカウントがWorkers Paidプランの場合は、超過分が課金されるので注意してください。
- GeminiのAPIキーのプロジェクトには、課金(支払い方法)を設定しないでください。無料枠を超えると、課金されずにエラーになります。翻訳ジョブも1日の呼び出し回数を数え、無料枠の手前で止めます。

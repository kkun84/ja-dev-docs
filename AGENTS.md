# AGENTS.md

VS CodeとGitHubの公式ドキュメントを日本語で読めるようにするサイトです。設計は[docs/design.md](docs/design.md)にあります。

## 環境

- Node.jsの版は`.node-version`に、pnpmの版は`package.json`の`packageManager`に固定しています。Nixがあれば`nix develop`で揃います。
- tearのモデルテストはBunで動きます。Bunも`nix develop`で入ります。
- 版が合っているかは`pnpm check-env`で確かめます。
- Gitのフックは[hk](https://hk.jdx.dev/)で、設定は`hk.pkl`にあります。hkはNixの開発環境から入り、`hk install`でフックを入れます。`hk.pkl`の`amends`のURLの版は、nixpkgsのhkの版と揃えます。食い違うと`pnpm check-env`が失敗します。

## Learning more about Effect

This repository uses the Effect Typescript library.

Before writing any Effect code, first read `node_modules/effect/AGENTS.md`
**completely**, and follow the links in the file when required.

If you need to learn more about particular Effect apis and concepts that the
guide doesn't cover, search through the source code in `node_modules/effect/src`.

## 完了の条件

変更を終える前に`pnpm check`を実行し、成功することを確かめます。lint、型検査、テストとカバレッジ、tearのモデルテスト、サイトのビルド、Workerのバンドルの大きさの検査を順に動かします。

## 層の分け方

- `src/core`: 純粋な関数。原文のURLの解釈、Markdownの断片化、訳の検査、Liquidの展開、リンクの書き換えなど。Node.jsにもEffectのサービスにも依存しない
- `src/services`: 手順。1ページの翻訳、翻訳のジョブ、リクエストの受付。外部とのやりとりは`ports.ts`のサービスを通す
- `src/entrypoints`: 入口。環境変数や引数を読み、層を組み立てて、手順を動かすだけにする。`node`は翻訳のCLIとジョブ、`worker`はCloudflare Worker、`site`はサイトのビルドから使う関数
- `site`: effect/uiの画面と部品。表示だけを書き、計算は`src/entrypoints/site`を通して`src/core`に任せる。`scripts/build-site.ts`がサーバーで描画して静的なHTMLにし、ブラウザでは島(`site/islands`)だけを`site/client.ts`が動かす。Mermaidのページでは、`site/diagrams.ts`が`mermaid`で図を描く
- `src/layers`: サービスの実装。`http`はfetchで書いた実装、`d1`は順番待ちの列のSQL、`cloudflare`はWorkerのバインディング、`node`はNode.jsの組み込みモジュールを使う実装、`shared`は実行環境によらない実装、`test`はテスト用

境界はfallowが検査します。層の間の向きは`.fallowrc.json`の`boundaries`、外とのやりとりの禁止は`architecture.rules.json`、層ごとに読み込んでよい外部パッケージは`scripts/lint/layer-imports`が検査します。Node.jsの組み込みモジュールは`src/layers/node`と`src/entrypoints/node`の中でだけ使えます。`http`、`d1`、`cloudflare`、`shared`と`src/entrypoints/worker`は、Cloudflare Workerの中で動きます。

Workerは小さく保ちます。訳文やMarkdownの解析(`src/core`の`page.ts`、`segment.ts`、`check.ts`など)をWorkerから読み込んではいけません。バンドルの大きさの上限は`budgets.json`にあります。

`src/core`が使ってよい外部パッケージは、`effect`と、純粋な構文解析のライブラリ(`unified`、`remark-parse`、`remark-gfm`、`mdast-util-to-string`、`github-slugger`、`yaml`、`@rgrove/parse-xml`)だけです。

## テスト

- テストはVitestで、`src`の各ファイルの隣に置きます。モックライブラリは使いません。
- 原文の写しは`test/fixtures`にあります。整形もlintもしません。
- `src/services`のテストは`src/layers/test`の層を使います。順番待ちの列は、本番と同じSQLを、マイグレーションを当てたメモリ上のSQLiteに実行します。
- 待ち時間のある手順は、`src/layers/test/time.ts`の`passTime`でテストの時計を進めて動かします。
- 本番のコードの法則は、TanStack Oraclesのオラクル(`*.oracle.test.ts`)で、独立した小さなモデルと突き合わせます。法則(`law`)は人が決めるもので、足したり変えたりするときは提案して承認を得ます。オラクルを弱めてはいけません(履歴や`runs`を減らす、期待を緩める、`skip`する)。`pnpm test:oracles`がgap checkを動かし、どのオラクルにも気づかれない変異が残れば失敗します。オラクルが`owns`に書いたファイルを変えたら実行します。新しいオラクルの`owns`は`scripts/oracle-gaps.sh`にも足します。
- 並行して動く処理の状態の不具合は、[tear](https://github.com/anomalyco/tear)のモデルテスト(`*.tear.ts`)で探します。テストは確かめるコードの隣に置き、`pnpm test:tear`で動かします。失敗したら、表示された`replay:`のコマンドで同じ手順を再現できます。
- E2Eテストは`e2e/`にあり、Playwrightで動かします。ビルドしたサイトとWorkerを`scripts/local-worker.ts`が手元のworkerdで動かし、Workerが外へ出すfetchにはテストが答えます。Workerかサイトを変えたら、`pnpm build`と`pnpm build:worker`の後に`pnpm test:e2e`を実行します。CIでは別のジョブで動きます。

## 守ること

- lintや型検査の警告を、抑止コメントで黙らせてはいけません。`no-suppress`が検出します。警告が誤りだと考えるなら、設定を変える理由を[docs/lint-history.md](docs/lint-history.md)に書いてから設定を直します。
- 規則に掛かる名前を、角括弧のアクセスなど別の書き方で避けてはいけません。
- 型検査は`pnpm typecheck`で行います。`tsc`はEffectの診断を出さないので、`tsc`が通っても完了ではありません。
- `pnpm-workspace.yaml`の供給網対策の設定を緩めてはいけません。コマンドの引数で上書きすることも禁止です。インストールが通らないときは、緩めずに報告します。
- 型付きのエラーを手順の中で握りつぶしてはいけません。サービスの関数はエラーをそのまま返し、列の行き先やHTTPの答えに変える場所を1か所に決めます。
- 外から入る値(HTTPの応答、D1の行、訳文の記録、用語集、リクエストの本文)は、使う前にSchemaでdecodeします。
- `Date.now`と`Math.random`は`src/core`と`src/services`で使えません。時刻は`Clock`から取るか引数で受け取り、乱数は種から作ります。
- 依存関係は版を完全に固定します。公開から7日経っていない版は入りません。
- 依存関係の脆弱性は、CIの`pnpm audit`ではなく、Dependabotのアラートと、プルリクエストの依存関係のレビューで見ます。
- 日本語と英数字の間に半角空白を入れません。`ja-space`が検出し、`--fix`で直します。
- `content/`は翻訳のジョブが書く訳文です。手で直しません。

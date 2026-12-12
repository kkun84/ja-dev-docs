# lintの設定と、その経緯

このリポジトリのlintの設定のうち、既定から変えたものと、その理由を記録します。カスタムlintの経緯は、各ルールのREADME.mdにあります。

- [ja-space](../scripts/lint/ja-space/README.md)
- [no-suppress](../scripts/lint/no-suppress/README.md)
- [pnpm-policy](../scripts/lint/pnpm-policy/README.md)

設定を変えるときは、ここに理由を書き足します。lintに掛かる書き方を別の書き方で避けるのではなく、設定を変えるべきかをここで判断します。

道具の構成は[vscode-ext-template](https://github.com/kkun84/vscode-ext-template) に合わせています。

## oxlint（[.oxlintrc.json](../.oxlintrc.json)）

### `typescript/prefer-readonly-parameter-types`: off

EffectやAstroの型は読み取り専用ではないため、この規則を満たすには、ライブラリの型の代わりの独自型を余計に作る必要があります。回り道のコードを生むだけなので、規則を外しました。

### `no-underscore-dangle`: `_tag`と`_meta`を許す

Effectのタグ付きの型は`_tag`で判別するので、この名前は避けられません。許さないと、`value["_tag"]`のように角括弧で書いて規則を避けるコードが生まれます。

### `dot-notation`: error

上の角括弧の書き方を、規則で塞ぎました。名前が規則に掛かるなら、角括弧で避けるのではなく、設定で許すかどうかを決めます。

### テストファイルでは`max-lines-per-function`、`import/max-dependencies`、`unicorn/consistent-function-scoping`を外す

テストは、`describe`の関数の中に場合を並べるので、関数の行数は場合の数で決まります。層を組み合わせて確かめるテストは、importが多くなります。その場合だけで使う偽の翻訳などは、その場合の中に書いたほうが、何を確かめているかを読み取れます。どれも本体のコードを読みやすく保つための規則なので、テストでは外しました。

### anti-slop（[tools/oxlint/anti-slop](../tools/oxlint/anti-slop/UPSTREAM.md)）

oxlintのJSプラグイン[anti-slop](https://github.com/dmmulroy/anti-slop)の規則を、`jsPlugins`で読み込んでいます。汎用の規則(`anti-slop`)とEffect用の規則(`anti-slop-effect`)を、外したもの以外すべて`error`にし、anti-slopが合わせて勧める`oxc/no-accumulating-spread`も`error`にしました。anti-slopはnpmで配られていないので、規則のソースを`tools/oxlint/anti-slop/`に写し、写し元のコミットを`UPSTREAM.md`に書いています。写したコードは写し元の書き方のまま置くので、oxlint、oxfmt、rumdl、fallow、自作lint、hkの対象から外しました。

入れた時点で、既存のコードに2038件の違反がありました。1780件は`require-readable-spacing`で、`oxlint --fix`で空行を足しました。ほかは手で直しました。`unknown`を返す関数や受け取る関数は、境界でSchemaでdecodeする形に寄せ、型の主張には`SAFETY:`のコメントで確かめた不変条件を書きました。

`require-safety-comment-for-type-assertion`は、既定の`SAFETY:`の印のまま使います。型の主張を消せない所に、何を確かめたから主張できるのかを日本語で書きます。印が決まっていると、型の主張を一覧できます。

#### `anti-slop/no-runtime-typeof`: off

`typeof`による絞り込みを、存在の確かめ以外すべて禁じる規則です。このリポジトリは、外から入る値を境界でSchemaでdecodeし、その後は宣言した型の和を`typeof`で分けます。SQLに渡す値(`SqlValue`)、hastの属性の値、Liquidのテンプレートが読むYAMLの値がその例です。宣言した型の和を分けることは、境界でdecodeする方針と食い違いません。`Predicate.isString`などに書き換えると、規則を別の書き方で避けることになります。入れた時点の違反は64件でした。

#### `anti-slop/no-conditional-empty-object-spread`: off

`...(x === undefined ? {} : { key: x })`を禁じる規則です。このリポジトリは`exactOptionalPropertyTypes`を有効にし、読み取り専用のオブジェクトを1つの式で作ります。省略できるプロパティを置かないには、キーごと省くしかありません。規則に従うには、書き換えられる途中のオブジェクトを作る必要があります。入れた時点の違反は14件でした。

#### Liquidの解釈では、`unknown`と辞書についての4つの規則を外す

`src/core/liquid.ts`、`src/core/liquid-expression.ts`とそのテスト、`src/core/variables.ts`では、`no-unknown-parameters`、`no-unknown-returns`、`no-unsafe-dictionary-type`、`no-known-value-widening`を外しました。これらは、型の無いテンプレート言語のLiquidを、GitHub Docsの`data/`にある任意の形のYAMLの上で評価します。値の型は実行するまで決まりません。名前の付いた再帰的な値の型とdecodeに作り直すには、解釈の設計を変える必要があります。4つのファイルでの違反は45件でした。

#### 他の道具の設定を読むスクリプトでは、`unknown`と辞書についての3つの規則を外す

`scripts/lint/pnpm-policy/rule.ts`と`scripts/local-worker.ts`では、`no-unknown-parameters`、`no-unsafe-dictionary-type`、`no-known-value-widening`を外しました。前者は`pnpm-workspace.yaml`の、後者は`cf`が書くMiniflareの設定(`worker.config.json`)の、知らないキーを含む値をそのまま扱います。形を決めるのはpnpmとMiniflareで、後者の設定はMiniflareが自分のスキーマで確かめます。2つのファイルでの違反は13件でした。

#### `site/chrome.ts`では`anti-slop/no-unknown-parameters`を外す

`islandSlot`は、島に渡す値をJSONにして、HTMLの属性に書きます。受け取った値を読むのではなく書き出す側で、読む側の`renderIsland`(`site/islands/server.ts`)が島ごとのSchemaでdecodeします。値の型を`Schema.Json`に絞ると、`interface`で書いた型を渡せず、島ごとの値の型をすべて書き換える必要があります。違反は1件でした。

## fallow（[.fallowrc.json](../.fallowrc.json)）

### `entry`: Workerの入口と`cloudflare.config.ts`

以前はfallowのwranglerの対応が`wrangler.jsonc`の`main`からWorkerの入口を見つけていました。CloudflareのCLIを`cf`に替えたので、Workerの入口(`src/entrypoints/worker/index.ts`)と、`cf`が読む`cloudflare.config.ts`を、手で入口に加えました。

### `boundaries`: `layers-http`から`layers-d1`へ

翻訳のジョブは、D1の列をCloudflareのREST APIで読み書きします(`src/layers/http/d1-rest.ts`)。REST APIの呼び出しはfetchの実装なので`layers-http`に置き、`layers-d1`の`D1Client`の形と、値をSQLのリテラルにする関数を使います。`layers-cloudflare`と`layers-node`が`layers-d1`を使えるのと同じ理由で、`layers-http`にも許しました。

### `ignoreDependencies`

`@effect/language-service`と`@effect/tsgo`と`@oxlint/plugins`を入れています。1つ目はtsconfigのプラグイン、2つ目は`scripts/typecheck.ts`が実行ファイルとして呼ぶので、importの解析では使用を検出できません。3つ目は、fallowの対象から外した`tools/oxlint/anti-slop/`の規則だけが読み込みます。

ここに依存を足すと未使用の依存を見逃すので、importで検出できないものだけを入れます。

### `ignoreBinaries`: `hk`

`scripts/check-env.ts`は、hkの版が`hk.pkl`の`amends`の版と揃っているかを確かめるために`hk --version`を呼びます。hkはnpmで配られておらず、Nixの開発環境から入るので、fallowはどのパッケージにも見つけられず、未登録の実行ファイルとして指摘します。Nixが入れる実行ファイルなので、`ignoreBinaries`に入れました。

### `supportEntry`と`boundaries`: tearのモデルテスト

tearのモデルテスト(`src/**/*.tear.ts`)は、Vitestではなく`pnpm test:tear`が動かします。どこからもimportされないので、テストと同じく`supportEntry`に入れました。テストと同じく層をまたいで組み立てるので、`boundaries`では`unit-tests`の層に入れました。同じ理由で、自作lintの[layer-imports](../scripts/lint/layer-imports/README.md)もテストとして扱い、Vitestのカバレッジからは外しています。

### `duplicates.ignore`: テストファイル

テストは、前提を揃えるために似た準備を並べます。共通化すると、個々のテストが何を確かめているかが読みにくくなるので、重複の検出から外しました。

## アーキテクチャの規則（[architecture.rules.json](../architecture.rules.json)）

`ARCH-LAYER-001`は`src/core`から、`ARCH-LAYER-002`は`src/services`から、`ARCH-LAYER-003`はCloudflare Workerの中でも動く層(`src/layers`の`d1`、`http`、`cloudflare`、`shared`)から、Node.jsの組み込みモジュールを使うことを禁じます。`ARCH-EXTERNAL-001`は`src/core`から決めた以外の外部パッケージを使うことを禁じます。

vscode-ext-templateでは、`core`が使える外部パッケージは`effect`だけです。このリポジトリでは、Markdownの構文解析が翻訳の中心なので、純粋な構文解析のライブラリ(`unified`、`remark-parse`、`remark-gfm`、`mdast-util-to-string`、`github-slugger`、`yaml`)も許しました。どれも入出力をせず、同じ入力から同じ結果を返します。

`src/core`のテストは、原文の写しを読むのに`node:fs`を、実行にvitestを使うので、テストファイルは除外しました。

`ARCH-EFFECT-001`と`ARCH-CALL-001`は、`src/core`と`src/services`から外とのやりとりを禁じます。前者はfallowの分類で通信、保存、時間待ち、シェル、データベース、DOM、乱数に当たる呼び出しを、後者は`globalThis`、`document`、`localStorage`、`crypto`、`process`などの大域オブジェクトの呼び出しを見つけます。前者だけでは`localStorage`や`crypto.randomUUID`を見逃したので、後者を足しました。外とのやりとりは`src/services/ports.ts`のサービスを通して殻に任せます。

`ARCH-EFFECT-002`は、画面の部品(`site`)から通信と保存を禁じます。ブラウザで通信するのは、島が使うサービスの実装(`site/request-browser.ts`)と、島を動かす入口(`site/client.ts`)だけなので、この2つは除外しました。

## 層ごとの外部パッケージの許可リスト（[scripts/lint/layer-imports](../scripts/lint/layer-imports/README.md)）

fallowのrule packは禁止リストしか書けず、`ARCH-EXTERNAL-001`は知っているパッケージを並べるだけでした。新しいパッケージを足すと、どの層からでも読み込めてしまいます。そこで、`src/core`、`src/services`、Workerの中で動く層、`site`について、読み込んでよい外部パッケージを許可リストで検査する自作lintを足しました。

## 型検査

型検査は`tsc`ではなく`@effect/tsgo`で行います。`tsc`はEffectの診断（エラー型にbrandが無い、など）を出さないので、`tsc`が通っても`pnpm typecheck`で落ちることがあります。

## 検査しないもの

`content/`は、翻訳のジョブが書く訳文です。人が書く文章ではないので、oxfmt、rumdl、ja-spaceの対象から外しています。訳文の検査は、翻訳のときの構造検査で行います。

`tools/oxlint/anti-slop/`は、ほかのリポジトリから写したlintの規則です。写し元の書き方のまま置くので、oxlint、oxfmt、rumdl、fallow、自作lint、hkの対象から外しています。

`prototypes/`は、画面の案を比べるための使い捨ての試作です。1つのHTMLに書いたスクリプトで、どの層にも属さないので、fallowの対象から外しています。画面の作りが決まったら、試作ごと消します。

## Workerの大きさの上限（[budgets.json](../budgets.json)）

Workerのバンドルに、gzipで300KBの上限を置いています。Workerは訳文もMarkdownの解析も読み込まない設計で、いまの大きさは約190KBです。その大半はEffectです。importを1つ足しただけでMarkdownの解析がまるごと入ることがあるので、大きさで気づけるようにしました。Cloudflare Workersの無料プランの上限は、圧縮後で3MBです。

# layer-imports

層ごとに、読み込んでよい外部パッケージを許可リストで決め、それ以外の読み込みを検出します。

- 対象: `src/core`、`src/services`、Workerの中で動く層(`src/layers`の`shared`、`d1`、`http`、`cloudflare`と`src/entrypoints/worker`)、`site`
- 対象外: 外とのやりとりを受け持つ殻(`src/layers/node`、`src/entrypoints/node`、`src/entrypoints/site`)と、テスト(`*.test.ts`と、tearのモデルテスト`*.tear.ts`)
- 実行: `node scripts/lint/layer-imports/cli.ts`
- 実装: [rule.ts](./rule.ts)、[cli.ts](./cli.ts)

許可リストを広げるときは、AGENTS.mdの「層の分け方」と同時に直します。

## 経緯

- 層の間の向きはfallowの`boundaries`で、Node.jsの組み込みモジュールはfallowのrule packで検査しています。
- fallowのrule packは禁止リストしか書けません。新しいパッケージを足すと、どの層からでも素通りで読み込めました。
- そこで、AGENTS.mdにある機能核の許可リストを、この検査で強制することにしました。

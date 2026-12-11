# Mermaid v13ベータ版を試す

> [!TIP]
> **Mermaid v13はベータ版です。** v13はレンダリングエンジンの完全な書き直しであり、今後開発されるMermaidの主力ラインとなります。v12でも引き続きバグ修正が行われます。[v13のディスカッション](https://github.com/orgs/mermaid-js/discussions/8685)でのフィードバックやバグ報告が、安定版の13.0.0リリースを形作ります。

v13はブラウザのDOMなしでレンダリングするため、Node、Deno、ウェブワーカー、ブラウザで動作します。出力は決定的であり、サードパーティの実行時依存関係はありません。ベータ版を試して、何が壊れているか教えてください。

何もインストールせずに違いを確認するには、[v12とv13を並べて表示](../v13/index.md)してください。両方のバージョンでブラウザ上のダイアグラムがライブレンダリングされます。

> [!WARNING]
> これは**ベータ版**です。まだ本番環境で使用しないでください。API、出力、デフォルト値はベータリリース間で変更される可能性があります。

## ベータ版で動作するもの

- **34種類のダイアグラム。**フローチャート、シーケンス、ER、クラス、状態、円グラフ、四象限チャート、ユーザーシナリオ、タイムライン、ガントチャート、gitGraph、マインドマップ、カンバン、パケット、レーダー、Sankey、ツリーマップ、Venn、Wardleyマップ、XYチャート、Cynefin、info、アーキテクチャ、ブロック、C4、要件、エージェントフロー、イベントモデリング、石川図（フィッシュボーン）、レイルロード、スイムレーン、ツリービュー、ユースケース、およびJSON/YAMLにv13レンダラーが用意されています。ZenUMLはまだ移植されていません。レンダリングすると`UNSUPPORTED_DIAGRAM`エラーになります。
- **ESM、Node 20以降、およびCDNスクリプト。** `mermaid`をインストールして独自のバンラ（Vite、webpack、esbuild、Rollupなど）でバンドルするか、CDNから`dist/mermaid.min.js`を読み込みます。これは、ページが初めて使用する際に各ダイアグラムタイプをフェッチする小さなローダーです。「tiny」ビルドはありません。
- **新しい出力フォーマット。**すべてのダイアグラムがSVGにレンダリングされます。フローチャート、スイムレーン、シーケンス、ER、カンバン、パケット、info、ブロック、C4、要件、エージェントフロー、石川図、レイルロード、ツリービュー、ユースケース、JSON/YAMLダイアグラムはテキスト（ASCIIまたはUnicodeボックス描画）にもレンダリングされます。
- **パッケージへの分割。**ほとんどの場合、必要なのは`mermaid`のみです。これにはコアとすべてのダイアグラムタイプが含まれ、ページが初めて使用する際に各ダイアグラムを読み込みます。アイコン、数式、HTMLラベル、手描き風の外観、ELKレイアウト、v12のクリックコールバックはオプションのプラグインです。[パッケージ](#packages)を参照してください。

## インストール

すべてのv13パッケージは、常に最新のベータビルドを指す1つのディストリビューションタグ`v13-beta`を共有しています。`mermaid@latest`はv12に留まります:

```bash
npm install mermaid@v13-beta --save-exact
# or
pnpm add mermaid@v13-beta --save-exact
```

または、v12のようにCDNから:

```html
<script src="https://cdn.jsdelivr.net/npm/mermaid@v13-beta/dist/mermaid.min.js"></script>
<script>
  mermaid.initialize({ startOnLoad: true });
</script>
```

> [!WARNING]
> オプションのパッケージを追加する場合は、最新の`mermaid@v13-beta`とともに、その`v13-beta`ビルドをインストールしてください。

### ベータビルド

ベータビルドは頻繁に公開されます。各パッケージには独自のバージョン番号`13.0.0-beta.N`があり、最後のアルファ番号から継続します。1つのパッケージの変更は、それに依存するパッケージも再リリースするため、`mermaid@v13-beta`は常に一致するセットを取得します。Mermaid自身のパッケージは、正確なバージョンで相互に依存しています。

| ビルド           | リリース日        | パッケージ                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| --------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `13.0.0-beta.5` | 2026年12月4日 | 最初のベータ版: 47パッケージ。`mermaid`、`@mermaid-js/core`、クラス、Cynefin、ER、フローチャート、ジャーニー、円グラフ、四象限、シーケンス、状態、タイムラインのダイアグラムパッケージ、4つの言語パッケージ、`layout-elk`、および手描き、アイコン、インタラクション、数式のプラグインが`13.0.0-beta.5`にあります。ガント、gitGraph、info、カンバン、マインドマップ、パケット、レーダー、Sankey、ツリーマップ、Venn、Wardleyマップ、XYチャートは`13.0.0-beta.4`にあります。エージェントフロー、アーキテクチャ、ブロック、C4、イベントモデリング、石川図、レイルロード、要件、ツリービュー、ユースケースは`13.0.0-beta.3`にあります。`@mermaid-js/shared`と`@mermaid-js/plugin-autoload`は`13.0.0-beta.2`にあります。2つの新しいパッケージが`13.0.0-beta.1`にあります: `@mermaid-js/diagram-json`と`@mermaid-js/plugin-html-labels`。 |

- **正確なビルドを固定する。**どのビルドでもAPIや出力が変更される可能性があるため、バージョン範囲を指定すると、気づかないうちに破壊的変更が取り込まれる可能性があります:

  ```bash
  npm install mermaid@13.0.0-beta.5 --save-exact
  ```

- 準備ができたら**最新のビルドに移行**し、変更内容についてはリリースノートをお読みください:

  ```bash
  npm install mermaid@v13-beta --save-exact
  ```

- **存在するビルドを確認する:**

  ```bash
  npm view mermaid versions --json | grep 13.0.0-beta
  ```

- **問題を報告する前に、最新のビルドで再テストしてください。**すでに修正されている可能性があります。

### アルファビルド

ディストリビューションタグ`v13-alpha`の下のアルファ版は、ベータ版の前に提供されたものです。これらはもう更新されません。

| ビルド            | リリース日         | パッケージ                                                                                                                                                                                                                                                                                                                                                                          |
| ---------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `13.0.0-alpha.4` | 2026年11月26日 | 45パッケージ。`@mermaid-js/shared`と`@mermaid-js/plugin-autoload`が新しく`13.0.0-alpha.1`にあります。                                                                                                                                                                                                                                                                                 |
| `13.0.0-alpha.3` | 2026年11月11日 | 44パッケージ。10のダイアグラムパッケージが新しく登場し、すべて`13.0.0-alpha.1`にあります:エージェントフロー、アーキテクチャ、ブロック、C4、イベントモデリング、石川図、レイルロード、要件、ツリービュー、ユースケース。スイムレーンダイアグラムは`@mermaid-js/diagram-flowchart`に含まれています。`13.0.0-alpha.2`で最初に公開された12のダイアグラムパッケージは`13.0.0-alpha.2`にあり、他のすべてのパッケージは`13.0.0-alpha.3`にあります。 |
| `13.0.0-alpha.2` | 2026年11月9日  | 34パッケージ。13のダイアグラムパッケージが新しくなりました:ガント、gitGraph、マインドマップ、カンバン、パケット、レーダー、Sankey、ツリーマップ、Venn、Wardleyマップ、XYチャート、infoは`13.0.0-alpha.1`から始まり、Cynefinは`13.0.0-alpha.2`から始まります。他のすべてのパッケージは`13.0.0-alpha.2`にあります。                                                                                                                          |
| `13.0.0-alpha.1` | 2026年11月6日  | 21パッケージ。17個がこのビルドで新規追加されました。                                                                                                                                                                                                                                                                                                                                            |
| `13.0.0-alpha.0` | 2026年11月4日  | `mermaid`、`@mermaid-js/core`、`@mermaid-js/diagram-flowchart`、`@mermaid-js/plugin-interactions`。フローチャートが唯一のダイアグラムタイプでした。                                                                                                                                                                                                                                    |

## ダイアグラムをレンダリングする

`render`、`parse`、`initialize`、`run`はv12と同じ引数を取ります。次のような既存のコードはそのまま動作し続けます:

```js
import mermaid from 'mermaid';

mermaid.initialize({ theme: 'default' });

const { svg } = await mermaid.render(
  'my-diagram',
  `flowchart LR
    A[Start] --> B{Works?}
    B -- Yes --> C[Ship it]
    B -- No --> D[File an issue]`
);
document.querySelector('#container').innerHTML = svg;
```

`run()`と`startOnLoad`は引き続きページ上のすべての`.mermaid`要素をレンダリングします。

## v13でのみ実行できること

**DOMやjsdomなしで、サーバー上でレンダリングする:**

```js
// Node script, no browser needed
import mermaid from 'mermaid';

const { svg, width, height, warnings } = await mermaid.render('id', 'flowchart LR\n  A --> B');
```

**テキストにレンダリングする:**

```js
const { text } = await mermaid.render('id', 'flowchart LR\n  A --> B', { format: 'ascii' });
console.log(text);
```

**コマンドラインを使用する:**

```bash
npx mermaid@v13-beta render diagram.mmd --format ascii
npx mermaid@v13-beta render diagram.mmd --format svg > diagram.svg
```

**構造化されたエラーを使用する。**レンダリングに失敗した場合、生のパーテキストではなく、`code`（`SYNTAX`、`UNSUPPORTED_DIAGRAM`、`LIMIT`など）と`line`および`column`を持つ`MermaidError`で拒否（reject）されます。

**ダイアグラムをライブに保つ:** `mermaid.mount(element, text)`は要素内にレンダリングし、`update(text)`と`destroy()`を提供します。

## パッケージ

Mermaid v13は小さなパッケージに分割されています。ほとんどの場合、必要なのは`mermaid`のみです。他のパッケージはオプションのアドオン、またはより小さなバンドルやエディタのためのビルディングブロックです。各パッケージには独自のバージョン番号があり（[ベータビルド](#beta-builds)を参照）、`npm install mermaid@v13-beta`は一致するセットを取得します。

### どのパッケージが必要ですか？

| やりたいこと…                                            | インストール                                                                                    |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| サイトやアプリでダイアグラムをレンダリングする                  | `mermaid`                                                                                  |
| ブラウザなしで、サーバーまたはスクリプトでレンダリングする      | `mermaid`（jsdomやヘッドレスブラウザは不要）                                            |
| SVGまたはテキストとしてコマンドラインからレンダリングする            | `npx mermaid@v13-beta render diagram.mmd --format ascii`                                   |
| 一部のダイアグラムタイプのみを使用して、バンドルを小さく保つ       | `mermaid`（`mermaid/slim`をインポート）+必要な`@mermaid-js/diagram-*`パッケージ          |
| v12のクリックコールバックまたはアクターメニューを維持する                 | `mermaid` + `@mermaid-js/plugin-interactions`                                              |
| アイコン、数式、手描き風の外観、またはELKレイアウトを描画する    | `mermaid` + `@mermaid-js/plugin-icons`、`plugin-math`、`plugin-hand-drawn`、または`layout-elk` |
| v12のHTMLラベルを維持する                                  | `mermaid` + `@mermaid-js/plugin-html-labels`                                               |
| Nodeで、`package.json`にリストされているプラグインを登録する | `@mermaid-js/plugin-autoload`                                                              |
| CodeMirrorまたはMonacoにMermaid編集機能を追加する             | `@mermaid-js/language-service-codemirror`または`@mermaid-js/language-service-monaco`         |
| LSPエディタにMermaid編集機能を追加する                   | `@mermaid-js/language-server`                                                              |

`mermaid`、コア、およびダイアグラムパッケージには、サードパーティの実行時依存関係がありません。一部のアドオンには1つあります: `roughjs`（手描き風の外観）、`dompurify`（HTMLラベル）、`elkjs`（ELK）、`vscode-languageserver`（言語サーバー）。CodeMirrorおよびMonacoパッケージは、ピア依存関係として既にお持ちのエディタを使用します。

### メインパッケージ

| パッケージ            | 機能                                                                                                                                                                                                                                                                                            |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mermaid`          | API（`render`、`parse`、`initialize`、`run`、`mount`）と、以下にリストされているすべてのダイアグラムタイプ。DOMなしのブラウザ、Node、Deno、ワーカーでレンダリングします。また、`mermaid`コマンドライン（`mermaid render file.mmd --format svg\|ascii`）と、ダイアグラムを含まないAPIである`mermaid/slim`も含まれています。 |
| `@mermaid-js/core` | 共有エンジン:解析ツール、テキスト測定、レイアウト、SVGライター、テーマ、設定。`mermaid`に含まれています。ダイアグラムプラグインを構築する場合や言語サービスを使用する場合にのみ、これを直接インストールします。                                                                                         |

### ダイアグラムタイプ

`mermaid`にはすでにこれらすべてが含まれています。`mermaid/slim`を使用する場合にのみ、自分でインストールしてください:

```js
import { createMermaid } from 'mermaid/slim';
import { flowchart } from '@mermaid-js/diagram-flowchart';

const mermaid = createMermaid({ diagrams: [flowchart] });
```

| パッケージ                             | ダイアグラム                                                                          | テキスト出力（`format: 'ascii'`） |
| ----------------------------------- | -------------------------------------------------------------------------------- | ------------------------------- |
| `@mermaid-js/diagram-flowchart`     | `flowchart`, `graph`, `swimlane-beta`                                            | はい                             |
| `@mermaid-js/diagram-sequence`      | `sequenceDiagram`                                                                | はい                             |
| `@mermaid-js/diagram-er`            | `erDiagram`                                                                      | はい                             |
| `@mermaid-js/diagram-class`         | `classDiagram`, `classDiagram-v2`                                                | まだありません                         |
| `@mermaid-js/diagram-state`         | `stateDiagram`, `stateDiagram-v2`                                                | まだありません                         |
| `@mermaid-js/diagram-pie`           | `pie`                                                                            | いいえ                              |
| `@mermaid-js/diagram-quadrant`      | `quadrantChart`                                                                  | いいえ                              |
| `@mermaid-js/diagram-journey`       | `journey`                                                                        | いいえ                              |
| `@mermaid-js/diagram-timeline`      | `timeline`                                                                       | いいえ                              |
| `@mermaid-js/diagram-gantt`         | `gantt`                                                                          | いいえ                              |
| `@mermaid-js/diagram-gitgraph`      | `gitGraph`                                                                       | いいえ                              |
| `@mermaid-js/diagram-mindmap`       | `mindmap`                                                                        | いいえ                              |
| `@mermaid-js/diagram-kanban`        | `kanban`                                                                         | はい                             |
| `@mermaid-js/diagram-packet`        | `packet`, `packet-beta`                                                          | はい                             |
| `@mermaid-js/diagram-radar`         | `radar-beta`                                                                     | いいえ                              |
| `@mermaid-js/diagram-sankey`        | `sankey`, `sankey-beta`                                                          | いいえ                              |
| `@mermaid-js/diagram-treemap`       | `treemap`, `treemap-beta`                                                        | いいえ                              |
| `@mermaid-js/diagram-venn`          | `venn-beta`                                                                      | いいえ                              |
| `@mermaid-js/diagram-wardley`       | `wardley-beta`                                                                   | いいえ                              |
| `@mermaid-js/diagram-xychart`       | `xychart`, `xychart-beta`                                                        | いいえ                              |
| `@mermaid-js/diagram-cynefin`       | `cynefin-beta`                                                                   | いいえ                              |
| `@mermaid-js/diagram-info`          | `info`                                                                           | はい                             |
| `@mermaid-js/diagram-architecture`  | `architecture-beta`                                                              | いいえ                              |
| `@mermaid-js/diagram-block`         | `block-beta`, `block`                                                            | はい                             |
| `@mermaid-js/diagram-c4`            | `C4Context`, `C4Container`, `C4Component`, `C4Dynamic`, `C4Deployment`           | はい                             |
| `@mermaid-js/diagram-requirement`   | `requirementDiagram`                                                             | はい                             |
| `@mermaid-js/diagram-agentflow`     | `agentflow-beta`                                                                 | はい                             |
| `@mermaid-js/diagram-eventmodeling` | `eventmodeling`                                                                  | いいえ                              |
| `@mermaid-js/diagram-ishikawa`      | `ishikawa`, `ishikawa-beta`                                                      | はい                             |
| `@mermaid-js/diagram-railroad`      | `railroad-beta`, `railroad-ebnf-beta`, `railroad-abnf-beta`, `railroad-peg-beta` | はい                             |
| `@mermaid-js/diagram-treeview`      | `treeView-beta`                                                                  | はい                             |
| `@mermaid-js/diagram-usecase`       | `usecase-beta`                                                                   | はい                             |
| `@mermaid-js/diagram-json`          | `json`, `json-beta`, `yaml`, `yaml-beta`                                         | はい                             |

各ダイアグラムパッケージには、エディタサポート付きの`/language`エントリもあります（[エディタツール](#editor-tooling)を参照）。

### オプションのプラグイン

これらは、デフォルトでは`mermaid`に含まれていない機能を追加します。必要なものをインストールし、コード内でそれぞれを登録してください。パッケージをインストールしただけでは有効になりません。Nodeでは、[`@mermaid-js/plugin-autoload`](#registering-plugins)を使用して、`package.json`にリストされているすべてのプラグインを1回の呼び出しで登録できます。

| パッケージ                           | 機能                                                                                                                                                                                                                                                    | サードパーティの依存関係                                    |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `@mermaid-js/plugin-interactions` | v12のクリックコールバック（`click A callback`、`call fn()`、ガントタスクを含む）とシーケンス図のアクターメニューを復活させます。プレーンなリンクとツールチップはこれなしでも機能します。                                                                                     | なし                                                      |
| `@mermaid-js/plugin-icons`        | Iconifyアイコンパックを描画します。`fa:fa-car`などのラベルアイコン、フローチャートのアイコン形状、マインドマップの`::icon()`、およびアーキテクチャ、ツリービュー、ユースケースのアイコンが含まれます。パックは`registerIconPacks`で登録し、各パックはダイアグラムで使用される場合にのみ読み込まれます。 | なし（パックはお客様自身で用意します）                               |
| `@mermaid-js/plugin-html-labels`  | v12のHTMLラベル（`htmlLabels: true`）：ラベル内の生HTMLが描画され、マークダウン文字列がHTMLに変換されます。これがない場合、すべてのラベルはSVGテキストになります。HTMLはダイアグラムのマウント時にページに挿入されるため、`render()`が返す文字列は安全に挿入できる状態が維持されます。  | `dompurify`                                               |
| `@mermaid-js/plugin-math`         | ラベル内のTeX数式：`$$…$$`はMathJaxによってSVGに数式組版されます。MathJaxは数式を含むダイアグラムでのみ読み込まれます。                                                                                                                                                  | インストール時点ではなし（MathJaxがバンドルされており、必要に応じて読み込まれます） |
| `@mermaid-js/plugin-hand-drawn`   | 手描き風の外観（`handDrawn: true`、またはv12の`look: handDrawn`）。同じダイアグラムに対して毎回同じスケッチを描画します。                                                                                                                                  | `roughjs`                                                 |
| `@mermaid-js/layout-elk`          | ELKレイアウト：`elk`、`elk.layered`、`elk.stress`、`elk.force`、`elk.mrtree`、`elk.sporeOverlap`、`elk.box`、`elk.rectpacking`、`elk.radial`。フローチャート、クラス、ステート、ERダイアグラムで動作します。v12の名前と登録コードが維持されます。             | `elkjs`                                                   |

```js
import mermaid from 'mermaid';
import { interactions } from '@mermaid-js/plugin-interactions';
import { icons } from '@mermaid-js/plugin-icons';
import { htmlLabels } from '@mermaid-js/plugin-html-labels';
import elkLayouts from '@mermaid-js/layout-elk';

await mermaid.registerExternalDiagrams([interactions, icons, htmlLabels]);
mermaid.registerLayoutLoaders(elkLayouts);
```

> [!NOTE]
> `@mermaid-js/layout-elk`にもv12リリースがあります。`npm install @mermaid-js/layout-elk`（`latest`）では引き続きv12パッケージ（1.0.x）がインストールされます。v13の場合は、`@mermaid-js/layout-elk@v13-beta`をインストールしてください。

### プラグインの登録

`@mermaid-js/plugin-autoload`は、Node環境において、アプリの`package.json`にリストされているすべてのMermaidプラグインを1回の呼び出しで登録します。ファイルを読み込むため、ブラウザ用ビルドはありません。ブラウザでは、上記のようにコード内でプラグインを登録してください。

```js
import mermaid from 'mermaid';
import { autoload } from '@mermaid-js/plugin-autoload';

const warnings = await autoload(mermaid);
```

### エディタツール

v13の新機能：Mermaidテキストを編集するエディタ向けの言語サポートです。エラー検出、補完、ホバー、定義への移動、リネーム、折りたたみ、ハイライトをサポートします。

| パッケージ                                   | 機能内容                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@mermaid-js/language-service`            | あらゆるエディタにおける言語サポート機能本体（診断、補完（フロントマター内の`config:`を含む）、ホバー、定義への移動、参照、リネーム、折りたたみ、セマンティックトークン、およびライブプレビューでのカーソルと一致する要素間のリンク）。各ダイアグラムタイプのサポートは、それぞれのダイアグラムパッケージから提供され、必要に応じて読み込まれます。 |
| `@mermaid-js/language-service-codemirror` | CodeMirror 6向けの、上記すべての機能を含む1つの`mermaid()`拡張機能。                                                                                                                                                                                                                                                                             |
| `@mermaid-js/language-service-monaco`     | Monacoエディタ向けの、1回の呼び出し（`registerMermaid(monaco)`）による上記すべての機能。                                                                                                                                                                                                                                                              |
| `@mermaid-js/language-server`             | LSPクライアントを持つ任意のエディタで使用できる、`.mmd`および`.mermaid`ファイル用の言語サーバー（stdio経由のLSP）。`mermaid-language-server --stdio`で実行します。                                                                                                                                                                                        |

## 既存のサイトをアップグレードする前に

ほとんどのv12セットアップは、コードを変更せずに描画できます。まずこれらを確認してください。このページの他のすべての項目と同様に、ベータ版の内容を説明しており、変更される可能性があります。

- `mermaidAPI.*`は削除されました。トップレベルの関数（`initialize`、`render`、…）を使用してください。
- ラベルはデフォルトでSVGテキストになります。v12のHTMLラベル（`htmlLabels: true`）を使用するには、`@mermaid-js/plugin-html-labels`を登録してください。
- クリックコールバック（`click A callback`、`call fn()`）およびシーケンス図のアクターメニューには、`@mermaid-js/plugin-interactions`プラグインと`securityLevel: 'loose'`が必要です。リンク（`click A "url"`）やツールチップはこれらなしでも機能します。
- アイコン（`fa:fa-car`、アイコン形状）、数式（`$$…$$`）、HTMLラベル、手描き風の外観、ELKレイアウトにはそれぞれプラグインが必要であり、コード内で登録する必要があります。[Optional plugins](#optional-plugins)を参照してください。
- `securityLevel`には3つのレベルがあります：`loose`、`strict`（デフォルト、v12のリンクに一致）、および`stricter`（相対リンクのみ）。`antiscript`および`sandbox`は、警告付きで`strict`として機能します。
- 要素ID、`<marker>`、`.label-container`、またはSVG内の`<style>`要素をターゲットにするカスタムCSSは、維持されるクラス名と`--mermaid-*` CSS変数を使用するように移行する必要があります。

## フィードバックの送信

バグはissueとして報告してください。ダイアグラムがv12と異なって描画される場合や、何らかの問題が発生した場合は、[v13のバグ報告を開いてください](https://github.com/mermaid-js/mermaid/issues/new?template=v13_alpha_bug.yml)。テンプレートによって`v13`ラベルが追加され、以下の情報が求められます。

- 正確なビルド（例：`13.0.0-beta.5`。`npm ls mermaid`で確認できます）
- ダイアグラムのソースコード
- 期待していた動作と実際の動作（スクリーンショットがあると役立ちます）

v13に関するアイデアや意見は、[v13のディスカッション](https://github.com/orgs/mermaid-js/discussions/8685)にお寄せください。許容できるトレードオフや、13.0.0リリース前にv13に求める要件について共有してください。

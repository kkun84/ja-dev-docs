# Flowcharts -基本構文

Flowchartは**ノード**（幾何学的図形）と**エッジ**（矢印または線）で構成されます。Mermaidコードは、ノードとエッジがどのように作られるかを定義し、さまざまな種類の矢印、双方向矢印、およびサブグラフへの/からのリンクに対応します。

> [!WARNING]
> Flowchartのノード内で「end」という単語を使用している場合は、単語全体または任意の文字を大文字にするか（例: "End"または"END"）、この[ワークアラウンド](https://github.com/mermaid-js/mermaid/issues/1444#issuecomment-639528897)を適用してください。「end」をすべて小文字で入力すると、Flowchartが正常に動作しなくなります。

> [!WARNING]
> 接続するFlowchartのノードの最初の文字として「o」または「x」を使用する場合は、文字の前にスペースを追加するか、文字を大文字にしてください（例: "dev--- ops"、"dev---Ops"）。
>
> "A---oB"と入力すると、[サークルエッジ](#circle-edge-example)が作成されます。
>
> "A---xB"と入力すると、[クロスエッジ](#cross-edge-example)が作成されます。

### ノード（デフォルト）

```mermaid
---
title: Node
---
flowchart LR
    id
```

```mermaid-example
---
title: Node
---
flowchart LR
    id
```

> [!NOTE]
> IDは、ボックス内に表示されるテキストです。

> [!TIP]
> `flowchart`の代わりに`graph`を使用することもできます。

### テキスト付きのノード

IDとは異なるテキストをボックス内に設定することも可能です。これを複数回行った場合は、ノードに対して最後に検出されたテキストが使用されます。また、後からノードのエッジを定義する場合は、テキストの定義を省略できます。ボックスのレンダリング時には、前述の定義済みテキストが使用されます。

```mermaid
---
title: Node with text
---
flowchart LR
    id1[This is the text in the box]
```

```mermaid-example
---
title: Node with text
---
flowchart LR
    id1[This is the text in the box]
```

#### Unicodeテキスト

Unicodeテキストを囲むには`"`を使用します。

```mermaid
flowchart LR
    id["This ❤ Unicode"]
```

```mermaid-example
flowchart LR
    id["This ❤ Unicode"]
```

#### Markdownの書式設定

Markdownテキストを囲むには、二重引用符とバッククォート"\` text \`"を使用します。

```mermaid
---
config:
  htmlLabels: false
---
flowchart LR
    markdown["`This **is** _Markdown_`"]
    newLines["`Line1
    Line 2
    Line 3`"]
    markdown --> newLines
```

```mermaid-example
---
config:
  htmlLabels: false
---
flowchart LR
    markdown["`This **is** _Markdown_`"]
    newLines["`Line1
    Line 2
    Line 3`"]
    markdown --> newLines
```

### 方向

このステートメントは、Flowchartの方向を宣言します。

これは、Flowchartが上から下に向かって配向されることを宣言します（`TD`または`TB`）。

```mermaid
flowchart TD
    Start --> Stop
```

```mermaid-example
flowchart TD
    Start --> Stop
```

これは、Flowchartが左から右に向かって配向されることを宣言します（`LR`）。

```mermaid
flowchart LR
    Start --> Stop
```

```mermaid-example
flowchart LR
    Start --> Stop
```

指定可能なFlowchartの方向は次のとおりです:

- TB -上から下(Top to bottom)
- TD -トップダウン/上から下と同じ
- BT -下から上(Bottom to top)
- RL -右から左(Right to left)
- LR -左から右(Left to right)

## デフォルトのテーマ、ルック、およびレイアウト(v12.0.0+)

Flowchartはデフォルトで`redux-color`テーマと`neo`ルックを使用し、Dagreではなく[ELK](https://www.eclipse.org/elk/)によってレイアウトされます。すべての図のタイプがそうであるとは限りません。リストやMermaidが判断する順序については、[図ごとのデフォルト](../config/theming.md#per-diagram-defaults)を参照してください。

行と列を確実かつ規則正しく配置するには、[グリッドレイアウト](/syntax/grid-layout.html)を使用します。

両方の方法で描画された同じ図:

### デフォルトの場合

```mermaid
flowchart LR
  subgraph Client
    UI[Web app]
    Cache[(Local cache)]
  end
  subgraph Services
    API[API gateway]
    Auth[Auth service]
    Orders[Order service]
  end
  subgraph Storage
    DB[(Orders DB)]
  end
  UI --> API
  UI --> Cache
  API --> Auth
  API --> Orders
  Orders --> DB
  Auth -. token .-> UI
```

```mermaid-example
flowchart LR
  subgraph Client
    UI[Web app]
    Cache[(Local cache)]
  end
  subgraph Services
    API[API gateway]
    Auth[Auth service]
    Orders[Order service]
  end
  subgraph Storage
    DB[(Orders DB)]
  end
  UI --> API
  UI --> Cache
  API --> Auth
  API --> Orders
  Orders --> DB
  Auth -. token .-> UI
```

### 以前の外観

どちらも単なるデフォルトであるため、自身で設定した内容が優先されます。図のフロントマターで以前のテーマとルックを指定すると、Mermaidの以前の方法で描画されます:

```mermaid
---
config:
  theme: default
  look: classic
  layout: dagre
---
flowchart LR
  subgraph Client
    UI[Web app]
    Cache[(Local cache)]
  end
  subgraph Services
    API[API gateway]
    Auth[Auth service]
    Orders[Order service]
  end
  subgraph Storage
    DB[(Orders DB)]
  end
  UI --> API
  UI --> Cache
  API --> Auth
  API --> Orders
  Orders --> DB
  Auth -. token .-> UI
```

```mermaid-example
---
config:
  theme: default
  look: classic
  layout: dagre
---
flowchart LR
  subgraph Client
    UI[Web app]
    Cache[(Local cache)]
  end
  subgraph Services
    API[API gateway]
    Auth[Auth service]
    Orders[Order service]
  end
  subgraph Storage
    DB[(Orders DB)]
  end
  UI --> API
  UI --> Cache
  API --> Auth
  API --> Orders
  Orders --> DB
  Auth -. token .-> UI
```

同じ3つのキーを`mermaid.initialize()`に渡すとページ上のすべての図に適用され、テーマとルックを1つの図のタイプ（`mermaid.initialize({ layout: 'dagre', flowchart: { theme: 'default', look: 'classic' } })`）に限定すると、そのタイプにのみ適用されます。`layout`はトップレベルのオプションであるため、すべての図に適用されます。

## ノードの形状

### 角が丸いノード

```mermaid
flowchart LR
    id1(This is the text in the box)
```

```mermaid-example
flowchart LR
    id1(This is the text in the box)
```

### スタジアム型のノード

```mermaid
flowchart LR
    id1([This is the text in the box])
```

```mermaid-example
flowchart LR
    id1([This is the text in the box])
```

### サブルーチン形状のノード

```mermaid
flowchart LR
    id1[[This is the text in the box]]
```

```mermaid-example
flowchart LR
    id1[[This is the text in the box]]
```

### 円筒形状のノード

```mermaid
flowchart LR
    id1[(Database)]
```

```mermaid-example
flowchart LR
    id1[(Database)]
```

### 円形状のノード

```mermaid
flowchart LR
    id1((This is the text in the circle))
```

```mermaid-example
flowchart LR
    id1((This is the text in the circle))
```

### 非対称形状のノード

```mermaid
flowchart LR
    id1>This is the text in the box]
```

```mermaid-example
flowchart LR
    id1>This is the text in the box]
```

現在は上記の形状のみが可能であり、その鏡像は使用できません。_将来のリリースで変更される可能性があります。_

### ノード（ひし形）

```mermaid
flowchart LR
    id1{This is the text in the box}
```

```mermaid-example
flowchart LR
    id1{This is the text in the box}
```

### 六角形のノード

```mermaid
flowchart LR
    id1{{This is the text in the box}}
```

```mermaid-example
flowchart LR
    id1{{This is the text in the box}}
```

### 平行四辺形

```mermaid
flowchart TD
    id1[/This is the text in the box/]
```

```mermaid-example
flowchart TD
    id1[/This is the text in the box/]
```

### 平行四辺形（代替）

```mermaid
flowchart TD
    id1[\This is the text in the box\]
```

```mermaid-example
flowchart TD
    id1[\This is the text in the box\]
```

### 台形

```mermaid
flowchart TD
    A[/Christmas\]
```

```mermaid-example
flowchart TD
    A[/Christmas\]
```

### 台形（代替）

```mermaid
flowchart TD
    B[\Go shopping/]
```

```mermaid-example
flowchart TD
    B[\Go shopping/]
```

### 二重円

```mermaid
flowchart TD
    id1(((This is the text in the circle)))
```

```mermaid-example
flowchart TD
    id1(((This is the text in the circle)))
```

## Mermaid Flowchartsにおけるノード形状の拡張(v11.3.0+)

Mermaidでは、Flowchart作成の柔軟性と精度を向上させるために30の新しい形状が導入されています。これらの新しい形状により、プロセス、決定、イベント、データの視覚的ストレージ、およびFlowchart内のその他の要素を表現するためのより多くのオプションが提供され、明確さと意味論的な意味が向上します。

形状定義のための新しい構文

増え続ける形状に対応するため、形状の種類を定義する一般的な構文が新たにサポートされました。この構文を使用すると、明確で柔軟な形式で特定の形状をノードに割り当てることができます:

```
A@{ shape: rect }
```

この構文により、ノードAが長方形として作成されます。これは`A["A"]`または`A`と同じようにレンダリングされます。

### 新しい形状の完全なリスト

以下は、新しく導入された形状と、それらに対応する意味論的な意味、短縮名、およびエイリアスの包括的なリストです:

| **セマンティック名**                 | **形状名**            | **短縮名** | **説明**                             | **サポートされるエイリアス**                                              |
| --------------------------------- | ------------------------- | -------------- | ------------------------------------------- | ---------------------------------------------------------------- |
| Bang                              | Bang                      | `bang`         | Bang                                        | `bang`                                                           |
| Browser                           | Browser                   | `browser`      | ブラウザウィンドウ                              |                                                                  |
| Bucket                            | Bucket                    | `bucket`       | オブジェクトストレージバケット                       |                                                                  |
| Card                              | ノッチ付き長方形         | `notch-rect`   | カードを表します                           | `card`, `notched-rectangle`                                      |
| Cloud                             | Cloud                     | `cloud`        | cloud                                       | `cloud`                                                          |
| Collate                           | 砂時計                 | `hourglass`    | 照合操作を表します              | `collate`, `hourglass`                                           |
| Com Link                          | 稲妻            | `bolt`         | 通信リンク                          | `com-link`, `lightning-bolt`                                     |
| Comment                           | 波括弧               | `brace`        | コメントを追加します                              | `brace-l`, `comment`                                             |
| Comment Right                     | 波括弧               | `brace-r`      | コメントを追加します                              |                                                                  |
| 両側に括弧のあるコメント | 波括弧              | `braces`       | コメントを追加します                              |                                                                  |
| Console                           | Console（ターミナルウィンドウ） | `console`      | ターミナルまたはコンソールウィンドウ                  |                                                                  |
| データ入出力                 | 右傾斜                | `lean-r`       | 入力または出力値を表します                  | `in-out`, `lean-right`                                           |
| データ入出力                 | 左傾斜                 | `lean-l`       | 出力または入力値を表します                  | `lean-left`, `out-in`                                            |
| データストア                        | Data Store                | `datastore`    | データフロー図のデータストア                | `data-store`                                                     |
| データベース                          | Cylinder                  | `cyl`          | データベースストレージ                            | `cylinder`, `database`, `db`                                     |
| 決定                          | ひし形                   | `diam`         | 意思決定ステップ                        | `decision`, `diamond`, `question`                                |
| 遅延                             | 半丸長方形    | `delay`        | 遅延を表します                          | `half-rounded-rectangle`                                         |
| 直接アクセス記憶装置             | 水平シリンダー       | `h-cyl`        | 直接アクセスストレージ                       | `das`, `horizontal-cylinder`                                     |
| ディスクストレージ                      | 線付きシリンダー            | `lin-cyl`      | ディスクストレージ                                | `disk`, `lined-cylinder`                                         |
| ディスプレイ                           | 曲線台形          | `curv-trap`    | ディスプレイを表します                        | `curved-trapezoid`, `display`                                    |
| Divided Process                   | Divided Rectangle         | `div-rect`     | 分割されたプロセス形状                       | `div-proc`, `divided-process`, `divided-rectangle`               |
| Document                          | Document                  | `doc`          | ドキュメントを表します                       | `doc`, `document`                                                |
| Event                             | Rounded Rectangle         | `rounded`      | イベントを表します                         | `event`                                                          |
| Extract                           | Triangle                  | `tri`          | 抽出プロセス                          | `extract`, `triangle`                                            |
| Folder                            | Folder                    | `folder`       | フォルダーまたはディレクトリ                         | `directory`                                                      |
| Fork/Join                         | Filled Rectangle          | `fork`         | プロセスフローの分岐または結合                | `join`                                                           |
| Internal Storage                  | Window Pane               | `win-pane`     | 内部ストレージ                            | `internal-storage`, `window-pane`                                |
| Junction                          | Filled Circle             | `f-circ`       | 合流点                              | `filled-circle`, `junction`                                      |
| Lined Document                    | Lined Document            | `lin-doc`      | 行付きドキュメント                              | `lined-document`                                                 |
| Lined/Shaded Process              | Lined Rectangle           | `lin-rect`     | 行付きプロセス形状                         | `lin-proc`, `lined-process`, `lined-rectangle`, `shaded-process` |
| Loop Limit                        | Trapezoidal Pentagon      | `notch-pent`   | ループ制限ステップ                             | `loop-limit`, `notched-pentagon`                                 |
| Manual File                       | Flipped Triangle          | `flip-tri`     | 手動ファイル操作                       | `flipped-triangle`, `manual-file`                                |
| Manual Input                      | Sloped Rectangle          | `sl-rect`      | 手動入力ステップ                           | `manual-input`, `sloped-rectangle`                               |
| Manual Operation                  | Trapezoid Base Top        | `trap-t`       | 手動タスクを表します                    | `inv-trapezoid`, `manual`, `trapezoid-top`                       |
| Multi-Document                    | Stacked Document          | `docs`         | 複数のドキュメント                          | `documents`, `st-doc`, `stacked-document`                        |
| Multi-Process                     | Stacked Rectangle         | `st-rect`      | 複数のプロセス                          | `processes`, `procs`, `stacked-rectangle`                        |
| Odd                               | Odd                       | `odd`          | 変則的な形状                                   |                                                                  |
| Paper Tape                        | Flag                      | `flag`         | 紙テープ                                  | `paper-tape`                                                     |
| Person                            | Person                    | `person`       | 担当者（丸い頭部と角のあるボディ） |                                                                  |
| Prepare Conditional               | Hexagon                   | `hex`          | 準備または条件のステップ               | `hexagon`, `prepare`                                             |
| Priority Action                   | Trapezoid Base Bottom     | `trap-b`       | 優先アクション                             | `priority`, `trapezoid`, `trapezoid-bottom`                      |
| Process                           | Rectangle                 | `rect`         | 標準のプロセス形状                      | `proc`, `process`, `rectangle`                                   |
| Start                             | Circle                    | `circle`       | 開始点                              | `circ`                                                           |
| Start                             | Small Circle              | `sm-circ`      | 小さな開始点                        | `small-circle`, `start`                                          |
| Stop                              | Double Circle             | `dbl-circ`     | 停止点を表します                     | `double-circle`                                                  |
| Stop                              | Framed Circle             | `fr-circ`      | 停止点                                  | `framed-circle`, `stop`                                          |
| Stored Data                       | Bow Tie Rectangle         | `bow-rect`     | 格納されたデータ                                 | `bow-tie-rectangle`, `stored-data`                               |
| Subprocess                        | Framed Rectangle          | `fr-rect`      | サブプロセス                                  | `framed-rectangle`, `subproc`, `subprocess`, `subroutine`        |
| Summary                           | Crossed Circle            | `cross-circ`   | サマリー                                     | `crossed-circle`, `summary`                                      |
| Tagged Document                   | Tagged Document           | `tag-doc`      | タグ付きドキュメント                             | `tag-doc`, `tagged-document`                                     |
| Tagged Process                    | Tagged Rectangle          | `tag-rect`     | タグ付きプロセス                              | `tag-proc`, `tagged-process`, `tagged-rectangle`                 |
| Terminal Point                    | Stadium                   | `stadium`      | 終端点                              | `pill`, `terminal`                                               |
| Text Block                        | Text Block                | `text`         | テキストブロック                                  |                                                                  |

### Example Flowchart with New Shapes

新しく導入された形状の一部を使用したフローチャートの例を次に示します。

```mermaid
flowchart RL
    A@{ shape: manual-file, label: "File Handling"}
    B@{ shape: manual-input, label: "User Input"}
    C@{ shape: docs, label: "Multiple Documents"}
    D@{ shape: procs, label: "Process Automation"}
    E@{ shape: paper-tape, label: "Paper Records"}
```

```mermaid-example
flowchart RL
    A@{ shape: manual-file, label: "File Handling"}
    B@{ shape: manual-input, label: "User Input"}
    C@{ shape: docs, label: "Multiple Documents"}
    D@{ shape: procs, label: "Process Automation"}
    E@{ shape: paper-tape, label: "Paper Records"}
```

### Process

```mermaid
flowchart TD
    A@{ shape: rect, label: "This is a process" }
```

```mermaid-example
flowchart TD
    A@{ shape: rect, label: "This is a process" }
```

### Event

```mermaid
flowchart TD
    A@{ shape: rounded, label: "This is an event" }
```

```mermaid-example
flowchart TD
    A@{ shape: rounded, label: "This is an event" }
```

### Terminal Point (Stadium)

```mermaid
flowchart TD
    A@{ shape: stadium, label: "Terminal point" }
```

```mermaid-example
flowchart TD
    A@{ shape: stadium, label: "Terminal point" }
```

### Subprocess

```mermaid
flowchart TD
    A@{ shape: subproc, label: "This is a subprocess" }
```

```mermaid-example
flowchart TD
    A@{ shape: subproc, label: "This is a subprocess" }
```

### Database (Cylinder)

```mermaid
flowchart TD
    A@{ shape: cyl, label: "Database" }
```

```mermaid-example
flowchart TD
    A@{ shape: cyl, label: "Database" }
```

### Start (Circle)

```mermaid
flowchart TD
    A@{ shape: circle, label: "Start" }
```

```mermaid-example
flowchart TD
    A@{ shape: circle, label: "Start" }
```

### Odd

```mermaid
flowchart TD
    A@{ shape: odd, label: "Odd shape" }
```

```mermaid-example
flowchart TD
    A@{ shape: odd, label: "Odd shape" }
```

### Decision (Diamond)

```mermaid
flowchart TD
    A@{ shape: diamond, label: "Decision" }
```

```mermaid-example
flowchart TD
    A@{ shape: diamond, label: "Decision" }
```

### Prepare Conditional (Hexagon)

```mermaid
flowchart TD
    A@{ shape: hex, label: "Prepare conditional" }
```

```mermaid-example
flowchart TD
    A@{ shape: hex, label: "Prepare conditional" }
```

### Data Input/Output (Lean Right)

```mermaid
flowchart TD
    A@{ shape: lean-r, label: "Input/Output" }
```

```mermaid-example
flowchart TD
    A@{ shape: lean-r, label: "Input/Output" }
```

### Data Input/Output (Lean Left)

```mermaid
flowchart TD
    A@{ shape: lean-l, label: "Output/Input" }
```

```mermaid-example
flowchart TD
    A@{ shape: lean-l, label: "Output/Input" }
```

### Datastore (上下のボーダー)

```mermaid
flowchart TD
    A@{ shape: datastore, label: "Datastore" }
```

```mermaid-example
flowchart TD
    A@{ shape: datastore, label: "Datastore" }
```

### Priority Action (Trapezoid Base Bottom)

```mermaid
flowchart TD
    A@{ shape: trap-b, label: "Priority action" }
```

```mermaid-example
flowchart TD
    A@{ shape: trap-b, label: "Priority action" }
```

### Manual Operation (Trapezoid Base Top)

```mermaid
flowchart TD
    A@{ shape: trap-t, label: "Manual operation" }
```

```mermaid-example
flowchart TD
    A@{ shape: trap-t, label: "Manual operation" }
```

### Stop (Double Circle)

```mermaid
flowchart TD
    A@{ shape: dbl-circ, label: "Stop" }
```

```mermaid-example
flowchart TD
    A@{ shape: dbl-circ, label: "Stop" }
```

### Text Block

```mermaid
flowchart TD
    A@{ shape: text, label: "This is a text block" }
```

```mermaid-example
flowchart TD
    A@{ shape: text, label: "This is a text block" }
```

### Card (Notched Rectangle)

```mermaid
flowchart TD
    A@{ shape: notch-rect, label: "Card" }
```

```mermaid-example
flowchart TD
    A@{ shape: notch-rect, label: "Card" }
```

### Lined/Shaded Process

```mermaid
flowchart TD
    A@{ shape: lin-rect, label: "Lined process" }
```

```mermaid-example
flowchart TD
    A@{ shape: lin-rect, label: "Lined process" }
```

### Start (Small Circle)

```mermaid
flowchart TD
    A@{ shape: sm-circ, label: "Small start" }
```

```mermaid-example
flowchart TD
    A@{ shape: sm-circ, label: "Small start" }
```

### 停止（フレーム付き円）

```mermaid
flowchart TD
    A@{ shape: framed-circle, label: "Stop" }
```

```mermaid-example
flowchart TD
    A@{ shape: framed-circle, label: "Stop" }
```

### 分岐/結合（長い長方形）

```mermaid
flowchart TD
    A@{ shape: fork, label: "Fork or Join" }
```

```mermaid-example
flowchart TD
    A@{ shape: fork, label: "Fork or Join" }
```

### 照合（砂時計）

```mermaid
flowchart TD
    A@{ shape: hourglass, label: "Collate" }
```

```mermaid-example
flowchart TD
    A@{ shape: hourglass, label: "Collate" }
```

### コメント（波括弧）

```mermaid
flowchart TD
    A@{ shape: comment, label: "Comment" }
```

```mermaid-example
flowchart TD
    A@{ shape: comment, label: "Comment" }
```

### 右コメント（右波括弧）

```mermaid
flowchart TD
    A@{ shape: brace-r, label: "Comment" }
```

```mermaid-example
flowchart TD
    A@{ shape: brace-r, label: "Comment" }
```

### 両側に括弧のあるコメント

```mermaid
flowchart TD
    A@{ shape: braces, label: "Comment" }
```

```mermaid-example
flowchart TD
    A@{ shape: braces, label: "Comment" }
```

### 通信リンク（稲妻）

```mermaid
flowchart TD
    A@{ shape: bolt, label: "Communication link" }
```

```mermaid-example
flowchart TD
    A@{ shape: bolt, label: "Communication link" }
```

### 文書

```mermaid
flowchart TD
    A@{ shape: doc, label: "Document" }
```

```mermaid-example
flowchart TD
    A@{ shape: doc, label: "Document" }
```

### 遅延（半丸型長方形）

```mermaid
flowchart TD
    A@{ shape: delay, label: "Delay" }
```

```mermaid-example
flowchart TD
    A@{ shape: delay, label: "Delay" }
```

### 直接アクセス記憶装置（水平シリンダー）

```mermaid
flowchart TD
    A@{ shape: das, label: "Direct access storage" }
```

```mermaid-example
flowchart TD
    A@{ shape: das, label: "Direct access storage" }
```

### ディスク記憶装置（線入りシリンダー）

```mermaid
flowchart TD
    A@{ shape: lin-cyl, label: "Disk storage" }
```

```mermaid-example
flowchart TD
    A@{ shape: lin-cyl, label: "Disk storage" }
```

### ディスプレイ（曲面台形）

```mermaid
flowchart TD
    A@{ shape: curv-trap, label: "Display" }
```

```mermaid-example
flowchart TD
    A@{ shape: curv-trap, label: "Display" }
```

### 分割プロセス（分割長方形）

```mermaid
flowchart TD
    A@{ shape: div-rect, label: "Divided process" }
```

```mermaid-example
flowchart TD
    A@{ shape: div-rect, label: "Divided process" }
```

### 抽出（小さな三角形）

```mermaid
flowchart TD
    A@{ shape: tri, label: "Extract" }
```

```mermaid-example
flowchart TD
    A@{ shape: tri, label: "Extract" }
```

### 内部記憶装置（窓枠）

```mermaid
flowchart TD
    A@{ shape: win-pane, label: "Internal storage" }
```

```mermaid-example
flowchart TD
    A@{ shape: win-pane, label: "Internal storage" }
```

### 合流点（塗りつぶされた円）

```mermaid
flowchart TD
    A@{ shape: f-circ, label: "Junction" }
```

```mermaid-example
flowchart TD
    A@{ shape: f-circ, label: "Junction" }
```

### 線入り文書

```mermaid
flowchart TD
    A@{ shape: lin-doc, label: "Lined document" }
```

```mermaid-example
flowchart TD
    A@{ shape: lin-doc, label: "Lined document" }
```

### ループ制限（切り込み付き五角形）

```mermaid
flowchart TD
    A@{ shape: notch-pent, label: "Loop limit" }
```

```mermaid-example
flowchart TD
    A@{ shape: notch-pent, label: "Loop limit" }
```

### 手動ファイル（反転した三角形）

```mermaid
flowchart TD
    A@{ shape: flip-tri, label: "Manual file" }
```

```mermaid-example
flowchart TD
    A@{ shape: flip-tri, label: "Manual file" }
```

### 手動入力（傾斜長方形）

```mermaid
flowchart TD
    A@{ shape: sl-rect, label: "Manual input" }
```

```mermaid-example
flowchart TD
    A@{ shape: sl-rect, label: "Manual input" }
```

### 複数文書（重なった文書）

```mermaid
flowchart TD
    A@{ shape: docs, label: "Multiple documents" }
```

```mermaid-example
flowchart TD
    A@{ shape: docs, label: "Multiple documents" }
```

### 複数プロセス（重なった長方形）

```mermaid
flowchart TD
    A@{ shape: processes, label: "Multiple processes" }
```

```mermaid-example
flowchart TD
    A@{ shape: processes, label: "Multiple processes" }
```

### 紙テープ（フラップ）

```mermaid
flowchart TD
    A@{ shape: flag, label: "Paper tape" }
```

```mermaid-example
flowchart TD
    A@{ shape: flag, label: "Paper tape" }
```

### 保存データ（蝶ネクタイ型長方形）

```mermaid
flowchart TD
    A@{ shape: bow-rect, label: "Stored data" }
```

```mermaid-example
flowchart TD
    A@{ shape: bow-rect, label: "Stored data" }
```

### サマリー（十字の入った円）

```mermaid
flowchart TD
    A@{ shape: cross-circ, label: "Summary" }
```

```mermaid-example
flowchart TD
    A@{ shape: cross-circ, label: "Summary" }
```

### タグ付き文書

```mermaid
flowchart TD
    A@{ shape: tag-doc, label: "Tagged document" }
```

```mermaid-example
flowchart TD
    A@{ shape: tag-doc, label: "Tagged document" }
```

### タグ付きプロセス（タグ付き長方形）

```mermaid
flowchart TD
    A@{ shape: tag-rect, label: "Tagged process" }
```

```mermaid-example
flowchart TD
    A@{ shape: tag-rect, label: "Tagged process" }
```

## Mermaidフローチャートの特殊な図形（v11.3.0+）

Mermaidには、フローチャートを拡張するための2つの特殊な図形、**icon**と**image**も導入されています。これらの図形を使用すると、アイコンや画像をフローチャート内に直接含めることができ、より視覚的なコンテキストと明確性が提供されます。

### アイコン形状

`icon`図形を使用すると、フローチャートにアイコンを含めることができます。アイコンを使用するには、まずアイコンパックを登録する必要があります。[カスタムアイコンの追加](../config/icons.md)の手順に従ってください。アイコン図形を定義する構文は次のとおりです。

```mermaid
flowchart TD
    A@{ icon: "fa:user", form: "square", label: "User Icon", pos: "t", h: 60 }
```

```mermaid-example
flowchart TD
    A@{ icon: "fa:user", form: "square", label: "User Icon", pos: "t", h: 60 }
```

#### パラメータ

- **icon**:登録されたアイコンパックからのアイコンの名前。
- **form**:アイコンの背景形状を指定します。定義されていない場合、アイコンに背景は表示されません。オプションには以下が含まれます。
  - `square`
  - `circle`
  - `rounded`
- **label**:アイコンに関連付けられたテキストラベル。これは任意の文字列にすることができます。定義されていない場合、ラベルは表示されません。
- **pos**:ラベルの位置。定義されていない場合、ラベルはデフォルトでアイコンの下部に配置されます。取りうる値は次のとおりです。
  - `t`
  - `b`
- **h**:アイコンの高さ。定義されていない場合、最小値である48がデフォルトになります。

### 画像形状

`image`図形を使用すると、フローチャートに画像を含めることができます。画像図形を定義する構文は次のとおりです。

```
flowchart TD
    A@{ img: "https://example.com/image.png", label: "Image Label", pos: "t", w: 60, h: 60, constraint: "off" }
```

#### パラメータ

- **img**:表示する画像のURL。
- **label**:画像に関連付けられたテキストラベル。これは任意の文字列にすることができます。定義されていない場合、ラベルは表示されません。
- **pos**:ラベルの位置。定義されていない場合、ラベルはデフォルトで画像の下部に配置されます。取りうる値は次のとおりです。
  - `t`
  - `b`
- **w**:画像の幅。定義されていない場合、画像の自然な幅がデフォルトになります。
- **h**:画像の高さ。定義されていない場合、画像の自然な高さがデフォルトになります。
- **constraint**:画像がノードサイズを制限するかどうかを決定します。この設定により、画像が元の縦横比を維持することも保証され、高さ（`h`）に応じて幅（`w`）が調整されます。定義されていない場合、これはデフォルトで`off`になります。取りうる値は次のとおりです。
  - `on`
  - `off`

画像のサイズを変更しつつ、同じ縦横比を維持したい場合は、`h`を設定し、縦横比を制限するために`constraint: on`を設定します。例: 

```mermaid
flowchart TD
  %% My image with a constrained aspect ratio
  A@{ img: "https://mermaid.js.org/favicon.svg", label: "My example image label", pos: "t", h: 60, constraint: "on" }
```

```mermaid-example
flowchart TD
  %% My image with a constrained aspect ratio
  A@{ img: "https://mermaid.js.org/favicon.svg", label: "My example image label", pos: "t", h: 60, constraint: "on" }
```

## ノード間のリンク

ノードはリンク/エッジで接続できます。さまざまな種類のリンクを使用したり、テキスト文字列をリンクにアタッチしたりすることが可能です。

### 矢印付きのリンク

```mermaid
flowchart LR
    A-->B
```

```mermaid-example
flowchart LR
    A-->B
```

### オープンなリンク

```mermaid
flowchart LR
    A --- B
```

```mermaid-example
flowchart LR
    A --- B
```

### リンク上のテキスト

```mermaid
flowchart LR
    A-- This is the text! ---B
```

```mermaid-example
flowchart LR
    A-- This is the text! ---B
```

または

```mermaid
flowchart LR
    A---|This is the text|B
```

```mermaid-example
flowchart LR
    A---|This is the text|B
```

### 矢印とテキスト付きのリンク

```mermaid
flowchart LR
    A-->|text|B
```

```mermaid-example
flowchart LR
    A-->|text|B
```

または

```mermaid
flowchart LR
    A-- text -->B
```

```mermaid-example
flowchart LR
    A-- text -->B
```

### 点線のリンク

```mermaid
flowchart LR
   A-.->B;
```

```mermaid-example
flowchart LR
   A-.->B;
```

### テキスト付きの点線リンク

```mermaid
flowchart LR
   A-. text .-> B
```

```mermaid-example
flowchart LR
   A-. text .-> B
```

### 太いリンク

```mermaid
flowchart LR
   A ==> B
```

```mermaid-example
flowchart LR
   A ==> B
```

### テキスト付きの太いリンク

```mermaid
flowchart LR
   A == text ==> B
```

```mermaid-example
flowchart LR
   A == text ==> B
```

### 不可視のリンク

これは、ノードのデフォルトの配置を変更したい場合に役立つツールとなることがあります。

```mermaid
flowchart LR
    A ~~~ B
```

```mermaid-example
flowchart LR
    A ~~~ B
```

### リンクのチェーン化

以下のように、同じ行で多数のリンクを宣言することができます。

```mermaid
flowchart LR
   A -- text --> B -- text2 --> C
```

```mermaid-example
flowchart LR
   A -- text --> B -- text2 --> C
```

以下のように、同じ行で複数のノードのリンクを宣言することも可能です。

```mermaid
flowchart LR
   a --> b & c--> d
```

```mermaid-example
flowchart LR
   a --> b & c--> d
```

これにより、依存関係を非常に表現力豊かに記述できます。以下の1行のように記述できます。

```mermaid
flowchart TB
    A & B--> C & D
```

```mermaid-example
flowchart TB
    A & B--> C & D
```

基本構文を使用して同じ図を記述すると、4行かかります。警告として、これを行き過ぎると、マークダウン形式でフローチャートが読みにくくなる可能性があります。スウェーデン語の単語`lagom`が思い浮かびます。それは、多すぎず少なすぎず、という意味です。これは表現力豊かな構文についても同様です。

```mermaid
flowchart TB
    A --> C
    A --> D
    B --> C
    B --> D
```

```mermaid-example
flowchart TB
    A --> C
    A --> D
    B --> C
    B --> D
```

### エッジへのIDの添付

Mermaidは、ノードにIDやメタデータを添付できるのと同様に、エッジへのIDの割り当てをサポートするようになりました。この機能は、エッジに対するより高度なスタイリング、クラス、アニメーション機能の基礎を築きます。

**構文:**

エッジにIDを付与するには、エッジ構文の前にIDとそれに続く`@`文字を置きます。例: 

```mermaid
flowchart LR
  A e1@--> B
```

```mermaid-example
flowchart LR
  A e1@--> B
```

この例では、`e1`は`A`と`B`を接続するエッジのIDです。その後、ノードの場合と同様に、後続の定義やスタイル文でこのIDを使用できます。

### アニメーションの有効化

エッジにIDを割り当てたら、エッジのプロパティを定義することで、そのエッジのアニメーションを有効にすることができます。

```mermaid
flowchart LR
  A e1@==> B
  e1@{ animate: true }
```

```mermaid-example
flowchart LR
  A e1@==> B
  e1@{ animate: true }
```

これにより、エッジ`e1`がアニメーション化されることがMermaidに伝えられます。

### アニメーションの種類の選択

初期バージョンでは、`fast`と`slow`の2つのアニメーション速度がサポートされています。特定のアニメーションタイプを選択することは、アニメーションの有効化とアニメーション速度の設定を一度に行うためのショートカットです。

**例:**

```mermaid
flowchart LR
  A e1@--> B
  e1@{ animation: fast }
```

```mermaid-example
flowchart LR
  A e1@--> B
  e1@{ animation: fast }
```

これは`{ animate: true, animation: fast }`と同等です。

### アニメーションへのclassDefステートメントの使用

エッジにクラスを割り当て、`classDef`ステートメントでアニメーションプロパティを定義することでも、エッジをアニメーション化できます。例: 

```mermaid
flowchart LR
  A e1@--> B
  classDef animate stroke-dasharray: 9,5,stroke-dashoffset: 900,animation: dash 25s linear infinite;
  class e1 animate
```

```mermaid-example
flowchart LR
  A e1@--> B
  classDef animate stroke-dasharray: 9,5,stroke-dashoffset: 900,animation: dash 25s linear infinite;
  class e1 animate
```

このスニペットでは: 

- `e1@-->`はID `e1`を持つエッジを作成します。
- `classDef animate`は、スタイルとアニメーションプロパティを持つ`animate`という名前のクラスを定義します。
- `class e1 animate`は、エッジ`e1`に`animate`クラスを適用します。

**カンマのエスケープに関する注意:** `stroke-dasharray`プロパティを設定する場合、Mermaidのスタイル定義ではカンマが区切り文字として使用されるため、カンマを`\,`としてエスケープすることを忘れないでください。

### ステップバイステップのフローアニメーション（v12.3.0+）

エッジを順番に再生することもでき、リクエストがシステム内をどのように移動するかを示すのに便利です。エッジに`step`番号を付与すると、そのステップになるとドットがそれに沿って移動します。ドットはステップ1、次にステップ2というように訪問し、最後のステップの後に再び開始します。ステップ番号を共有するエッジは同時に再生されます。

```mermaid
flowchart LR
  Client e1@--> API
  API e2@--> Cache
  Cache e3@-->|miss| DB
  DB e4@--> API
  API e5@--> Client
  e1@{ step: 1 }
  e2@{ step: 2 }
  e3@{ step: 3 }
  e4@{ step: 4 }
  e5@{ step: 5 }
```

```mermaid-example
flowchart LR
  Client e1@--> API
  API e2@--> Cache
  Cache e3@-->|miss| DB
  DB e4@--> API
  API e5@--> Client
  e1@{ step: 1 }
  e2@{ step: 2 }
  e3@{ step: 3 }
  e4@{ step: 4 }
  e5@{ step: 5 }
```

- `step`のないエッジは通常どおり描画されるため、`step`のない図は以前とまったく同じように見えます。
- ドットが移動している間、エッジはエッジの色でより太いストロークで強調表示されます（v12.3.0+）。ハイライトにはクラス`edge-step-highlight`があるため、`themeCSS`でスタイルを再定義できます。
- 各エッジのステップ番号を小さなバッジに表示するには`flowchart.stepNumbers: true`（v12.3.0+）を設定します。これにより、アニメーションを視聴しなくても、印刷時や視差効果が軽減されているときでも、順序を読み取ることができます。デフォルトではオフになっています。バッジは、ラベル、ノード、矢印、その他のバッジから離れたエッジ上に配置され（短すぎる場合はエッジのすぐ横に配置され）、すべてのエッジと移動するドットの上に描画されます。バッジにはクラス`edge-step-badge`があるため、`themeCSS`でスタイルを再定義できます。そのサイズは図の単位で固定されているため、コンテナ（`useMaxWidth`）に収まるように図を縮小すると、バッジもそれに合わせて縮小します。フルサイズを維持するには`flowchart.useMaxWidth: false`を設定します。
- `step`は正の整数（`1`、`2`、`3`、...）である必要があります。その他の値は無視されます。
- 各ステップはデフォルトで1秒間持続します。フローを高速化または低速化するには`flowchart.stepDuration`（秒単位、v12.3.0+）を設定します。

```mermaid
---
config:
  flowchart:
    stepDuration: 0.5
---
flowchart LR
  Client e1@--> API
  API e2@--> Client
  e1@{ step: 1 }
  e2@{ step: 2 }
```

```mermaid-example
---
config:
  flowchart:
    stepDuration: 0.5
---
flowchart LR
  Client e1@--> API
  API e2@--> Client
  e1@{ step: 1 }
  e2@{ step: 2 }
```

- 閲覧者のシステムが視差効果の軽減（`prefers-reduced-motion: reduce`）を要求している場合、ドットとハイライトは非表示になり、図は静的になります。
- エッジのダッシュも移動させたい場合は、`step`を`animate`または`animation`と組み合わせることができます。

## 新しい矢印の種類

サポートされている新しい種類の矢印があります: 

- サークルエッジ
- クロスエッジ

### サークルエッジの例

```mermaid
flowchart LR
    A --o B
```

```mermaid-example
flowchart LR
    A --o B
```

### クロスエッジの例

```mermaid
flowchart LR
    A --x B
```

```mermaid-example
flowchart LR
    A --x B
```

## 多方向矢印

多方向矢印を使用する可能性があります。

```mermaid
flowchart LR
    A o--o B
    B <--> C
    C x--x D
```

```mermaid-example
flowchart LR
    A o--o B
    B <--> C
    C x--x D
```

### リンクの最小長

フローチャート内の各ノードは最終的に、レンダリングされたグラフ内のランク、つまりリンクされているノードに基づいて（フローチャートの向きに応じて）垂直または水平のレベルに割り当てられます。デフォルトでは、リンクは任意の数のランクにわたることができますが、リンク定義に追加のダッシュを追加することで、任意のリンクを他のリンクよりも長くするように要求できます。

次の例では、ノード_B_からノード_E_へのリンクに追加のダッシュが2つ追加されているため、通常のリンクよりも2つ多いランクにまたがります。

```mermaid
flowchart TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    C --> D[Rethink]
    D --> B
    B ---->|No| E[End]
```

```mermaid-example
flowchart TD
    A[Start] --> B{Is it?}
    B -->|Yes| C[OK]
    C --> D[Rethink]
    D --> B
    B ---->|No| E[End]
```

> **注意**レンダリングエンジンが他のリクエストに対応するために、リンクが要求されたランク数よりも長くなる場合があります。

リンクのラベルがリンクの中央に記述されている場合、追加のダッシュはリンクの右側に追加する必要があります。次の例は前の例と同等です。

```mermaid
flowchart TD
    A[Start] --> B{Is it?}
    B -- Yes --> C[OK]
    C --> D[Rethink]
    D --> B
    B -- No ----> E[End]
```

```mermaid-example
flowchart TD
    A[Start] --> B{Is it?}
    B -- Yes --> C[OK]
    C --> D[Rethink]
    D --> B
    B -- No ----> E[End]
```

点線または太いリンクの場合、追加する文字は、次の表にまとめられているように、等号またはドットになります。

| 長さ            |   1    |    2    |    3     |
| ----------------- | :----: | :-----: | :------: |
| 通常            | `---`  | `----`  | `-----`  |
| 矢印付きの通常 | `-->`  | `--->`  | `---->`  |
| 太い             | `===`  | `====`  | `=====`  |
| 矢印付きの太い  | `==>`  | `===>`  | `====>`  |
| 点線            | `-.-`  | `-..-`  | `-...-`  |
| 矢印付きの点線 | `-.->` | `-..->` | `-...->` |

## 構文を壊す特殊文字

より問題のある文字をレンダリングするために、テキストを引用符で囲むことができます。以下の例のように: 

```mermaid
flowchart LR
    id1["This is the (text) in the box"]
```

```mermaid-example
flowchart LR
    id1["This is the (text) in the box"]
```

### 文字をエスケープするための実体コード

ここで例示した構文を使用して文字をエスケープすることができます。

```mermaid
    flowchart LR
        A["A double quote:#quot;"] --> B["A dec char:#9829;"]
```

```mermaid-example
    flowchart LR
        A["A double quote:#quot;"] --> B["A dec char:#9829;"]
```

指定された数値は10進数であるため、`#`は`#35;`としてエンコードできます。HTML文字名を使用することもサポートされています。

## サブグラフ

```
subgraph title
    graph definition
end
```

以下に例を示します。

```mermaid
flowchart TB
    c1-->a2
    subgraph one
    a1-->a2
    end
    subgraph two
    b1-->b2
    end
    subgraph three
    c1-->c2
    end
```

```mermaid-example
flowchart TB
    c1-->a2
    subgraph one
    a1-->a2
    end
    subgraph two
    b1-->b2
    end
    subgraph three
    c1-->c2
    end
```

サブグラフに明示的なIDを設定することもできます。

```mermaid
flowchart TB
    c1-->a2
    subgraph ide1 [one]
    a1-->a2
    end
```

```mermaid-example
flowchart TB
    c1-->a2
    subgraph ide1 [one]
    a1-->a2
    end
```

### フローチャート

graphtypeがflowchartの場合、以下のフローチャートのように、サブグラフへのエッジやサブグラフからのエッジを設定することも可能です。

```mermaid
flowchart TB
    c1-->a2
    subgraph one
    a1-->a2
    end
    subgraph two
    b1-->b2
    end
    subgraph three
    c1-->c2
    end
    one --> two
    three --> two
    two --> c2
```

```mermaid-example
flowchart TB
    c1-->a2
    subgraph one
    a1-->a2
    end
    subgraph two
    b1-->b2
    end
    subgraph three
    c1-->c2
    end
    one --> two
    three --> two
    two --> c2
```

### サブグラフの方向

graphtypeがflowchartsの場合、directionステートメントを使用して、この例のようにサブグラフがレンダリングされる方向を設定できます。

```mermaid
flowchart LR
  subgraph TOP
    direction TB
    subgraph B1
        direction RL
        i1 -->f1
    end
    subgraph B2
        direction BT
        i2 -->f2
    end
  end
  A --> TOP --> B
  B1 --> B2
```

```mermaid-example
flowchart LR
  subgraph TOP
    direction TB
    subgraph B1
        direction RL
        i1 -->f1
    end
    subgraph B2
        direction BT
        i2 -->f2
    end
  end
  A --> TOP --> B
  B1 --> B2
```

#### 制限事項

サブグラフのノードのいずれかが外部にリンクされている場合、サブグラフの方向は無視されます。代わりに、サブグラフは親グラフの方向を継承します：

```mermaid
flowchart LR
    subgraph subgraph1
        direction TB
        top1[top] --> bottom1[bottom]
    end
    subgraph subgraph2
        direction TB
        top2[top] --> bottom2[bottom]
    end
    %% ^ These subgraphs are identical, except for the links to them:

    %% Link *to* subgraph1: subgraph1 direction is maintained
    outside --> subgraph1
    %% Link *within* subgraph2:
    %% subgraph2 inherits the direction of the top-level graph (LR)
    outside ---> top2
```

```mermaid-example
flowchart LR
    subgraph subgraph1
        direction TB
        top1[top] --> bottom1[bottom]
    end
    subgraph subgraph2
        direction TB
        top2[top] --> bottom2[bottom]
    end
    %% ^ These subgraphs are identical, except for the links to them:

    %% Link *to* subgraph1: subgraph1 direction is maintained
    outside --> subgraph1
    %% Link *within* subgraph2:
    %% subgraph2 inherits the direction of the top-level graph (LR)
    outside ---> top2
```

### 折りたたみ可能なサブグラフ(v11.17.0+)

サブグラフのidにメタデータ`@{ view: collapsed }`を付加することで、単一のコンパクトなノードに折りたたむことができます。これは、ダイアグラムの残りの部分との接続方法を示しながら、グループの内部を隠すのに便利です。

```mermaid
flowchart TD
    Start --> one
    subgraph one [My Group]
        A --> B
        B --> C
    end
    one --> End
    one@{ view: collapsed }
```

```mermaid-example
flowchart TD
    Start --> one
    subgraph one [My Group]
        A --> B
        B --> C
    end
    one --> End
    one@{ view: collapsed }
```

メタデータは、既存の`id@{ ... }`ステートメント構文で付加します。ここで`id`はサブグラフのidです（サブグラフに明示的なidを指定するには`subgraph id [Title]`を使用します）。サブグラフが折りたたまれると、以下のようになります：

- 内部ノードは非表示になり、サブグラフのタイトルを持つ単一のノードとして描画されます。
- サブグラフの境界を跨ぐエッジは、**折りたたまれたノードにリダイレクト**されます。
- 折りたたまれたサブグラフの内部に完全に収まるエッジは削除されます（そうしないと、折りたたまれたノード上の自己ループになってしまうためです）。
- ネストされたサブグラフの場合、折りたたみは**最も外側の**折りたたまれた親要素に解決されるため、深くネストされたノードを指すエッジは最も外側の折りたたまれたグループに到達します。

`view: expanded`がデフォルトであり、サブグラフを通常どおりレンダリングするため、メタデータを省略する（または`view: expanded`を設定する）と、既存の動作が維持されます。

## Markdown文字列

「Markdown Strings」機能は、太字や斜体などのテキスト書式設定オプションをサポートし、ラベル内のテキストを自動的に折り返す、より多用途な文字列タイプを提供することで、フローチャートとマインドマップを強化します。

```mermaid
---
config:
  htmlLabels: false
---
flowchart LR
subgraph "One"
  a("`The **cat**
  in the hat`") -- "edge label" --> b{{"`The **dog** in the hog`"}}
end
subgraph "`**Two**`"
  c("`The **cat**
  in the hat`") -- "`Bold **edge label**`" --> d("The dog in the hog")
end
```

```mermaid-example
---
config:
  htmlLabels: false
---
flowchart LR
subgraph "One"
  a("`The **cat**
  in the hat`") -- "edge label" --> b{{"`The **dog** in the hog`"}}
end
subgraph "`**Two**`"
  c("`The **cat**
  in the hat`") -- "`Bold **edge label**`" --> d("The dog in the hog")
end
```

書式設定：

- 太字にするには、テキストの前後に二重アスタリスク（`**`）を使用します。
- 斜体にするには、テキストの前後に単一アスタリスク（`*`）を使用します。
- 従来の文字列では、ノード内でテキストを折り返すために`<br>`タグを追加する必要がありました。しかし、Markdown文字列では、テキストが長くなりすぎると自動的に折り返され、`<br>`タグの代わりに改行文字を使用するだけで簡単に新しい行を開始できます。

この機能は、ノードラベル、エッジラベル、サブグラフラベルに適用できます。

自動折り返しは、以下を使用して無効にできます。

```
---
config:
  markdownAutoWrap: false
---
graph LR
```

## インタラクション

ノードにクリックイベントをバインドすることが可能です。クリックにより、JavaScriptのコールバック、または新しいブラウザタブで開くリンクのいずれかに誘導できます。

> [!NOTE]
> この機能は、`securityLevel='strict'`を使用している場合は無効になり、`securityLevel='loose'`を使用している場合は有効になります。

```
click nodeId callback
click nodeId call callback()
```

- nodeIdはノードのidです
- callbackは、グラフを表示しているページで定義されたJavaScript関数の名前です。この関数は、nodeIdをパラメータとして呼び出されます。

ツールチップの使用例を以下に示します：

```html
<script>
  window.callback = function () {
    alert('A callback was triggered');
  };
</script>
```

ツールチップのテキストは二重引用符で囲まれます。ツールチップのスタイルは、クラス`.mermaidTooltip`によって設定されます。

```mermaid
flowchart LR
    A-->B
    B-->C
    C-->D
    click A callback "Tooltip for a callback"
    click B "https://www.github.com" "This is a tooltip for a link"
    click C call callback() "Tooltip for a callback"
    click D href "https://www.github.com" "This is a tooltip for a link"
```

```mermaid-example
flowchart LR
    A-->B
    B-->C
    C-->D
    click A callback "Tooltip for a callback"
    click B "https://www.github.com" "This is a tooltip for a link"
    click C call callback() "Tooltip for a callback"
    click D href "https://www.github.com" "This is a tooltip for a link"
```

> **成功**ツールチップ機能およびURLへのリンク機能は、バージョン0.5.2から利用可能です。

?> DocsifyによるJavaScriptコールバック関数の処理方法の制限のため、上記のコードの別の動作デモを[こちらのjsfiddle](https://jsfiddle.net/yk4h7qou/2/)でご覧いただけます。

リンクはデフォルトで同じブラウザタブ/ウィンドウで開きます。クリック定義にリンク先を追加することで、これを変更できます（`_self`、`_blank`、`_parent`、`_top`がサポートされています）：

```mermaid
flowchart LR
    A-->B
    B-->C
    C-->D
    D-->E
    click A "https://www.github.com" _blank
    click B "https://www.github.com" "Open this in a new tab" _blank
    click C href "https://www.github.com" _blank
    click D href "https://www.github.com" "Open this in a new tab" _blank
```

```mermaid-example
flowchart LR
    A-->B
    B-->C
    C-->D
    D-->E
    click A "https://www.github.com" _blank
    click B "https://www.github.com" "Open this in a new tab" _blank
    click C href "https://www.github.com" _blank
    click D href "https://www.github.com" "Open this in a new tab" _blank
```

初心者のヒント：HTMLコンテキストでインタラクティブなリンクを使用した完全な例：

```html
<body>
  <pre class="mermaid">
    flowchart LR
        A-->B
        B-->C
        C-->D
        click A callback "Tooltip"
        click B "https://www.github.com" "This is a link"
        click C call callback() "Tooltip"
        click D href "https://www.github.com" "This is a link"
  </pre>

  <script>
    window.callback = function () {
      alert('A callback was triggered');
    };
    const config = {
      startOnLoad: true,
      htmlLabels: true,
      flowchart: { useMaxWidth: true, curve: 'cardinal' },
      securityLevel: 'loose',
    };
    mermaid.initialize(config);
  </script>
</body>
```

### コメント

フロー図の中にコメントを記述することができ、パーサーによって無視されます。コメントは独自の行に配置し、先頭に`%%`（パーセント記号2つ）を付ける必要があります。コメントの開始から次の改行までの任意のテキストは、フロー構文を含めてコメントとして扱われます。

```mermaid
flowchart LR
%% this is a comment A -- text --> B{node}
   A -- text --> B -- text2 --> C
```

```mermaid-example
flowchart LR
%% this is a comment A -- text --> B{node}
   A -- text --> B -- text2 --> C
```

## スタイリングとクラス

### リンクのスタイリング

リンクをスタイリングすることができます。たとえば、フロー内で逆方向に進むリンクをスタイリングしたい場合があります。リンクにはノードと同じようなidがないため、リンクに適用するスタイルを決定する別の方法が必要です。idの代わりに、グラフ内でリンクが定義されたときの順番の番号を使用するか、すべてのリンクに適用するためにdefaultを使用します。以下の例では、linkStyleステートメントで定義されたスタイルはグラフ内の4番目のリンクに属します：

```
linkStyle 3 stroke:#ff3,stroke-width:4px,color:red;
```

また、リンク番号をカンマで区切ることで、1つのステートメントで複数のリンクにスタイルを追加することも可能です：

```
linkStyle 1,2,7 color:blue;
```

### 線の曲線のスタイリング

デフォルトの方法が要件を満たさない場合、アイテム間の線に使用される曲線のタイプをスタイリングすることができます。利用可能な曲線スタイルには、`basis`、`bumpX`、`bumpY`、`cardinal`、`catmullRom`、`linear`、`monotoneX`、`monotoneY`、`natural`、`step`、`stepAfter`、`stepBefore`があります。

カスタム曲線の説明を含め、利用可能な曲線の完全なリストについては、[d3-shape](https://github.com/d3/d3-shape/)プロジェクトの[Shapes](https://d3js.org/d3-shape/curve)ドキュメントを参照してください。

線のスタイリングは、次の2つの方法で実現できます：

1. すべての線の曲線スタイルを変更する
2. 特定の線の曲線スタイルを変更する

#### ダイアグラムレベルの曲線スタイル

この例では、左から右へ向かうグラフで`stepBefore`曲線スタイルを使用しています：

```
---
config:
  flowchart:
    curve: stepBefore
---
graph LR
```

#### エッジIDを使用したエッジレベルの曲線スタイル(v11.10.0+)

[エッジ](#attaching-an-id-to-edges)にIDを割り当てることができます。IDを割り当てた後、次の構文を使用してエッジの`curve`プロパティを変更することで、線スタイルを変更できます：

```mermaid
flowchart LR
    A e1@==> B
    A e2@--> C
    e1@{ curve: linear }
    e2@{ curve: natural }
```

```mermaid-example
flowchart LR
    A e1@==> B
    A e2@--> C
    e1@{ curve: linear }
    e2@{ curve: natural }
```

```info
Any edge curve style modified at the edge level overrides the diagram level style.
```

```info
If the same edge is modified multiple times the last modification will be rendered.
```

### ノードのスタイリング

太い枠線や異なる背景色などの特定のスタイルをノードに適用することができます。

```mermaid
flowchart LR
    id1(Start)-->id2(Stop)
    style id1 fill:#f9f,stroke:#333,stroke-width:4px
    style id2 fill:#bbf,stroke:#f66,stroke-width:2px,color:#fff,stroke-dasharray: 5 5
```

```mermaid-example
flowchart LR
    id1(Start)-->id2(Stop)
    style id1 fill:#f9f,stroke:#333,stroke-width:4px
    style id2 fill:#bbf,stroke:#f66,stroke-width:2px,color:#fff,stroke-dasharray: 5 5
```

#### クラス

毎回スタイルを定義するよりも便利なのは、スタイルのクラスを定義し、異なる外観にする必要があるノードにこのクラスをアタッチすることです。

クラス定義は以下の例のようになります：

```
    classDef className fill:#f9f,stroke:#333,stroke-width:4px;
```

また、1つのステートメントで複数のクラスにスタイルを定義することも可能です：

```
    classDef firstClassName,secondClassName font-size:12pt;
```

ノードへのクラスのアタッチは、以下のように行われます：

```
    class nodeId1 className;
```

1つのステートメントでノードのリストにクラスをアタッチすることも可能です：

```
    class nodeId1,nodeId2 className;
```

クラスを追加するより短い形式は、以下のように`:::`演算子を使用してノードにクラス名をアタッチすることです：

```mermaid
flowchart LR
    A:::someclass --> B
    classDef someclass fill:#f96
```

```mermaid-example
flowchart LR
    A:::someclass --> B
    classDef someclass fill:#f96
```

この形式は、ノード間に複数のリンクを宣言する場合に使用できます：

```mermaid
flowchart LR
    A:::foo & B:::bar --> C:::foobar
    classDef foo stroke:#f00
    classDef bar stroke:#0f0
    classDef foobar stroke:#00f
```

```mermaid-example
flowchart LR
    A:::foo & B:::bar --> C:::foobar
    classDef foo stroke:#f00
    classDef bar stroke:#0f0
    classDef foobar stroke:#00f
```

### CSSクラス

> **注意：**外部CSS（例：`.cssClass > rect { fill: ... }`）を介してMermaidノードにスタイルを適用しても、確実には機能**しません**。Mermaidの内部スタイルは`!important`付きでインジェクションされ、SVG要素IDにスコープされるため、外部CSSルールよりも高い詳細度（特異性）を持ちます。外部CSSは暗黙的に上書きされます。
>
> 推奨されるアプローチは、上記の[Classes](#classes)セクションに示されている`classDef`構文を使用することです。これは正しく機能し、意図されたスタイリングメカニズムです。
>
> 外部CSSがどうしても必要な場合は、Mermaidのスタイルを上書きするためにすべてのプロパティで`!important`を使用する必要がありますが、これは推奨されません。

**推奨されるアプローチ—代わりに`classDef`を使用してください：**

```mermaid
flowchart LR
    A:::myStyle --> B
    classDef myStyle fill:#ff0000,stroke:#ffff00,stroke-width:4px
```

```mermaid-example
flowchart LR
    A:::myStyle --> B
    classDef myStyle fill:#ff0000,stroke:#ffff00,stroke-width:4px
```

### デフォルトクラス

クラス名がdefaultである場合、特定のクラス定義を持たないすべてのクラスに割り当てられます。

```
    classDef default fill:#f9f,stroke:#333,stroke-width:4px;
```

## FontAwesomeの基本サポート

FontAwesomeからアイコンを追加することができます。

アイコンには、構文fa:#icon class name#を介してアクセスします。

```mermaid
flowchart TD
    B["fa:fa-twitter for peace"]
    B-->C[fa:fa-ban forbidden]
    B-->D(fa:fa-spinner)
    B-->E(A fa:fa-camera-retro perhaps?)
```

```mermaid-example
flowchart TD
    B["fa:fa-twitter for peace"]
    B-->C[fa:fa-ban forbidden]
    B-->D(fa:fa-spinner)
    B-->E(A fa:fa-camera-retro perhaps?)
```

これらのFontAwesomeアイコンを表示するには2つの方法があります：

### FontAwesomeアイコンパックの登録(v11.7.0+)

["Registering icon packs"の指示](../config/icons.md)に従って、独自のFontAwesomeアイコンパックを登録できます。

サポートされているプレフィックス：`fa`、`fab`、`fas`、`far`、`fal`、`fad`。

> [!NOTE]
> アイコンパックが登録されていない場合は、FontAwesome CSSにフォールバックすることに注意してください。

### FontAwesome CSSの登録

Mermaidは、WebサイトにCSSがインクルードされていればFont Awesomeをサポートします。Mermaidには、使用できるFont Awesomeのバージョンに関する制限はありません。

Webサイトにインクルードする方法については、[公式Font Awesomeドキュメント](https://fontawesome.com/start)を参照してください。

`<head>`内にこのスニペットを追加すると、Font Awesome v6.5.1のサポートが追加されます。

```html
<link
  href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css"
  rel="stylesheet"
/>
```

### カスタムアイコン

Webサイトに対応するキットがインポートされている限り、Font Awesomeから提供されるカスタムアイコンを使用することができます。

これは現在、Font Awesomeの有料機能であることに注意してください。

カスタムアイコンの場合は、`fak`プレフィックスを使用する必要があります。

**例**

```
flowchart TD
    B[fa:fa-twitter] %% standard icon
    B-->E(fak:fa-custom-icon-name) %% custom icon
```

そして、それをレンダリングしようとします

```mermaid
flowchart TD
    B["fa:fa-twitter for peace"]
    B-->C["fab:fa-truck-bold a custom icon"]
```

```mermaid-example
flowchart TD
    B["fa:fa-twitter for peace"]
    B-->C["fab:fa-truck-bold a custom icon"]
```

## 頂点とリンクの間にスペースがあり、セミコロンのないグラフ宣言

- グラフ宣言において、ステートメントはセミコロンなしで終了することもできるようになりました。バージョン0.2.16以降、グラフステートメントの末尾のセミコロンは任意です。したがって、以下のグラフ宣言は、古いグラフ宣言とともに有効です。

- 頂点とリンクの間には、1つのスペースを入れることができます。ただし、頂点とそのテキストの間、およびリンクとそのテキストの間にはスペースを入れてはなりません。グラフ宣言の古い構文も引き続き機能するため、この新機能はオプションであり、可読性を向上させるために導入されています。

以下は、グラフエッジの新しい宣言であり、グラフエッジの古い宣言とともに有効なものです。

```mermaid
flowchart LR
    A[Hard edge] -->|Link text| B(Round edge)
    B --> C{Decision}
    C -->|One| D[Result one]
    C -->|Two| E[Result two]
```

```mermaid-example
flowchart LR
    A[Hard edge] -->|Link text| B(Round edge)
    B --> C{Decision}
    C -->|One| D[Result one]
    C -->|Two| E[Result two]
```

## 設定

### レンダラー

ダイアグラムのレイアウトは、レイアウトアルゴリズムで行われます。デフォルトは[ELK](https://www.eclipse.org/elk/)であり、大規模で複雑なダイアグラムをうまく処理でき、Mermaidにバンドルされています。

代わりに従来のDagreレイアウトを使用するには：

```
config:
  layout: dagre
```

`flowchart-elk`ダイアグラムタイプは引き続き機能しますが、もう必要ありません。これは`layout`よりも古いものであり、現在デフォルトになっているものを選択していたものです。

`flowchart`、`class`、`state`の各設定セクションの`defaultRenderer`オプションは、v12で削除されました。これは、複数あった当時のレンダリングエンジンを指定していましたが、すべての値が同じレンダラーを意味するようになり、その`elk`値はユーザーに代わって`layout: elk`を設定するためだけに機能していました。代わりに`layout`を直接使用してください。

### 幅

レンダリングされたフローチャートの幅を調整することができます。

これを行うには、**mermaid.flowchartConfig**を定義するか、設定付きのJSONファイルを使用するようにCLIを設定します。CLIの使用方法については、mermaidCLIページに記載されています。mermaid.flowchartConfigには、設定パラメータを持つJSON文字列または対応するオブジェクトを設定できます。

```javascript
mermaid.flowchartConfig = {
    width: 100%
}
```

<!--- cspell:ignore lagom --->

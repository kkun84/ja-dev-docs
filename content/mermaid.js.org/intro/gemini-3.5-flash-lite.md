# Mermaidについて

**Mermaidを使うと、テキストとコードを使用してダイアグラムやビジュアライゼーションを作成できます。**

これはJavaScriptベースのダイアグラム作成・チャート作成ツールであり、Markdownにインスパイアされたテキスト定義をレンダリングして、動的にダイアグラムを作成および変更します。

> Markdownに慣れている方であれば、[Mermaidの構文](syntax-reference.md)を学ぶのは簡単です。

<img src="/header.png" alt="" />

<div class='badges'>

[![Build CI Status](https://github.com/mermaid-js/mermaid/actions/workflows/build.yml/badge.svg)](https://github.com/mermaid-js/mermaid/actions/workflows/build.yml) [![NPM](https://img.shields.io/npm/v/mermaid)](https://www.npmjs.com/package/mermaid) [![npm minified gzipped bundle size](https://img.shields.io/bundlephobia/minzip/mermaid)](https://bundlephobia.com/package/mermaid) [![Coverage Status](https://coveralls.io/repos/github/mermaid-js/mermaid/badge.svg?branch=master)](https://coveralls.io/github/mermaid-js/mermaid?branch=master) [![CDN Status](https://img.shields.io/jsdelivr/npm/hm/mermaid)](https://www.jsdelivr.com/package/npm/mermaid) [![NPM](https://img.shields.io/npm/dm/mermaid)](https://www.npmjs.com/package/mermaid) [![Join our Discord!](https://img.shields.io/static/v1?message=join%20chat&color=9cf&logo=discord&label=discord)](https://discord.gg/sKeNQX4Wtj) [![Twitter Follow](https://img.shields.io/twitter/follow/mermaidjs_?style=social)](https://twitter.com/mermaidjs_)

</div>

<!-- Mermaid book banner -->

[![Explore Mermaid.js in depth, with real-world examples, tips & tricks from the creator... The first official book on Mermaid is available for purchase. Check it out!](img/book-banner-post-release.jpg)](https://mermaid-js.github.io/mermaid/landing/)

<!-- <Main description> -->

Mermaidは、Markdownにインスパイアされたテキスト定義とレンダラーを使用して複雑なダイアグラムを作成および変更する、JavaScriptベースのダイアグラム作成およびチャート作成ツールです。Mermaidの主な目的は、ドキュメントの更新が開発に追いつくように支援することです。

> ドキュメントの陳腐化（Doc-Rot）は、Mermaidが解決を支援するジレンマです。

ダイアグラムの作成とドキュメント化には貴重な開発者の時間が費やされ、すぐに古くなってしまいます。しかし、ダイアグラムやドキュメントがないと、生産性が低下し、組織の学習が阻害されます。<br/> Mermaidは、ユーザーが簡単に変更できるダイアグラムを作成できるようにすることでこの問題に対処し、本番スクリプト（およびその他のコードの一部）の一部に組み込むこともできます。<br/> <br/> Mermaidを使用すると、プログラマーではない人でも、[Mermaid Live Editor](https://mermaid.live/)を通じて詳細なダイアグラムを簡単に作成できます。<br/> [チュートリアル](../ecosystem/tutorials.md)には動画チュートリアルがあります。

お気に入りのアプリケーションでMermaidを使用するには、[コミュニティ統合](../ecosystem/integrations-community.md)のリストをご確認ください。

Mermaidのより詳細な紹介と基本的な使い方については、[初心者向けガイド](../intro/getting-started.md)および[使い方](../config/usage.md)を参照してください。

🌐 [CDN](https://www.jsdelivr.com/package/npm/mermaid) | 📖 [ドキュメント](./getting-started.md) | 🙌 [貢献](../community/contributing.md) | 🔌 [プラグイン](../ecosystem/integrations-community.md)

> 🖖活動を継続させましょう：[mermaidにはさらに多くの共同開発者が必要です](https://github.com/mermaid-js/mermaid/issues/866)。

:trophy: **Mermaidは、「技術の最もエキサイティングな活用」部門で[JS Open Source Awards (2019)](https://osawards.com/javascript/#nominees)にノミネートされ、受賞しました！！！**

**関わってくださったすべての方々、pull requestを提出してくださった方々、質問に答えてくださった方々に感謝します。特に、プロジェクトの維持を手伝ってくれているTyler Long氏に心から感謝します🙏**

PRのビジュアルリグレッションテストは、多大なオープンソースプランを提供してくださっている[Argos](https://argos-ci.com/?utm_source=mermaid&utm_campaign=oss)によって提供されています。これにより、ビジュアルに変更のあるPRのレビュープロセスが非常にスムーズになります。

[![Covered by Argos Visual Testing](https://argos-ci.com/badge-large.svg)](https://argos-ci.com?utm_source=mermaid&utm_campaign=oss)

リリースプロセスでは、[applitools](https://applitools.com/)を使用したビジュアルリグレッションテストに強く依存しています。Applitoolsは使いやすく、テストへの統合も簡単な素晴らしいサービスです。

<a href="https://applitools.com/">
<svg width="170" height="32" viewBox="0 0 170 32" fill="none" xmlns="http://www.w3.org/2000/svg"><mask id="a" maskUnits="userSpaceOnUse" x="27" y="0" width="143" height="32"><path fill-rule="evenodd" clip-rule="evenodd" d="M27.732.227h141.391v31.19H27.733V.227z" fill="#fff"></path></mask><g mask="url(#a)"><path fill-rule="evenodd" clip-rule="evenodd" d="M153.851 22.562l1.971-3.298c1.291 1.219 3.837 2.402 5.988 2.402 1.971 0 2.903-.753 2.903-1.829 0-2.832-10.253-.502-10.253-7.313 0-2.904 2.51-5.45 7.099-5.45 2.904 0 5.234 1.004 6.955 2.367l-1.829 3.226c-1.039-1.075-3.011-2.008-5.126-2.008-1.65 0-2.725.717-2.725 1.685 0 2.546 10.289.395 10.289 7.386 0 3.19-2.724 5.52-7.528 5.52-3.012 0-5.916-1.003-7.744-2.688zm-5.7 2.259h4.553V.908h-4.553v23.913zm-6.273-8.676c0-2.689-1.578-5.02-4.446-5.02-2.832 0-4.409 2.331-4.409 5.02 0 2.724 1.577 5.055 4.409 5.055 2.868 0 4.446-2.33 4.446-5.055zm-13.588 0c0-4.912 3.442-9.07 9.142-9.07 5.736 0 9.178 4.158 9.178 9.07 0 4.911-3.442 9.106-9.178 9.106-5.7 0-9.142-4.195-9.142-9.106zm-5.628 0c0-2.689-1.577-5.02-4.445-5.02-2.832 0-4.41 2.331-4.41 5.02 0 2.724 1.578 5.055 4.41 5.055 2.868 0 4.445-2.33 4.445-5.055zm-13.587 0c0-4.912 3.441-9.07 9.142-9.07 5.736 0 9.178 4.158 9.178 9.07 0 4.911-3.442 9.106-9.178 9.106-5.701 0-9.142-4.195-9.142-9.106zm-8.425 4.338v-8.999h-2.868v-3.98h2.868V2.773h4.553v4.733h3.514v3.979h-3.514v7.78c0 1.111.574 1.936 1.578 1.936.681 0 1.326-.251 1.577-.538l.968 3.478c-.681.609-1.9 1.11-3.8 1.11-3.191 0-4.876-1.648-4.876-4.767zm-8.962 4.338h4.553V7.505h-4.553V24.82zm-.43-21.905a2.685 2.685 0 012.688-2.69c1.506 0 2.725 1.184 2.725 2.69a2.724 2.724 0 01-2.725 2.724c-1.47 0-2.688-1.219-2.688-2.724zM84.482 24.82h4.553V.908h-4.553v23.913zm-6.165-8.676c0-2.976-1.793-5.02-4.41-5.02-1.47 0-3.119.825-3.908 1.973v6.094c.753 1.111 2.438 2.008 3.908 2.008 2.617 0 4.41-2.044 4.41-5.055zm-8.318 6.453v8.82h-4.553V7.504H70v2.187c1.327-1.685 3.227-2.618 5.342-2.618 4.446 0 7.672 3.299 7.672 9.07 0 5.773-3.226 9.107-7.672 9.107-2.043 0-3.907-.86-5.342-2.653zm-10.718-6.453c0-2.976-1.793-5.02-4.41-5.02-1.47 0-3.119.825-3.908 1.973v6.094c.753 1.111 2.438 2.008 3.908 2.008 2.617 0 4.41-2.044 4.41-5.055zm-8.318 6.453v8.82H46.41V7.504h4.553v2.187c1.327-1.685 3.227-2.618 5.342-2.618 4.446 0 7.672 3.299 7.672 9.07 0 5.773-3.226 9.107-7.672 9.107-2.043 0-3.908-.86-5.342-2.653zm-11.758-1.936V18.51c-.753-1.004-2.187-1.542-3.657-1.542-1.793 0-3.263.968-3.263 2.617 0 1.65 1.47 2.582 3.263 2.582 1.47 0 2.904-.502 3.657-1.506zm0 4.159v-1.829c-1.183 1.434-3.227 2.259-5.485 2.259-2.761 0-5.988-1.864-5.988-5.736 0-4.087 3.227-5.593 5.988-5.593 2.33 0 4.337.753 5.485 2.115V13.85c0-1.756-1.506-2.904-3.8-2.904-1.829 0-3.55.717-4.984 2.044L28.63 9.8c2.115-1.901 4.84-2.726 7.564-2.726 3.98 0 7.6 1.578 7.6 6.561v11.186h-4.588z" fill="#00A298"></path></g><path fill-rule="evenodd" clip-rule="evenodd" d="M14.934 16.177c0 1.287-.136 2.541-.391 3.752-1.666-1.039-3.87-2.288-6.777-3.752 2.907-1.465 5.11-2.714 6.777-3.753.255 1.211.39 2.466.39 3.753m4.6-7.666V4.486a78.064 78.064 0 01-4.336 3.567c-1.551-2.367-3.533-4.038-6.14-5.207C11.1 4.658 12.504 6.7 13.564 9.262 5.35 15.155 0 16.177 0 16.177s5.35 1.021 13.564 6.915c-1.06 2.563-2.463 4.603-4.507 6.415 2.607-1.169 4.589-2.84 6.14-5.207a77.978 77.978 0 014.336 3.568v-4.025s-.492-.82-2.846-2.492c.6-1.611.93-3.354.93-5.174a14.8 14.8 0 00-.93-5.174c2.354-1.673 2.846-2.492 2.846-2.492" fill="#00A298"></path></svg>
</a>

## ダイアグラムの種類

### [フローチャート](../syntax/flowchart.md?id=flowcharts-basic-syntax)

```mermaid
graph TD;
    A-->B;
    A-->C;
    B-->D;
    C-->D;
```

```mermaid-example
graph TD;
    A-->B;
    A-->C;
    B-->D;
    C-->D;
```

### [シーケンス図](../syntax/sequenceDiagram.md)

```mermaid
sequenceDiagram
    participant Alice
    participant Bob
    Alice->>John: Hello John, how are you?
    loop HealthCheck
        John->>John: Fight against hypochondria
    end
    Note right of John: Rational thoughts <br/>prevail!
    John-->>Alice: Great!
    John->>Bob: How about you?
    Bob-->>John: Jolly good!
```

```mermaid-example
sequenceDiagram
    participant Alice
    participant Bob
    Alice->>John: Hello John, how are you?
    loop HealthCheck
        John->>John: Fight against hypochondria
    end
    Note right of John: Rational thoughts <br/>prevail!
    John-->>Alice: Great!
    John->>Bob: How about you?
    Bob-->>John: Jolly good!
```

### [ユースケース図](../syntax/usecase.md)

```mermaid
usecase-beta
direction LR
actor Customer
Checkout("Place order")
Customer --> Checkout
```

```mermaid-example
usecase-beta
direction LR
actor Customer
Checkout("Place order")
Customer --> Checkout
```

### [ガントチャート](../syntax/gantt.md)

```mermaid
gantt
dateFormat  YYYY-MM-DD
title Adding GANTT diagram to mermaid
excludes weekdays 2014-01-10

section A section
Completed task            :done,    des1, 2014-01-06,2014-01-08
Active task               :active,  des2, 2014-01-09, 3d
Future task               :         des3, after des2, 5d
Future task2               :         des4, after des3, 5d
```

```mermaid-example
gantt
dateFormat  YYYY-MM-DD
title Adding GANTT diagram to mermaid
excludes weekdays 2014-01-10

section A section
Completed task            :done,    des1, 2014-01-06,2014-01-08
Active task               :active,  des2, 2014-01-09, 3d
Future task               :         des3, after des2, 5d
Future task2               :         des4, after des3, 5d
```

### [クラス図](../syntax/classDiagram.md)

```mermaid
classDiagram
Class01 <|-- AveryLongClass : Cool
Class03 *-- Class04
Class05 o-- Class06
Class07 .. Class08
Class09 --> C2 : Where am i?
Class09 --* C3
Class09 --|> Class07
Class07 : equals()
Class07 : Object[] elementData
Class01 : size()
Class01 : int chimp
Class01 : int gorilla
Class08 <--> C2: Cool label
```

```mermaid-example
classDiagram
Class01 <|-- AveryLongClass : Cool
Class03 *-- Class04
Class05 o-- Class06
Class07 .. Class08
Class09 --> C2 : Where am i?
Class09 --* C3
Class09 --|> Class07
Class07 : equals()
Class07 : Object[] elementData
Class01 : size()
Class01 : int chimp
Class01 : int gorilla
Class08 <--> C2: Cool label
```

### [Gitグラフ](../syntax/gitgraph.md)

```mermaid
    gitGraph
       commit
       commit
       branch develop
       commit
       commit
       commit
       checkout main
       commit
       commit
```

```mermaid-example
    gitGraph
       commit
       commit
       branch develop
       commit
       commit
       commit
       checkout main
       commit
       commit
```

### [実体関連図(ERD) - :exclamation:実験的フェーズ](../syntax/entityRelationshipDiagram.md)

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER }|..|{ DELIVERY-ADDRESS : uses

```

```mermaid-example
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ LINE-ITEM : contains
    CUSTOMER }|..|{ DELIVERY-ADDRESS : uses

```

### [ユーザージャーニー図](../syntax/userJourney.md)

```mermaid
journey
    title My working day
    section Go to work
      Make tea: 5: Me
      Go upstairs: 3: Me
      Do work: 1: Me, Cat
    section Go home
      Go downstairs: 5: Me
      Sit down: 5: Me
```

```mermaid-example
journey
    title My working day
    section Go to work
      Make tea: 5: Me
      Go upstairs: 3: Me
      Do work: 1: Me, Cat
    section Go home
      Go downstairs: 5: Me
      Sit down: 5: Me
```

### [象限チャート](../syntax/quadrantChart.md)

```mermaid
quadrantChart
    title Reach and engagement of campaigns
    x-axis Low Reach --> High Reach
    y-axis Low Engagement --> High Engagement
    quadrant-1 We should expand
    quadrant-2 Need to promote
    quadrant-3 Re-evaluate
    quadrant-4 May be improved
    Campaign A: [0.3, 0.6]
    Campaign B: [0.45, 0.23]
    Campaign C: [0.57, 0.69]
    Campaign D: [0.78, 0.34]
    Campaign E: [0.40, 0.34]
    Campaign F: [0.35, 0.78]
```

```mermaid-example
quadrantChart
    title Reach and engagement of campaigns
    x-axis Low Reach --> High Reach
    y-axis Low Engagement --> High Engagement
    quadrant-1 We should expand
    quadrant-2 Need to promote
    quadrant-3 Re-evaluate
    quadrant-4 May be improved
    Campaign A: [0.3, 0.6]
    Campaign B: [0.45, 0.23]
    Campaign C: [0.57, 0.69]
    Campaign D: [0.78, 0.34]
    Campaign E: [0.40, 0.34]
    Campaign F: [0.35, 0.78]
```

### [XYチャート](../syntax/xyChart.md)

```mermaid
xychart-beta
    title "Sales Revenue"
    x-axis [jan, feb, mar, apr, may, jun, jul, aug, sep, oct, nov, dec]
    y-axis "Revenue (in $)" 4000 --> 11000
    bar [5000, 6000, 7500, 8200, 9500, 10500, 11000, 10200, 9200, 8500, 7000, 6000]
    line [5000, 6000, 7500, 8200, 9500, 10500, 11000, 10200, 9200, 8500, 7000, 6000]
```

```mermaid-example
xychart-beta
    title "Sales Revenue"
    x-axis [jan, feb, mar, apr, may, jun, jul, aug, sep, oct, nov, dec]
    y-axis "Revenue (in $)" 4000 --> 11000
    bar [5000, 6000, 7500, 8200, 9500, 10500, 11000, 10200, 9200, 8500, 7000, 6000]
    line [5000, 6000, 7500, 8200, 9500, 10500, 11000, 10200, 9200, 8500, 7000, 6000]
```

## インストール

**詳細なガイドと例については、[はじめに](./getting-started.md)と[使い方](../config/usage.md)をご覧ください。**

**また、mermaidの[構文](./syntax-reference.md)について詳しく学ぶことも役立ちます。**

### CDN

```
https://cdn.jsdelivr.net/npm/mermaid@<version>/dist/
```

バージョンを選択するには:

`<version>`を希望するバージョン番号に置き換えます。

最新バージョン: <https://cdn.jsdelivr.net/npm/mermaid@12>

## Mermaidのデプロイ

Mermaidをデプロイするには:

1. npmが付属するNode.js v22.12.0以降をインストールする必要があります。
2. mermaidのインストール
   - NPM: `npm i mermaid`
   - Yarn: `yarn add mermaid`
   - Pnpm: `pnpm add mermaid`

### [Mermaid API](../config/setup/README.md):

**バンデラーなしでmermaidをデプロイするには、次の例を使用して、絶対アドレスを持つ`script`タグと`mermaid.initialize`呼び出しをHTMLに挿入します:**

```html
<script type="module">
  import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@12/dist/mermaid.esm.min.mjs';
  mermaid.initialize({ startOnLoad: true });
</script>
```

**これにより、mermaidパーサーに`class="mermaid"`を持つ`<div>`または`<pre>`タグを探すよう指示されます。これらのタグから、mermaidはダイアグラム/チャートの定義を読み取り、SVGチャートにレンダリングしようと試みます。**

**例は**[例](../syntax/all-examples.md)**にあります**

## 関連プロジェクト

- [Mermaid Live Editor](https://github.com/mermaid-js/mermaid-live-editor)
- [Mermaid CLI](https://github.com/mermaid-js/mermaid-cli)
- [Mermaid Tiny](https://github.com/mermaid-js/mermaid/tree/develop/packages/tiny)
- [Mermaid Webpack Demo](https://github.com/mermaidjs/mermaid-webpack-demo)
- [Mermaid Parcel Demo](https://github.com/mermaidjs/mermaid-parcel-demo)

## ヘルプの募集

タスクが山積みになっており、追いつくのが難しくなっています。mermaidの今後の開発に協力してくれる開発者のコアチームを結成できれば素晴らしいです。

このチームの一員になると、リポジトリへの書き込みアクセス権が付与され、質問やissueに答える際にプロジェクトを代表することになります。

一緒に次のような作業を継続できます:

- マインドマップ、ERT図などのより多くのダイアグラムタイプの追加
- 既存のダイアグラムの改善

参加したい場合は、遠慮なくご連絡ください！

## 貢献者

<div class='badges'>

[![Good first issue](https://img.shields.io/github/labels/mermaid-js/mermaid/Good%20first%20issue%21)](https://github.com/mermaid-js/mermaid/issues?q=is%3Aissue+is%3Aopen+label%3A%22Good+first+issue%21%22) [![Contributors](https://img.shields.io/github/contributors/mermaid-js/mermaid)](https://github.com/mermaid-js/mermaid/graphs/contributors) [![Commits](https://img.shields.io/github/commit-activity/m/mermaid-js/mermaid)](https://github.com/mermaid-js/mermaid/graphs/contributors)

</div>

Mermaidは成長中のコミュニティであり、常に新しい貢献者を歓迎しています。手伝う方法はたくさんあり、私たちは常に助けを求めています！どこから手伝い始めればよいか知りたい場合は、[このissue](https://github.com/mermaid-js/mermaid/issues/866)をご覧ください。

貢献方法に関する詳細情報は、[貢献ガイドライン](../community/contributing.md)に記載されています。

### 要件

- ノードバージョンを管理するための[volta](https://volta.sh/)。
- [Node.js](https://nodejs.org/en/)。`volta install node`
- [pnpm](https://pnpm.io/)パッケージマネージャー。`volta install pnpm`

### 開発環境のインストール

```bash
git clone git@github.com:mermaid-js/mermaid.git
cd mermaid
# npx is required for first install as volta support for pnpm is not added yet.
npx pnpm install
pnpm test
```

### リント

```sh
pnpm lint
```

[eslint](https://eslint.org/)を使用しています。リアルタイムでリント結果を得るために、[エディタープラグイン](https://eslint.org/docs/user-guide/integrations)をインストールすることをお勧めします。

### テスト

```sh
pnpm test
```

ブラウザでの手動テスト: `dist/index.html`を開きます

### リリース

権限を持っている方へ:

`package.json`のバージョン番号を更新します。

```sh
npm publish
```

上記のコマンドにより、ファイルが`dist`フォルダーに生成され、[npmjs.com](https://www.npmjs.com/)に公開されます。

## セキュリティと安全なダイアグラム

公開サイトの場合、インターネット上のユーザーからテキストを取得し、後でブラウザで表示するためにそのコンテンツを保存することはリスクを伴う可能性があります。その理由は、ユーザーコンテンツに、データが表示されたときに実行される悪意のあるスクリプトが埋め込まれている可能性があるためです。Mermaidにとってこれはリスクであり、特にmermaidダイアグラムにはHTMLで使用される多くの文字が含まれているため、標準的なサニタイズを行うとダイアグラムも壊れてしまうため使用できません。私たちは依然として入力コードをサニタイズし、プロセスを洗練させようと努めていますが、抜け穴がないことを保証するのは困難です。

外部ユーザーを持つサイト向けに追加のセキュリティレベルとして、コード内のJavaScriptの実行を防ぐサンドボックス化されたiframe内でダイアグラムをレンダリングする新しいセキュリティレベルを導入できることを嬉しく思います。これは、セキュリティ向上のための大きな一歩です。

_残念ながら、いいとこ取りをすることはできません。この場合、潜在的な悪意のあるコードとともに、一部のインタラクティブな機能がブロックされることを意味します。_

## 脆弱性の報告

脆弱性を報告するには、issueの説明、issueを作成するために実行した手順、影響を受けるバージョン、および可能であれば問題の緩和策を添えて、<security@mermaid.live>にメールを送信してください。

## 感謝

Knut Sveidqvistからの簡単な一言:

> _グラフィカルなレイアウトおよび描画ライブラリを提供してくださった[d3](https://d3js.org/)および[dagre-d3](https://github.com/cpettitt/dagre-d3)プロジェクトに心から感謝します！_
>
> _また、シーケンス図の文法の使用を許可してくださった[js-sequence-diagram](https://bramp.github.io/js-sequence-diagrams)プロジェクトにも感謝します。ガントチャートのレンダリングのインスピレーションと出発点を提供してくれたJessica Peter氏に感謝します。_
>
> _2017年4月以来共同開発者として参加してくれている[Tyler Long](https://github.com/tylerlong)氏に感謝します。_
>
> _プロジェクトをここまで引っ張ってきてくれた、増え続ける[貢献者](https://github.com/mermaid-js/mermaid/graphs/contributors)の皆様に感謝します！_

---

_Mermaidは、ドキュメント作成を容易にするためにKnut Sveidqvistによって作成されました。_

<style scoped>
 .badges > p {
    display: flex;
  }

  .badges > p > a {
    margin: 0 0.5rem;
  }

  .dark #VPContent > div > div > div.content > div > main > div > div > img {
    filter: invert(1) hue-rotate(217deg)  contrast(0.72);
  }
</style>

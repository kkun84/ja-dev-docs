---
Order: 158
TOCTitle: "1.148"
PageTitle: "Visual Studio Code 1.148"
MetaDescription: "Visual Studio Code 1.148の新機能について学習します。"
MetaSocialImage: 1_148/release-highlights.webp
Date: 2026-11-25
DownloadVersion: 1.148.0
Milestone: 1.148.0
ProductEdition: Stable
---
# Visual Studio Code 1.148

<!-- %IF IN_PRODUCT %
Follow us on [LinkedIn](https://www.linkedin.com/showcase/vs-code), [X](https://go.microsoft.com/fwlink/?LinkID=533687), [Bluesky](https://bsky.app/profile/vscode.dev), [Instagram](https://www.instagram.com/vscode) | [View online](https://code.visualstudio.com/updates)
%ENDIF % -->
<!-- %IF IN_WEB %
<p class="release-metadata"><span>Release date: November 25, 2026</span> <span class="release-channel">Stable</span></p>
%ENDIF % -->
<!-- %IF IN_PRODUCT %
_Release date: November 25, 2026_
%ENDIF % -->

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースのハイライト

席を離れてもエージェントの作業を継続できます。今週のリリースでは、チャットの応答開始が高速化され、アクティブなエージェントがホストのスリープを防げるようになりました。タスクごとに専用のDev Containerを割り当てたり、ウィンドウを切り替えることなく古いワークツリーからディスク容量を回収したりできます。

* [エージェントの作業継続(プレビュー)](#prevent-idle-sleep-while-an-agent-works-preview):エージェントの作業中、サポートされているホストでシステムのアイドルスリープを防止します。

* [ワークツリーのクリーンアップ](#worktree-cleanup-on-remote-hosts):リモートホスト上の非アクティブなエージェントワークツリーからディスク容量を回収します。

* [サンドボックスプロファイル(試験的)](#sandbox-profiles-for-remote-environments-experimental):再利用可能なプロファイルを使用して、リモートエージェントホストごとにサンドボックスルールをカスタマイズします。

* [Dev Containerの作成(試験的)](#create-dev-containers-for-agent-sessions-experimental):コンテナー構成を記述することなく、エージェントに分離されたLinuxワークスペースを提供します。

* [エージェントチャットのパフォーマンス](#improved-chat-performance): Agent Hostのチャット応答が開始されるまでの待ち時間を短縮します。

<!-- %IF HIGHLIGHTS_VIDEO %
<details class="release-highlights-video" open>
  <summary>Watch release highlights</summary>
  <video src="images/1_148/release-highlights.mp4" poster="images/1_148/release-highlights.webp" title="Video showing the highlights of VS Code 1.148." controls></video>
</details>
%ENDIF % -->
<!-- RELEASE_HIGHLIGHTS_END -->

<!-- %IF STABLE %
<p class="release-update-guidance">Already installed? Use <strong>Check for Updates</strong> in VS Code. For upcoming features, use the <a href="https://code.visualstudio.com/insiders">Insiders build</a>.</p>
%ENDIF % -->

<!-- %IF IN_PRODUCT %
Happy Coding!

---
%ENDIF % -->

<!-- TOC
<div class="toc-nav-layout">
  <nav id="toc-nav">
    <div>In this update</div>
    <ul>
      <li><a href="#release-highlights">Release highlights</a></li>
      <li><a href="#agents">Agents</a></li>
      <li><a href="#remote-agents">Remote agents</a></li>
      <li><a href="#mcp">MCP</a></li>
      <li><a href="#integrated-browser">Integrated browser</a></li>
      <li><a href="#editor-experience">Editor Experience</a></li>
      <li><a href="#terminal">Terminal</a></li>
      <li><a href="#extension-authoring">Extension Authoring</a></li>
      <li><a href="#engineering">Engineering</a></li>
      <li><a href="#deprecated-features-and-settings">Deprecated features and settings</a></li>
      <li><a href="#thank-you">Thank you</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## Agents

### チャットパフォーマンスの向上

今週は、Agent Hostにおけるチャットのパフォーマンスを複数改善しました。平均して、前回のStableバージョンよりも応答開始が30%高速化することが期待できます。

ハーネスを[Agent Host](https://code.visualstudio.com/docs/agents/concepts/agent-host)へ移行するにあたり、多くのフィードバックをいただき感謝いたします。従来のハーネスとのパフォーマンスの違いは繰り返し議論されてきました。今回のリリースでは、チャットの開始時間が旧ハーネスの約5%以内に収まるようになり、今後のリリースでもさらなる改善を進めていく予定です。

### エージェントの作業中のアイドルスリープ防止(プレビュー)

**設定**: `setting(sessions.keepAwakeWhileWorking)`

エージェントを実行しているマシンがアイドルスリープしてしまうことによる、無人作業の停止を防ぎます。サポートされているAgent Hostは、アクティブなターンの間(ウィンドウを閉じた後を含む)、マシンのスリープを抑止し、作業が終了するとすぐに抑止を解除できます。

モードを選択します:

* `whenPluggedIn` (デフォルト):ホストが電源に接続されている間、アイドルスリープを防止します。
* `always`:バッテリー駆動時を含め、エージェントの作業中にアイドルスリープを防止します。
* `never`:エージェントの作業中もアイドルスリープを許可します。

### Inboxのナビゲーションと整理(試験的)

**設定**: `setting(sessions.list.inboxAutoAdvance)`

[Inboxモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)は、Agentsウィンドウのセッションを対応が必要なものごとにグループ化します。使用するには`setting(sessions.list.inboxEnabled)`を有効にします。

Inboxセッションに返信した後の動作を選択できます:

* `auto` (デフォルト):次のInbox会話を開くか、残っていない場合はInboxの見出しにフォーカスします。スクリーンリーダーが接続されている場合は、現在の会話にとどまります。
* `on`:スクリーンリーダー使用時も含め、常にInbox内を次に進めます。
* `off`:現在の会話にとどまります。
* `newSession`:他のInbox会話が残っている場合でも、入力欄にフォーカスを当てた状態で**New Session**を開きます。

## リモートエージェント

### 刷新されたRemote Environmentsエディター

AgentsウィンドウのRemote Environmentsエディターでは、エージェントセッションを実行するマシンを管理できます。刷新されたテーブルには各環境のステータス、最後のアクティビティ、オペレーティングシステムが表示され、どれが接続中で使用されているかがひと目で分かります。

**Connect**と**New Session**は各行に残り、エージェントの実行動作の設定や古いサーバーの更新などの他のアクションは**More Actions**に入っています。検索ボックスの**Filter**を使用して、テーブルを並べ替えたり、環境をタイプやステータスごとにグループ化したりできます。

![SSHホスト、WSLディストリビューション、Dev Containers、Dev Tunnel、GitHub Environmentがそれぞれステータス、最後のアクティビティ、オペレーティングシステムとともに表示されているRemote Environmentsエディターを示すスクリーンショット。](images/1_148/remote-environments-table.webp)

### リモート接続のトラブルシューティング

接続に失敗した際、原因が設定、ネットワーク、リモートマシンのいずれにあるのか判断が難しい場合があります。失敗した接続の通知で**Troubleshoot**を選択するか、任意の環境で**More Actions** > **Troubleshoot Connection...**を選択すると、問題の内容を説明し、再試行、SSH構成を開く、WSLディストリビューションを再起動するなど修正アクションを提案するページが開きます。このページでは、確認および共有用の診断レポートを収集することもできます。

![認証に失敗したSSHホストのTroubleshoot connectionページを示すスクリーンショット。接続の詳細、説明、接続テスト用コマンド、再試行および診断レポートのコピーを行うアクションが表示されている。](images/1_148/remote-environments-troubleshoot.webp)

詳細については[リモートセッションのトラブルシューティング](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions#_troubleshoot-remote-sessions)を参照してください。

### リモートホストでのワークツリーのクリーンアップ

[ワークツリーのクリーンアップ](https://code.visualstudio.com/docs/agents/run/sessions/manage-sessions#_clean-up-session-worktrees)を使用して、接続されているリモートAgent Host上のディスク容量を回収します。クリーンアップエディターには、クリーンアップをサポートしているホスト上のワークツリーが含まれます。行と確認画面には所有ホストが表示されるため、異なるマシン上の同一パスも区別されます。切断されているホストや非対応のホストはクリーンアップの対象外です。

以前はAgentsウィンドウからしかワークツリーのクリーンアップを呼び出せませんでした。現在は、ChatビューまたはCommand Paletteから直接アクセスすることも可能です。Command Paletteから**Chat: Open Worktree Cleanup**を実行するか、Chatビューのメニューで**Open Worktree Cleanup**を選択します。

詳細については[ワークツリーのクリーンアップとその安全性に関する制約事項](https://code.visualstudio.com/docs/agents/run/worktrees#_clean-up-session-worktrees)を参照してください。

### エージェントセッション用のDev Containerの作成(試験的)

**設定**: `setting(chat.agentHost.devContainer.environments.enabled)`、`setting(chat.agentHost.devContainer.handoff.enabled)`

事前にDev Container構成を記述することなく、分離されたLinuxコンテナー内でエージェントセッションを実行できます。これらのDev Containerは内部にAgent Hostを備えたUbuntuコンテナーであり、Dockerボリューム内にファイルを保持します。ローカルコンピューター上、またはDockerを備えた接続済みのSSHホスト、WSLディストリビューション、Dev Tunnel上に作成できます。

Remote Environmentsで、接続されたホストの**More Actions**にある**Create Dev Container**を選択します。ローカルコンピューター上に作成するには、テーブルをタイプ別にグループ化し(**Filter** > **Group By** > **Type**)、**Dev Containers**グループにある**Create Dev Container**を選択します。その後、EnvironmentピッカーでそのDev Containerを選択してセッションを開始します。

![タイプ別にグループ化されたRemote Environmentsエディターを示すスクリーンショット。This ComputerおよびWSLディストリビューション上のDev Containersと、Dev ContainersグループにあるCreate Dev Containerアクションが表示されている。](images/1_148/remote-environments-dev-containers.webp)

`setting(chat.agentHost.devContainer.handoff.enabled)`も有効にすると、エージェントが既存のセッションからDev Containerを作成できるようになります(分離された環境で何かを試すよう依頼した場合など)。セッションが実行されているホスト上にコンテナーを作成し、コンテナー内の新しいセッションでタスクを継続して、完了時に結果を報告できます。

![エージェントがThis Computer上にDev Containerを作成し、その内部の新しいセッションで最新のPythonを試す処理を継続しているチャットを示すスクリーンショット。](images/1_148/dev-container-handoff.webp)

### リモート環境向けサンドボックスプロファイル(試験的)

**設定**: `setting(chat.agent.sandbox.profiles.enabled:true)`

リモートエージェントホストを使用する際、ホストごとに異なる[サンドボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)ルールを適用したい場合があります。例えば、ビルドサーバーにはオープンなネットワークアクセスを許可し、共有マシンはロックダウン状態を維持するといったケースです。サンドボックスプロファイルを使用すると、一連のエージェントサンドボックス設定に名前を付けて保存し、各リモートエージェントホストに割り当てることができます。

**Sandbox: Manage Sandbox Profiles**コマンドでプロファイルを管理し、Remote Environmentsエディターでリモートに割り当てます。この割り当てはリモート側に保存されるため、そのリモートに接続するすべてのデバイスで同じプロファイルが使用されます。組織のサンドボックスポリシーは引き続き適用され、リモートには最新のVS Code Serverが必要です。

<video src="images/1_148/sandbox-profiles-2026112401.mp4" title="Video showing a GitHub Only sandbox profile being created, assigned to an Ubuntu remote in Remote Environments, and a new session on that remote running curl against github.com with the profile's sandbox policy." autoplay loop controls muted></video>

## MCP

### フルスクリーンMCP Appsのサポート

MCP Appsに「フルスクリーン」ボタンが用意され、EditorウィンドウのエディターエリアやAgentsウィンドウのSecondary Side Barにアプリを移動できるようになりました。

## 統合ブラウザー

### デフォルトのユーザーエージェントの設定

**設定**: `setting(workbench.browser.userAgent)`

統合ブラウザーが使用するユーザーエージェントを設定できるようになりました。例えば、ワークスペース設定で指定することで、他のプロジェクトに影響を与えずに、特定のユーザーエージェントに対してサイトがどのように応答するかをテストできます。

### HTTP基本認証を使用するサイトへのサインイン

統合ブラウザーで、HTTP基本認証を使用するサイトにサインインできるようになりました。

![ユーザー名とパスワードのフィールドが空の統合ブラウザーのHTTP基本認証サインインプロンプトを示すスクリーンショット。](images/1_148/browser-basic-auth-sign-in-2026112301.webp)

統合ブラウザーの詳細については、[Integrated Browserのドキュメント](https://code.visualstudio.com/docs/editor/integrated-browser)を参照してください。

## エディター機能

### 新しいタブのエクスペリエンス(試験的)

**設定**: `setting(workbench.editor.newTabButton)`

エディターのタブバーに試験的な新規タブボタンを順次展開しています。または、`setting(workbench.editor.newTabButton)`を直接有効にすることもできます。

**+**を選択するとメニューが開き、無題のテキストファイル、Markdownドキュメント、チャットエディター、または統合ブラウザータブを作成できます。ボタンは前回の選択を記憶するため、再度**+**を選択すると同じ種類のタブが作成されます。

![エディタータブバーの新規タブボタンメニューのスクリーンショット。New Markdown Documentが最近使用されたものとしてマークされている。](images/1_148/new-tab-button-menu.webp)

### 新しい無題ファイル用のアクション(試験的)

**設定**: `setting(workbench.editor.experimental.emptyEditorHintActions)`

新しい無題ファイル向けに刷新された空のエディターエクスペリエンスを順次展開しています。または、`setting(workbench.editor.experimental.emptyEditorHintActions)`を直接有効にすることもできます。

1行目のインラインにクリック可能なリンクを表示する代わりに、コード生成、チャットエディターの起動、言語の選択、Markdownエディターなどの別のエディターでファイルを開き直すといった中央揃えのアクションリストが1行目の下に表示されます。アクションを1行目から外すことで、入力を開始するために新規ファイル内をクリックした際の誤クリックが減少します。入力を開始するとリストは非表示になります。このリストは、`setting(workbench.editor.empty.hint)`がデフォルトの`text`に設定されている場合にのみ従来のヒントを置き換えます。

| 変更後 | 変更前 |
| --- | --- |
| ![新しい空の無題エディターのスクリーンショット。タブバーが表示され、上部の1行目は空いており、その下にコード生成、チャットエディターの起動、言語の選択、またはMarkdownエディターで開くための中央揃えアクションリストが表示されている。](images/1_148/untitled-file-hint-actions.webp) | ![1行目にインラインでクリック可能なヒントリンクが表示されている、以前の空の無題エディターのスクリーンショット。](images/1_148/untitled-file-hint-classic.webp) |

### RustベースのWebAssembly diffアルゴリズム

**設定**: `setting(diffEditor.diffAlgorithm)`

WebAssemblyにコンパイルされた試験的なRustベースのdiffアルゴリズム(`@vscode/diff`)を実験機能として順次展開しています。`setting(diffEditor.diffAlgorithm)`を`advanced-wasm`に設定して直接試すこともできます。初期ロールアウトの測定結果では、WebAssemblyバックエンドはすべてのdiffの中央値で2倍以上高速にdiffを計算し、低速テールのタイムアウトも著しく減少しています。単一の小さなファイルでは違いに気づかないかもしれませんが、マルチファイルdiffエディターで大幅に変更された複数のファイルを一度にレビューする際に効果が現れます。

### フローティングコメントコントロール(試験的)

**設定**: `setting(comments.thread.experimental.style:floating)`、`setting(chat.experimental.agentsWindowEditorComments:true)`

現在のコメントコントロールはコードとインラインで表示されるため、コードの間隔が広がり読みにくくなる場合があります。フローティングコメントコントロールは、コードの横に表示されることでこの問題に対処します。参照先の行と同じ順序を維持し、サイズ変更、展開、折りたたみが可能です。

<video src="images/1_148/floating-comment-widget.mp4" title="Video showing the floating comment control." autoplay loop controls muted></video>

## ターミナル

### チャット内でのエージェントシェルコマンド用パスワードの入力

**設定**: `setting(chat.agentHost.copilot.shellAuthentication.enabled)`

以前は、エージェントがデフォルトで対話型ターミナルなしでコマンドを実行するため、[Copilotハーネス](https://code.visualstudio.com/docs/agents/run/agent-harnesses#_copilot)セッションにおいて`sudo`、`ssh`、`git`などのパスワードを必要とするコマンドが失敗していました。

`sudo -A`、`ssh`、または`git`がパスワード、パスフレーズ、確認を要求した際、プロンプトがチャット内の質問として表示されるようになりました。入力した回答はそのプログラムにのみ送信され、モデルには送信されません。

![チャット内の「sudo needs a password」という質問を示すスクリーンショット。コマンド、回答がモデルに送信されない旨の注記、マスクされたパスワードフィールドが表示されている。](images/1_148/shell-authentication-sudo-password.webp)

Autopilotなど誰も回答できない状況でのプロンプトはキャンセルされます。この動作を無効にするには、`setting(chat.agentHost.copilot.shellAuthentication.enabled)`を`false`に設定します。

## 拡張機能の開発

### Agent Host Protocol 1.1.0

エージェントシステムを支え、独自のツールとの統合やホストが可能なプロトコルであるAgent Host Protocolのバージョン1.1.0をリリースしました。このバージョンには[多くの改善](https://github.com/microsoft/agent-host-protocol/blob/main/CHANGELOG.md#110--2026-11-12)が含まれています:

* TCPポートフォワーディングのサポートと、ネットワーク経由のトラフィック制御のためのウィンドウイングメカニズム
* セッション間でのチャット移動機能と、チャットごとのハーネス選択
* MCP経由でのSEP-2640 Skillsの表現サポート
* 部分読み取りのサポートとHTTPSの相互運用性

また、プロトコルおよびエージェントアーキテクチャの背景とエンジニアリングに関する[ブログ記事](https://github.blog/engineering/engineering-principles/building-the-agent-host-protocol-for-sessions-that-continue-across-devices/)も公開しました。

## エンジニアリング

### VS Code CLIのサイズが40%縮小

RustベースのVS Code CLIのサイズが、プラットフォームごとの若干の違いはあるものの約40%縮小されました。CLIはスタンドアロンの実行可能ファイルとしてダウンロードできるほか、AgentsウィンドウからのRemote SSH接続、一部のWSL接続、リモートエージェントホストのブートストラップにも使用されます。これにより、接続の高速化とリソース使用量の削減が期待できます。

## 非推奨となった機能と設定

### 今回のリリースで新たに非推奨となった項目

なし

### 今後非推奨となる予定の項目

* [Localハーネスは非推奨となり](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)、2027年2月に削除される予定です。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

### issueトラッキング

issueトラッキングへの貢献者:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

### pull request

`vscode`への貢献者:

* [@amv146 (Alex Vallone)](https://github.com/amv146):タブフォーカスモード切り替え時の構成イベントを修正[PR #345251](https://github.com/microsoft/vscode/pull/345251)
* [@ayushkrsingh946 (Ayush Kr Singh)](https://github.com/ayushkrsingh946): webview: skip load handlers when pending frame is unmounted (#344744) [PR #344773](https://github.com/microsoft/vscode/pull/344773)
* [@SimonSiefke (Simon Siefke)](https://github.com/SimonSiefke): fix: memory leak in menu hidden defaults [PR #348413](https://github.com/microsoft/vscode/pull/348413)

<!-- RELEASE_THANK_YOU_END -->
---

新機能が準備でき次第すぐにお試しいただいている皆様に心より感謝いたします。ぜひ定期的にこちらをチェックして、新機能をご確認ください。

>以前のバージョンのVS Codeのリリースノートをご覧になりたい場合は、[code.visualstudio.com](https://code.visualstudio.com)の[Updates](https://code.visualstudio.com/updates)を参照してください。

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

<!-- GitHub issue search results for milestone 1.148.0, label feature-request, closed since 2026-11-18 (UTC)
[
  {"number":349533,"title":"Make Agents window Markdown editor defaults screen-reader-aware","url":"https://github.com/microsoft/vscode/issues/349533","closedAt":"2026-11-20T20:52:00Z","state":"closed","stateReason":"COMPLETED","implementationPr":"https://github.com/microsoft/vscode/pull/349531"},
  {"number":349317,"title":"Inbox: Add an option to focus the New Session chat input after replying","url":"https://github.com/microsoft/vscode/issues/349317","closedAt":"2026-11-20T17:11:19Z","state":"closed","stateReason":"COMPLETED","implementationPr":"https://github.com/microsoft/vscode/pull/349315"},
  {"number":349307,"title":"Spotlight the replied-to session when Inbox automatically advances","url":"https://github.com/microsoft/vscode/issues/349307","closedAt":"2026-11-19T20:07:45Z","state":"closed","stateReason":"COMPLETED","implementationPr":"https://github.com/microsoft/vscode/pull/349308"},
  {"number":348891,"title":"Agents window: keep the computer awake while a local agent is working","url":"https://github.com/microsoft/vscode/issues/348891","closedAt":"2026-11-19T20:06:44Z","state":"closed","stateReason":"COMPLETED","implementationPr":"https://github.com/microsoft/vscode/pull/348889"},
  {"number":347876,"title":"Integrated browser: support window.prompt()","url":"https://github.com/microsoft/vscode/issues/347876","closedAt":"2026-11-21T01:05:15Z","state":"closed","stateReason":"COMPLETED","implementationPr":"https://github.com/microsoft/vscode/pull/349555"},
  {"number":300149,"title":"Integrated browser: Enable Http Basic Authentication","url":"https://github.com/microsoft/vscode/issues/300149","closedAt":"2026-11-21T01:05:13Z","state":"closed","stateReason":"COMPLETED","implementationPr":"https://github.com/microsoft/vscode/pull/349555"}
]
-->

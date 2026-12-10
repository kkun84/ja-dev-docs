---
Order: 160
TOCTitle: "1.150"
PageTitle: "Visual Studio Code 1.150"
MetaDescription: "Visual Studio Code 1.150の新機能を確認する"
MetaSocialImage: 1_150/release-highlights.webp
Date: 2026-12-09
DownloadVersion: 1.150.0
Milestone: 1.150.0
ProductEdition: Stable
---
# Visual Studio Code 1.150

<!-- %IF IN_PRODUCT %
Follow us on [LinkedIn](https://www.linkedin.com/showcase/vs-code), [X](https://go.microsoft.com/fwlink/?LinkID=533687), [Bluesky](https://bsky.app/profile/vscode.dev), [Instagram](https://www.instagram.com/vscode) | [View online](https://code.visualstudio.com/updates)
%ENDIF % -->
<!-- %IF IN_WEB %
<p class="release-metadata"><span>Release date: December 9, 2026</span> <span class="release-channel">Stable</span></p>
%ENDIF % -->
<!-- %IF IN_PRODUCT %
_Release date: December 9, 2026_
%ENDIF % -->

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースハイライト

今週からは、フォルダやリポジトリを跨いだ作業のために別々のセッションを用意する必要がなくなります。スマートフォンやブラウザから作業を続け、エージェントに必要なランタイムコンテキストを提供してバグの診断を支援してもらいましょう。

* [マルチ根拠ワークスペース](#multi-root-workspace-support-experimental): 1つのAgentsウィンドウセッション内で、複数のローカルフォルダとGitリポジトリを横断して作業します（実験的）。

* [リモートセッション（実験的）](#model-routers-on-remote-agent-hosts-experimental):リモートエージェントホスト全体で、独自モデルルーターとモデルAPIキーを使用します。

* [Webまたはモバイルで続行](#continue-sessions-on-the-web-or-on-your-phone-experimental):ブラウザで進行状況を確認したりエージェントの質問に答えたり、QRコードをスキャンしてGitHub Mobileでセッションを引き継いだりします（実験的）。

* [デバッグセッションのコンテキスト](#add-debug-session-context-to-chat):デバッグセッションまたは一時停止されたデバッガーアイテムをチャットに添付することで、ランタイムの詳細を手動でコピーすることなく、エージェントによるバグ診断を支援できます。

* [サンドボックスプロファイル](#sandbox-profiles-for-remote-environments):必要に応じて異なるルールを適用しつつ、リモートエージェントホスト間でサンドボックス設定を再利用します。

* [SHA-256 Gitリポジトリ](#support-for-sha-256-repositories):ソース管理およびエージェントワークフローでSHA-256コミットハッシュを使用するリポジトリを操作します。

<br/>

12月15日のライブ配信[**GitHub Copilot Day**](http://aka.ms/githubcopilotday?referrer=vs-code-release-notes)に参加して、どこで作業していてもCopilotを使用する方法をご確認ください。開発者が実際のコーディングタスクをアイデアからマージまで進める様子を見たり、Copilot Fusionが各タスクに最適なモデルを選択する仕組みや、自動化によって繰り返し作業を処理する方法を学びましょう。

楽しいコーディングを！

<!-- Optional video: remove this block when no highlights video is available.
Before publishing, verify the media paths, add the actual duration to the summary,
and provide captions and a descriptive transcript for narrated content. -->
<!-- %IF HIGHLIGHTS_VIDEO %
<details class="release-highlights-video" open>
  <summary>Watch release highlights</summary>
  <video src="images/1_150/release-highlights.mp4" poster="images/1_150/release-highlights.webp" title="Video showing the highlights of VS Code 1.150." controls></video>
</details>
%ENDIF % -->
<!-- RELEASE_HIGHLIGHTS_END -->

<!-- %IF STABLE %
<p class="release-update-guidance">Already installed this update? Use <strong>Check for Updates</strong> in VS Code. For upcoming features, use the <a href="https://code.visualstudio.com/insiders">Insiders build</a>.</p>
%ENDIF % -->

<!-- TOC
<div class="toc-nav-layout">
  <nav id="toc-nav">
    <div>In this update</div>
    <ul>
      <li><a href="#release-highlights">Release highlights</a></li>
      <li><a href="#agents">Agents</a></li>
      <li><a href="#agent-sessions">Agent sessions</a></li>
      <li><a href="#agent-sandboxing">Agent sandboxing</a></li>
      <li><a href="#editor-experience">Editor experience</a></li>
      <li><a href="#source-control">Source control</a></li>
      <li><a href="#debugging">Debugging</a></li>
      <li><a href="#extension-authoring">Extension authoring</a></li>
      <li><a href="#deprecated-features-and-settings">Deprecated features and settings</a></li>
      <li><a href="#thank-you">Thank you</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## Agents

### マルチタスクワークスペースのサポート（実験的）

**設定**: `setting(sessions.workspaces.enabled)`

タスクは複数のフォルダやリポジトリにまたがることがよくあります。セッションにその場でフォルダを追加したり、再利用可能なワークスペースを保存したりすることで、1つのAgentsウィンドウセッション内で複数のローカルフォルダとGitリポジトリを横断して作業できます。

* **複数フォルダのセッション**プロンプトの送信前、または実行中のチャットで**コンテキストの追加** > **フォルダ**からローカルフォルダを追加できます。デフォルトフォルダ以外の追加済みフォルダはいつでも削除できます。これは設定を有効にしなくても動作します。
* **再利用可能なワークスペース** **新規** > **新規ワークスペース**から、カスタムアイコン、色、デフォルトフォルダを指定して名前付きの`.code-workspace`ワークスペースを作成し、セッションリスト内でワークスペースごとにセッションをグループ化します。
* **リポジトリごとの変更とワークツリー** **変更**タブでGitリポジトリごとに変更のフィルタリング、コミット、破棄を行ったり、**すべてのフォルダ用の新しいワークツリー**を選択してセッション内の各Gitリポジトリに対して個別のワークツリーをあらかじめ作成したりできます。
* **エディターの引き渡し** **エディターで開く**および**Agentsで開く**を使用して、ローカルのマルチ根拠ワークスペースをエディターウィンドウとAgentsウィンドウの間で移動します。

<video src="images/1_150/multi-root-workspace-2026120801.mp4" title="Video showing creating a reusable multi-root workspace in the Agents window, running a prompt across both repositories with New Worktree for All Folders, filtering per-repository changes in the Changes tab, and continuing both repositories in the Editor window." autoplay loop controls muted></video>

マルチ根拠ワークスペースのセッションは、リモートホスト、Dev Containers、またはクラウドセッションではなく、ご自身のコンピュータ上のローカルセッションに適用されます。`AGENTS.md`や`.github/copilot-instructions.md`などのカスタム指示は、ワークスペースのデフォルトフォルダからのみ読み込まれます。

[Agentsウィンドウでの複数フォルダやワークスペースを跨いだ作業](https://code.visualstudio.com/docs/agents/run/agents-window#_work-across-multiple-folders-and-workspaces)についての詳細をご覧ください。

### VS Codeの再起動後もエージェントセッションを再開する

**設定**: `setting(chat.agentHost.resumeSessionsAfterRestart)`

VS Codeをアップデートするためにエージェントの完了を待つ必要がなくなります。アップデートなどの理由でVS Codeが再起動した場合でも、まだアクティブだったローカルの[Copilot harness](https://code.visualstudio.com/docs/agents/run/agent-harnesses)セッションは、VS Codeが復帰した後に自動的に継続されます。

ツール確認や質問など、入力を待っているセッションは自動的には継続されないため、再起動前にVS Codeから警告が表示されます。

VS Codeを終了した後もセッションを継続するには、`setting(chat.agentHost.resumeSessionsAfterRestart)`を`afterShutdown`に設定するか、この機能をオフにするには`off`に設定してください。

### リモートエージェントホストで独自のモデルキーを使用する（実験的）

**設定**: `setting(chat.agentHost.byokModels.directEndpoints.enabled)`

以前は、[独自APIキーで追加した](https://code.visualstudio.com/docs/agent-customization/model-providers#_bring-your-own-language-model-key)モデル（BYOK）は[リモートエージェントホストセッション](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)で使用できませんでした。ローカルセッションの場合、すべてのリクエストはプロバイダーに届く前にVS Codeを経由していました。

`setting(chat.agentHost.byokModels.directEndpoints.enabled)`により、VS CodeはBYOKプロバイダーグループをローカルおよびリモートのエージェントホストと共有します。エージェントホストは、グループのAPIキーを使用して各プロバイダーのエンドポイントを直接呼び出します。APIキーの代わりにMicrosoftアカウントを使用するAzureプロバイダーも機能します。

BYOKモデルは、SSH、開発トンネル、WSLなどを介して接続するホストなど、リモートエージェントホストでのセッションのモデルピッカーに表示されます。エージェントホストはキーをメモリ内にのみ保持します。リモートホストが受信するのは、到達可能なパブリックHTTPSエンドポイントを持つモデルのみであるため、お使いのマシンやローカルネットワーク上のモデル（`localhost`上のOllamaなど）は、ローカルセッションでのみ使用できます。

この機能はまだ実験的です。ぜひお試しいただき、問題が発生した場合は[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### リモートエージェントホスト上のモデルルーター（実験的）

**設定**: `setting(chat.copilot.modelRouter.enabled)`

[リモートエージェントホスト](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)上のセッションでは、以前はコンピュータ上にあるものではなく、リモートマシンに保存されている[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)のみが提供されていました。

VS Codeは、SSH、開発トンネル、WSLなどを介して直接接続するリモートエージェントホストと、コンピュータ上のルーターを共有するようになりました。それらのホスト上のセッションでは、モデルピッカーの**ルーター**タブにルーターが表示されます。そこから**新しいルーター**を選択するか、ルーターの詳細を開いて**ルーターの編集**を選択することで、リモートセッションを離れることなくルーターを作成または変更できます。

ルーティングはリモートホスト上で実行されるため、ルートで使用できるのはそこで利用可能なモデルのみです。そのホストに接続するすべてのユーザーが、そこで共有するルーター構成を読み取ることができます。GitHub環境として共有されたコンピュータはルーターを受信せず、そのコンピュータに保存されているルーターを代わりに提供します。

## Agent sessions

### Webまたはスマートフォンでセッションを続行する（実験的）

**設定**: `setting(chat.agentHost.openOnWebAndMobile.enabled)`

開発マシンのそばを離れる際も、エージェントの進捗状況を確認したり質問に答えたりすることで、コード変更セッションを継続できます。QRコードをスキャンしてGitHub Mobileでセッションを続けるか、ブラウザのAgentsウィンドウで開きます。

セッションを続行するには、コンテキストメニューまたは**その他のアクション**メニューから**続行** > **Web**または**モバイル**を選択します。最後の回答の下にある**Webで続行**または**モバイルで続行**を選択することもできます。

これは、クラウドセッション、GitHub環境として共有されたコンピュータ上のセッション、およびローカルセッションで機能します。必要に応じて、VS CodeはコンピュータをGitHub環境として共有することを提案します。開発トンネルを介して共有されたコンピュータ上のセッションは、Web上でのみ継続できます。

![GitHub Mobileでセッションを開くためのQRコードと、iOSまたはAndroid用アプリをダウンロードするためのリンクが表示されている「モバイルで続行」ダイアログを示すスクリーンショット。](images/1_150/continue-on-mobile-qr-code.webp)

### フォローアップが必要なセッションを特定する（プレビュー）

**設定**: `setting(sessions.list.needsYou.enabled)`

エージェントは、質問プロンプトを使用する代わりに、「テストも更新しますか？」などのプレーンテキストの質問でターンを終了することがあります。これにより、まだユーザーからの応答が必要であるにもかかわらず、セッションが完了したように見え、見過ごされてしまうことがあります。

この設定を有効にすると、Copilotの決定モデルが完了したセッションの最後のメッセージをチェックし、応答が必要なものをフラグ付けします。[受信トレイモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)が有効であるかどうかにかかわらず、セッションリストのすべてのグループ化において、セッションに入力を待っているセッションと同じアイコンが表示されます。受信トレイモードでは、フラグ付けされたセッションが他の完了したセッションよりも上に表示されます。

![エージェントがライトテーマとダークテーマのどちらを使用するかをプレーンテキストで質問してターンを終了したため、セッションリストでneeds-inputアイコンがフラグ付けされたセッションを示すスクリーンショット。](images/1_150/needs-you.webp)

セッションのホバーおよびスクリーンリーダーのラベルには、フラグ付けされた理由が表示されます。この機能は、Copilotアカウントとともにセッションタイトルと最後のエージェントメッセージを決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーを使用してこれを制御できます。

### 受信トレイの優先度（プレビュー）

**設定**: `setting(sessions.list.inboxPriorities.enabled)`, `setting(sessions.list.inboxPrioritiesHint.enabled)`

[受信トレイモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)は、Agentsウィンドウのセッションを注意が必要なものごとにグループ化します。ただし、優先度は人によって異なるため、受信トレイはCopilot決定モデルを使用して、ユーザー自身の優先度に一致するセッションを引き上げることができます。

`setting(sessions.list.inboxPriorities.enabled)`を使用すると、`~/.copilot/inbox.md`で優先度を説明できます。各見出しが優先度であり、その下のテキストで優先度の内容を説明します。優先度に一致するセッションは、受信トレイ、作業中、保留中、確認済みのいずれの状態であっても、受信トレイセクションの最初に表示されます。

受信トレイの**...**メニューまたはコマンドパレットから**受信トレイの優先度を編集**を実行して、コメント付きの例が含まれるファイルを作成し、開きます。

![「Improve the inbox priority」の見出しと、エクスペリエンスをブラッシュアップしてさらに機能を検討するための説明文が表示されているinbox.mdのスクリーンショット。](images/1_150/inbox-markdown-2026120701.webp)

`setting(sessions.list.inboxPrioritiesHint.enabled)`がオンで、まだ優先度を記述していない場合、受信トレイには優先度を編集するかヒントを非表示にするためのキーボードアクセス可能なアクションを含むヒントが表示されます。

![「Tell Inbox what matters to you」のヒントと、「優先度の編集」ボタンおよび非表示アクションが表示されているスクリーンショット。](images/1_150/inbox-priorities-2026120701.webp)

セッションのホバーおよびスクリーンリーダーのラベルには、一致した優先度が記載されます。優先度に一致しても、セッションの受信トレイカテゴリは変更されません。この機能は、セッションタイトル、最後のエージェントメッセージ、および優先度をCopilotアカウントとともに決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーを使用してこれを制御できます。

### 受信トレイのセッションを高優先度にマークする（実験的）

**設定**: `setting(sessions.list.inboxHighPriority.enabled)`

重要なセッションをピン留めしたりステータスを変更したりすることなく、**受信トレイ**、**作業中**、**確認済み**の間を移動する際もより目立たせたままにします。1つまたは複数のセッションのコンテキストメニューから**高優先度としてマーク**を選択します。フラグ付けされたセッションは現在のセクションの最初に表示され、各優先度階層内では通常の並び順が引き続き適用されます。

行のフラグを選択するか、その行で`kbstyle(Enter)`または`kbstyle(Space)`を押すと、セッションを開かずにその優先度をクリアできます。スクリーンリーダーが高優先度の状態をアナウンスします。この機能は受信トレイモードでデフォルトで利用可能であり、`setting(sessions.list.inboxHighPriority.enabled)`でオフにすることができます。

<video src="images/1_150/inbox-high-priority.mp4" title="Video showing sessions being marked and unmarked as high priority in Inbox mode." autoplay loop controls muted></video>

### 受信トレイカテゴリタブ（実験的）

**設定**: `setting(sessions.list.inboxTabs.enabled)`

受信トレイカテゴリを展開および折りたたむよりも切り替える方を好む場合は、`setting(sessions.list.inboxTabs.enabled)`を有効にして、**受信トレイ**、**作業中**、**保留中**、**確認済み**をセッションリスト上のタブとして表示します。サイドバーが狭すぎてラベルが入らない場合、タブには代わりにカテゴリアイコンが表示されます。`kbst(Left)`および`kbst(Right)`矢印キーを使用してカテゴリを切り替え、`kbst(Tab)`でリスト内に移動します。ピン留めされたセッション、下書き、アーカイブされたセッションは、それぞれのセクションを維持します。

<video src="images/1_150/inbox-tabs-2026120701.mp4" title="Video showing Inbox category tabs in the Agents window." autoplay loop controls muted></video>

## Agent sandboxing

### Linuxエージェントホスト上の欠落しているサンドボックス依存関係を修復する

Linuxエージェントホスト（リモートLinuxホスト、WSL、ローカルLinuxマシンなど）で[エージェントサンドボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)が有効な場合、Bubblewrap（`bwrap`）や`slirp4netns`などのシステム依存関係が必要です。以前は、これらの依存関係のいずれかが欠落している場合、インストールや設定のためにチャットを離れる必要がありました。

現在では、チャット内のサンドボックス警告バナーに修復アクションが含まれています。**修復**を選択すると、そのホスト上で何が不足しているかが確認され、修正手順が案内されます。

* 実行前に、不足しているパッケージと正確なコマンドを表示します。
* セッションのホスト上のターミナルでインストールを実行し、プロンプトが表示されたら`sudo`パスワードを入力できます。
* 特権を持たないユーザー名前空間などのシステムセキュリティ設定を変更する前に、個別の確認を求めます。
* インストールの完了時にサンドボックスを再確認し、変更を有効にするためにエージェントホストの再起動を提案します。

<video src="images/1_150/sandbox-repair.mp4" title="Video showing the sandbox warning banner's Repair action installing missing Bubblewrap and slirp4netns packages on a remote Linux agent host, confirming a system security setting change, restarting the remote agent host, and retrying the command inside the sandbox." autoplay loop controls muted></video>

[サンドボックス依存関係のインストール](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_install-missing-sandbox-dependencies)についての詳細をご覧ください。

### リモート環境用のサンドボックスプロファイル

[サンドボックスプロファイル](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandbox-profiles-for-remote-hosts)を使用すると、再利用可能なエージェントサンドボックス設定のセットを保存し、それぞれのリモートエージェントホストに異なるルールを割り当てることができます。サンドボックスプロファイルがデフォルトで有効になりました。

**Sandbox: Manage Sandbox Profiles**でサンドボックスプロファイルを作成および管理し、Agentsウィンドウの**Manage Remote Environments**でそれぞれのリモートエージェントホストに異なるルールを割り当てることができます。

プロファイルに行った変更はリモートホストに同期されます。ローカルコピーとホストのコピーの間で競合が発生した場合は、**Manage Remote Environments**内の**Sync**ボタンを使用して、ローカルバージョンでホストを明示的に更新できます。

## Editor experience

### マルチdiffエディターのカード

**Setting**: `setting(multiDiffEditor.experimental.variant)`

コミットのすべての変更を表示する場合など、各ファイルを独自のカードに表示するマルチdiffエディターを使用して、複数ファイルの変更をファイルごとにレビューします。以前のレイアウトに戻すには、`setting(multiDiffEditor.experimental.variant)`を`noCards`に設定します。

| After | Before |
| --- | --- |
| ![それぞれ境界線と角丸を持つ独自のカードに3つのファイルの変更がそれぞれ表示されているマルチdiffエディターのスクリーンショット。](images/1_150/multi-diff-editor-cards.webp) | ![ファイルヘッダーのみで区切られ、カードなしで同じ3つのファイルの変更が表示されている以前のマルチdiffエディターのスクリーンショット。](images/1_150/multi-diff-editor-no-cards.webp) |

### 新規の無題ファイル用のアクション

**Setting**: `setting(workbench.editor.experimental.emptyEditorHintActions)`

新規の無題ファイル向けの再設計された空のエディターエクスペリエンスがデフォルトで有効になりました。1行目にインラインリンクを表示する代わりに、アクションのリストが表示されます。これにより、誤クリックなしですぐに入力を開始できます。コードの生成、言語の選択、Markdownエディターなどの別のエディターでのファイルの再オープン、新しいチャットエディターの起動など、いくつかのアクションが利用可能です。

入力を開始するか、**dismiss**を選択して現在のエディターのヒントを非表示にするか、**Don't Show Again**を選択して空のエディターのヒントを完全にオフにできます。

![タブバー、上部でクリアになっていてカーソルがある1行目、およびその下の中央揃えされたアクションリスト（コード生成、言語の選択、Markdownエディターで開く、新しいチャットエディター）と、クリック可能なdismissおよびDon't Show Againリンクがあるフッターが表示されている新しい空の無題エディターのスクリーンショット。](images/1_150/untitled-file-hint-actions.webp)

### カラーのモダンファイルアイコン

ファイルとフォルダの関連付けを同じに保ったまま、モダンファイルアイコンに色を追加できるようになりました。**Preferences: File Icon Theme**を実行し、**VS Code Modern Color Icons**を選択します。

![左側にカラフルなモダンファイルアイコン、右側にモノクロのモダンファイルアイコンが表示されている、並べられた同じエクスプローラーツリーのスクリーンショット。](images/1_150/modern-icons-comparison.webp)

### 意味によるアイコンの検索

アイコンピッカーでエイリアス、タグ、カテゴリ、説明が検索されるようになったため、正確な名前を知らなくてもアイコンを見つけることができます。たとえば、ターミナルの**Change Icon**ピッカーで`test`を検索して、テスト関連のアイコンを見つけます。

![検索フィールドにtestが入力され、結果にテスト関連のアイコンが表示されているターミナルの「Change Icon」ピッカーを示すスクリーンショット。](images/1_150/icon-search-test.webp)

### WindowsでのよりシャープなGPUレンダリング（実験的）

**設定**: `setting(editor.experimentalGpuAcceleration)`

[前回のリリースで導入した](https://code.visualstudio.com/updates/v1_149#_gpu-rendering-in-the-editor-experimental)実験的なGPUレンダラーが、Windows上のDOMエディターのようにテキストをレンダリングするようになりました。

* **ClearType**:ぼやけて見えていたグレースケールアンチエイリアスの代わりに、VS Codeの他の部分と同様にLCD（サブピクセル）アンチエイリアスを使用するようになります([#351651](https://github.com/microsoft/vscode/issues/351651))。
* **文字のズレの解消**: 125%や175%などのディスプレイ倍率やズームレベルにおいて、文字がカーソルや選択範囲から離れていったり、互いに重なり合ったりすることがなくなります([#351715](https://github.com/microsoft/vscode/issues/351715))。
* **エッジのシャープ化**:テキストのベースライン、選択範囲、およびその他の背景がデバイスピクセル全体に揃うため、小規模なディスプレイ倍率やズームアウト時にもシャープに表示されます。

![Windows上のGPUレンダラーによって描画された同じコードの拡大比較:変更前のグレースケールアンチエイリアシングと、文字のエッジに色付きのにじみを追加するClearTypeアンチエイリアシングが適用された変更後。](images/1_150/gpu-cleartype-before-after.webp)

![Windows上のGPUレンダラーによって描画された灰色のコメントのより詳細な比較:変更前は文字のすべてのピクセルが灰色の濃淡であり、ClearType適用後の変更後では文字のエッジに色のにじみがある様子。](images/1_150/gpu-cleartype-before-after-zoomed.webp)

また、GPUレンダラーがノートブックのセルでも動作するようになり、行番号やセルの背景もサポートされます([#351726](https://github.com/microsoft/vscode/issues/351726))。

ClearTypeにはWebGPUが必要です。VS CodeがWebGL2にフォールバックすると、テキストはグレースケールのままになります。

試してみるには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定してください。[issueを作成して](https://github.com/microsoft/vscode/issues)使用感をお知らせください。

## Source control

### SHA-256リポジトリのサポート

[GitHubのパブリックプレビュー](https://github.blog/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/)で利用可能な、SHA-256オブジェクトID（64文字のコミットハッシュ）を使用するGitリポジトリがVS Codeでサポートされるようになりました。組み込みのGit統合およびエージェントワークフロー全体で、SHA-1リポジトリと同様にSHA-256リポジトリを操作できます。

## Debugging

### デバッグセッションのコンテキストをチャットに追加する

実行中のデバッグセッションまたは一時停止されたデバッガーアイテムをChatビューのプロンプトに添付して、エージェントによるバグの診断と修正を行います。

エディターウィンドウのChatビューで、**コンテキストの追加** (`+`) > **デバッグセッション**を選択して実行中または一時停止中のセッションを添付するか、**コールスタック**内のセッションまたは**変数**もしくは**ウォッチ**内のアイテムを右クリックして**チャットに追加**を選択します。

完全なセッション添付により、リモートワークスペースやリモートエージェントホスト内も含め、セッション状態、コールスタック、ブレークポイント、ウォッチ式、ロードされた変数、および最近の**デバッグコンソール**出力の時点スナップショットがキャプチャされます。

<video src="images/1_150/debug-session-context-short-2026120701.mp4" title="Video showing debugging and fixing a runtime failure in the Chat view: reproducing the TypeError, attaching the paused debug session as context, adding a regression test and minimal fix, reviewing the diff, and verifying the fix with tests and the integrated browser." autoplay loop controls muted></video>

デバッグセッションを添付してもエージェントにライブデバッガーの制御権が与えられるわけではなく、送信前にセッションが終了した場合でもスナップショットは添付されたままになります。[デバッグセッションのコンテキストをチャットに追加する](https://code.visualstudio.com/docs/chat/copilot-chat-context#_add-debug-session-context)についての詳細をご覧いただくか、[エージェントによるデバッグとバグ修正のガイド](https://code.visualstudio.com/docs/agents/guides/fix-a-bug-with-agents)に従ってください。

## Extension authoring

### `workspace.isAgentManaged`がファイナライズされました

`workspace.isAgentManaged` APIが最終版になり、拡張機能から現在のワークスペースがエージェントによって管理されているかどうかを判別できるようになりました。現在、これはワークスペースがAgents Window内にあることを意味します。

## 非推奨になった機能と設定

### このリリースでの新しい非推奨

なし

### 今後非推奨になる予定の機能

* [The Local harness is deprecated](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)および2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献:

* [@gdomingu (Gabe D)](https://github.com/gdomingu): GitHub設定のcopilotUpgradeパスを更新[PR #346089](https://github.com/microsoft/vscode/pull/346089)
* [@Orrison (Kevin Ullyott)](https://github.com/Orrison):受信トレイモード:カスタムスヌーズに日付と時刻のピッカーを使用[PR #352032](https://github.com/microsoft/vscode/pull/352032)
* [@Project516 (project516)](https://github.com/Project516):修正:ポータブルなIPCソケットの長いパスにXDG_RUNTIME_DIRを使用[PR #351688](https://github.com/microsoft/vscode/pull/351688)

`node-pty`への貢献:

* [@AdzerKI (Konstantin Adzer)](https://github.com/AdzerKI):修正: close_rangeが利用できない場合に/proc/self/fdを走査[PR #1012](https://github.com/microsoft/node-pty/pull/1012)

### Issueの追跡

Issue追跡への貢献:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)


<!-- RELEASE_THANK_YOU_END -->
---

新機能の準備ができたらすぐに試してくださる皆様に深く感謝いたします。定期的にこのページをチェックして、新機能をご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

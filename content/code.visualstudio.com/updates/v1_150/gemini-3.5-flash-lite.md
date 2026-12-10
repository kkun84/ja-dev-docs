---
Order: 160
TOCTitle: "1.150"
PageTitle: "Visual Studio Code 1.150"
MetaDescription: "Visual Studio Code 1.150の新機能をご覧ください"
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

今週からは、複数のフォルダーやリポジトリを操作する際に別々のセッションを用意する必要がなくなります。スマートフォンやブラウザーからの作業を継続し、バグの診断に必要なランタイムコンテキストをエージェントに提供できます。

* [マルチ根拠ワークスペース](#multi-root-workspace-support-experimental): 1つのAgentsウィンドウセッション内で、複数のローカルフォルダーとGitリポジトリを横断して作業します（実験的）。

* [リモートセッション（実験的）](#model-routers-on-remote-agent-hosts-experimental):リモートエージェントホスト全体で、独自のモデルルーターとモデルAPIキーを使用します。

* [Webまたはモバイルでの継続](#continue-sessions-on-the-web-or-on-your-phone-experimental):ブラウザーで進捗状況を確認したりエージェントの質問に答えたり、QRコードをスキャンしてGitHub Mobileでセッションを引き継いだりします（実験的）。

* [デバッグセッションのコンテキスト](#add-debug-session-context-to-chat):デバッグセッションや一時停止中のデバッガー項目をチャットに添付することで、ランタイムの詳細を手動でコピーすることなく、エージェントによるバグ診断を支援できます。

* [サンドボックスプロファイル](#sandbox-profiles-for-remote-environments):必要に応じて異なるルールを適用しながら、リモートエージェントホスト間でサンドボックス設定を再利用します。

* [SHA-256 Gitリポジトリ](#support-for-sha-256-repositories):ソース管理やエージェントのワークフローで、SHA-256コミットハッシュを使用するリポジトリを操作します。

<br/>

12月15日に開催される[**GitHub Copilot Day**](http://aka.ms/githubcopilotday?referrer=vs-code-release-notes)のライブ配信に参加し、あらゆる場所でのCopilotの活用方法をご覧ください。開発者が実際のコーディングタスクをアイデアからマージまで進める様子を見たり、Copilot Fusionが各タスクに適したモデルを選択する方法を確認したり、自動化によって反復作業を処理する方法を学びましょう。

快適なコーディングをお楽しみください！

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

### マルチ根拠ワークスペースのサポート（実験的）

**Setting**: `setting(sessions.workspaces.enabled)`

タスクは複数のフォルダーやリポジトリにまたがることがよくあります。セッションにフォルダーをその場で追加したり、再利用可能なワークスペースを保存したりすることで、1つのAgentsウィンドウセッション内で複数のローカルフォルダーとGitリポジトリを横断して作業できます。

* **マルチフォルダーセッション:**プロンプトを送信する前、または実行中のチャット中に**Contextの追加** > **フォルダー**からローカルフォルダーを追加できます。追加したフォルダーは、デフォルトフォルダーを除き、いつでも削除できます。これは設定を有効にしなくても動作します。
* **再利用可能なワークスペース:** **新規** > **新しいワークスペース**から、カスタムアイコン、色、デフォルトフォルダーを持つ名前付きの`.code-workspace`ワークスペースを作成し、Sessionsリスト内でワークスペースごとにセッションをグループ化します。
* **リポジトリごとの変更とワークツリー:** **Changes**タブでGitリポジトリごとに変更のフィルタリング、コミット、破棄を行ったり、**すべてのフォルダーの新しいワークツリー**を選択してセッション内の各Gitリポジトリに対して個別のワークツリーをあらかじめ作成したりできます。
* **エディターの引き継ぎ:** **Agentsで開く**および**エディターで開く**を使用して、ローカルのマルチ根拠ワークスペースをエディターウィンドウとAgentsウィンドウの間で移動します。

<video src="images/1_150/multi-root-workspace-2026120801.mp4" title="Video showing creating a reusable multi-root workspace in the Agents window, running a prompt across both repositories with New Worktree for All Folders, filtering per-repository changes in the Changes tab, and continuing both repositories in the Editor window." autoplay loop controls muted></video>

マルチ根拠ワークスペースセッションは、リモートホスト、Dev Containers、クラウドセッションではなく、コンピューター上のローカルセッションに適用されます。`AGENTS.md`や`.github/copilot-instructions.md`などのカスタム指示は、ワークスペースのデフォルトフォルダーからのみ読み込まれます。

[Agentsウィンドウでの複数のフォルダーとワークスペースの操作](https://code.visualstudio.com/docs/agents/run/agents-window#_work-across-multiple-folders-and-workspaces)の詳細については、こちらを参照してください。

### VS Codeの再起動後もエージェントセッションを継続する

**Setting**: `setting(chat.agentHost.resumeSessionsAfterRestart)`

VS Codeをアップデートする前にエージェントの完了を待つ必要がなくなります。アップデートなどの理由でVS Codeが再起動した場合でも、まだアクティブだったローカルの[Copilot harness](https://code.visualstudio.com/docs/agents/run/agent-harnesses)セッションは、VS Codeの復帰後に自動的に継続されます。

ツールの確認や質問など、入力を待っているセッションは自動的には継続されないため、再起動前にVS Codeから警告が表示されます。

VS Codeの終了後もセッションを継続するには、`setting(chat.agentHost.resumeSessionsAfterRestart)`を`afterShutdown`に設定します。この動作を無効にするには、`off`に設定してください。

### リモートエージェントホストでの独自のモデルキーの使用（実験的）

**Setting**: `setting(chat.agentHost.byokModels.directEndpoints.enabled)`

以前は、[独自のAPIキーで追加した](https://code.visualstudio.com/docs/agent-customization/model-providers#_bring-your-own-language-model-key)モデル（BYOK）は、[リモートエージェントホストセッション](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)では利用できませんでした。ローカルセッションの場合、すべてのリクエストはプロバイダーに届く前にVS Codeを経由していました。

`setting(chat.agentHost.byokModels.directEndpoints.enabled)`により、VS CodeはBYOKプロバイダーグループをローカルおよびリモートのエージェントホストと共有します。エージェントホストは、グループのAPIキーを使用して各プロバイダーのエンドポイントを直接呼び出します。APIキーの代わりにMicrosoftアカウントを使用するAzureプロバイダーも機能します。

BYOKモデルは、SSH、開発トンネル、WSLなどを介して接続するホストなど、リモートエージェントホスト上のセッションのモデルピッカーに表示されます。エージェントホストはキーをメモリ内にのみ保持します。リモートホストが受信するのは、到達可能なパブリックHTTPSエンドポイントを持つモデルのみであるため、お使いのマシンやローカルネットワーク上のモデル（`localhost`上のOllamaなど）はローカルセッションでのみ利用可能です。

この機能は現在実験的です。ぜひお試しいただき、問題が発生した場合は[issueをファイル](https://github.com/microsoft/vscode/issues)して知らせてください。

### リモートエージェントホスト上のモデルルーター（実験的）

**Setting**: `setting(chat.copilot.modelRouter.enabled)`

以前は、[リモートエージェントホスト](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)上のセッションでは、リモートマシン上に保存されている[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)のみが提供され、お使いのコンピューター上のものは提供されませんでした。

VS Codeは、SSH、開発トンネル、WSLなどを介して直接接続するリモートエージェントホストと、お使いのコンピューター上のルーターを共有するようになりました。それらのホスト上のセッションでは、モデルピッカーの**Routers**タブにルーターが表示されます。そこから**新しいルーター**を選択するか、ルーターの詳細を開いて**ルーターの編集**を選択することで、リモートセッションを離れることなくルーターを作成または変更できます。

ルーティングはリモートホスト上で実行されるため、ルートで使用できるのはそこで利用可能なモデルのみです。そのホストに接続するユーザーは誰でも、そこで共有したルーター設定を読み取ることができます。GitHub環境として共有されたコンピューターにはルーターは送信されず、代わりにそのコンピューターに保存されているルーターが提供されます。

## エージェントセッション

### Webまたはモバイルでのセッションの継続（実験的）

**Setting**: `setting(chat.agentHost.openOnWebAndMobile.enabled)`

開発マシンのそばを離れる際も、エージェントの進捗状況を確認したり質問に答えたりして、コード変更セッションを進行させ続けます。QRコードをスキャンしてGitHub Mobileでセッションを継続するか、ブラウザーのAgentsウィンドウで開きます。

セッションを継続するには、コンテキストメニューまたは**その他のアクション**メニューから**Continue on** > **Web**または**Mobile**を選択します。最後の回答の下にある**Webで続ける**または**モバイルで続ける**を選択することもできます。

これは、クラウドセッション、GitHub環境として共有されたコンピューター上のセッション、およびローカルセッションで機能します。必要に応じて、VS CodeはコンピューターをGitHub環境として共有することを提案します。開発トンネルを介して共有されたコンピューター上のセッションは、Webでのみ継続できます。

![GitHub Mobileでセッションを開くためのQRコードと、iOSまたはAndroid用アプリをダウンロードするためのリンクが表示された「Continue on Mobile」ダイアログを示すスクリーンショット。](images/1_150/continue-on-mobile-qr-code.webp)

### 対応が必要なセッションの特定（プレビュー）

**Setting**: `setting(sessions.list.needsYou.enabled)`

エージェントは、質問用プロンプトを使用する代わりに、「テストも更新しますか？」などのプレーンテキストの質問でターンを終了することがあります。これにより、セッションが完了したように見え、まだあなたの応答が必要であるにもかかわらず気付かれない可能性があります。

この設定を有効にすると、Copilot決定モデルが完了したセッションの最後のメッセージをチェックし、あなたの応答が必要なものをフラグ付けします。[Inboxモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)が有効かどうかにかかわらず、セッションにはすべてのセッションリストのグループ化において入力待ちセッションと同じアイコンが表示されます。Inboxモードでは、フラグ付けされたセッションは他の完了したセッションよりも上に表示されます。

![ライトテーマとダークテーマのどちらを使用するかをエージェントがプレーンテキストで尋ねてターンを終了したため、セッションリストでneeds-inputアイコンがフラグ付けされているセッションを示すスクリーンショット。](images/1_150/needs-you.webp)

ホバーおよびスクリーンリーダーのラベルには、フラグ付けされた理由が説明されます。この機能は、セッションタイトルと最後のエージェントメッセージをCopilotアカウントとともに決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーでこれを制御できます。

### Inboxの優先度（プレビュー）

**Settings**: `setting(sessions.list.inboxPriorities.enabled)`, `setting(sessions.list.inboxPrioritiesHint.enabled)`

[Inboxモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)では、Agentsウィンドウのセッションが対応が必要な項目ごとにグループ化されます。ただし、優先度は人によって異なるため、InboxではCopilot決定モデルを使用して、ご自身の優先度に一致するセッションを引き上げることができます。

`setting(sessions.list.inboxPriorities.enabled)`を使用すると、`~/.copilot/inbox.md`で優先度を記述できます。各見出しが優先度であり、その下のテキストで優先度が説明されます。優先度に一致するセッションは、受信トレイ、作業中、保留中、確認済みのいずれの状態であっても、Inboxセクションの最初に表示されます。

Inboxの**...**メニューまたはコマンドパレットから**Inboxの優先度を編集**を実行すると、コメント付きのサンプルが含まれるファイルが作成され、開かれます。

![「Inboxの優先度を改善する」という見出しと、エクスペリエンスを洗練させてさらに多くの機能を検討するための説明が含まれるinbox.mdを示すスクリーンショット。](images/1_150/inbox-markdown-2026120701.webp)

`setting(sessions.list.inboxPrioritiesHint.enabled)`がオンになっていて優先度がまだ記述されていない場合、Inboxには、優先度を編集したりヒントを非表示にしたりするためのキーボードアクセス可能なアクションを含むヒントが表示されます。

![「優先度を編集」ボタンと非表示アクションが含まれる「Inboxに何が重要かを伝える」ヒントを示すスクリーンショット。](images/1_150/inbox-priorities-2026120701.webp)

セッションのホバーおよびスクリーンリーダーのラベルには、一致した優先度が記載されます。優先度に一致しても、セッションのInboxカテゴリは変更されません。この機能は、セッションタイトル、最後のエージェントメッセージ、および優先度をCopilotアカウントとともに決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーでこれを制御できます。

### Inboxセッションを高優先度としてマークする（実験的）

**Setting**: `setting(sessions.list.inboxHighPriority.enabled)`

重要なセッションをピン留めしたりステータスを変更したりすることなく、**Inbox**、**Working**、**Acknowledged**の間を移動する際により目立たせたままにします。1つ以上のセッションのコンテキストメニューから**高優先度としてマーク**を選択します。フラグ付けされたセッションは現在のセクションの最初に表示され、各優先度階層内では通常の並び順が引き続き適用されます。

行のフラグを選択するか、その行で`kbstyle(Enter)`または`kbstyle(Space)`を押すと、セッションを開かずにその優先度をクリアできます。スクリーンリーダーが高優先度の状態をアナウンスします。この機能はInboxモードでデフォルトで利用可能であり、`setting(sessions.list.inboxHighPriority.enabled)`でオフにできます。

<video src="images/1_150/inbox-high-priority.mp4" title="Video showing sessions being marked and unmarked as high priority in Inbox mode." autoplay loop controls muted></video>

### Inboxカテゴリタブ（実験的）

**Setting**: `setting(sessions.list.inboxTabs.enabled)`

Inboxカテゴリの展開と折りたたみではなく切り替えたい場合は、`setting(sessions.list.inboxTabs.enabled)`を有効にして**Inbox**、**Working**、**On Hold**、**Acknowledged**をセッションリストの上にタブとして表示します。サイドバーが狭すぎてラベルが入らない場合、タブにはカテゴリアイコンが表示されます。`kbst(Left)`および`kbst(Right)`矢印キーを使用してカテゴリを切り替え、`kbst(Tab)`でリスト内に移動します。ピン留めされたセッション、下書き、アーカイブされたセッションは独自のセクションを維持します。

<video src="images/1_150/inbox-tabs-2026120701.mp4" title="Video showing Inbox category tabs in the Agents window." autoplay loop controls muted></video>

## エージェントサンドボックス

### Linuxエージェントホスト上の不足しているサンドボックス依存関係の修復

Linuxエージェントホスト（リモートLinuxホスト、WSL、ローカルLinuxマシンなど）で[エージェントサンドボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)が有効な場合、Bubblewrap（`bwrap`）や`slirp4netns`などのシステム依存関係が必要になります。以前は、これらの依存関係のいずれかが不足している場合、チャットを離れてインストールまたは設定を行う必要がありました。

現在、チャット内のサンドボックス警告バナーには修復アクションが含まれています。**修復**を選択すると、そのホスト上で何が不足しているかが確認され、修正手順が案内されます:

* 何かを実行する前に、不足しているパッケージと正確なコマンドを表示します。
* セッションのホスト上のターミナルでインストールを実行します。プロンプトが表示されたら`sudo`パスワードを入力できます。
* 非特権ユーザー名前空間などのシステムセキュリティ設定を変更する前に、個別の確認を求めます。
* インストールの完了時にサンドボックスを再確認し、変更を有効にするためにエージェントホストの再起動を提案します。

<video src="images/1_150/sandbox-repair.mp4" title="Video showing the sandbox warning banner's Repair action installing missing Bubblewrap and slirp4netns packages on a remote Linux agent host, confirming a system security setting change, restarting the remote agent host, and retrying the command inside the sandbox." autoplay loop controls muted></video>

[サンドボックスの依存関係のインストール](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_install-missing-sandbox-dependencies)の詳細については、こちらを参照してください。

### リモート環境用のサンドボックスプロファイル

[サンドボックスプロファイル](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandbox-profiles-for-remote-hosts)を使用すると、再利用可能なエージェントサンドボックス設定のセットを保存し、各リモートエージェントホストに異なるルールを割り当てることができます。サンドボックスプロファイルがデフォルトで有効になりました。

**Sandbox: Manage Sandbox Profiles**でサンドボックスプロファイルの作成と管理を行い、Agentsウィンドウの**Manage Remote Environments**で各リモートエージェントホストに異なるルールを割り当てることができます。

プロファイルに行った変更はリモートホストに同期されます。ローカルコピーとホストのコピーの間で競合が発生した場合は、**Manage Remote Environments**の**Sync**ボタンを使用して、ローカルバージョンでホストを明示的に更新できます。

## エディターエクスペリエンス

### マルチdiffエディターのカード

**Setting**: `setting(multiDiffEditor.experimental.variant)`

マルチdiffエディターでは、たとえばコミットのすべての変更を表示するときに、各ファイルが独自のカードに表示され、ファイルごとにマルチファイルの変更を確認できます。以前のレイアウトに戻すには、`setting(multiDiffEditor.experimental.variant)`を`noCards`に設定します。

| 後 | 前 |
| --- | --- |
| ![3つのファイルの変更がそれぞれ境界線と角丸を持つ独自のカードに表示されているマルチdiffエディターのスクリーンショット。](images/1_150/multi-diff-editor-cards.webp) | ![カードなしで同じ3つのファイルの変更が表示され、ファイルヘッダーでのみ区切られている以前のマルチdiffエディターのスクリーンショット。](images/1_150/multi-diff-editor-no-cards.webp) |

### 新規の無題ファイル用のアクション

**Setting**: `setting(workbench.editor.experimental.emptyEditorHintActions)`

新規の無題ファイル向けの再設計された空のエディターエクスペリエンスがデフォルトで有効になりました。1行目にインラインリンクを表示する代わりに、アクションのリストが表示されます。これにより、誤ってクリックすることなくすぐにタイピングを開始できます。コードの生成、言語の選択、Markdownエディターなどの別のエディターでのファイルの再オープン、新しいチャットエディターの起動など、いくつかのアクションを利用できます。

タイピングを開始するか、**dismiss**を選択して現在のエディターのヒントを非表示にするか、**Don't Show Again**を選択して空のエディターのヒントを完全にオフにすることができます。

![タブバー、上部にクリアされたカーソル付きの1行目、および「Generate Code」、「Select a Language」、「Open in Markdown Editor」、「New Chat Editor」と、クリック可能な「dismiss」および「Don't Show Again」リンクを含むフッターが中央に配置されたアクションリストが表示されている、新しく作成された空の無題エディターのスクリーンショット。](images/1_150/untitled-file-hint-actions.webp)

### カラーのモダンなファイルアイコン

ファイルとフォルダーの関連付けを同じに保ったまま、モダンなファイルアイコンに色を追加できるようになりました。**Preferences: File Icon Theme**を実行し、**VS Code Modern Color Icons**を選択します。

![同じエクスプローラーツリーが並べて表示され、左側に色鮮やかなモダンなファイルアイコン、右側にモノクロのモダンなファイルアイコンが表示されているスクリーンショット。](images/1_150/modern-icons-comparison.webp)

### 意味によるアイコンの検索

アイコンピッカーでエイリアス、タグ、カテゴリ、説明の検索ができるようになったため、正確な名前を知らなくてもアイコンを見つけることができます。たとえば、ターミナルの**アイコンの変更**ピッカーで`test`を検索すると、テスト関連のアイコンを見つけることができます。

![検索フィールドにtestが入力され、結果にテスト関連のアイコンが表示されているターミナルの「アイコンの変更」ピッカーを示すスクリーンショット。](images/1_150/icon-search-test.webp)

### WindowsでのよりシャープなGPUレンダリング（実験的）

**Setting**: `setting(editor.experimentalGpuAcceleration)`

[前回のリリースで導入した](https://code.visualstudio.com/updates/v1_149#_gpu-rendering-in-the-editor-experimental)実験的なGPUレンダラーにより、Windows上のDOMエディターのようにテキストがレンダリングされるようになりました:

* **ClearType**: VS Codeの他の部分と同様に、テキストはぼやけて見えていたグレースケールアンチエイリアス処理の代わりにLCD (サブピクセル)アンチエイリアス処理を使用します([#351651](https://github.com/microsoft/vscode/issues/351651))。
* **No more drifting text**: 125%や175%などの表示スケールおよびズームレベルで、文字がカーソルや選択範囲からずれたり、互いに重なり合ったりすることがなくなりました([#351715](https://github.com/microsoft/vscode/issues/351715))。
* **よりシャープなエッジ**:テキストのベースライン、選択範囲、その他の背景がデバイスピクセル全体に揃うため、部分的なディスプレイ倍率や縮小表示でもシャープに表示されます。

![Windows上のGPUレンダラーによって描画された同じコードの拡大比較:変更前はグレースケールアンチエイリアシング、変更後はClearTypeアンチエイリアシング（文字の端にカラーのフリンジが追加されます）。](images/1_150/gpu-cleartype-before-after.webp)

![Windows上のGPUレンダラーによって描画されたグレーのコメントのより詳細な比較:変更前は文字のすべてのピクセルがグレーの濃淡であり、変更後はClearTypeによって文字の端にカラーのフリンジがあります。](images/1_150/gpu-cleartype-before-after-zoomed.webp)

行番号とセルの背景を含め、GPUレンダラーがnotebookセル内でも動作するようになりました([#351726](https://github.com/microsoft/vscode/issues/351726))。

ClearTypeにはWebGPUが必要です。VS CodeがWebGL2にフォールバックした場合、テキストはグレースケールのままになります。

試すには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定します。[issueをファイル](https://github.com/microsoft/vscode/issues)して、使用感をお知らせください。

## ソース管理

### SHA-256リポジトリのサポート

VS Codeが、[GitHubのパブリックプレビュー](https://github.blog/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/)で利用可能なSHA-256オブジェクトID（64文字のコミットハッシュ）を使用するGitリポジトリをサポートするようになりました。組み込みのGit統合およびエージェントワークフロー全体で、SHA-1リポジトリと同様にSHA-256リポジトリを操作できます。

## デバッグ

### デバッグセッションのコンテキストをチャットに追加する

実行中のデバッグセッションまたは一時停止中のデバッガー項目をChatビュー内のプロンプトに添付することで、エージェントによるバグの診断と修正を行います。

エディターウィンドウのChatビューで、**Contextの追加**（`+`）> **デバッグセッション**を選択して実行中または一時停止中のセッションを添付するか、**コールスタック**内のセッションや**変数**または**ウォッチ**内の項目を右クリックして**チャットに追加**を選択します。

フルセッションの添付では、リモートワークスペースやリモートエージェントホスト内を含め、セッション状態、コールスタック、ブレークポイント、ウォッチ式、読み込まれた変数、最近の**Debug Console**出力の時点のスナップショットがキャプチャされます。

<video src="images/1_150/debug-session-context-short-2026120701.mp4" title="Video showing debugging and fixing a runtime failure in the Chat view: reproducing the TypeError, attaching the paused debug session as context, adding a regression test and minimal fix, reviewing the diff, and verifying the fix with tests and the integrated browser." autoplay loop controls muted></video>

デバッグセッションを添付しても、エージェントにライブのデバッガー制御権が与えられるわけではありません。また、送信前にセッションが終了した場合でも、スナップショットは添付されたままになります。[デバッグセッションのコンテキストをチャットに追加する](https://code.visualstudio.com/docs/chat/copilot-chat-context#_add-debug-session-context)の詳細を確認するか、[エージェントを使用したデバッグとバグ修正のガイド](https://code.visualstudio.com/docs/agents/guides/fix-a-bug-with-agents)に従ってください。

## 拡張機能の作成

### `workspace.isAgentManaged`の正式版リリース

`workspace.isAgentManaged` APIが正式版となり、拡張機能で現在のワークスペースがエージェントによって管理されているかどうかを判定できるようになりました。現在、これはワークスペースがAgents Windowにあることを意味します。

## 非推奨になった機能と設定

### 今回のリリースにおける新規の非推奨

なし

### 今後非推奨になる予定の機能

* [The Local harness is deprecated](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)および2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献:

* [@gdomingu (Gabe D)](https://github.com/gdomingu): GitHub設定のcopilotUpgradeパスを更新[PR #346089](https://github.com/microsoft/vscode/pull/346089)
* [@Orrison (Kevin Ullyott)](https://github.com/Orrison):受信トレイモード:カスタムのスヌーズに日付と時刻のピッカーを使用[PR #352032](https://github.com/microsoft/vscode/pull/352032)
* [@Project516 (project516)](https://github.com/Project516): fix:長いポータブルIPCソケットパスにXDG_RUNTIME_DIRを使用[PR #351688](https://github.com/microsoft/vscode/pull/351688)

`node-pty`への貢献:

* [@AdzerKI (Konstantin Adzer)](https://github.com/AdzerKI): fix: close_rangeが利用できない場合に/proc/self/fdを走査[PR #1012](https://github.com/microsoft/node-pty/pull/1012)

### issue追跡

issue追跡への貢献:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)


<!-- RELEASE_THANK_YOU_END -->
---

新しい機能が準備でき次第すぐに試してくださる皆様に深く感謝いたします。ここを頻繁にチェックして、新機能をご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

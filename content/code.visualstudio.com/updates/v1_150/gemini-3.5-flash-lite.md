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

今週からは、複数のフォルダーやリポジトリでの作業に別々のセッションが必要なくなります。スマートフォンやブラウザーからの作業を継続し、エージェントにバグの診断に必要なランタイムコンテキストを提供できます。

* [マルチ根拠ワークスペース](#multi-root-workspace-support-experimental): 1つのAgentsウィンドウセッション内で、複数のローカルフォルダーとGitリポジトリを横断して作業します（実験的機能）。

* [リモートセッション（実験的機能）](#model-routers-on-remote-agent-hosts-experimental):リモートエージェントホスト全体で、独自のモデルルーターとモデルAPIキーを使用します。

* [Webまたはモバイルでの継続](#continue-sessions-on-the-web-or-on-your-phone-experimental):ブラウザーで進捗を確認したりエージェントの質問に答えたり、QRコードをスキャンしてGitHub Mobileでセッションを引き継いだりします（実験的機能）。

* [デバッグセッションのコンテキスト](#add-debug-session-context-to-chat):デバッグセッションまたは一時停止中のデバッガーアイテムをチャットに添付することで、ランタイムの詳細を手動でコピーすることなく、エージェントがバグの診断を支援できるようにします。

* [サンドボックスプロファイル](#sandbox-profiles-for-remote-environments):必要に応じて異なるルールを適用しながら、リモートエージェントホスト間でサンドボックス設定を再利用します。

* [SHA-256 Gitリポジトリ](#support-for-sha-256-repositories):ソース管理やエージェントのワークフローで、SHA-256コミットハッシュを使用するリポジトリを操作します。

<br/>

12月15日に開催される[**GitHub Copilot Day**](http://aka.ms/githubcopilotday?referrer=vs-code-release-notes)のライブにぜひご参加いただき、あらゆる作業場所でCopilotを活用する方法をご覧ください。開発者が実際のコーディングタスクをアイデアからマージまで進める様子を見たり、Copilot Fusionが各タスクに適したモデルを選択する仕組みや、自動化処理で反復作業を効率化する方法を学んだりすることができます。

ハッピーコーディング！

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

### マルチ根拠ワークスペースサポート（実験的機能）

**設定**: `setting(sessions.workspaces.enabled)`

タスクが複数のフォルダーやリポジトリにまたがることはよくあります。セッションへのフォルダーの動的な追加、または再利用可能なワークスペースの保存のいずれかにより、1つのAgentsウィンドウセッション内で複数のローカルフォルダーとGitリポジトリを横断して作業できます。

* **マルチフォルダーセッション。**プロンプトを送信する前、または実行中のチャット中に**コンテキストの追加** > **フォルダー**からローカルフォルダーを追加でき、デフォルトフォルダー以外の追加されたフォルダーはいつでも削除できます。これは設定を有効にすることなく機能します。
* **再利用可能なワークスペース。** **新規** > **新規ワークスペース**からカスタムアイコン、カラー、デフォルトフォルダーを持つ名前付きの`.code-workspace`ワークスペースを作成し、Sessionsリストでワークスペースごとにセッションをグループ化します。
* **リポジトリごとの変更とワークツリー。** **Changes**タブでGitリポジトリごとに変更のフィルタリング、コミット、破棄を行ったり、**すべてのフォルダーに対して新しいワークツリーを作成**を選択してセッション内の各Gitリポジトリに対して個別のワークツリーをあらかじめ作成したりします。
* **エディターの引き渡し。** **エージェントで開く**および**エディターで開く**を使用して、ローカルのマルチ根拠ワークスペースをエディターウィンドウとAgentsウィンドウの間で移動します。

<video src="images/1_150/multi-root-workspace-2026120801.mp4" title="Video showing creating a reusable multi-root workspace in the Agents window, running a prompt across both repositories with New Worktree for All Folders, filtering per-repository changes in the Changes tab, and continuing both repositories in the Editor window." autoplay loop controls muted></video>

マルチ根拠ワークスペースセッションは、リモートホスト、Dev Containers、クラウドセッションではなく、コンピューター上のローカルセッションに適用されます。`AGENTS.md`や`.github/copilot-instructions.md`などのカスタム指示は、ワークスペースのデフォルトフォルダーからのみ読み込まれます。

[Agentsウィンドウでの複数のフォルダーやワークスペースを跨いだ作業](https://code.visualstudio.com/docs/agents/run/agents-window#_work-across-multiple-folders-and-workspaces)についての詳細をご覧ください。

### VS Codeの再起動後もエージェントセッションを再開する

**設定**: `setting(chat.agentHost.resumeSessionsAfterRestart)`

VS Codeをアップデートする前にエージェントの完了を待つ必要はもうありません。例えばアップデートなどによってVS Codeが再起動した場合、まだアクティブだったローカルの[Copilot harness](https://code.visualstudio.com/docs/agents/run/agent-harnesses)セッションは、VS Codeの復帰後に自動的に継続されます。

ツール確認や質問など、入力を待っているセッションは自動的には継続されないため、再起動前にVS Codeから警告が表示されます。

VS Codeの終了後もセッションを継続するには、`setting(chat.agentHost.resumeSessionsAfterRestart)`を`afterShutdown`に設定するか、この動作を無効にするには`off`に設定します。

### リモートエージェントホストで独自のモデルキーを使用する（実験的機能）

**設定**: `setting(chat.agentHost.byokModels.directEndpoints.enabled)`

従来、[独自のAPIキーで追加した](https://code.visualstudio.com/docs/agent-customization/model-providers#_bring-your-own-language-model-key)モデル（BYOK）は、[リモートエージェントホストセッション](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)では利用できませんでした。ローカルセッションの場合、すべてのリクエストはプロバイダーに到達する前にVS Codeを経由していました。

`setting(chat.agentHost.byokModels.directEndpoints.enabled)`により、VS CodeはBYOKプロバイダグループをローカルおよびリモートのエージェントホストと共有します。その後、エージェントホストはグループのAPIキーを使用して各プロバイダーのエンドポイントを直接呼び出します。APIキーの代わりにMicrosoftアカウントを使用するAzureプロバイダーも機能します。

BYOKモデルは、SSH、開発用トンネル、WSLを介して接続するホストなど、リモートエージェントホスト上のセッションのモデルピッカーに表示されます。エージェントホストはキーをメモリ内にのみ保持します。リモートホストは、到達可能なパブリックHTTPSエンドポイントを持つモデルのみを受信するめ、`localhost`上のOllamaなど、お使いのマシンやローカルネットワーク上のモデルはローカルセッションでのみ利用可能です。

この機能はまだ実験的段階です。ぜひお試しいただき、問題が発生した場合は[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### リモートエージェントホスト上のモデルルーター（実験的機能）

**設定**: `setting(chat.copilot.modelRouter.enabled)`

従来、[リモートエージェントホスト](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)上のセッションでは、お使いのコンピューター上にあるものではなく、リモートマシンに保存されている[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)のみが提供されていました。

SSH、開発用トンネル、WSLなどを介して直接接続するリモートエージェントホストと、お使いのコンピューター上のルーターが共有されるようになりました。それらのホスト上のセッションにおけるモデルピッカーの**Routers**タブにルーターが表示されます。そこから**New Router**を選択するか、ルーターの詳細を開いて**Edit Router**を選択することで、リモートセッションを離れることなくルーターを作成または変更できます。

ルーティングはリモートホスト上で実行されるため、ルートで使用できるのはそこで利用可能なモデルのみです。そのホストに接続するユーザーは、そこで共有したルーター設定を読み取ることができます。GitHub環境として共有されたコンピューターはルーターを受信せず、代わりにそのコンピューターに保存されているルーターを提供します。

## エージェントセッション

### Webまたはスマートフォンでのセッションの継続（実験的機能）

**設定**: `setting(chat.agentHost.openOnWebAndMobile.enabled)`

開発マシンから離れた場所でも、エージェントの進捗を確認したり質問に答えたりして、コード変更セッションを継続できます。QRコードをスキャンしてGitHub Mobileでセッションを継続するか、ブラウザーのAgentsウィンドウで開きます。

セッションを継続するには、コンテキストメニューまたは**その他のアクション**メニューから**Continue on** > **Web**または**Mobile**を選択します。最後の応答の下にある**Continue on Web**または**Continue on Mobile**を選択することもできます。

これは、クラウドセッション、GitHub環境として共有されたコンピューター上のセッション、およびローカルセッションで機能します。必要に応じて、VS CodeはコンピューターをGitHub環境として共有することを提案します。開発用トンネルを通じて共有されたコンピューター上のセッションは、Web上でのみ継続できます。

![GitHub Mobileでセッションを開き、iOSまたはAndroid用アプリをダウンロードするためのリンクが含まれるQRコードが表示された「Continue on Mobile」ダイアログのスクリーンショット。](images/1_150/continue-on-mobile-qr-code.webp)

### フォローアップが必要なセッションの特定（プレビュー）

**設定**: `setting(sessions.list.needsYou.enabled)`

エージェントは、質問プロンプトを使用する代わりに、「テストも更新しましょうか？」などのプレーンテキストの質問でターンを終了することがあります。これにより、セッションが完了したように見え、まだ応答が必要であるにもかかわらず気付かれないことがあります。

設定が有効になっている場合、Copilot決定モデルが完了したセッションの最後のメッセージをチェックし、応答が必要なものにフラグを立てます。[Inbox mode](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)が有効かどうかにかかわらず、セッションにはすべてのセッションリストのグループ化において入力待ちセッションと同じアイコンが表示されます。Inboxモードでは、フラグが立てられたセッションも他の完了したセッションの上に表示されます。

![エージェントがライトテーマとダークテーマのどちらを使用するかをプレーンテキストで尋ねてターンを終了したため、セッションリスト内でneeds-inputアイコンのフラグが付けられたセッションのスクリーンショット。](images/1_150/needs-you.webp)

セッションのホバーおよびスクリーンリーダーのラベルには、フラグが立てられた理由が説明されます。この機能は、Copilotアカウントとともにセッションタイトルと最後のエージェントメッセージを決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーでこれを制御できます。

### Inboxの優先順位（プレビュー）

**設定**: `setting(sessions.list.inboxPriorities.enabled)`, `setting(sessions.list.inboxPrioritiesHint.enabled)`

[Inboxモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)は、Agentsウィンドウのセッションを対応が必要なものごとにグループ化します。ただし、優先順位は人によって異なるため、InboxはCopilot決定モデルを使用して、ユーザー自身の優先順位に一致するセッションを引き上げることができます。

`setting(sessions.list.inboxPriorities.enabled)`を使用すると、`~/.copilot/inbox.md`で優先順位を記述できます。各見出しが優先順位であり、その下のテキストで優先順位が説明されます。優先順位に一致するセッションは、受信トレイ、作業中、保留中、確認済みのいずれの状態であっても、Inboxセクションの最初に表示されます。

Inboxの**...**メニューまたはコマンドパレットから**Edit Inbox Priorities**を実行して、コメント付きのサンプルを含むファイルを作成し、開きます。

![「Improve the inbox priority」という見出しと、エクスペリエンスを洗練させてさらに多くの機能を検討するための説明が含まれるinbox.mdのスクリーンショット。](images/1_150/inbox-markdown-2026120701.webp)

`setting(sessions.list.inboxPrioritiesHint.enabled)`がオンになっていてまだ優先順位を記述していない場合、Inboxには、優先順位の編集やヒントの非表示を行うためのキーボードアクセシブルなアクションを含むヒントが表示されます。

![「Edit Priorities」ボタンと非表示アクションが含まれる「Tell Inbox what matters to you」のヒントのスクリーンショット。](images/1_150/inbox-priorities-2026120701.webp)

セッションのホバーおよびスクリーンリーダーのラベルには、一致した優先順位の名前が記載されます。優先順位に一致しても、セッションのInboxカテゴリは変更されません。この機能は、Copilotアカウントとともにセッションタイトル、最後のエージェントメッセージ、および優先順位を決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーでこれを制御できます。

### Inboxセッションを高優先度としてマークする（実験的機能）

**設定**: `setting(sessions.list.inboxHighPriority.enabled)`

ピン留めしたりステータスを変更したりすることなく、重要なセッションが**Inbox**、**Working**、**Acknowledged**の間で移動する際により目立つように維持します。1つ以上のセッションのコンテキストメニューから**Mark as High Priority**を選択します。フラグが付けられたセッションは現在のセクションの最初に表示され、通常の並べ替え順序は各優先度階層内で引き続き適用されます。

行のフラグを選択するか、その上で`kbstyle(Enter)`または`kbstyle(Space)`を押すと、セッションを開かずにその優先度をクリアできます。スクリーンリーダーが高優先度の状態をアナウンスします。この機能はInboxモードでデフォルトで利用可能であり、`setting(sessions.list.inboxHighPriority.enabled)`で無効にできます。

<video src="images/1_150/inbox-high-priority.mp4" title="Video showing sessions being marked and unmarked as high priority in Inbox mode." autoplay loop controls muted></video>

### Inboxカテゴリタブ（実験的機能）

**設定**: `setting(sessions.list.inboxTabs.enabled)`

Inboxカテゴリの展開と折りたたみよりも切り替えを好む場合は、`setting(sessions.list.inboxTabs.enabled)`を有効にして、**Inbox**、**Working**、**On Hold**、**Acknowledged**をセッションリストの上部にタブとして表示します。サイドバーがラベルに対して狭すぎる場合、タブには代わりにカテゴリアイコンが表示されます。`kbst(Left)`および`kbst(Right)`矢印キーを使用してカテゴリを切り替え、`kbst(Tab)`でリスト内に移動します。ピン留めされたセッション、下書き、およびアーカイブされたセッションは、それぞれのセクションを維持します。

<video src="images/1_150/inbox-tabs-2026120701.mp4" title="Video showing Inbox category tabs in the Agents window." autoplay loop controls muted></video>

## エージェントサンドボックス

### Linuxエージェントホストでの不足しているサンドボックス依存関係の修復

Linuxエージェントホスト（リモートLinuxホスト、WSL、ローカルLinuxマシンなど）で[エージェントサンドボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)が有効な場合、Bubblewrap（`bwrap`）や`slirp4netns`などのシステム依存関係が必要です。従来、これらの依存関係のいずれかが不足している場合、インストールや設定を行うためにチャットを離れる必要がありました。

現在、チャット内のサンドボックス警告バナーには修復アクションが含まれています。**Repair**を選択すると、そのホスト上で不足しているものがチェックされ、修正手順が案内されます:

* 何かを実行する前に、不足しているパッケージと正確なコマンドを表示します。
* セッションのホスト上のターミナルでインストールを実行します。プロンプトが表示されたら`sudo`パスワードを入力できます。
* 特権のないユーザー名前空間などのシステムセキュリティ設定を変更する前に、個別の確認を求めます。
* インストールの完了時にサンドボックスを再チェックし、変更を有効にするためにエージェントホストの再起動を提案します。

<video src="images/1_150/sandbox-repair.mp4" title="Video showing the sandbox warning banner's Repair action installing missing Bubblewrap and slirp4netns packages on a remote Linux agent host, confirming a system security setting change, restarting the remote agent host, and retrying the command inside the sandbox." autoplay loop controls muted></video>

[サンドボックスの依存関係のインストール](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_install-missing-sandbox-dependencies)についての詳細をご覧ください。

### リモート環境用のサンドボックスプロファイル

[サンドボックスプロファイル](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandbox-profiles-for-remote-hosts)を使用すると、エージェントサンドボックス設定の再利用可能なセットを保存し、各リモートエージェントホストに異なるルールを割り当てることができます。サンドボックスプロファイルがデフォルトで有効になりました。

**Sandbox: Manage Sandbox Profiles**でサンドボックスプロファイルを作成および管理でき、Agentsウィンドウの**Manage Remote Environments**で各リモートエージェントホストに異なるルールを割り当てることができます。

プロファイルに行った変更はリモートホストに同期され、ローカルコピーとホストのコピーの間で競合が発生した場合は、**Manage Remote Environments**の**Sync**ボタンを使用してローカルバージョンでホストを明示的に更新できます。

## エディターエクスペリエンス

### マルチdiffエディターのカード

**設定**: `setting(multiDiffEditor.experimental.variant)`

例えばコミットのすべての変更を表示するときなど、マルチdiffエディターで各ファイルを独自のカードに表示してファイルごとに複数ファイルの変更を確認できます。以前のレイアウトに戻すには、`setting(multiDiffEditor.experimental.variant)`を`noCards`に設定します。

| 変更後 | 変更前 |
| --- | --- |
| ![枠線と角丸を持つ独自のカードにそれぞれ3つのファイルの変更が表示されているマルチdiffエディターのスクリーンショット。](images/1_150/multi-diff-editor-cards.webp) | ![ファイルヘッダーのみで区切られ、カードなしで同じ3つのファイルの変更が表示されている以前のマルチdiffエディターのスクリーンショット。](images/1_150/multi-diff-editor-no-cards.webp) |

### 新規の無題ファイル用のアクション

**設定**: `setting(workbench.editor.experimental.emptyEditorHintActions)`

新規の無題ファイル向けの再設計された空のエディターエクスペリエンスがデフォルトで有効になりました。1行目にインラインリンクを表示する代わりに、アクションのリストが表示されます。これにより、意図しないクリックをすることなくすぐにタイピングを開始できます。コードの生成、言語の選択、Markdownエディターなどの別のエディターでのファイルの再オープン、新しいチャットエディターの起動など、いくつかのアクションが利用可能です。

タイピングを開始するか**dismiss**を選択して現在のアディターのヒントを非表示にするか、**Don't Show Again**を選択して空のエディターのヒントを完全に無効にすることができます。

![タブバー、カーソル付きで上部にクリアに表示された1行目、および「Generate Code」、「Select a Language」、「Open in Markdown Editor」、「New Chat Editor」、そしてクリック可能な「dismiss」および「Don't Show Again」リンクを含むフッターを備えた中央揃えのアクションリストが表示された新しい空の無題エディターのスクリーンショット。](images/1_150/untitled-file-hint-actions.webp)

### カラーのモダンファイルアイコン

同じファイルおよびフォルダーの関連付けを維持したまま、モダンファイルアイコンに色を追加できるようになりました。**Preferences: File Icon Theme**を実行し、**VS Code Modern Color Icons**を選択します。

![左側にカラフルなモダンファイルアイコン、右側にモノクロのモダンファイルアイコンが表示された、同じエクスプローラーツリーの並びのスクリーンショット。](images/1_150/modern-icons-comparison.webp)

### 意味によるアイコンの検索

アイコンピッカーでエイリアス、タグ、カテゴリ、説明が検索されるようになったため、正確な名前を知らなくてもアイコンを見つけることができます。例えば、ターミナルの**Change Icon**ピッカーで`test`を検索すると、テスト関連のアイコンを見つけることができます。

![検索フィールドにtestが入力され、結果にテスト関連のアイコンが表示されているターミナルのChange Iconピッカーのスクリーンショット。](images/1_150/icon-search-test.webp)

### WindowsでのよりシャープなGPUレンダリング（実験的機能）

**設定**: `setting(editor.experimentalGpuAcceleration)`

[前回のリリースで導入した](https://code.visualstudio.com/updates/v1_149#_gpu-rendering-in-the-editor-experimental)実験的なGPUレンダラーにより、Windows上のDOMエディターのようにテキストがレンダリングされるようになりました:

* **ClearType**:ぼやけて見えたグレースケールアンチエイリアシングの代わりに、VS Codeの他の部分と同様に、テキストでLCD（サブピクセル）アンチエイリアシングが使用されます（[#351651](https://github.com/microsoft/vscode/issues/351651)）。
* **テキストのズレの解消**: 125%や175%などのディスプレイ倍率やズームレベルにおいて、文字がカーソルや選択範囲から離れてズレたり、互いに重なり合ったりしなくなりました（[#351715](https://github.com/microsoft/vscode/issues/351715)）。
* **より鮮明なエッジ**:テキストのベースライン、選択範囲、その他の背景がデバイスのピクセル単位に揃うため、端数のディスプレイ倍率や縮小時にもシャープに表示されます。

![Windows上のGPUレンダラーによって描画された同じコードの拡大比較:変更前（グレースケールアンチエイリアシング）、変更後（文字のエッジに色のフリンジが追加されるClearTypeアンチエイリアシング）。](images/1_150/gpu-cleartype-before-after.webp)

![Windows上のGPUレンダラーによって描画されたグレーのコメントのより近い比較:変更前（文字のすべてのピクセルがグレーの濃淡）、変更後（ClearTypeにより文字のエッジに色のフリンジがある）。](images/1_150/gpu-cleartype-before-after-zoomed.webp)

GPUレンダラーは、行番号やセル背景を含め、ノートブックセルでも動作するようになりました（[#351726](https://github.com/microsoft/vscode/issues/351726)）。

ClearTypeにはWebGPUが必要です。VS CodeがWebGL2にフォールバックした場合、テキストはグレースケールのままになります。

試すには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定します。[issueをファイルして](https://github.com/microsoft/vscode/issues)ご意見をお聞かせください。

## ソース管理

### SHA-256リポジトリのサポート

VS Codeで、[GitHubのパブリックプレビュー](https://github.blog/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/)で利用可能な、SHA-256オブジェクトID（64文字のコミットハッシュ）を使用するGitリポジトリがサポートされるようになりました。組み込みのGit統合およびエージェントワークフロー全体で、SHA-1リポジトリと同様にSHA-256リポジトリを操作できます。

## デバッグ

### チャットへのデバッグセッションコンテキストの追加

実行中のデバッグセッションまたは一時停止中のデバッガーアイテムをチャットビューのプロンプトに添付することで、エージェントと一緒にバグの診断と修正を行います。

エディターウィンドウのチャットビューで、**コンテキストの追加**（`+`）> **デバッグセッション**を選択して実行中または一時停止中のセッションを添付するか、**呼び出しスタック**内のセッションまたは**変数**もしくは**ウォッチ**内のアイテムを右クリックして**チャットに追加**を選択します。

完全なセッション添付では、リモートワークスペースやリモートエージェントホスト上を含め、セッション状態、呼び出しスタック、ブレークポイント、ウォッチ式、ロードされた変数、および最近の**デバッグコンソール**出力の時点のスナップショットがキャプチャされます。

<video src="images/1_150/debug-session-context-short-2026120701.mp4" title="Video showing debugging and fixing a runtime failure in the Chat view: reproducing the TypeError, attaching the paused debug session as context, adding a regression test and minimal fix, reviewing the diff, and verifying the fix with tests and the integrated browser." autoplay loop controls muted></video>

デバッグセッションを添付してもエージェントにライブのデバッガー制御権が与えられるわけではなく、送信前にセッションが終了した場合でもスナップショットは添付されたままになります。[チャットへのデバッグセッションコンテキストの追加](https://code.visualstudio.com/docs/chat/copilot-chat-context#_add-debug-session-context)についての詳細をご覧いただくか、[エージェントを使用したバグのデバッグと修正ガイド](https://code.visualstudio.com/docs/agents/guides/fix-a-bug-with-agents)に従ってください。

## 拡張機能のオーサリング

### `workspace.isAgentManaged`が正式版になりました

`workspace.isAgentManaged` APIが正式版となり、拡張機能で現在のワークスペースがエージェントによって管理されているかどうかを判別できるようになりました。現在これは、ワークスペースがAgents Windowにあることを意味します。

## 非推奨になった機能と設定

### このリリースでの新規の非推奨項目

なし

### 今後の非推奨予定

* [The Local harness is deprecated](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)ため、2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献:

* [@gdomingu (Gabe D)](https://github.com/gdomingu): GitHub settingsのcopilotUpgradeパスを更新します[PR #346089](https://github.com/microsoft/vscode/pull/346089)
* [@Orrison (Kevin Ullyott)](https://github.com/Orrison):受信トレイモード:カスタムスヌーズに日付と時刻のピッカーを使用します[PR #352032](https://github.com/microsoft/vscode/pull/352032)
* [@Project516 (project516)](https://github.com/Project516): fix:ポータブルIPCソケットの長いパスにXDG_RUNTIME_DIRを使用するように修正します[PR #351688](https://github.com/microsoft/vscode/pull/351688)

`node-pty`への貢献:

* [@AdzerKI (Konstantin Adzer)](https://github.com/AdzerKI): fix: close_rangeが利用できない場合に/proc/self/fdを走査するように修正します[PR #1012](https://github.com/microsoft/node-pty/pull/1012)

### issue追跡

issue追跡への貢献:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)


<!-- RELEASE_THANK_YOU_END -->
---

新しい機能の準備ができたらすぐに試してくださる皆様に深く感謝いたします。ここを頻繁にチェックして、新機能について確認してください。

>以前のバージョンのリリースノートを読むには、[code.visualstudio.com](https://code.visualstudio.com)の[Updates](https://code.visualstudio.com/updates)にアクセスしてください。

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

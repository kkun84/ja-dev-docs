---
Order: 160
TOCTitle: "1.150"
PageTitle: "Visual Studio Code 1.150"
MetaDescription: "Visual Studio Code 1.150の新機能"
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

今週のリリースでは、フォルダーやリポジトリをまたいだ作業に、別々のセッションが不要になりました。スマートフォンやブラウザーからの作業継続や、エージェントがバグの診断をサポートするために必要なランタイムコンテキストの提供が可能になっています。

* [マルチ根幹ワークスペース](#multi-root-workspace-support-experimental): 1つのAgentsウィンドウセッションで、複数のローカルフォルダーやGitリポジトリにわたって作業を行います（実験的機能）。

* [リモートセッション（実験的機能）](#model-routers-on-remote-agent-hosts-experimental):リモートエージェントホスト全体で、独自のモデルルーターやモデルAPIキーを使用します。

* [Webまたはモバイルで継続](#continue-sessions-on-the-web-or-on-your-phone-experimental):ブラウザーで進捗を確認したりエージェントの質問に答えたり、QRコードをスキャンしてGitHub Mobileでセッションを引き継いだりできます（実験的機能）。

* [デバッグセッションのコンテキスト](#add-debug-session-context-to-chat):デバッグセッションや一時停止中のデバッガーアイテムをチャットに添付することで、ランタイムの詳細を手動でコピーすることなく、エージェントによるバグ診断をサポートできます。

* [サンドボックスプロファイル](#sandbox-profiles-for-remote-environments):必要に応じて異なるルールを適用しながら、リモートエージェントホスト間でサンドボックス設定を再利用します。

* [SHA-256 Gitリポジトリ](#support-for-sha-256-repositories):ソース管理やエージェントのワークフローで、SHA-256のコミットハッシュを使用するリポジトリを扱います。

<br/>

12月15日に開催される[**GitHub Copilot Day**](http://aka.ms/githubcopilotday?referrer=vs-code-release-notes)のライブ配信に参加し、どこで作業していてもCopilotを活用する方法をご覧ください。開発者が実際のコーディングタスクをアイデアからマージまで進める様子を見たり、Copilot Fusionが各タスクに最適なモデルを選択する仕組みや、自動化によって反復作業を処理する方法を学びましょう。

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

### マルチ根幹ワークスペースのサポート（実験的機能）

**設定**: `setting(sessions.workspaces.enabled)`

タスクは複数のフォルダーやリポジトリにまたがることがよくあります。セッションへのフォルダーの動的な追加、または再利用可能なワークスペースの保存により、1つのAgentsウィンドウセッションで複数のローカルフォルダーやGitリポジトリにわたって作業できます。

* **複数フォルダーのセッション**:プロンプトを送信する前、または実行中のチャット中に**コンテキストの追加** > **フォルダー**からローカルフォルダーを追加できます。デフォルトフォルダー以外の追加したフォルダーはいつでも削除できます。この機能は設定を有効にしなくても動作します。
* **再利用可能なワークスペース**: **新規作成** > **新しいワークスペース**からカスタムアイコン、カラー、デフォルトフォルダーを持つ名前付きの`.code-workspace`ワークスペースを作成し、セッションリストでワークスペースごとにセッションをグループ化します。
* **リポジトリごとの変更とワークツリー**: **変更**タブでGitリポジトリごとに変更のフィルタリング、コミット、破棄を行ったり、**すべてのフォルダー用の新しいワークツリー**を選択してセッション内の各Gitリポジトリ用の別々のワークツリーを事前に作成したりできます。
* **エディターへの引き渡し**: **Agentsで開く**および**エディターで開く**を使用して、ローカルのマルチ根幹ワークスペースをエディターウィンドウとAgentsウィンドウの間で移動させます。

<video src="images/1_150/multi-root-workspace-2026120801.mp4" title="Video showing creating a reusable multi-root workspace in the Agents window, running a prompt across both repositories with New Worktree for All Folders, filtering per-repository changes in the Changes tab, and continuing both repositories in the Editor window." autoplay loop controls muted></video>

マルチ根幹ワークスペースセッションは、リモートホスト、Dev Containers、クラウドセッションではなく、コンピューター上のローカルセッションに適用されます。`AGENTS.md`や`.github/copilot-instructions.md`などのカスタムインストラクションは、ワークスペース内のデフォルトフォルダーからのみ読み込まれます。

[Agentsウィンドウでの複数フォルダーやワークスペースを跨いだ作業](https://code.visualstudio.com/docs/agents/run/agents-window#_work-across-multiple-folders-and-workspaces)についての詳細をご確認ください。

### VS Codeの再起動後もエージェントセッションを継続する

**Setting**: `setting(chat.agentHost.resumeSessionsAfterRestart)`

VS Codeをアップデートする前に、エージェントの完了を待つ必要がなくなりました。たとえばアップデートなどによりVS Codeが再起動した場合でも、アクティブだったローカルの[Copilotハーネス](https://code.visualstudio.com/docs/agents/run/agent-harnesses)セッションは、VS Codeが復帰すると自動的に継続されます。

ツールの確認や質問など、入力を待っている状態のセッションは自動的には継続されないため、VS Codeは再起動の前にそれらのセッションについて警告します。

VS Codeを終了した後もセッションを継続するには、`setting(chat.agentHost.resumeSessionsAfterRestart)`を`afterShutdown`に設定します。この動作を無効にするには`off`に設定してください。

### リモートエージェントホストで独自のモデルキーを使用する（実験的機能）

**Setting**: `setting(chat.agentHost.byokModels.directEndpoints.enabled)`

以前は、[独自のAPIキーで追加した](https://code.visualstudio.com/docs/agent-customization/model-providers#_bring-your-own-language-model-key)モデル（BYOK）は、[リモートエージェントホストセッション](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)では利用できませんでした。ローカルセッションの場合、すべてのリクエストはプロバイダーに届く前にVS Codeを経由していました。

`setting(chat.agentHost.byokModels.directEndpoints.enabled)`により、VS CodeはBYOKプロバイダーグループをローカルおよびリモートのエージェントホストと共有します。その後、エージェントホストはグループのAPIキーを使用して各プロバイダーのエンドポイントを直接呼び出します。APIキーの代わりにMicrosoftアカウントを使用するAzureプロバイダーも機能します。

BYOKモデルは、SSH、開発トンネル、WSLなどを介して接続するホストなど、リモートエージェントホスト上のセッションのモデルピッカーに表示されます。エージェントホストはキーをメモリ内にのみ保持します。リモートホストが受け取るのは、アクセス可能なパブリックHTTPSエンドポイントを持つモデルのみであるため、`localhost`上のOllamaなど、お使いのマシンやローカルネットワーク上のモデルはローカルセッションでのみ利用可能です。

この機能はまだ実験的段階です。ぜひお試しいただき、問題が発生した場合は[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### リモートエージェントホスト上のモデルルーター（実験的機能）

**Setting**: `setting(chat.copilot.modelRouter.enabled)`

以前は、[リモートエージェントホスト](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)上のセッションでは、お使いのコンピューター上にあるものではなく、リモートマシンに保存されている[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)のみが提供されていました。

VS Codeは、SSH、開発トンネル、WSLなどを介して直接接続するリモートエージェントホストと、お使いのコンピューター上のルーターを共有するようになりました。これらのホスト上のセッションでは、モデルピッカーの**ルーター**タブにルーターが表示されます。そこから**新しいルーター**を選択するか、ルーターの詳細を開いて**ルーターの編集**を選択することで、リモートセッションを離れることなくルーターを作成または変更できます。

ルーティングはリモートホスト上で実行されるため、ルートで使用できるのはそこで利用可能なモデルのみです。そのホストに接続するユーザーは、そこで共有されているルーター設定を読み取ることができます。GitHub環境として共有されたコンピューターはルーターを受信せず、代わりにそのコンピューターに保存されているルーターを提供します。

## Agent sessions

### Webまたはモバイルでセッションを継続する（実験的機能）

**Setting**: `setting(chat.agentHost.openOnWebAndMobile.enabled)`

開発マシンから離れているときでも、エージェントの進捗を確認したり質問に答えたりすることで、コード変更セッションを継続できます。QRコードをスキャンしてGitHub Mobileでセッションを継続するか、ブラウザーのAgentsウィンドウで開きます。

セッションを継続するには、コンテキストメニューまたは**その他のアクション**メニューから**次で継続** > **Web**または**モバイル**を選択します。最後の回答の下にある**Webで継続**または**モバイルで継続**を選択することもできます。

これは、クラウドセッション、GitHub環境として共有されているコンピューター上のセッション、およびローカルセッションで機能します。必要に応じて、VS CodeはコンピューターをGitHub環境として共有することを提案します。開発トンネルを介して共有されたコンピューター上のセッションは、Webでのみ継続できます。

![Screenshot showing the Continue on Mobile dialog with a QR code that opens the session in GitHub Mobile and links to download the app for iOS or Android.](images/1_150/continue-on-mobile-qr-code.webp)

### 対応が必要なセッションを特定する（プレビュー）

**Setting**: `setting(sessions.list.needsYou.enabled)`

エージェントは、質問プロンプトを使用する代わりに、「テストも更新する必要がありますか？」などのプレーンテキストの質問でターンを終了することがあります。これにより、セッションが完了したように見え、まだ返答が必要であるにもかかわらず気付かれないことがあります。

この設定を有効にすると、Copilotの決定モデルが完了したセッションの最後のメッセージをチェックし、返答が必要なものをフラグ付けします。[インボックスモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)が有効かどうかにかかわらず、セッションリストのすべてのグループ化において、セッションに入力待ちと同じアイコンが表示されます。インボックスモードでは、フラグが付けられたセッションは他の完了したセッションよりも上に表示されます。

![Screenshot showing a session flagged with the needs-input icon in the sessions list because the agent ended its turn by asking in plain text whether to use a light or dark theme.](images/1_150/needs-you.webp)

ホバーおよびスクリーンリーダーのラベルには、フラグが立てられている理由が説明されます。この機能は、Copilotアカウントとともにセッションタイトルと最後のエージェントメッセージを決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーでこれを制御できます。

### インボックスの優先度（プレビュー）

**Settings**: `setting(sessions.list.inboxPriorities.enabled)`, `setting(sessions.list.inboxPrioritiesHint.enabled)`

[インボックスモード](https://code.visualstudio.com/docs/agents/run/sessions/organize-sessions#_triage-sessions-with-inbox-mode)では、Agentsウィンドウのセッションが注意を要する事項ごとにグループ化されます。ただし、優先度は人によって異なるため、インボックスではCopilotの決定モデルを使用して、独自の優先度に一致するセッションを引き上げることができます。

`setting(sessions.list.inboxPriorities.enabled)`を使用すると、`~/.copilot/inbox.md`で優先度を説明できます。各見出しが優先度であり、その下のテキストで優先度が説明されます。優先度に一致するセッションは、インボックス、作業中、保留中、確認済みのいずれの状態であっても、インボックスセクションの最初に表示されます。

インボックスの**...**メニューまたはコマンドパレットから**インボックスの優先度を編集**を実行して、コメント付きのサンプルを含むファイルを作成して開きます。

![Screenshot showing inbox.md with an Improve the inbox priority heading and a description to polish the experience and consider more features.](images/1_150/inbox-markdown-2026120701.webp)

`setting(sessions.list.inboxPrioritiesHint.enabled)`がオンで優先度がまだ記述されていない場合、インボックスには、優先度を編集するためのキーボード操作可能なアクションやヒントを非表示にするアクションを含むヒントが表示されます。

![Screenshot showing the Tell Inbox what matters to you hint with an Edit Priorities button and a dismiss action.](images/1_150/inbox-priorities-2026120701.webp)

セッションのホバーおよびスクリーンリーダーのラベルには、一致した優先度の名前が表示されます。優先度に一致しても、セッションのインボックスカテゴリは変更されません。この機能は、セッションタイトル、最後のエージェントメッセージ、および優先度をCopilotアカウントとともに決定モデルに送信します。管理者は`ChatSessionsDecisionModels`ポリシーでこれを制御できます。

### インボックスセッションを高優先度としてマークする（実験的機能）

**Setting**: `setting(sessions.list.inboxHighPriority.enabled)`

ピン留めしたりステータスを変更したりすることなく、**インボックス**、**作業中**、**確認済み**の間を移動する重要なセッションを目立たせたままにします。1つ以上のセッションのコンテキストメニューから**高優先度としてマーク**を選択します。フラグが付けられたセッションは現在のセクションの最初に表示され、各優先度階層内では通常のソート順が引き続き適用されます。

行のフラグを選択するか、その行で`kbstyle(Enter)`または`kbstyle(Space)`を押すと、セッションを開かずにその優先度をクリアできます。スクリーンリーダーが高優先度の状態をアナウンスします。この機能はインボックスモードでデフォルトで利用可能であり、`setting(sessions.list.inboxHighPriority.enabled)`で無効にすることができます。

<video src="images/1_150/inbox-high-priority.mp4" title="Video showing sessions being marked and unmarked as high priority in Inbox mode." autoplay loop controls muted></video>

### インボックスカテゴリタブ（実験的機能）

**Setting**: `setting(sessions.list.inboxTabs.enabled)`

インボックスカテゴリを展開および折りたたむのではなく切り替える方が好ましい場合は、`setting(sessions.list.inboxTabs.enabled)`を有効にして、セッションリストの上に**インボックス**、**作業中**、**保留中**、**確認済み**をタブとして表示します。サイドバーがラベルに対して狭すぎる場合、タブには代わりにカテゴリアイコンが表示されます。`kbst(Left)`および`kbst(Right)`矢印キーを使用してカテゴリを切り替え、`kbst(Tab)`を使用してリストに移動します。ピン留めされたセッション、下書き、およびアーカイブされたセッションは、それぞれのセクションを維持します。

<video src="images/1_150/inbox-tabs-2026120701.mp4" title="Video showing Inbox category tabs in the Agents window." autoplay loop controls muted></video>

## Agent sandboxing

### Linuxエージェントホスト上の不足しているサンドボックス依存関係を修復する

Linuxエージェントホスト（リモートLinuxホスト、WSL、ローカルLinuxマシンなど）で[エージェントサンドバックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)が有効な場合、Bubblewrap（`bwrap`）や`slirp4netns`などのシステム依存関係が必要です。以前は、これらの依存関係のいずれかが不足している場合、チャットを離れてインストールまたは設定する必要がありました。

現在では、チャット内のサンドボックス警告バナーに修復アクションが含まれています。**修復**を選択すると、そのホストで何が不足しているかが確認され、修正手順が案内されます。

* 何かを実行する前に、不足しているパッケージと正確なコマンドを表示します。
* セッションのホスト上のターミナルでインストールを実行します。プロンプトが表示されたら`sudo`パスワードを入力できます。
* 特権のないユーザー名前空間などのシステムセキュリティ設定を変更する前に、別途確認を求めます。
* インストールの完了時にサンドボックスを再確認し、変更を有効にするためにエージェントホストの再起動を提案します。

<video src="images/1_150/sandbox-repair.mp4" title="Video showing the sandbox warning banner's Repair action installing missing Bubblewrap and slirp4netns packages on a remote Linux agent host, confirming a system security setting change, restarting the remote agent host, and retrying the command inside the sandbox." autoplay loop controls muted></video>

[サンドボックス依存関係のインストール](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_install-missing-sandbox-dependencies)についての詳細をご確認ください。

### リモート環境向けのサンドボックスプロファイル

[サンドボックスプロファイル](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandbox-profiles-for-remote-hosts)を使用すると、エージェントサンドボックス設定の再利用可能なセットを保存し、各リモートエージェントホストに異なるルールを割り当てることができます。サンドボックスプロファイルがデフォルトで有効になりました。

**Sandbox:管理Sandboxプロファイル**でサンドボックスプロファイルを作成および管理し、Agentsウィンドウの**リモート環境の管理**で各リモートエージェントホストに異なるルールを割り当てることができます。

プロファイルに行った変更はリモートホストに同期されます。ローカルコピーとホストのコピーの間で競合が発生した場合は、**リモート環境の管理**の**同期**ボタンを使用して、ローカルバージョンでホストを明示的に更新できます。

## Editor experience

### マルチdiffエディターのカード表示

**Setting**: `setting(multiDiffEditor.experimental.variant)`

コミットのすべての変更を表示するときなど、マルチdiffエディターでファイルごとに複数ファイルの変更を確認できます。マルチdiffエディターでは各ファイルが独自のカードに表示されます。以前のレイアウトに戻すには、`setting(multiDiffEditor.experimental.variant)`を`noCards`に設定します。

| 変更後 | 変更前 |
| --- | --- |
| ![Screenshot of the multi diff editor showing the changes of three files, each in its own card with a border and rounded corners.](images/1_150/multi-diff-editor-cards.webp) | ![Screenshot of the previous multi diff editor showing the changes of the same three files without cards, separated only by their file headers.](images/1_150/multi-diff-editor-no-cards.webp) |

### 新規の無題ファイルに対するアクション

**Setting**: `setting(workbench.editor.experimental.emptyEditorHintActions)`

新規の無題ファイル向けに再設計された空のエディターエクスペリエンスがデフォルトで有効になりました。1行目にインラインリンクを表示する代わりに、アクションのリストが表示されます。これにより、意図しないクリックをすることなくすぐにタイピングを開始できます。コードの生成、言語の選択、Markdownエディターなどの別エディターでのファイルの再オープン、新しいチャットエディターの起動など、いくつかのアクションを利用できます。

タイピングを開始するか、**非表示**を選択して現在のエディターのヒントを隠すことができます。「**今後表示しない**」を選択すると、空のエディターのヒントを完全にオフにすることもできます。

![Screenshot of a new empty untitled editor showing the tab bar, line 1 clear at the top with the cursor, and the centered action list below with Generate Code, Select a Language, Open in Markdown Editor, New Chat Editor, and the footer with clickable dismiss and Don't Show Again links.](images/1_150/untitled-file-hint-actions.webp)

### カラー表示のモダンなファイルアイコン

ファイルとフォルダーの関連付けを維持したまま、モダンなファイルアイコンに色を追加できるようになりました。**基本設定:ファイルアイコンのテーマ**を実行し、**VS Codeモダンカラーアイコン**を選択します。

![Screenshot showing the same Explorer tree side by side, with colorful Modern file icons on the left and monochrome Modern file icons on the right.](images/1_150/modern-icons-comparison.webp)

### 意味からアイコンを検索する

アイコンピッカーでエイリアス、タグ、カテゴリ、説明を検索できるようになり、正確な名前を知らなくてもアイコンを見つけられるようになりました。たとえば、ターミナルの**アイコンの変更**ピッカーで`test`を検索すると、テスト関連のアイコンが見つかります。

![Screenshot showing the terminal Change Icon picker with test in the search field and testing-related icons in the results.](images/1_150/icon-search-test.webp)

### WindowsでのシャープなGPUレンダリング（実験的機能）

**Setting**: `setting(editor.experimentalGpuAcceleration)`

[前回のリリースで導入した](https://code.visualstudio.com/updates/v1_149#_gpu-rendering-in-the-editor-experimental)実験的なGPUレンダラーが、Windows上のDOMエディターのようにテキストをレンダリングするようになりました。

* **ClearType**:ぼやけて見えていたグレースケールアンチエイリアスの代わりに、VS Codeの他の部分と同様にLCD（サブピクセル）アンチエイリア스を使用してテキストが表示されます（[#351651](https://github.com/microsoft/vscode/issues/351651)）。
* **テキストのずれの解消**: 125%や175%などのディスプレイ倍率やズームレベルにおいて、文字がカーソルや選択範囲からずれたり、互いに重なり合ったりしなくなりました（[#351715](https://github.com/microsoft/vscode/issues/351715)）。
* **より鮮明なエッジ**:テキストのベースライン、選択範囲、その他の背景がデバイスのピクセル単位に揃うため、小規模なディスプレイ倍率や縮小時にもシャープに表示されます。

![Zoomed-in comparison of the same code drawn by the GPU renderer on Windows: before, with grayscale antialiasing, and after, with ClearType antialiasing, which adds colored fringes to the edges of the letters.](images/1_150/gpu-cleartype-before-after.webp)

![Closer comparison of a gray comment drawn by the GPU renderer on Windows: before, every pixel of the letters is a shade of gray, and after, with ClearType, the edges of the letters have colored fringes.](images/1_150/gpu-cleartype-before-after-zoomed.webp)

GPUレンダラーは、行番号やセル背景を持つノートブックセルでも機能するようになりました（[#351726](https://github.com/microsoft/vscode/issues/351726)）。

ClearTypeにはWebGPUが必要です。VS CodeがWebGL2にフォールバックした場合、テキストはグレースケールのままになります。

試すには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定します。[issueを作成して](https://github.com/microsoft/vscode/issues)使用感をお知らせください。

## Source control

### SHA-256リポジトリのサポート

VS Codeが、[GitHubのパブリックプレビュー](https://github.blog/changelog/2026-12-03-sha-256-git-repositories-are-now-in-public-preview/)で利用可能なSHA-256オブジェクトID（64文字のコミットハッシュ）を使用するGitリポジトリをサポートするようになりました。SHA-1リポジトリと同様に、組み込みのGit統合およびエージェントワークフロー全体でSHA-256リポジトリを扱うことができます。

## Debugging

### デバッグセッションのコンテキストをチャットに追加する

実行中のデバッグセッションまたは一時停止中のデバッガーアイテムをチャットビューのプロンプトに添付することで、エージェントと一緒にバグの診断と修正を行います。

エディターウィンドウのチャットビューで**コンテキストの追加**（`+`）> **デバッグセッション**を選択して実行中または一時停止中のセッションを添付するか、**コールスタック**内のセッションや**変数**または**ウォッチ**内のアイテムを右クリックして**チャットに追加**を選択します。

セッション全体の添付により、リモートワークスペースやリモートエージェントホスト内を含め、セッション状態、コールスタック、ブレークポイント、ウォッチ式、ロードされた変数、最近の**デバッグコンソール**の出力のポイントインタイムスナップショットがキャプチャされます。

<video src="images/1_150/debug-session-context-short-2026120701.mp4" title="Video showing debugging and fixing a runtime failure in the Chat view: reproducing the TypeError, attaching the paused debug session as context, adding a regression test and minimal fix, reviewing the diff, and verifying the fix with tests and the integrated browser." autoplay loop controls muted></video>

デバッグセッションを添付してもエージェントにライブのデバッガー制御が与えられるわけではなく、送信前にセッションが終了した場合でもスナップショットは添付されたままになります。[チャットへのデバッグセッションコンテキストの追加](https://code.visualstudio.com/docs/chat/copilot-chat-context#_add-debug-session-context)についての詳細を確認するか、[エージェントを使用したデバッグとバグ修正のガイド](https://code.visualstudio.com/docs/agents/guides/fix-a-bug-with-agents)に従ってください。

## Extension authoring

### `workspace.isAgentManaged`の正式版リリース

`workspace.isAgentManaged` APIが正式版となり、拡張機能で現在のワークスペースがエージェントによって管理されているかどうかを判断できるようになりました。現在、これはワークスペースがAgents Windowにあることを意味します。

## 非推奨になった機能と設定

### このリリースで新しく非推奨になったもの

なし

### 今後非推奨になる予定のもの

* [The Local harnessは非推奨になります](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)。2027年2月に削除される予定です。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献:

* [@gdomingu (Gabe D)](https://github.com/gdomingu): GitHub設定のcopilotUpgradeパスを更新[PR #346089](https://github.com/microsoft/vscode/pull/346089)
* [@Orrison (Kevin Ullyott)](https://github.com/Orrison):受信トレイモード:カスタムスヌーズに日付と時刻のピッカーを使用[PR #352032](https://github.com/microsoft/vscode/pull/352032)
* [@Project516 (project516)](https://github.com/Project516): fix:長いポータブルIPCソケットパスにXDG_RUNTIME_DIRを使用[PR #351688](https://github.com/microsoft/vscode/pull/351688)

`node-pty`への貢献:

* [@AdzerKI (Konstantin Adzer)](https://github.com/AdzerKI): fix: close_rangeが利用できない場合に/proc/self/fdを走査[PR #1012](https://github.com/microsoft/node-pty/pull/1012)

### Issueのトラッキング

Issueトラッキングへの貢献:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)


<!-- RELEASE_THANK_YOU_END -->
---

新機能が準備でき次第すぐに試してくださる皆様に深く感謝いたします。ここを頻繁にチェックして、新機能についてご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

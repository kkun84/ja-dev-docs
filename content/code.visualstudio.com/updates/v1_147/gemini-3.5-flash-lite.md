---
Order: 157
TOCTitle: "1.147"
PageTitle: "Visual Studio Code 1.147"
MetaDescription: "Visual Studio Code 1.147の新機能を見る"
MetaSocialImage: 1_147/release-highlights.webp
Date: 2026-11-18
DownloadVersion: 1.147.0
Milestone: 1.147.0
ProductEdition: Stable
---
# Visual Studio Code 1.147

<!-- %IF IN_PRODUCT %
Follow us on [LinkedIn](https://www.linkedin.com/showcase/vs-code), [X](https://go.microsoft.com/fwlink/?LinkID=533687), [Bluesky](https://bsky.app/profile/vscode.dev), [Instagram](https://www.instagram.com/vscode) | [View online](https://code.visualstudio.com/updates)
%ENDIF % -->
<!-- %IF IN_WEB %
<p class="release-metadata"><span>Release date: November 18, 2026</span> <span class="release-channel">Stable</span></p>
%ENDIF % -->
<!-- %IF IN_PRODUCT %
_Release date: November 18, 2026_
%ENDIF % -->

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースハイライト

タスクがあるものの、すぐに送信する準備ができていませんか？今週のアップデートでは、リクエストを下書きとして保存したり、後で実行するようにスケジュールしたりできるようになりました。準備ができたら、モデルルーターにタスクを好みのモデルにマッチさせてもらいましょう。また、言葉で説明するよりも視覚的に示した方が簡単な結果については、チャートやモックアップを要求してください。

* [後で送信(実験的)](#send-later-for-chat-requests-experimental):ローカルエージェントのリクエストとフォローアップをAgentsウィンドウで後ほど実行するようにスケジュールします。

* [ブラウザー統合(プレビュー)](#browser-integration):エージェントにデフォルトのブラウザーを制御させ、リモートのHTMLファイルを自分のマシンにコピーすることなくプレビューします。

* [リクエストの下書き(実験的)](#save-and-resume-drafts-experimental):コンテキストや構成を含む未送信の複数のリクエストをAgentsウィンドウに保持し、準備ができたらすぐに送信できるようにします。

* [支援型権限のカスタマイズ](#more-context-for-assisted-permissions):どの操作を安全とみなし、どの操作に承認が必要かを権限レビュアーに伝えます。

* [ビジュアルチャットレスポンス](#html-previews-and-native-visuals-in-agent-responses): HTMLプレビューと実験的なネイティブビジュアルを使用して、レポート、モックアップ、チャートをAgentsウィンドウ内でインラインで確認します。

* [モデルルーター(実験的)](#decision-model-based-model-routers-experimental):モデルルーターを使用して、さまざまなタスクに好みのモデルから選択させます。

<!-- %IF HIGHLIGHTS_VIDEO %
<details class="release-highlights-video" open>
  <summary>Watch release highlights</summary>
  <video src="images/1_147/release-highlights.mp4" poster="images/1_147/release-highlights.webp" title="Video showing the highlights of VS Code 1.147." controls></video>
</details>
%ENDIF % -->
<br/>
Happy coding!
<!-- RELEASE_HIGHLIGHTS_END -->

<!-- %IF STABLE %
<p class="release-update-guidance">Already installed? Use <strong>Check for Updates</strong> in VS Code. For upcoming features, use the <a href="https://code.visualstudio.com/insiders">Insiders build</a>.</p>
%ENDIF % -->

<!-- TOC
<div class="toc-nav-layout">
  <nav id="toc-nav">
    <div>In this update</div>
    <ul>
      <li><a href="#release-highlights">Release highlights</a></li>
      <li><a href="#agent-sessions">Agent sessions</a></li>
      <li><a href="#agent-experience">Agent experience</a></li>
      <li><a href="#chat">Chat</a></li>
      <li><a href="#mcp">MCP</a></li>
      <li><a href="#browser-integration">Browser integration</a></li>
      <li><a href="#sandboxing">Sandboxing</a></li>
      <li><a href="#accessibility">Accessibility</a></li>
      <li><a href="#editor-experience">Editor Experience</a></li>
      <li><a href="#enterprise">Enterprise</a></li>
      <li><a href="#contributions-to-extensions">Contributions to extensions</a></li>
      <li><a href="#deprecated-features-and-settings">Deprecated features and settings</a></li>
      <li><a href="#thank-you">Thank you</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## エージェントセッション

### チャットリクエストを後で送信する機能(実験的)

**設定**: `setting(sessions.sendLater.enabled)` (Agentsウィンドウのみ)

しばらく時間が経ってからエージェントにリクエストを実行させたい場合があります。ビルドの完了後に確認したい場合や、朝になってからレビューのフォローアップを行いたい場合などです。「後で送信」機能を使用すると、チャットリクエストの送信を指定した時間まで延期できます。

チャットの送信ボタンにある**後で送信**メニューを使用して、チャットリクエストをスケジュールできます。

![事前設定された時刻が表示されている「後で送信」メニューを示すスクリーンショット。](images/1_147/send-later-menu.webp)

特定の日時を指定するには、**日時の選択**を選択し、カレンダーから日付、ドロップダウンから時刻を選択して、**スケジュール**を選択します。

![カレンダー、時刻のドロップダウン、および「スケジュール」ボタンがある「後で送信」の日時ピッカーを示すスクリーンショット。](images/1_147/send-later-date-time.webp)

リクエストがどこで待機するかは、どこでスケジュールしたかによって異なります。

* **新しいセッション**:セッションリストの**下書き**セクション。
* **既存のチャット**:そのチャットの**スケジュール済み**エリアに、送信予定時刻とともに表示されます。スケジュールされた時刻にエージェントがまだ忙しい場合、リクエストは割り込むのではなく、順番を待ちます。

![送信される日時がラベル付けされ、チャット内のスケジュールされたメッセージを示すスクリーンショット。](images/1_147/send-later-scheduled-message.webp)

または、チャットプロンプトで自然言語を使用して、リクエストのスケジュールをエージェントに依頼することもできます。例: `"Check the build in 10 minutes."`

エージェントは、現在のチャットに1回限りのテキストのみのリクエストをスケジュールし、いつ送信されるかを確認します。メニューからスケジュールした項目と同様に、リクエストはチャットの**スケジュール済み**エリアに表示されます。

![10分後にビルドを確認するというリクエストを確認しているエージェントを示すスクリーンショット。フォローアップがチャットの「スケジュール済み」エリアにリストされています。](images/1_147/send-later-ask-agent.webp)

スケジュールされた時刻にローカルエージェントホストが実行されている必要があります。スケジュール設定によってスリープ状態のコンピューターが起動することはありません。逃したリクエストは、ホストが再び利用可能になったときに処理されます。

スケジュールされたリクエストを管理する(編集、今すぐ送信、再スケジュール、またはキャンセルする)には、チャットやセッションリストでそれらにマウスオーバーしたときに表示されるオプションを使用します。保留中のリクエストがあるセッションを見つけるには、セッションリストの時計インジケーターを探すか、セッションフィルターメニューで**スケジュール済みのみ**を選択します。

リクエストのスケジュールの詳細については、[「後で送信」のドキュメント](https://code.visualstudio.com/docs/agents/run/agents-window#_send-a-request-later)を参照してください。

> **注**:スケジュールされたリクエストは、**このコンピューター**上のセッションでのみ機能し、自動化が有効になっている必要があります(`setting(chat.automations.enabled)`)。

### 下書きの保存と再開(実験的)

**設定**: `setting(sessions.drafts.enabled)`

以前は、新しいセッションの入力には、一度に1つの未送信リクエストしか保持されませんでした。下書き機能を使用すると、それぞれ独自のワークスペース、エージェント、および構成を持つ複数の未送信リクエストを並べて保持し、後でいつでもどれにでも戻ることができます。

コンテンツが含まれる新しいセッションから離れると、VS Codeはセッションリストの**下書き**セクションにそれを保存します。何も送信されず、エージェントセッションも開始されません。すぐに戻るには、通知で**下書きを開く**を選択します。

![2つの保存された下書きがあるセッションリストの「下書き」セクションを示すスクリーンショット。](images/1_147/sessions-drafts.webp)

各下書きには、テキスト、添付ファイル、インライン参照、ワークスペース、エージェント、モデル、その他の構成など、設定したすべてが保持されます。下書きはリロードや再起動後も保持されます。

下書きリストから、下書きのプレビュー、オープン、または削除を行うことができます。下書きを送信すると、リクエストが受理された後にのみ削除されるため、送信に失敗した場合でも作業が失われることはありません。

設定をオフにすると「下書き」セクションは非表示になりますが、保存された下書きは保持されます。

### リモート環境をGitHub Environmentsとして共有する

リモートをGitHub Environmentとして共有すると、GitHubアカウントを使用して、別のデバイスやサポートされているCopilotアプリからそのエージェントセッションを引き継ぐことができます。

接続されたSSHホスト、WSLディストリビューション、またはDev Tunnelを共有するには、AgentsウィンドウでRemote Environmentsエディターを開き、リモートの行にある**GitHub Environmentとして共有** (GitHubアイコン)を選択します。

共有されたリモートはグループ内に留まり、名前の後にGitHubアイコンが表示されます。共有を停止するには、もう一度アクションを選択します。

![接続されたSSHホストに対する「Build ServerをGitHub Environmentとして共有」アクションと、すでに共有されているDev Tunnelが表示されているRemote Environmentsエディターを示すスクリーンショット。](images/1_147/remote-environments-share-github-environment.webp)

[リモートエージェントセッション](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)の詳細を確認してください。

### Dev Containerのリビルド後もチャットセッションを維持する(実験的)

**設定**: `setting(dev.containers.stateVolume.enabled)`、`setting(chat.agentHost.devContainer.stateVolume.enabled)`

以前はDev Containerをリビルドすると、その内部に保存されていたCopilotチャットセッションが削除されていました。これらの設定を有効にすると、VS Codeは新しいDev Containerのユーザーおよびエージェントの状態をDockerボリュームに保存し、リビルド後もチャットセッションを保持します。

> **重要**:ボリュームがコンテナに割り当てられるのは、設定を有効にして作成された場合のみです。セッションを保持し続けるには、一度リビルドしてください。

### 受信トレイモードの改善(実験的)

**設定**: `setting(sessions.list.inboxEnabled)`

受信トレイモードは、Agentsウィンドウのセッションを注意が必要な事項ごとにグループ化します。セッションリストの**グループ化>受信トレイモード**を使用して、いつでも受信トレイモードに切り替えることができます。`setting(sessions.list.inboxEnabled)`設定により、これがデフォルトのグループ化になります。

今回のリリースでは、フィードバックに基づいて受信トレイモードの有用性と管理性が向上しています:

* **対応済みのセッションを確認済みとしてマークする**

    セッションに注意は必要ないが完了していない場合は、確認済みとしてマーク(目アイコン)できます。セッションを確認済みとしてマークすると、受信トレイから移動して**確認済み**セッションセクションに入ります。セッションは、既読、完了、アーカイブ済み、またはクローズ済みとしてはマークされません。

    セッションに新しいアクティビティがあると、受信トレイに戻ります。選択した複数のセッションを一度に確認済みとしてマークできます。

* **1つのワークスペースまたは環境に集中する**

    セッションリストの上部にあるワークスペースおよび環境ピッカーを使用して、今すぐ確認する必要のあるセッションのみを表示します。このフィルターは、ピン留めされたセッションやアーカイブされたセッションを含むすべてのセクションに適用され、リロード後も記憶されます。

    ![ピン留めおよび受信トレイセクションの上にワークスペースおよび環境ピッカーが表示された受信トレイモードを示すスクリーンショット。](images/1_147/sessions-inbox-scope.webp)

## エージェントエクスペリエンス

### 決定モデルベースのモデルルーター(実験的)

**設定**: `chat.copilot.modelRouter.enabled`

モデルルーターを使用すると、どのような種類の作業にどのモデルを使用したいかを記述できます。決定モデルである`gpt-6-luna-decisions`が、リクエストを用途のいずれかにマッチさせ、VS Codeはそのルートのモデルでチャットを実行します。ルーターは`~/.agents/model-routers/`内にあるYAMLファイルであり、[Copilot harness](https://code.visualstudio.com/docs/agents/run/agent-harnesses#_copilot)セッションのモデルピッカーに表示されます。

モデルルーターは初期段階にあり、皆様からのフィードバックが今後の改善に役立ちます。[issueを作成](https://github.com/microsoft/vscode/issues)して、何が機能し、何が機能しないかをお知らせください。

```yaml
version: 1
description: Opus to build, GPT-6 Luna for quick questions.
routes:
  - model: opus
    when: Building or changing code over many steps, such as a feature, a bug fix, or a refactor.
  - model: gpt-6-luna
    when: Quick answers and small chores, such as where something is or what a setting does.
```

モデルルーターを試すには、ユーザーの[`settings.json`](https://code.visualstudio.com/docs/configure/settings#_settings-json-file)ファイルに`"chat.copilot.modelRouter.enabled": true`を追加します。

ルーターを作成するには、Copilot harnessチャットで`/model-router`と入力し、リクエストのルーティング方法を記述します。その後、モデルピッカーでルーターを選択します。

### モデル比較の改善(プレビュー)

[モデル比較](https://code.visualstudio.com/docs/agents/run/compare-models)を使用すると、Agentsウィンドウで複数のモデルにわたって同じプロンプトを実行できるため、結果を確認、評価、および統合できます。今回のリリースにより、比較の検出と理解がより簡単になりました:

* **比較がチャットに残る**: [エージェントに比較の実行を依頼する](https://code.visualstudio.com/docs/agents/run/compare-models#_ask-an-agent-to-run-a-comparison)と、セッションリストのそのチャットの下に表示されます。エージェントのレスポンスには、結果に直接移動するための**比較を開く**アクションが含まれています。

* **比較の設定方法を確認する**:セッションリスト内の比較にマウスオーバーすると、リポジトリ、分離、ベースブランチ、各試行のモデルと労力レベル、ジャッジ、シンセサイザーなどの元の設定を確認できます。各試行を開いて確認する必要はもうありません。

    ![セッションリスト内の比較にマウスオーバーしたときの「元の比較設定」を示すスクリーンショット。リポジトリ、分離、ベースブランチ、4つの試行、ジャッジ、シンセサイザーがリストされています。](images/1_147/compare-models-settings-hover.webp)

### エージェントレスポンスにおけるHTMLプレビューとネイティブビジュアル

**設定**: `setting(chat.htmlPreview.enabled)`、`setting(chat.nativeComponents.enabled)` (Agentsウィンドウのみ)

アプローチの比較、モックアップ、変更前後のビルド時間など、エージェントのレスポンスによっては、テキストよりもビジュアルやチャートとして確認した方がわかりやすい場合があります。[Agentsウィンドウ](https://code.visualstudio.com/docs/agents/run/agents-window)では、エージェントはレスポンス内にインラインでこれらを表示する方法として2つの方法を提供します。それぞれに独自の設定があり、デフォルトではオフになっています。

* **HTMLプレビュー**:レポート、図、モックアップなどの自由形式のレイアウト用です。プレビューには、HTML、CSS、テーブル、インラインSVG、および展開可能なセクションが表示されます。スクリプト、フォーム、外部リンク、および外部リソースはサポートされていません。`setting(chat.htmlPreview.enabled)`を有効にし、リクエスト内で組み込みの`/html-preview` [スキル](https://code.visualstudio.com/docs/agent-customization/agent-skills)を使用します(例: `/html-preview compare the two caching approaches`)。

* **ネイティブビジュアル(実験的)**:主要な数値や比較などのデータ用です。ハイコントラストテーマを含むテーマに一致するように、VS Codeが独自にレンダリングする指標、バッジ、テーブル、棒グラフ、および展開可能な詳細をエージェントが表示できます。`setting(chat.nativeComponents.enabled)`を有効にし、リクエスト内で組み込みの`/vscode-ui`スキルを使用します(例: `/vscode-ui compare the full and incremental build times`)。

<video src="images/1_147/html-preview-native-visuals.mp4" title="Video showing agent responses in the Agents window: an inline HTML preview with three mockups, native visuals with metrics, a bar chart, and a table, and an HTML preview of a chart with hover details." autoplay loop controls muted></video>

どちらもタイトルバーや常時表示ボタンなしで、レスポンスの一部として表示されます。プレジュアルまたはビジュアルを右クリックし、**ソースの表示**を選択してマークアップを確認します。HTMLプレビューの場合は、**プレビューを開く**を選択して大きく表示したり、**HTMLを保存**を選択して自己完結型のHTMLファイルをエクスポートしたりすることもできます。

### 自動化

自動化を使用すると、特定のトリガーや条件に基づいて自動的に実行されるタスクを定義できます。Agentsウィンドウの「自動化」ビューから自動化を作成、管理、および監視できます。今回のリリースでは、自動化の実行に対するガイド付きセットアップ、終了日、およびフィルターが追加されました:

* **エージェントによるガイド付き自動化の作成**

    エージェントを使用した自動化の作成が、よりガイド付きのエクスペリエンスになりました。エージェントは、成功した結果がどのようなものかを定義し、自動化がいつ実行されるかを決定し、実行場所を選択するのを支援します。開始するには、エージェントに自動化の作成を依頼します。また、「自動化」ビューで**エージェントで作成**を選択してチャットで続行することもできます。

    すべて自分で設定したい場合は、**エージェントで作成**の横にあるドロップダウンを開き、**手動で作成**を選択します。

* **自動化の終了日を設定する**

    自動化は、指定された期間の経過後に自動的に停止できます。エージェントを使用して自動化を作成するときに終了日を設定するか、手動構成フォームの**高度な設定**の下にある**日**、**週**、または**月**を選択します。既存の終了日を削除するには**なし**を選択します。

* **セッションリストでの自動化実行のフィルター**

    自動化の実行は、デフォルトではセッションリストから非表示になります。Agentsウィンドウおよびエディターのチャットセッションリストでこれらを含めるまたは除外するには、**自動化**フィルターを使用します。

### 支援型権限のコンテキストの追加

**設定**: `setting(chat.permissions.assisted.instructions)`

[支援型権限](https://code.visualstudio.com/docs/agents/run/approvals#_permission-levels)を使用すると、LLMレビュアーがCopilot harnessセッション内の各ツール呼び出しを評価し、低リスクの呼び出しを自動的に承認します。以前は、レビュアーはデフォルトのガイダンスのみに依存していたため、自分の作業において何が安全で何がリスクとみなされるかを考慮できませんでした。

`setting(chat.permissions.assisted.instructions)`を使用して、LLMレビュアーに独自の指示を与えます。例:

```text
Always ask before installing packages or pushing to a remote.
Running tests and read-only Git commands doesn't need my approval.
```

あなたの指示は、レビュアーのデフォルトのガイダンスよりも優先されます。設定への変更は、すでに開いているセッションに適用されます。権限ルール、組織ポリシー、またはサンドボックスを上書きすることはできず、エージェントにも送信されません。

また、レビュアーは作業を依頼した人物も考慮します:

* **自動化およびその他のエージェント**: [自動化](https://code.visualstudio.com/docs/agents/run/automations)が開始したリクエストや、別のエージェントが送信したリクエストは、ユーザーが記述したものとしては扱われなくなりました。これらのセッションでは、以前は承認を求められなかったツール呼び出しで承認が求められる場合があります。

* **あなたの回答**:エージェントの質問や計画レビューに対するあなたの回答(辞退した場合を含みます)が考慮されます。あなたの回答に記述されているその後の作業を承認がカバーすることができ、以前に承認されたアクションを拒否によってブロックすることができます。

### エディターの周囲に詳細パネルを配置する(実験的)

**設定**: `setting(sessions.experimental.detailsPosition)`、`setting(sessions.experimental.floatingDetails)` (Agentsウィンドウのみ)

Agentsウィンドウでは、ファイル、変更、およびその他の詳細ビューをエディターの周囲に配置して、利用可能なスペースをより有効に活用できます。**表示>外観>詳細の位置**を開き、**左**、**右**、**エディターの上**、**エディターの下**、または**フローティング**を選択します。デフォルトは**右**です。

フローティングの詳細表示は、スペースを予約する代わりにエディターの上にオーバーレイ表示されます。ウィジェットにマウスオーバーまたはフォーカスしてコンテンツをプレビューし、ピンコントロールを選択して開いたままにします。ドラッグしてサイズを変更することもできます。

<video src="images/1_147/details-position.mp4" title="Video showing floating and docked Details views in the Agents window." autoplay loop controls muted></video>

### 拡張機能情報の表示

「カスタマイズ」の「拡張機能」セクションには、エディターウインドウの「拡張機能」ビューにあるのと同様に、インストールされている各拡張機能に関する詳細情報(バージョン、パブリッシャー、利用可能なコマンドなど)が表示されます。

![「カスタマイズ」の「拡張機能」セクションにあるGitHub Pull Requests拡張機能のスクリーンショット。](images/1_147/customizations-extensions.webp)

## チャット

### 他のアプリのスクリーンショットを添付する(実験的)

**設定**: `setting(chat.appWindowScreenshots.enabled)`

別のアプリケーションで実行されている場合でも、構築しているアプリのビューをエージェントに提供します。**コンテキストの追加** > **アプリウィンドウのスクリーンショット**を選択し、ブラウザーやシミュレーターなどのウィンドウを選択します。

また、別のアプリが最前面にあるときに<span class="dynamic-keybinding" data-command="workbench.action.chat.attachAppWindowScreenshot" data-osx="⌃⌘S" data-win="Ctrl+Shift+Alt+S" data-linux="Ctrl+Shift+Alt+S"><span class="keybinding">⌃⌘S</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+Alt+S</span>)</span>を押して、そのウィンドウをキャプチャし、チャットに添付することもできます。VS Codeからは、離れたばかりのアプリウィンドウがショートカットによってキャプチャされます。送信前に画像にマークアップを追加できます。

<video src="images/1_147/app-screenshots-demo.mp4" title="Video showing screenshots from other apps being added to chat." autoplay loop controls muted></video>

### チャットでの画像のキャプチャとマークアップ

チャット入力内の任意の画像添付ファイルで**マークアップ**を選択して、送信前に切り抜き、矢印や図形の描画、またはテキストの追加を行います。これは、スクリーンショット、貼り付けられた画像、およびファイルから添付された画像で機能するため、レイアウトの問題を指摘したり、変更したい部分をハイライトしたりできます。

### インラインチャット添付ファイルピル(実験的)

**設定**: `setting(chat.inlineAttachments.enabled)`

[インラインチャット添付ファイル](https://code.visualstudio.com/updates/v1_145#_inline-chat-attachments-experimental)は、ファイル、画像、その他のコンテキストをプロンプト内に追加した位置にピルとして表示するため、参照が属する指示のすぐ隣に残ります。最近のアップデートにより、チャット入力および送信済みリクエストにおいてピルの利便性が向上しました:

* **GitHub参照のプレビューとオープン**: GitHubのissueまたはpull requestのピルにマウスオーバーまたはフォーカスして、そのタイトル、ステータス、説明を表示します。ピルを選択してissueまたはpull requestを開きます。ピルを選択しても何も起こらなかった送信済みリクエストにおいても、インライン添付ファイルが無効な場合にこれが機能するようになりました。

* **ドラッグによるピルの並べ替え**:コンテキストを一度削除して再度添付するのではなく、同じチャット入力内でピルを新しい位置にドラッグします。

* **よりわかりやすくなった送信済みリクエスト**:送信済みリクエストでは、インラインピルに加えて、添付画像がテキストの上にサムネイルとして表示されます。ピルとスラッシュコマンドが周囲のテキストと揃います。画像およびGitHubのピルは、ウィンドウをリロードした後、プレーンリンクとして表示されるのではなく復元されます。

![チャット入力のプロンプトテキストとインラインで、それぞれが属する指示の隣に配置された1つの画像ピルと2つのファイルピルを示すスクリーンショット。](images/1_147/chat-inline-attachments.webp)

インライン添付ファイルは、Insidersではデフォルトで有効になり、Stableではデフォルトで無効になります。

## MCP

### MCPによるスキル

[MCPによるスキル](https://github.com/modelcontextprotocol/ext-skills) (SEP-2640)がデフォルトで有効になり、MCPサーバーがモデルに自動的にスキルを提供できるようになりました。

スキルを提供するMCPサーバーに初めて接続するとき、モデルコンテキストへのそれらの許可を求められます。その後、モデルはこれらのスキルと対話できるようになり、Agent Customizationsエディターの**スキル**タブでそれらを確認できます。

`setting(chat.agentHost.mcpSkills.enabled)`設定を無効にすることで、MCPによるスキルをオプトアウトできます。

## ブラウザー統合

### エージェントにブラウザーを使用させる(プレビュー)

**設定**: `setting(chat.agentHost.browserUse.enabled)`

Browser Useにより、エージェントがデフォルトのブラウザー(Google ChromeまたはMicrosoft Edge)と直接対話できるようになります。これは、VS Codeの統合ブラウザーを補完するものであり、例えばエージェントが既存の認証済みセッションを再利用したり、VS Code外のWebページと対話したりできるようにします。

Browser Useを使用するには、[GitHub Copilotブラウザー拡張機能](https://chromewebstore.google.com/detail/github-copilot/hblomdgalaelcilcdepgohfcogjiijhe)、自分のマシーン上で実行される[Copilot harness](https://code.visualstudio.com/docs/agents/run/agent-harnesses)セッション、および`PATH`上のNode.js 22以降が必要です。

Browser Useを使い始めるには:

1. `setting(chat.agentHost.browserUse.enabled)`設定を有効にして、VS Codeを再起動します。
1. ローカルのCopilotセッションを開き、`/plugin enable browser-use`と入力してbrowser-useプラグインを有効にします。
1. Copilotにブラウザータスクを実行するように依頼します。例: `Open my app at localhost:3000, check the navigation, and capture a screenshot.`
1. プロンプトが表示されたらサイトアクセスを承認し、サインインや機密性の高い手順は自分で行います。
1. 問題が発生した場合は、`/browser-use:doctor`を実行してそのガイダンスに従い、設定を確認します。

### 統合ブラウザーでのリモートHTMLファイルのプレビュー(プレビュー)

**Setting**: `setting(workbench.browser.enableRemoteProxy)`

You can now open HTML files from a remote workspace, such as SSH, WSL, or a Dev Container, in the [integrated browser](https://code.visualstudio.com/docs/debugtest/integrated-browser), just like [local HTML files](https://code.visualstudio.com/updates/v1_134#_open-html-files-in-the-integrated-browser-by-default). In the Explorer, right-click an HTML file and select **Open in Integrated Browser**. The page keeps its `file://` address, and the file and the resources it references, such as scripts, styles, images, and fonts, load from the remote workspace. Remote files only load from folders you trust.

これは、[リモートエージェントホスト](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)上のセッション用Agentsウィンドウでも機能するため、あなたとエージェントは、エージェントが作成したページを自分のマシーンにコピーすることなくプレビューできます。

試してみるには`setting(workbench.browser.enableRemoteProxy)`を有効にし、遭遇した問題は[VS Codeリポジトリ](https://github.com/microsoft/vscode/issues)に報告してください。

### 統合ブラウザーでの非localhostリンクを開く

**Setting**: `setting(workbench.externalUriOpeners)`

Localhostリンクは、`setting(workbench.browser.openLocalhostLinks)`により以前から統合ブラウザーで開くことができました。統合ブラウザーが`setting(workbench.externalUriOpeners)`設定のオープナーとしてリストされるようになったため、デフォルトのブラウザーを使用する代わりに、他のリンクに対しても統合ブラウザーを選択できるようになりました。例えば、会社のサイトへのリンクを統合ブラウザーで開くには:

```json
"workbench.externalUriOpeners": {
  "*.contoso.com": "workbench.integratedBrowser"
}
```

代わりに`*`をパターンとして使用して、そこですべてのリンクを開きます。

### 統合ブラウザーでの暗転のオフ

**Setting**: `setting(workbench.browser.dimOnOverlay)`

タブのホバーやツールチップなど、何かが統合ブラウザーに重なると、ページが一時停止して暗くなります。ホバーが表示されたり消えたりすると、ページが繰り返し暗くなったり元に戻ったりするため、ちらつきのように見え、それを敏感に感じるユーザーにとっては不快になる可能性があります。

一時停止中のページを暗くしないように、`setting(workbench.browser.dimOnOverlay)`を無効にできるようになりました。通知によりページは引き続き暗くなります。

## サンドボックス化

### サンドボックス内での更新された権限による再試行

ファイルやフォルダーにアクセスできないためにターミナルコマンドが失敗した場合、セッション、ワークスペース、またはユーザーレベルでアクセスを付与できます。[サンドボックスバイパス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_control-approval-and-fallback-behavior)を有効にすると、Copilotは外部での実行を求める代わりにその権限を使用してサンドボックス内でコマンドを再試行できます。

<video src="images/1_147/sandboxing.mp4" title="Video showing file access approval and a command retry inside the sandbox." autoplay loop controls muted></video>

承認ドロップダウンを使用して、権限を適用する場所を選択します:

* **Allow for This Session** (デフォルト):再開後も含め、このセッション内のすべてのチャットに適用されます。
* **Allow for This Workspace** (利用可能な場合):同じエージェントホスト上の同じワークスペースフォルダーを持つセッションに適用されます。ホストはワークスペース設定を変更せずに権限を保存します。
* **Allow for This User**:ユーザー設定に権限を保存し、セッションやワークスペースを超えて適用されます。

コマンドはサンドボックス内で再試行されます。これらのオプションのいずれも、外部での実行権限を付与するものではありません。

## アクセシビリティ

### より明確なフォーカスとセッションの注目

ハイコントラストテーマでは、Agentsウィンドウのコントロールに、ポインターホバー時は破線の輪郭線が、キーボードフォーカス時およびオープンまたは展開状態時は実線の輪郭線が使用されるようになりました。これにより、ナビゲーション時のフォーカスを追跡しやすくなります。

入力が必要なセッションも見つけやすくなっています。ライトテーマではより明確なオレンジ色のインジケーターが使用され、ハイコントラストテーマではセッション行の左端にマーカーが表示されます。色をカスタマイズするには、`setting(workbench.colorCustomizations)`内で`agentSessionNeedsInput.foreground`を使用します。

![ハイコントラストのダークテーマおよびライトテーマのセッション行における要入力マーカーを示すスクリーンショット。](images/1_147/session-needs-input-high-contrast.webp)

## エディターエクスペリエンス

### パネルの角と間隔のカスタマイズ

**Setting**: `setting(workbench.sizeCustomizations)`

モダンUIが有効なエディターウィンドウおよびAgentsウィンドウで、パネルの角と間隔をカスタマイズします。角の半径を0から8までの整数ピクセルで設定し、間隔を0から16で設定します。例えば、パネルの角を四角にしたり、パネル間にスペースを追加したり、エージェントチャットパネルに独自の角を持たせたりすることができます:

```json
{
  "workbench.sizeCustomizations": {
    "panels.cornerRadius": 0,
    "panels.spacing": 12,
    "agentsWindow.chatPanels.cornerRadius": 4
  }
}
```

<video src="images/1_147/size-customizations.mp4" title="Video showing size customizations in the Editor window." autoplay loop controls muted></video>

コンパクトなレイアウトは隙間なく維持され、この設定によってコントロール、個々のタブ、またはネイティブのウィンドウの角が変更されることはありません。

### 接続されたパネルタブ(実験的)

モダンUIが有効な場合、接続されたタブスタイルがエディタータブから水平パネルおよびサイドバータブへと拡張されます。アクティビティバーが上部または下部にある場合を含め、選択されたビューはそのコンテンツに視覚的に接続されます。`setting(workbench.experimental.modernUIEditorTabStyle)`で`connected` (デフォルト)または`pill`を選択します。デフォルトの垂直アクティビティバーは変更されません。

![エディタータブから水平パネルおよびサイドバータブへと拡張される接続されたタブを示すスクリーンショット。](images/1_147/connected-panel-tabs.webp)

### Markdownテーブルのセルごとの編集

ソースでMarkdownテーブルを編集することは、パイプや区切り行を手動で維持することを意味します。Markdownエディターでは、編集中もテーブルがレンダリングされた状態が維持され、一度に1つのセルを編集できます。

![編集時にボールド構文を表示するセルにカーソルがある、Markdownエディター内のMarkdownテーブルのスクリーンショット。](images/1_147/markdown-editor-table-editing.webp)

### Markdownエディターでの折りたたみ可能なdetailsセクション

長いドキュメントでは、オプションのコンテンツが`<details>`セクションに非表示にされていることがよくあります。Markdownエディターは、GitHubと同様に`<details>`および`<summary>`を折りたたみ可能なセクションとしてレンダリングするようになりました。`open`属性を持つセクションは展開された状態で始まり、他のセクションは折りたたまれた状態で始まります。

![ソースタグとピンを持つ展開されたdetailsセクションと、その下の折りたたまれたセクションを示すMarkdownエディターのスクリーンショット。](images/1_147/markdown-editor-details-sections.webp)

## エンタープライズ

### 管理された設定と並行したClaudeおよびCodexの許可

以前は、Copilotの[エンタープライズ管理設定](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)があると、それらの設定が強制されないため、ClaudeおよびCodexの[harnesses](https://code.visualstudio.com/docs/agents/run/agent-harnesses)がすべて無効になっていました。組織はCopilotを管理しつつ、開発者にClaudeまたはCodexを提供することができませんでした。

管理者は、`vscode.allowedHarnesses`にこれらのharnessをリストすることで、一方または両方を許可できるようになりました:

```json
{
  "permissions": {
    "disableBypassPermissionsMode": "disable"
  },
  "vscode": {
    "allowedHarnesses": ["claude", "codex"]
  }
}
```

![allowedHarnessesにclaudeとcodexがリストされている管理設定ファイルと、CopilotおよびLocalの下にClaudeとCodexを提供するharnessピッカーの隣を示すスクリーンショット。](images/1_147/allowed-harnesses.webp)

* このリストは名前が挙げられたharnessを許可し、他のものをブロックするため、空のリストは両方をブロックします。設定がない場合、以前と同様に管理設定によって両方のharnessが無効になります。
* 有効なエントリは、小文字の`claude`および`codex`です。その他のエントリは無視されます。
* harnessを許可しても、この制限が解除されるだけです。`vscode.temporaryAllowLocalHarness: false`などの他のコントロールは引き続き適用されます。
* ファイルベースまたはMDM管理の設定で設定します。サーバー管理の設定ではまだサポートされていません。

> **注:** harnessを許可しても、管理設定が強制されるわけではありません。ClaudeおよびCodexセッションは、Copilotの管理された権限、サンドボックス、MCP、およびプラグインコントロールなしで実行されます。

### 管理されたシェル権限ルールにおける正規表現

以前は、管理されたシェル権限ルールは正確なテキストまたは`*`ワイルドカードのみに一致していたため、単一のルールで代替や単語の境界をカバーできませんでした。Copilot harnessセッションでは、[エンタープライズ管理設定](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)内の`Shell(...)`、`Bash(...)`、および`PowerShell(...)`ルールは、`permissions.deny`、`permissions.ask`、および`permissions.allow`内で`/pattern/flags`として記述されたJavaScript正規表現を受け入れます。

例えば、`git push`または`git pull`で始まるコマンドの承認を要求します:

```json
{
  "permissions": {
    "ask": ["Shell(/^git\\s+(push|pull)\\b/)"]
  }
}
```

## 拡張機能への貢献

### GitHub Pull Requests

プルリクエストやissueの作業、作成、管理を可能にする[GitHub Pull Requests](https://marketplace.visualstudio.com/items?itemName=GitHub.vscode-pull-request-github)拡張機能の進捗がさらに進みました。新機能には以下が含まれます:

* 初回コントリビューターによるプルリクエストなど、GitHub Actionsワークフローがメンテナーの承認を待っている場合、プルリクエスト概要のチェックセクションに**Approve workflows to run**ボタンが表示されます。

* プルリクエスト概要のコメントおよびその他のタイムラインアイテムは、サイドバーの下になると全幅を使用するようになり、概要は768pxではなく1000px未満で1列に切り替わります。

* Agentsウィンドウでは、実験的設定`"githubPullRequests.experimental.agentsOverviewTabs"`を使用して、プルリクエスト概要を**Timeline**、**Checks/Merge**、および**Metadata**タブに分割できます。Timelineタブには未解決の会話数が表示され、Checks/Mergeタブにはプルリクエストがマージの準備ができているかどうかが表示されます。

リリースに関するすべての詳細については、拡張機能の[0.180.0の変更履歴](https://github.com/microsoft/vscode-pull-request-github/blob/main/CHANGELOG.md#01800)を確認してください。

## 非推奨となった機能と設定

### このリリースの新しい非推奨事項

* **macOS Ventura**および**macOS Sonoma**上のVS Codeデスクトップは非推奨になりました。詳細については、[VS Code FAQ](https://code.visualstudio.com/docs/supporting/faq#_can-i-run-vs-code-on-old-macos-versions)を参照してください。

* **32-bit ARM Linux**上のVS Codeデスクトップは非推奨になりました。詳細については、[VS Code FAQ](https://code.visualstudio.com/docs/supporting/faq#_can-i-run-vs-code-on-32-bit-arm-linux)を参照してください。

* ステータスバーの実験的なAI使用統計(`editor.aiStats.enabled`)は、使用率が低いため削除されます。

### 今後の非推奨事項

* [Local harnessは非推奨となり](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)、2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

### Issueの追跡

issue追跡への貢献者:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

### Pull requests

`vscode`への貢献:

* [@AAAkater](https://github.com/AAAkater): agentHost: Codexサブエージェントのレスポンスにおける不正確なモデルの帰属を修正[PR #340470](https://github.com/microsoft/vscode/pull/340470)
* [@Aryan9891 (Aryan Sachin)](https://github.com/Aryan9891): fix(terminal):ターミナル作成ドロップダウンの複数のアクションビューアイテムをサポート(#346848) [PR #346854](https://github.com/microsoft/vscode/pull/346854)
* [@Boulea7 (Langning Zhang)](https://github.com/Boulea7):サーバーベースパスのPWAマニフェスト開始URLを修正[PR #330360](https://github.com/microsoft/vscode/pull/330360)
* [@DivyaRaval1909 (Divya Raval)](https://github.com/DivyaRaval1909):スクリーンリーダーからアクションリストアイテムのアイコンとサブメニューインジケーターを非表示にする[PR #339952](https://github.com/microsoft/vscode/pull/339952)
* [@Iyanuoluwa007 (Oke Iyanuoluwa Enoch)](https://github.com/Iyanuoluwa007):タスクの問題コレクターが完了したときに、保留中の行の問題を報告する[PR #346122](https://github.com/microsoft/vscode/pull/346122)
* [@mcumming (Michael Cummings (MSFT))](https://github.com/mcumming): Entraサインイントークンをマーケットプレイスに絶対に送信しない[PR #343689](https://github.com/microsoft/vscode/pull/343689)
* [@NeoMetric](https://github.com/NeoMetric): agentHost: BYOKモデルの出力を生成されたままストリーミングする[PR #341851](https://github.com/microsoft/vscode/pull/341851)
* [@rudy-07 (Rudransh Shekhar)](https://github.com/rudy-07): terminal-suggest: npmおよびyarnのpackage.json検索におけるルートディレクトリチェックを修正[PR #347265](https://github.com/microsoft/vscode/pull/347265)
* [@sameerihs (Sameer)](https://github.com/sameerihs)
  * ノートブックコントローラーの言語制限をリセット[PR #347068](https://github.com/microsoft/vscode/pull/347068)
  * 不要になったwebviewリソースキャッシュをクリーンアップ[PR #346867](https://github.com/microsoft/vscode/pull/346867)
  * ブラウザータブの復元時に保留中のURLを使用する[PR #346996](https://github.com/microsoft/vscode/pull/346996)
  * ドキュメントの再オープン後にキャッシュされたTSレスポンスを無効化する[PR #347028](https://github.com/microsoft/vscode/pull/347028)
  * 最新のデバッガーソースの更新を維持する[PR #347124](https://github.com/microsoft/vscode/pull/347124)
  * ソケットによって転送されたトンネル接続を追跡する[PR #347033](https://github.com/microsoft/vscode/pull/347033)
  * タスクの問題マーカーを各ターミナルにスコープした状態に維持する[PR #346994](https://github.com/microsoft/vscode/pull/346994)
  * コピーされたノートブック出力アイテムを分離する[PR #347117](https://github.com/microsoft/vscode/pull/347117)
  * 古いformat-on-typeリクエストをキャンセルする[PR #347115](https://github.com/microsoft/vscode/pull/347115)
  * 設定の再試行を元のファイルに維持する[PR #347074](https://github.com/microsoft/vscode/pull/347074)
  * メモリ内のワークングコピーのバックアップを個別に維持する[PR #347066](https://github.com/microsoft/vscode/pull/347066)
  * 仮想ドキュメントの急速な更新をシリアル化する[PR #346986](https://github.com/microsoft/vscode/pull/346986)
  * 新しいクイック検索の前にバッファリングされた結果をクリアする[PR #347031](https://github.com/microsoft/vscode/pull/347031)
* [@ShakilUrRehman21 (SHAKIL UR REHMAN)](https://github.com/ShakilUrRehman21): map: ResourceMapのコピー時にカスタムtoKeyを保持し、再キー化する[PR #347344](https://github.com/microsoft/vscode/pull/347344)
* [@shoutoutuoadi325 (Zhiqi Zhang)](https://github.com/shoutoutuoadi325): TextLengthのUTF-16列数を修正[PR #345715](https://github.com/microsoft/vscode/pull/345715)
* [@SimonSiefke (Simon Siefke)](https://github.com/SimonSiefke)
  * fix:ワードハイライターのメモリリークを修正[PR #346673](https://github.com/microsoft/vscode/pull/346673)
  * fix:タスクプロバイダーのメモリリークを修正[PR #338231](https://github.com/microsoft/vscode/pull/338231)
  * fix:無題のエディター解決におけるメモリリークを修正[PR #346674](https://github.com/microsoft/vscode/pull/346674)
  * perf:テストエクスプローラーでのテスト子要素の再スキャンを回避[PR #347176](https://github.com/microsoft/vscode/pull/347176)
  * perf:テストエクスプローラーのテスト実行更新をバッチ処理する[PR #346656](https://github.com/microsoft/vscode/pull/346656)
  * fix:テスト結果ターミナルのメモリリークを修正[PR #347183](https://github.com/microsoft/vscode/pull/347183)
  * feature:アイドル時のCPU使用率を最大75%削減[PR #338767](https://github.com/microsoft/vscode/pull/338767)
  * fix:ノートブックカーネルピッカーの競合状態を修正[PR #341483](https://github.com/microsoft/vscode/pull/341483)
  * fix: SCMリポジトリコンテキストキーのメモリリークを修正[PR #346683](https://github.com/microsoft/vscode/pull/346683)
  * fix: emitterの警告名におけるメモリリークの修正[PR #347966](https://github.com/microsoft/vscode/pull/347966)
  * perf:メモリ使用量を44 kB削減[PR #342392](https://github.com/microsoft/vscode/pull/342392)
  * fix: markersViewにおけるメモリリークの修正[PR #348007](https://github.com/microsoft/vscode/pull/348007)
* [@trivikr (Trivikram Kamat)](https://github.com/trivikr):ウィンドウを表示せずに拡張機能テストを実行するための--hidden-windowの追加[PR #344174](https://github.com/microsoft/vscode/pull/344174)
* [@wasim-builds (MOHAMMED WASIM KHAN)](https://github.com/wasim-builds): fix: ExtHostTreeViewでツリーノードごとのDisposableStoreリークを防止(#346620) [PR #346727](https://github.com/microsoft/vscode/pull/346727)
* [@wozhenbang2004 (Kayokoi)](https://github.com/wozhenbang2004):拡張機能ホストが停止したときの認証プロバイダーのクリーンアップの修正[PR #345127](https://github.com/microsoft/vscode/pull/345127)
* [@wynnsimon (wynn)](https://github.com/wynnsimon): fix: findWithArgsが空の検索文字列を無視する問題の修正(#151311) [PR #334803](https://github.com/microsoft/vscode/pull/334803)
* [@YOSHII-Hiroto (吉井　啓人（YOSHII, Hiroto）)](https://github.com/YOSHII-Hiroto):モバイルエミュレーションでの要素ピッカーの修正[PR #332183](https://github.com/microsoft/vscode/pull/332183)

`vscode-pull-request-github`への貢献:

* [@hungud (Uong Dong Hung)](https://github.com/hungud): fix: parseGraphQLCommentでnullのレビューコメントコミットを処理(fixes #9159) [PR #9168](https://github.com/microsoft/vscode-pull-request-github/pull/9168)

<!-- RELEASE_THANK_YOU_END -->
---

新しい機能の準備が整い次第すぐに試してくださる皆様に深く感謝いたします。ここを頻繁にチェックして、新機能について確認してください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

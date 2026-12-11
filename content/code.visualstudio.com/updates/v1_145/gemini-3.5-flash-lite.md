---
Order: 155
TOCTitle: "1.145"
PageTitle: "Visual Studio Code 1.145"
MetaDescription: "Visual Studio Code 1.145の新機能"
MetaSocialImage: 1_145/release-highlights.webp
Date: 2026-11-04
DownloadVersion: 1.145.3
Milestone: 1.145.0
ProductEdition: Stable
---
# Visual Studio Code 1.145

<!-- %IF IN_PRODUCT %
Follow us on [LinkedIn](https://www.linkedin.com/showcase/vs-code), [X](https://go.microsoft.com/fwlink/?LinkID=533687), [Bluesky](https://bsky.app/profile/vscode.dev), [Instagram](https://www.instagram.com/vscode) | [View online](https://code.visualstudio.com/updates)
%ENDIF % -->
<!-- %IF IN_WEB %
<p class="release-metadata"><span>Release date: November 4, 2026</span> <span class="release-channel">Stable</span></p>
%ENDIF % -->
<!-- %IF IN_PRODUCT %
_Release date: November 4, 2026_
%ENDIF % -->

**Update 1.145.1**:このアップデートでは、これらの[issues](https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aclosed+milestone%3A1.145.1)が修正されます。

**Update 1.145.2**:このアップデートでは、これらの[issues](https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aclosed+milestone%3A1.145.2)が修正されます。

**Update 1.145.3**:このアップデートでは、これらの[security issues](https://github.com/microsoft/vscode/issues?q=milestone%3A1.145.3+state%3Aclosed+label%3Acandidate)が修正されます。

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースハイライト

今週のアップデートにより、リモートエージェントセッションがさらにローカルに近づきます。VS Code内で直接プレビューアプリやキャンバスを使用できるようになり、cronを使って自動化スケジュールを微調整したり、チャットのノイズを軽減したりできます。また、息抜きが必要なときは、Blobbyで遊ぶ準備もできています。

* [Remote agents](#remote-agents): Agentsウィンドウを離れることなく、リモートエージェントセッションからプレビューアプリやインタラクティブなキャンバスを使用できます。

* [Automations](#cron-schedules-and-custom-agents-for-local-automations):組み込みのプリセットだけでなく、cronを使ってカスタムスケジュールで繰り返しエージェントタスクを実行します。

* [Agent verbosity](#choose-agent-verbosity):チャットを簡潔に保つか、エージェントの推論やツールコールの詳細をすべて表示するかを自由に選択できます。

* [File exclusions](#show-specific-files-in-excluded-folders):必要なファイルを表示して検索可能な状態を維持したまま、フォルダーを除外します。

* [Fun](#blobby-jump-game-experimental): Take a short break with a platform-jumping game starring Blobby, the VS Code pet.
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
      <li><a href="#remote-agents">Remote agents</a></li>
      <li><a href="#agents">Agents</a></li>
      <li><a href="#chat">Chat</a></li>
      <li><a href="#mcp">MCP</a></li>
      <li><a href="#editor-experience">Editor Experience</a></li>
      <li><a href="#enterprise">Enterprise</a></li>
      <li><a href="#contributions-to-extensions">Contributions to extensions</a></li>
      <li><a href="#extension-authoring">Extension Authoring</a></li>
      <li><a href="#fun">Fun!</a></li>
      <li><a href="#deprecated-features-and-settings">Deprecated features and settings</a></li>
      <li><a href="#notable-fixes">Notable fixes</a></li>
      <li><a href="#thank-you">Thank you</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## リモートエージェント

### リモートエージェントホスト接続でのブラウジング(プレビュー)

**Setting**: `setting(workbench.browser.enableRemoteProxy)`

エージェントセッションが[リモートエージェントホスト](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions)上で実行されている場合、Agentsウィンドウ内の統合ブラウザーは、[リモートワークスペース](https://code.visualstudio.com/updates/v1_125#_browse-over-remote-connections-preview)ですでにそうであるように、そのホスト経由でページを読み込むようになります。エージェントがリモートマシン上で開発サーバーを起動すると、Agentsウィンドウでそれを直接開いてアプリをプレビューし、エージェントの変更を検証して、ローカルセッションと同様にフィードバックを提供できます。

![Screenshot showing the URL bar in the integrated browser, showing 'Connected via kyles-mbp'.](images/1_145/remote-browser.webp)

`setting(workbench.browser.enableRemoteProxy)`を有効にして試してみ、発生した問題は[VS Code repository](https://github.com/microsoft/vscode/issues)に報告してください。

### リモートキャンバス(プレビュー)

**Settings**: `setting(workbench.browser.enableRemoteProxy)`, `setting(chat.canvases.enabled)`

リモートエージェントホスト接続のサポートにより、リモートエージェントホストでホストされている[キャンバス](https://code.visualstudio.com/docs/agents/run/canvases)も使用できるようになりました。

`setting(chat.canvases.enabled)`と`setting(workbench.browser.enableRemoteProxy)`を有効にして試してみ、発生した問題は[VS Code repository](https://github.com/microsoft/vscode/issues)に報告してください。

## エージェント

### 1つのセッションで複数のエージェントハーネスを組み合わせて使用する(プレビュー)

**Setting**: `setting(chat.agentHost.multipleChatProviders.enabled)`

[Nested sessions](https://code.visualstudio.com/docs/agents/run/sessions/manage-sessions#_run-multiple-chats-in-a-session)を使用すると、関連する会話を1つのメインチャットセッション内にまとめておくことができます。以前は、すべてのネストされたセッションが親セッションのハーネスを継承していました。別のエージェントセッションからセカンドオピニオンを得たい場合は、別のセッションを開始する必要があり、グループ化が失われていました。

このリリースでは、ネストされたセッションで親セッションとは異なるハーネスを使用できるようになりました。たとえば、Copilotチャットが作成した計画をClaudeにレビューしてもらったり、同じタスクをCodexに並行して実行させたりすることができます。新しいネストされたセッションを作成するときに、ハーネスピッカーを使用して別のハーネスに切り替えます。

各チャットには、そのハーネスに基づいた独自のモデル、エージェント、および権限レベルがあります。1つのチャットでそれらを変更しても、他のチャットには影響しません。チャットを移動しても、履歴は維持され、選択したハーネスで続行されます。ネストされたセッションをフォークすると、同じ設定で続行されます。

セッションとは異なるハーネスを使用するチャットは、チャットタブやセッションリスト内の行にマウスオーバーすると、そのハーネスの名前が表示されます。

<video src="images/1_145/multi-harness-session.mp4" title="Video showing a Copilot session in the Agents window where Claude and Codex nested sessions are added through the harness picker, each answering with its own model and permissions." autoplay loop controls muted></video>

`setting(chat.agentHost.multipleChatProviders.enabled)`を有効にして始めましょう。[issueを報告](https://github.com/microsoft/vscode/issues)して、ご意見をお聞かせください。

### ローカル自動化のためのcronスケジュールとカスタムエージェント

エージェントタスクを1つずつ手動で実行する代わりに、[automations](https://code.visualstudio.com/docs/agents/run/automations)を使用して、オンデマンドまたは設定したスケジュールでそれらを自動的にスケジュールして実行できます。

このリリースでは、ローカル自動化の柔軟性が高まり、Automationsビューでアクティブな作業に集中できるようになります。

* **cronスケジュールの使用:**他のスケジュールプリセットでは正確性が不十分な場合は、**Cron**を選択して5フィールドのcron式を入力します。ダイアログで式が検証され、結果のスケジュールが説明されます。cronスケジュールは、クラウド自動化では利用できません。

* **ワークスペースカスタムエージェントの使用:**ローカル自動化を作成または編集するときに、選択したワークスペースからカスタムエージェントを選択します。

* **アクティブな自動化への集中:**無効な自動化は折りたたまれた**Disabled automations**セクションに表示されるため、実行履歴やアクティブな自動化の邪魔になりません。

![Screenshot showing the Cron schedule editor for a local automation.](images/1_145/cron-automations.webp)

[エージェントの自動化の作成と管理](https://code.visualstudio.com/docs/agents/run/automations)の詳細を確認してください。

### キャンバスをサイドバーにピン留めする(実験的)

**Setting**: `setting(chat.canvases.enabled)`

頻繁に使用するキャンバスに簡単にアクセスできるように、キャンバスを左サイドバーにピン留めして表示できるようになりました。キャンバスをピン留めするには、キャンバスを開いて、その上部にある**Add to Sidebar**ボタンを選択します。ピン留めされたキャンバスには、別の場所に移動した後もサイドバーからアクセスできます。

<video src="images/1_145/pinned-canvases.mp4" title="Video showing how to pin a canvas to the sidebar in VS Code." autoplay loop controls muted></video>

### Copilotハーネス

Copilotハーネスは、VS Codeの新しいセッションのデフォルトであり続けます。これは、Copilot製品全体で動作、機能、および改善を調整するのに役立つ共有基盤であるCopilot SDK上に構築された、最新のハーネスです。

新しいセッションを開始すると、ハーネスピッカー内の**Copilot**は、セッションがCopilotハーネスを使用していることを示します。VS Codeでは、Copilotハーネスセッションをバックグラウンドで実行し続け、VS CodeエディターウィンドウとAgentsウィンドウの両方からアクセスできます。これらのセッションは、[Agent Host](https://code.visualstudio.com/docs/agents/concepts/agent-host)を介して実行されます。

既存のワークフローでCopilotハーネスを導入しやすくするために、[Local-to-Copilot harness transition guide](https://code.visualstudio.com/docs/agents/run/move-to-copilot)を追加しました。これには、カスタマイズの互換性、セッションの継続性、組織でのロールアウトと検証が含まれています。

これらの改善を形作り続けるフィードバックをいただき、ありがとうございます。ワークフローや統合のために組織がLocalハーネスから移行できない場合など、ご意見・ご感想は引き続き[issuesを報告](https://github.com/microsoft/vscode/issues)してお知らせください。

[Copilotハーネスでの作業](https://code.visualstudio.com/docs/agents/run/agent-harnesses)方法を学ぶか、[agent host blog post](https://code.visualstudio.com/blogs/2026/08/26/agent-host-architecture)でアーキテクチャとワークフローを確認してください。

### ワーキングセットの改善(実験的)

**Setting**: `setting(chat.editor.workingSet.enabled)`

前回のリリースでは、Copilotハーネスセッション用のワーキングセットを導入し、保留中のエージェントの編集内容を確認できるようにしました。Localハーネスと同様に、変更を**保持(keep)**または**取り消し(undo)**できます。

![Screenshot of the working set in Copilot harness sessions.](images/1_145/working-set.webp)

Copilotハーネスセッションにおけるワーキングセットのエクスペリエンスをさらに改善しています。

* WSL、Dev Containers、SSHワークスペースのファイルが、ワーキングセットから正しいホスト上で開きます。
* 複数のツールコールが同じファイルを並行して編集する場合、ワーキングセットはそれらの編集を追跡し、編集終了後もエディターのインラインレビューコントロールを利用できる状態を維持します。

ワーキングセットの機能は、エディターウィンドウでデフォルトで有効のままになります。追跡される編集を含め、[ワーキングセットを使用したエージェントの編集内容の確認](https://code.visualstudio.com/docs/agents/run/review-code-edits#_review-pending-edits-with-the-working-set)の詳細を確認してください。

### 必須のサンドボックスが利用できない場合のガイダンスの改善

[Agent sandboxing](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)は、ファイルシステムやネットワークリソースなど、ターミナルコマンドがアクセスできる範囲を制限します。組織によっては、サンドボックスのバイパスを禁止する管理設定でこれを必須にすることができます。

組織でサンドボックスが必須であるにもかかわらず、使用しているマシンの環境がそれを実行できない場合、警告バナーにターミナルコマンドがブロックされている理由と問題の解決方法が表示されます。依存関係の欠落などの具体的な原因が表示され、トラブルシューティング手順へのリンクが提供されます。

アカウントと組織で[クラウドセッション(実験的)](https://code.visualstudio.com/docs/agents/run/cloud-agent-sessions)がサポートされている場合は、マシン上ではなくクラウドでエージェントツールを実行することを検討してください。

## チャット

### エージェントの動詞の量を選択する(実験的)

**Setting**: `setting(chat.persistentProgressVerbosity)`

長いチャットを読みやすく保つか、エージェントの動作を理解する必要があるときにその推論とツールコールを詳細に追跡します。Chatビューの**More Actions**メニューを開き、**View Mode**を選択します。

* **Conversation**:会話に集中します。推論とツールコールは、応答テキストのブロック間の折りたたまれたセクションにグループ化されます。セクションを展開して詳細を検査します。
* **Verbose**:ツールグループに対する内部的なスクロール制限なしで、ツールコールを展開した状態で各ステップを追跡します。
* **Compact** (デフォルト):ツールコールの実行中のプレビューを表示し、完了したグループを折りたたんで展開可能な概要行にします。

新しいチャットを開始せずにモードを切り替えることができます。モードによって変更されるのは会話の表示方法であり、そのコンテキストやエージェントが実行する作業ではありません。

<video src="images/1_145/chat-view-modes.mp4" title="Video showing the same Copilot harness session with GPT-6.1 Terra at default model settings, Interactive mode, and Allow All permissions in Conversation, Verbose, and Compact chat views side by side." autoplay loop controls muted></video>

永続的な進行状況が有効な場合、応答をスクロールして戻している間も、アクティブな進行状況インジケーターがチャット入力の上部に留まります。アニメーション表示される入力ボーダーを好む場合は、`setting(chat.progressBorder.enabled)`を有効にしてください。

### チャットのパフォーマンス向上

長いCopilotハーネスチャットの再開と閲覧がよりスムーズになります。VS Codeは既存の推論タイトルを再利用し、ターミナル出力を表示したときにレンダリングします。復元されたツールコールのターミナル出力は、すべて一度にではなく、展開または表示したときにレンダリングされます。

また、このリリースでは、長い会話を復元してナビゲートするときの重複する進行状況の更新とレイアウト測定が削減されます。

### インラインチャット添付ファイル(実験的)

**Setting**: `setting(chat.inlineAttachments.enabled)`

ファイル参照やその他のコンテキストを、それらが属する指示のすぐ隣に配置します。入力欄の上の別の行ではなく、プロンプト内のカーソル位置に添付ファイルピルを挿入するには、この設定を有効にします。

添付ファイルピルを単一の文字として、横方向への移動、選択、または削除を行います。過去のメッセージではピルがインラインに保持されるため、参照は周囲の指示と一緒に留まります。

インライン添付ファイルは、Insidersではデフォルトでオンになっており、Stableではデフォルトでオフになっています。

![Screenshot showing file and image attachment pills inline with the surrounding text in the chat input.](images/1_145/chat-inline-attachments.webp)

### コンピューター上のどこからでもファイルを添付する

以前は、デスクトップ上のスクリーンショットやモックアップなど、ワークスペース外のファイルをチャットに提供するには、ファイルマネージャーからドラッグするか、エージェントに見つけてもらう必要がありました。ワークスペースのない新しいチャットであっても、**Add Context** (`+`) > **Files**を選択して、標準のファイルダイアログで1つ以上のファイルを選択します。クラウドセッションでは、選択ツールには画像のみが表示されます。

![Screenshot showing the Add Context menu in chat with the Files entry above Image from Clipboard and Screenshot Window.](images/1_145/chat-attach-files-menu.webp)

Copilotハーネスセッションで[sandboxing](https://code.visualstudio.com/docs/agents/run/agent-sandboxing)が有効な場合、エージェントはワークスペース外であっても、添付したファイルやフォルダーを読み取ることができます。添付されたパスはそれぞれセッションの残りの期間読み取り可能ですが、エージェントはそれに書き込むことはできず、アクセス権は設定に保存されません。Manual権限では、添付ファイルの読み取り前にエージェントが確認を求めることはなくなります。組織の管理設定で読み取り可能なパスの独自のリストが定義されている場合、添付ファイルはそこに追加されません。

## MCP

### MCPアプリが提供するツールのサポート

MCPアプリは、MCPサーバーによって提供されるインタラクティブなインターフェイスです。言語モデルが次のリクエストで呼び出すことができるツールを登録できるようになりました。

たとえば、[ShaderToy server](https://github.com/modelcontextprotocol/ext-apps/tree/main/examples/shadertoy-server)を使用すると、モデルはリアルタイムでシェーダーを反復処理できます。

### 管理されたMCP許可リストの優先順位

VS Codeによって起動されるMCPサーバーの場合、エンタープライズ管理された`allowedMcpServers`リストがレジストリ専用アクセスよりも優先されるため、組織はレジストリに公開することなくサーバーを承認できます。設定の詳細と制限事項については、[Enterprise section on managed MCP allowlists](#managed-mcp-allowlists-take-precedence-over-registry-only-access)を参照してください。

## エディターエクスペリエンス

### 除外されたフォルダー内の特定のファイルを表示する

**Settings**: `setting(files.exclude)`, `setting(search.exclude)`

`setting(files.exclude)`および`setting(search.exclude)`設定を使用して、エクスプローラー、検索、クイックオープンに表示するファイルとフォルダーをフィルタリングできます。

除外されたフォルダーの一部を表示したままにするには、`setting(files.exclude)`内のパターンの先頭に`!`を付けます。別のパターンや`.gitignore`によって除外されている場合でも、一致するファイルとフォルダーはエクスプローラー、検索、クイックオープンに表示されます。`setting(search.exclude)`内の例外は、検索とクイックオープンにのみ適用されます。

```json
"files.exclude": {
    "node_modules": true,
    "!node_modules/@types": true
}
```

例外によってファイルが非表示になることはありません。`!**/node_modules/@types`などのパターンはどの深度でも一致しますが、検索が遅くなる可能性があります。

### Mermaidダイアグラムのスマートなサブグラフタイトル

[Mermaid diagrams](https://code.visualstudio.com/docs/languages/markdown#_mermaid-diagram-rendering)のエッジがサブグラフタイトルを覆わなくなりました。エッジがタイトルを横切る場合、タイトルは脇に移動します。デフォルトの`vscode` Mermaidテーマでは、サブグラフは塗りつぶされるのではなく輪郭が描かれるため、ネストされたサブグラフが際立ちます。

![Screenshot showing a Mermaid diagram with nested subgraphs before and after the change: edges no longer cross the subgraph titles, and the subgraphs are outlined instead of filled.](images/1_145/mermaid-subgraph-titles-before-after.webp)

## エンタープライズ

### 組織必須のプラグインはアンインストールできません

`enabledPlugins`管理設定などを使用して、組織が[agent plugin](https://code.visualstudio.com/docs/agent-customization/agent-plugins)を必須にしている場合、以前は**Customizations**ビューに**Uninstall**が表示されていました。その操作は常に失敗し、同様に失敗する**Retry Uninstall**に変更されていました。プラグインが提供するプロンプト、スキル、エージェント、フック、およびMCPサーバーについても同様でした。

```json
{
    "enabledPlugins": {
        "my-plugin@my-marketplace": true
    }
}
```

これらのプラグインおよびそれらの提供物の**Uninstall**アクションが無効になり、ホバー時とキーボードフォーカス時にメッセージが表示されるようになりました。これは、**Browse**、プラグインの詳細、プラグインエディター、およびプラグインとMCPサーバーのメニューに適用されます。

![Screenshot showing an organization-required plugin in Browse customizations with a disabled Uninstall button and a hover saying the plugin is managed by your organization.](images/1_145/managed-plugin-uninstall-disabled.webp)

### 管理されたMCP許可リストはレジストリ専用アクセスよりも優先されます

以前は、組織がMCPをそのレジストリからのサーバーに制限し、管理設定で許可リストも定義していた場合でも、VS Codeでは各サーバーがレジストリに存在する必要がありました。許可リストで承認されたもののレジストリに公開されていないサーバーは実行できませんでした。

エンタープライズ管理された`allowedMcpServers`リストが信頼できるものになりました。リストに一致するサーバーは、レジストリになくても実行でき、一致しないレジストリサーバーはブロックされます。たとえば、次の[enterprise-managed settings](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-enterprise/use-managed-settings/get-started)では、1つのリモートサーバーと1つのローカルサーバーが許可されます。

```json
{
    "allowedMcpServers": [
        { "serverUrl": "https://mcp.example.com/mcp" },
        { "serverCommand": ["node", "approved-server.js"] }
    ]
}
```

* 空のリスト(`[]`)はすべてのサーバーをブロックします。リストがない場合は、従来どおりレジストリの制限が適用されます。
* ユーザーおよびワークスペースの許可リストでは、エンタープライズリストにサーバーを追加できません。
* `deniedMcpServers`とMCPのオフへの切り替えは、引き続き許可リストよりも優先されます。
* `serverUrl`および`serverCommand`ルールを優先してください。`serverName`ルールは、サーバーの作者が選択したラベルに一致します。

> **Note**:この変更は、Agent Hostによって管理されるサーバーではなく、VS Codeが起動するMCPサーバーに適用されます。

## 拡張機能への貢献

### GitHub Pull Requests

プルリクエストやissueの作業、作成、管理を可能にする[GitHub Pull Requests](https://marketplace.visualstudio.com/items?itemName=GitHub.vscode-pull-request-github)拡張機能の開発がさらに進展しました。新機能には以下が含まれます。

* プルリクエストの概要タイムラインに、ラベル、マイルストーン、タイトルの変更、レビューの要求と却下、ドラフトとレビュー準備完了の変更、強制プッシュ、ブランチの復元、自動マージの変更、マージキューの更新など、より多くのイベントが表示されるようになります。
* プルリクエストの説明テンプレートは、"Start Working on Issue"によってブランチに関連付けられたissueから入力される、`${issueTitle}`、`${issueNumber}`、`${issueNumberLabel}`などのissue変数をサポートしています。
* プルリクエストをスタックすると、自動マージが有効になっているスタック内のプルリクエストの自動マージを無効にするよう促されます。

拡張機能の[changelog for the 0.176.0](https://github.com/microsoft/vscode-pull-request-github/blob/main/CHANGELOG.md#01760)リリースを確認して、リリースのすべての詳細を確認してください。

## 拡張機能の開発

### Timeline APIのファイナライズ

Marketplaceに公開された拡張機能は、Gitコミットやローカル履歴の隣に、Timelineビュー独自の履歴を追加できます。ファイルやフォルダーの場合は`workspace.registerTimelineProvider`で、ワークスペース全体の場合は`workspace.registerWorkspaceTimelineProvider`でプロバイダーを登録します。ユーザーが**Compare Selected**を使用して他のエントリーと比較できるように、`TimelineItem.resourceUri`にそのエントリー時点のリソースの内容を設定します。

Timeline APIの詳細については、[Timeline API documentation](https://code.visualstudio.com/api/extension-guides/timeline)を参照してください。

## お楽しみ!

### Blobby jump game (Experimental)

VS CodeのペットであるBlobbyと一緒にちょっとした休憩を楽しみましょう。チャットに`/vscode-pet`と入力してBlobbyを表示させます。Agentsウィンドウの新しいセッション画面で、Blobbyのコンテキストメニューから**Play Jump Game**を選択します。スペースキーを押し続けてジャンプをチャージし、矢印キーを使用して次のプラットフォームを狙います。このゲームはこのデバイス上のハイスコアを記憶します。

<video src="images/1_145/blobby-jump-game.mp4" title="Video showing Blobby charging jumps, landing on platforms, and increasing the hop counter in the Agents window." autoplay loop controls muted></video>

## 非推奨となった機能と設定

### このリリースでの新しい非推奨事項

#### ローカルハーネスからInstall Extensionツールが削除されました

**Install Extension** (`#installExtension`)エージェントツールは、ローカルエージェントセッションで利用できなくなりました。チャットから新しいワークスペースを作成するとき、エージェントは拡張機能を自動でインストールしなくなりました。代わりに、プロジェクトに必要な拡張機能を`.vscode/extensions.json`に追加するため、拡張機能ビューから確認してインストールできます。Jupyter拡張機能なしでJupyterノートブックのPythonセルを実行すると、カーネルピッカーのインストールが促されます。

カスタムエージェントまたはプロンプトファイルが`#installExtension`を参照している場合は、その参照を削除してください。

#### ローカルハーネスからRun VS Code Commandツールが削除されました

**Run VS Code Command** (`#runCommand`)エージェントツールは、ローカルエージェントセッションで利用できなくなりました。それに依存していた組み込みのワークフローは、それなしで動作するようになりました。たとえば、チャットでネットワークの問題を診断する場合、**Developer: Chat Diagnostics**を実行してレポートを共有するように求められます。

カスタムエージェントまたはプロンプトファイルが`#runCommand`を参照している場合は、その参照を削除してください。

#### ローカルハーネスからワークスペース作成ツールとスラッシュコマンドが削除されました

**Create New Workspace** (`#newWorkspace`、以前は`#new`)エージェントツールおよび`/new`スラッシュコマンドは、ローカルエージェントセッションで利用できなくなりました。ウェルカムページの**Generate New Workspace**リンクも利用できなくなりました。専用のプロジェクト設定スキルは削除されました。

プロジェクトを作成するには、空のフォルダーを開き、エージェントセッションで必要なプロジェクトについて説明します。エージェントは標準ツールを使用してファイルを作成し、スキャフォールディングコマンドを実行し、タスクを構成します。

カスタムエージェントおよびプロンプトファイルから`#newWorkspace`、`#new`、`/new`、`project-setup-info-local`、および`project-setup-info-context7`への参照を削除してください。`github.copilot.chat.newWorkspaceCreation.enabled`、`github.copilot.chat.newWorkspace.useContext7`、および`github.copilot.chat.useProjectTemplates`の各設定も削除されました。ノートブックの作成は変更されません。

### 今後非推奨になる予定の機能

なし

## 主な修正

* 組織によってClaudeまたはCodexエージェントが無効化された場合、以前にそのエージェントを選択していたユーザーは、**New Chat** (`+`)、**New Chat Editor**、および新しいウィンドウからの入力ができない読み取り専用のチャットになっていました。新しいチャットはデフォルトのハーネスにフォールバックするようになり、送信されなかったプロンプトは引き継がれます。ポリシーが解除されると、以前の選択が再度適用されます。_[#345207](https://github.com/microsoft/vscode/pull/345207)_

* 組織のGitHub CopilotポリシーでMCPアクセスがレジストリのみに設定されている場合、ネットワークエラーやレート制限などによってポリシーの更新に失敗すると、次の正常な更新まで制限が解除されていました。VS Codeは最後に確認されたレジストリポリシーを保持するようになり、レジストリが適用されないことがGitHubから報告された場合にのみクリアされます。_[#344895](https://github.com/microsoft/vscode/pull/344895)_

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

### Issueの追跡

Issueの追跡への貢献:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

### Pull request

`vscode`への貢献:

* [@bompus (Aaron Queen)](https://github.com/bompus):非表示パネルが再構築される前にマークダウンプレビューのHTMLを更新する[PR #334681](https://github.com/microsoft/vscode/pull/334681)
* [@cipheraxat (Akshat Anand)](https://github.com/cipheraxat): web:ファイルのエディターが閉じられたときに`code -w -g file:line`を解放する[PR #344740](https://github.com/microsoft/vscode/pull/344740)
* [@denizguney (Deniz Güney Yıldırım)](https://github.com/denizguney): test:モックのリセット設定とテストカバレッジのサポートを追加する[PR #338159](https://github.com/microsoft/vscode/pull/338159)
* [@hardikkaurani (Hardik K)](https://github.com/hardikkaurani): fix(arrays): quickSelectで負のインデックスに対してTypeErrorをスローする[PR #342816](https://github.com/microsoft/vscode/pull/342816)
* [@hirossan4049 (hirose)](https://github.com/hirossan4049): editorFind:入れ替わっていたfindMatchの前景色を修正(#228782) [PR #270395](https://github.com/microsoft/vscode/pull/270395)
* [@kinqsradio (Anh Dang)](https://github.com/kinqsradio)
  * 範囲、正規表現、およびホストとポートのルールのrequireLocalPortを修正する[PR #344185](https://github.com/microsoft/vscode/pull/344185)
  * 厳密なポート属性の継承されたポートプロトコルを維持する[PR #344764](https://github.com/microsoft/vscode/pull/344764)
* [@nathan-vincent-dev (nathan vincent)](https://github.com/nathan-vincent-dev):「curent」および「filterd」のタイポを修正する[PR #345134](https://github.com/microsoft/vscode/pull/345134)
* [@Nikhil-4404 (Nikhil Kumar)](https://github.com/Nikhil-4404): SSEストリーム全体のバイト順マーク処理を修正する[PR #344094](https://github.com/microsoft/vscode/pull/344094)
* [@pl4nty (Tom Plant)](https://github.com/pl4nty): win32:インストーラーのコンテキストメニューのCOMサロゲート強制終了コマンドを修正する[PR #344505](https://github.com/microsoft/vscode/pull/344505)
* [@rfeltis (Ralph Feltis)](https://github.com/rfeltis):チャット終了プロモのピップが有効になったときにテレメトリをログに記録する[PR #337997](https://github.com/microsoft/vscode/pull/337997)
* [@RReverser (Ingvar Stepanyan)](https://github.com/RReverser): Copilotコード参照出力チャネルの競合状態を修正する[PR #342272](https://github.com/microsoft/vscode/pull/342272)
* [@SimonSiefke (Simon Siefke)](https://github.com/SimonSiefke)
  * fix:タスクシステムの準備完了に関する競合状態[PR #342418](https://github.com/microsoft/vscode/pull/342418)
  * fix:ターミナル自動応答におけるメモリリーク[PR #336022](https://github.com/microsoft/vscode/pull/336022)
* [@spencrr (Spencer Schoenberg)](https://github.com/spencrr): agentHost: CopilotのCo-authored-byトレーラーを無効にする設定を追加する[PR #339437](https://github.com/microsoft/vscode/pull/339437)
* [@VaggelisGian (Vaggelis Giannopoulos)](https://github.com/VaggelisGian): Progress:開始時刻と遅延を入れ替えてスコープ付きwhile状態を保存する[PR #332735](https://github.com/microsoft/vscode/pull/332735)
* [@vscodebot-pr (VS Code PR Bot)](https://github.com/vscodebot-pr): fix:縮小されたモデルに対するListViewの動的高さプローブを保護する(fixes #333550) [PR #333563](https://github.com/microsoft/vscode/pull/333563)
* [@wozhenbang2004 (Kayokoi)](https://github.com/wozhenbang2004): testing:タイプしてフィルターする前にキーバインドを尊重する[PR #344892](https://github.com/microsoft/vscode/pull/344892)
* [@wycats (Yehuda Katz)](https://github.com/wycats): CopilotセッションでuserPromptTransformedプラグインフックを認識する[PR #345068](https://github.com/microsoft/vscode/pull/345068)

`vscode-pull-request-github`への貢献:

* [@kinqsradio (Anh Dang)](https://github.com/kinqsradio): macOSのパスエイリアスによる孤立したスタックワークツリーのクリーンアップを修正する[PR #9100](https://github.com/microsoft/vscode-pull-request-github/pull/9100)
* [@tamird (Tamir Duberstein)](https://github.com/tamird):ブランチ操作のGit設定の読み取りをバッチ処理する[PR #8978](https://github.com/microsoft/vscode-pull-request-github/pull/8978)

<!-- RELEASE_THANK_YOU_END -->
---

新しい機能が準備でき次第すぐに試していただくことを大変ありがたく思っております。定期的にこちらをご確認いただき、新機能についてご確認ください。

>以前のVS Codeバージョンのリリースノートを読むには、[code.visualstudio.com](https://code.visualstudio.com)の[Updates](https://code.visualstudio.com/updates)にアクセスしてください。

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

<!-- Closed feature-request query snapshot
{
  "repository": "microsoft/vscode",
  "milestone": "1.145.0",
  "label": "feature-request",
  "closedSince": "2026-10-28",
  "checkedThrough": "2026-11-02",
  "publicInsidersCommit": "67710841ad061a9e253214f87bf5415a185ab2ff",
  "issues": [
    {"number":344588,"title":"Improve bulk worktree cleanup progress and recovery","closedAt":"2026-10-28T00:13:15Z","stateReason":"COMPLETED"},
    {"number":344703,"title":"Markdown editor: hide whitespace indicators by default (markdown.editor.renderWhitespace)","closedAt":"2026-10-28T09:22:28Z","stateReason":"COMPLETED"},
    {"number":243940,"title":"MCP: Customize descriptions for server/tools via mcp.json","closedAt":"2026-10-28T14:43:44Z","stateReason":"COMPLETED"},
    {"number":338336,"title":"MCP Apps: App-provided tools registered via App.registerTool() are not exposed to Copilot agent","closedAt":"2026-10-28T15:48:34Z","stateReason":"COMPLETED"},
    {"number":344755,"title":"Add a setting to show breadcrumbs for untitled files, off by default","closedAt":"2026-10-28T17:04:47Z","stateReason":"COMPLETED"},
    {"number":344781,"title":"Add a built-in skill to record demo videos of web pages","closedAt":"2026-10-28T17:33:31Z","stateReason":"COMPLETED"},
    {"number":344779,"title":"Allow Worktree Cleanup to manage worktrees without a listed session","closedAt":"2026-10-28T19:03:07Z","stateReason":"COMPLETED"},
    {"number":342213,"title":"Allow disabling Copilot's Co-authored-by trailer in agent-host sessions","closedAt":"2026-10-29T01:21:55Z","stateReason":"COMPLETED"},
    {"number":247375,"title":"Add MCP Allow List to MDM Policy","closedAt":"2026-10-29T04:43:12Z","stateReason":"COMPLETED"},
    {"number":341954,"title":"Improve editor tab scrollbar placement","closedAt":"2026-10-30T00:17:24Z","stateReason":"COMPLETED"},
    {"number":178766,"title":"VSCode does not highlight all matches of the highlighted text","closedAt":"2026-10-30T09:19:47Z","stateReason":"DUPLICATE"},
    {"number":131078,"title":"Show bracket in ruler","closedAt":"2026-10-30T09:21:58Z","stateReason":"DUPLICATE"},
    {"number":177400,"title":"selecting text highlights match only if the length is less than or equal to 200","closedAt":"2026-10-30T09:45:20Z","stateReason":"COMPLETED"},
    {"number":261241,"title":"Accessibility Issue: \"Tokenization is skipped...\"","closedAt":"2026-10-30T09:45:27Z","stateReason":"COMPLETED"},
    {"number":304043,"title":"Artifacts tool - have inline action to save the artifact","closedAt":"2026-10-30T09:45:57Z","stateReason":"COMPLETED"},
    {"number":235765,"title":"Missing support for asymmetric visibility when using PHP constructor property promotion","closedAt":"2026-10-30T09:46:04Z","stateReason":"COMPLETED"},
    {"number":165024,"title":"Keybindings for side-by-side diff editor arrow functions","closedAt":"2026-10-30T09:46:20Z","stateReason":"COMPLETED"},
    {"number":147888,"title":"Prevent the blue warning strip at the top that keeps popping up","closedAt":"2026-10-30T09:46:56Z","stateReason":"DUPLICATE"},
    {"number":199316,"title":"Multi-editor diff: Hard to collapse/expand file","closedAt":"2026-10-30T09:47:06Z","stateReason":"COMPLETED"},
    {"number":199293,"title":"Allow to click on the file name to expand","closedAt":"2026-10-30T09:47:14Z","stateReason":"COMPLETED"},
    {"number":164029,"title":"Inline completions and snippets collide","closedAt":"2026-10-30T09:47:59Z","stateReason":"COMPLETED"},
    {"number":207519,"title":"Multi Diff doesn't seem to have Inline View toggle","closedAt":"2026-10-30T09:48:02Z","stateReason":"COMPLETED"},
    {"number":242475,"title":"Merge Editor does not recognize ActiveEditorWriteableInSession setting until reopened","closedAt":"2026-10-30T09:48:30Z","stateReason":"COMPLETED"},
    {"number":235883,"title":"tab is not aligned for 2 bytes languages like Korean, Chinese, Japanese","closedAt":"2026-10-30T09:50:08Z","stateReason":"COMPLETED"},
    {"number":136646,"title":"Feature request: Option to colorize only active bracket pairs","closedAt":"2026-10-30T09:52:01Z","stateReason":"COMPLETED"},
    {"number":204317,"title":"Unable to expand an entry in the multi diff editor when clicking on header","closedAt":"2026-10-30T09:52:07Z","stateReason":"COMPLETED"},
    {"number":84297,"title":"API support for Timeline view","closedAt":"2026-10-30T15:09:55Z","stateReason":"COMPLETED"},
    {"number":869,"title":"Exclude all files except for...","closedAt":"2026-10-30T16:32:58Z","stateReason":"COMPLETED"},
    {"number":330524,"title":"Add corner rounding to dictation and voice mode buttons focus outline","closedAt":"2026-10-30T18:40:13Z","stateReason":"COMPLETED"},
    {"number":345254,"title":"Agents window is usable without GitHub sign-in by default","closedAt":"2026-10-30T19:13:36Z","stateReason":"COMPLETED"},
    {"number":344632,"title":"Sessions Inbox: prioritized, actionable agent notifications","closedAt":"2026-10-30T20:13:48Z","stateReason":"COMPLETED"},
    {"number":343622,"title":"Agents Window: support Compare Agents in local and empty Git repositories","closedAt":"2026-10-30T20:20:10Z","stateReason":"COMPLETED"},
    {"number":342637,"title":"[Worktree Cleanup] Clicking on a session removed it from the list","closedAt":"2026-10-31T09:14:20Z","stateReason":"COMPLETED"},
    {"number":343910,"title":"Why can't I nest a Claude/Codex session under a Copilot session?","closedAt":"2026-11-02T10:15:58Z","stateReason":"COMPLETED"}
  ]
}
-->

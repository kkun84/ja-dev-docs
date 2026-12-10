---
Order: 156
TOCTitle: "1.146"
PageTitle: "Visual Studio Code 1.146"
MetaDescription: "Visual Studio Code 1.146の新機能をご確認ください。"
MetaSocialImage: 1_146/release-highlights.webp
Date: 2026-11-11
DownloadVersion: 1.146.0
Milestone: 1.146.0
ProductEdition: Stable
---
# Visual Studio Code 1.146

<!-- %IF IN_PRODUCT %
Follow us on [LinkedIn](https://www.linkedin.com/showcase/vs-code), [X](https://go.microsoft.com/fwlink/?LinkID=533687), [Bluesky](https://bsky.app/profile/vscode.dev), [Instagram](https://www.instagram.com/vscode) | [View online](https://code.visualstudio.com/updates)
%ENDIF % -->
<!-- %IF IN_WEB %
<p class="release-metadata"><span>Release date: November 11, 2026</span> <span class="release-channel">Stable</span></p>
%ENDIF % -->
<!-- %IF IN_PRODUCT %
_Release date: November 11, 2026_
%ENDIF % -->

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースハイライト

重要な作業のために思考力を温存しましょう。Inbox modeを使えば、エージェントがモデル比較を行っている間も、確認すべき正しいセッションを常に把握できます。チャットウィンドウと拡張機能を使って、タスクに合わせたエージェントワークスペースを構築してください。

* [Inbox mode (Experimental)](#inbox-mode-for-sessions-experimental):すべてのプロジェクトの中で注意が必要なセッションに集中し、他のセッションは後で確認できるようにスヌーズします。

* [Model comparison (Preview)](#model-comparison-improvements-preview): Copilot Fusionを含めた結果を比較したり、エージェントに比較を実行させたりします。

* [Chat windows (Preview)](#chat-windows-preview):チャットに独自のウィンドウを割り当て、タスクに合わせてチャット、エディター、ターミナルを再配置します。

* [Extensions in the Agents window (Experimental)](#install-and-manage-extensions-in-the-agents-window-experimental):より充実したエージェント体験のために、拡張機能を検索してインストールします。

* [Local harness deprecation](#copilot-harness-and-deprecation-of-the-local-harness): 2027年2月にLocal harnessが削除される前に、Copilot harnessに移行してください。

ハッピーコーディング！<!-- RELEASE_HIGHLIGHTS_END -->

<!-- %IF STABLE %
<p class="release-update-guidance">Already installed? Use <strong>Check for Updates</strong> in VS Code. For upcoming features, use the <a href="https://code.visualstudio.com/insiders">Insiders build</a>.</p>
%ENDIF % -->

<!-- TOC
<div class="toc-nav-layout">
  <nav id="toc-nav">
    <div>In this update</div>
    <ul>
      <li><a href="#release-highlights">Release highlights</a></li>
      <li><a href="#agents">Agents</a></li>
      <li><a href="#chat">Chat</a></li>
      <li><a href="#mcp">MCP</a></li>
      <li><a href="#trust-and-security">Trust and security</a></li>
      <li><a href="#accessibility">Accessibility</a></li>
      <li><a href="#editor-experience">Editor Experience</a></li>
      <li><a href="#enterprise">Enterprise</a></li>
      <li><a href="#deprecated-features-and-settings">Deprecated features and settings</a></li>
      <li><a href="#notable-fixes">Notable fixes</a></li>
      <li><a href="#thank-you">Thank you</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## エージェント

### Copilot harnessとLocal harnessの非推奨化

Copilot harnessは最新のエージェントharnessであり、[VS Code 1.143](https://code.visualstudio.com/updates/v1_143#_copilot-harness-as-the-default)以降、新規セッションのデフォルトとなっています。これはCopilot SDKを基盤として構築されており、Copilot製品全体で動作、機能、機能改善を統一するのに役立ちます。Copilot harnessのセッションは[Agent Host](https://code.visualstudio.com/docs/agents/concepts/agent-host)を経由して実行されるため、バックグラウンドで実行し続け、VS CodeのエディターウィンドウとAgentsウィンドウの両方からアクセスできます。組織向けには、Local harnessでは適用されない管理されたサンドボックスおよび権限ポリシーもCopilot harnessで強制されます。

Copilot harnessをデフォルトとして使用した感想フィードバックをお寄せいただいた皆様に感謝いたします。皆様からのフィードバックがharnessのエクスペリエンスを形作り、次のステップへと導いてくれます。本リリースより、**Local harnessは非推奨となり、3ヶ月後（2027年2月）に削除されます**。

* **今後3ヶ月間**:ワークフローを移行する間もLocal harnessを引き続き使用できますが、機能的には凍結されます。新機能や機能改善はCopilot harnessに重点が置かれ、Local harnessでのサポートは保証されません。
* **3ヶ月後以降**: Local harnessは利用できなくなります。また、VS Code 1.142で導入された、[Local harnessをデフォルトに維持する](https://code.visualstudio.com/docs/enterprise/manage-ai-settings#_keep-local-harness-as-default)ための企業管理設定`vscode.temporaryDefaultToLocalHarness`も削除されます。

Copilot harnessはすでに新規セッションのデフォルトとなっているため、特別なアクションは必要ない場合があります。Copilot harnessを使用していることを確認するには、新しいセッションを開始する際にharnessピッカーで**Copilot**を探してください。

![Screenshot showing Copilot selected in the harness picker with a hover description of its Copilot SDK and Agent Host integration.](images/1_146/harness-copilot-description.webp)

まだLocal harnessを使用している場合は、2027年2月までにCopilot harnessへ完全に移行する計画を立ててください。[Local-to-Copilot harness移行ガイド](https://code.visualstudio.com/docs/agents/run/move-to-copilot)では、カスタマイズの互換性、既存のLocalの会話の継続、組織へのロールアウトと検証について説明しています。問題が発生した場合は、[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### セッション用Inbox mode (実験的)

**設定**: `setting(sessions.list.inboxEnabled)`

各ワークスペースを確認しなくても、エージェントの状況を追跡できます。Inbox modeを使用すると、注意が必要な項目、実行中の項目、マージ準備が完了した項目を1つのビューで確認できます。

`setting(sessions.list.inboxEnabled)`設定（デフォルトではオフ）を有効にし、Agentsウィンドウのセッションリストで**Grouping > Inbox Mode**を選択します。

![Screenshot showing Inbox Mode selected in the Grouping menu in the Agents window.](images/1_146/sessions-inbox-mode.webp)

注意が必要なセッションは、**Working**、**Ready to merge**、**On hold**、**Done**グループの上部に表示されます。後回しにできるセッションの場合は、**Dismiss from Inbox**、**Put on Hold**、**Snooze**を使用して除外します。気が変わった場合は**Undo**を選択してください。

セッションを非表示にしてもアーカイブされるわけではありません。アーカイブするには、**Mark Session as Done**を選択してください。

![Screenshot showing sessions needing attention in the Inbox above the Working, Ready to merge, On hold, and Done categories.](images/1_146/sessions-inbox.webp)

### セッションリストのインラインアクション(実験的)

**Setting**: `setting(sessions.list.inlineActions)`

失敗したチェックの修正やレビューコメントへの対応を、Agentsウィンドウのセッションリストから直接行えます。この設定（デフォルトではオフ）を有効にすると、チェックの修正、コメントへの対応、またはその両方のためのインラインアクションが表示されます。

各アクションは、ウィンドウを開くことなく、バックグラウンドでその行のセッションまたはネストされたセッションにリクエストを送信します。この設定では、Agent Mergeの有効化やアクション権限の変更は行われません。

![Screenshot showing an Address Comments button beneath a session in the Agents window's sessions list.](images/1_146/inline-session-actions.webp)

### チャットウィンドウ(プレビュー)

**Setting**: `setting(sessions.chatWindows.enabled)`

複数のチャットを同時に実行している場合、それらを1つのAgentsウィンドウにまとめると、切り替えが発生して待機中のチャットを見失う原因になります。チャットウィンドウを使用すると、チャットを独自のウィンドウで開き、チャット、エディター、ターミナルがタスクに適合するようにそのウィンドウを配置できます。

Stableでこのプレビュー機能を試すには、`setting(sessions.chatWindows.enabled)`を有効にしてください。VS Code Insidersではデフォルトで有効になっており、Stableではデフォルトで無効になっています。

ドキュメントで[チャットウィンドウ](https://code.visualstudio.com/docs/agents/run/agents-window#_open-chats-in-separate-windows)の詳細を確認してください。

チャットを新しいウィンドウで開くには、セッションリスト内のセッションまたはチャットを右クリックし、**Open in** > **New Window**を選択します。Agentsウィンドウからチャットをドラッグして新しいウィンドウを作成することもできます。**Move to Main Window**コマンドを使用して元のウィンドウに戻すことも可能です。

次の動画は、チャットを独自のウィンドウで開く様子を示しています。

<video src="images/1_146/chat-windows-open.mp4" title="Video showing a chat opened in a new window from the Agents window, with the chat beside its editors." autoplay loop controls muted></video>

チャットウィンドウには、1つ以上のセッションから複数のチャットを保持できます。タイトルバーで別のセッションを選択するか、別のウィンドウからチャットをドラッグするか、タイトルバーの左側にある**New Session** (<span class="dynamic-keybinding" data-command="sessions.chatWindow.newSession" data-osx="⌘N" data-win="Ctrl+N" data-linux="Ctrl+N"><span class="keybinding">⌘N</span> (Windows, Linux <span class="keybinding">Ctrl+N</span>)</span>)を選択してそのウィンドウで新しいセッションを開始します。チャットウィンドウは、VS Codeを再起動した後も、チャットとエディターを復元して開き直します。

チャットウィンドウ内のコンテンツはパーツに整理されており、ワークフローに合わせて自由に配置できます。

* **パーツの移動:**カードの上端にあるグラバーをつかんで、ウィンドウの別の側や、別のパーツの横にドラッグします。**Move Part Left**、**Move Part Right**、**Move Part Up**、**Move Part Down**を使用することもできます。
* **パーツ間でのタブの移動:**タブを別のパーツにドラッグするか、パーツの端にドロップしてそのパーツを分割します。コマンドパレットから**Move Editor to Part**または**Move Editor into New Part Left/Right/Above/Below**を使用して同様の操作を行うこともできます。エディタータブをチャット入力にドラッグして、コンテキストとしてチャットに添付します。
* **ターミナルの配置:**ターミナルをエディターの下またはチャットの下にドラッグすると、**Terminal Position**が**Under Editor**または**Under Chat**に設定されます。ウィンドウの下端にドロップすると**Full Width**に設定されます。ターミナルの**...**メニューから位置を変更することもできます。
* **レイアウトの切り替え:**タイトルバーの**Configure Layout**を使用して、チャットとエディターのどちらか一方、あるいは両方を並べて表示または上下に積み重ねて表示します。スタックレイアウトでは、**Agents: Toggle Chat Conversation**によりチャットが入力欄のみに折りたたまれ、エディターがウィンドウの残りの部分占有します。

**Developer: Reset Chat Window Layout**を使用して、ウィンドウを最初に開いた状態に戻します。

次の動画は、チャットウィンドウの再配置とレイアウトのリセットを示しています。

<video src="images/1_146/chat-windows-layout.mp4" title="Video showing parts and tabs of a chat window being rearranged, and the layout being reset." autoplay loop controls muted></video>

[issueを作成して](https://github.com/microsoft/vscode/issues)ご意見をお聞かせください。

### Agentsウィンドウでの拡張機能のインストールと管理(実験的)

Agent Customizationsの**Extensions**セクションでは、エディターウィンドウでの有効化状態を変更することなく、インストールされているどの拡張機能をAgentsウィンドウで実行するかを選択できます。これまでは、拡張機能を追加するにはエディターウィンドウに切り替えてインストールする必要がありました。このリリースでは、Agentsウィンドウを離れることなく、拡張機能の検索、インストール、アンインストールを行うことができます。

* **Marketplaceからのインストール**:検索を行うとMarketplaceもクエリされ、まだ持っていない一致する拡張機能が、パブリッシャー、インストール数、評価とともに一覧表示されます。拡張機能をインストールすると、VS Codeに追加され、Agentsウィンドウで有効になります。プレリリースなどの別のバージョンをインストールするには、**Install**の横にあるドロップダウンを使用してください。
* **インストール前に動作しない機能を確認する**: Agentsウィンドウのサポートを宣言せずにビュー、デバッガー、ステータスバーアイテム、ウォークスルーを提供している拡張機能には、サポートされていない機能の一覧を示す警告が表示されます。組織で許可されていないなどの理由でインストールできない拡張機能には、その理由が表示されます。
* **キーボードショートカットで開く**: <span class="dynamic-keybinding" data-command="workbench.view.extensions" data-osx="⇧⌘X" data-win="Ctrl+Shift+X" data-linux="Ctrl+Shift+X"><span class="keybinding">⇧⌘X</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+X</span>)</span>を押すか、**Extensions: Manage Extensions**を実行してセクションを開きます。エディターウィンドウでの拡張機能ビューのショートカットを変更している場合は、そのショートカットもAgentsウィンドウで機能します。

![Screenshot showing the Extensions section in the Agents window.](images/1_146/extensions-agents-window.webp)

### モデル比較機能の改善(プレビュー)

**Setting**: `setting(sessions.chat.compareAgents.tools.enabled)`

Agentsウィンドウの[モデルの比較](https://code.visualstudio.com/docs/agents/run/compare-models)機能を使用すると、複数のモデルに対して同じプロンプトを実行し、ジャッジ（判定機能）で結果を評価し、シンセサイザーでそれぞれの強みを統合できます。今回のリリースにより、比較の設定、整理、自動化がより簡単になりました。

* **チャットのみのレスポンスの判定と統合**:ワークスペースを選択せずに、ジャッジとシンセサイザーを追加できます。**Synthesize**を選択すると統合が開始され、元の試行を変更せずに新しいチャットが作成されます。
* **Copilot Fusionの比較**:試行、ジャッジ、またはシンセサイザーとしてFusionとそれがサポートする努力量ティアを選択します。
* **エージェントに評価を実行させる(実験的)**: `setting(sessions.chat.compareAgents.tools.enabled)`を有効にすると、エージェントがモデルの検出、比較の起動、結果と会話リファレンスの読み取りを行い、シナリオ全体にわたる調査結果を要約できるようになります。これらのツールはデフォルトでは無効になっており、モデルの比較が有効になっている必要があります。これらを無効にしても、手動での比較は引き続き利用できます。

### カンバス機能の改善(プレビュー)

**Setting**: `setting(chat.canvases.enabled)`

[カンバス](https://code.visualstudio.com/docs/agents/run/canvases)は、あなたとCopilotが計画、ダッシュボード、その他の成果物で協働するための共有型インタラクティブサーフェスです。今回のリリースでは、権限プロンプトが追加され、カンバスの検出機能と継続性が向上しました。

* **カンバス拡張機能の権限**: Copilot harnessセッションでは、カンバス拡張機能は、フックなどの特権機能を初期化する前に承認を求めます。
* **カンバスの検索と再オープン**:カンバスメニューでは、**Running**（実行中）のカンバスと、新しいインスタンスを作成できる**Available**（利用可能）なカンバスが区別されます。Agentsウィンドウでは、カンバスを作成またはインストールするためのアクションが**Discover More**の下に表示されます。
* **別のプロンプトなしで再開**:アクティブではないCopilot harnessセッションに戻ったとき、追加のメッセージを送信することなくカンバスが復元されます。
* **スムーズな再接続**:カンバスプロバイダーが再起動している間、最後のカンバス画像が再接続インジケーターとともに表示されたままになります。
* **チャットと一緒にカンバスを保持**:個別のチャットウィンドウでは、チャットがウィンドウから離れるとカンバスタブが閉じ、チャットと一緒に再度開くことができます。また、ウィンドウの再読み込み後も、フォーカスを奪うことなくカンバスが復元されます。

### コンピューター共有の設定(実験的)

**Setting**: `setting(sessions.chat.experimental.remoteEnvironmentsThisComputer)`

Agentsウィンドウのリモート環境エディターは、リモート接続を管理するための中央ハブです。今回のリリースでは、このコンピューターを他のクライアントと共有する方法を管理できるようになりました。共有が有効かどうかにかかわらず、ローカルセッションはこのコンピューター上で直接実行され続けます。

GitHub EnvironmentsまたはDev Tunnelsを介してこのコンピューターを共有するか、共有をオフにします。他のクライアントに表示されるコンピューター名を変更することもできます。

チャットの環境ピッカー、コマンドパレット、または共有オプションも提供するタイトルバーの**Remote Connections**メニュー（アンテナアイコン）から**Manage Remote Environments**を選んでエディターを開きます。

![Screenshot showing the This Computer section of the Remote Environments editor, sharing via Dev Tunnels under the name dev-workstation, above the Other Environments table.](images/1_146/remote-environments-this-computer.webp)

[リモートアクセス用にホストを利用可能にする方法](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions#_make-a-host-available-for-remote-access)の詳細をご確認ください。

### 仮想リポジトリに対するAgent Hostのサポート

VS Codeは仮想ワークスペースをサポートしており、[GitHubリポジトリをクローンせずに表示する](https://code.visualstudio.com/docs/sourcecontrol/github#_github-repositories-extension)などの操作が可能です。

以前はCopilot harnessが仮想リポジトリで動作しませんでした。今回のリリースで仮想リポジトリのサポートが追加されたため、ローカルフォルダの場合と同様にCopilotの機能やワークフローを使用できます。

## チャット

### VS CodeでCopilot CLIセッションを継続する(実験的)

VS Codeの外側のターミナルで[GitHub Copilot CLI](https://github.com/features/copilot/cli)を使用している場合、セッションをVS Codeに移動してそのまま作業を続けることができるようになりました。

CLIで`/code`、またはVS Code Insidersの場合は`/code-insiders`を入力します。CLIが終了し、VS Codeはそのセッションのフォルダに対応するウィンドウの「チャット」ビューで同じセッションを開きます（VS Codeが起動していない場合は起動します）。セッションは、会話履歴、モデルと推論の努力量、モード、および権限を維持します。

<video src="images/1_146/copilot-cli-code.mp4" title="Video showing the /code-insiders command in the Copilot CLI launching VS Code Insiders, which opens the same session in the Chat view with its history, model, and permissions." autoplay loop controls muted></video>

`/code`コマンドは、Copilot CLIでは実験的機能です。これには、実験的機能が有効化された(`/settings experimental on`) Copilot CLI 1.0.107以降が必要です。`--allow-tool`やセッションに対して付与した承認など、CLIプロセスにのみ適用される権限は引き継がれません。CLIは引き渡し前にそれらを一覧表示します。別のCopilot CLIプロセスがまだセッションを開いている場合、VS Codeは開く前に確認を求めます。CLIに戻るには、引き渡し時にCLIが表示する`copilot --resume`コマンドを実行します。

### バックグラウンド送信アクション用の設定可能なショートカット

**Setting**: `setting(chat.sendInBackgroundTip.enabled)`

Agentsウィンドウのコンポーザーで<span class="dynamic-keybinding" data-command="sessions.sendInBackground" data-osx="⌘Enter" data-win="Ctrl+Enter" data-linux="Ctrl+Enter"><span class="keybinding">⌘Enter</span> (Windows, Linux <span class="keybinding">Ctrl+Enter</span>)</span>を押すと、開かずに新しいセッションを開始できます。**Keyboard Shortcuts**で**Chat: Send in Background**のショートカットを再割り当てまたは削除できます。

オプションのヒントに、設定されたショートカットが表示され、**Keyboard Shortcuts**へのリンクが提供されます。`setting(chat.sendInBackgroundTip.enabled)`（実験的、デフォルトではオフ）で有効にします。

## MCP

### MCPを介したスキル(プレビュー)

**Setting**: `setting(chat.agentHost.mcpSkills.enabled)`

今回のVS Codeのリリースでは、SEP-2640 [Skills over MCP](https://github.com/modelcontextprotocol/ext-skills)のサポートが追加され、MCPサーバーがモデルに自動的にスキルを提供できるようになりました。

スキルを提供するMCPサーバーに最初に接続するとき、モデルコンテキストへのそれらのスキルの取り込みを許可するかどうか尋ねられます。その後、モデルはこれらのスキルと対話できるようになり、Agent Customizationsエディターの**Skills**タブで確認できます。

## 信頼性とセキュリティ

### 権限プロンプトの改善

以前のCopilot harnessでは、ウェブ取得、ターミナルコマンド、ファイル読み取りなどの操作に対して、広すぎるツールレベルの許可が提案されていました。例えば、URLを取得する場合のデフォルトのアクションは「このセッションで許可(Allow in this Session)」であり、モデルがそのセッション中に任意のURLにアクセスできるようになっていました。

今回の変更により、権限プロンプトがより詳細になり、デフォルトで特定のドメイン、コマンド、ディレクトリに対する許可が追加されるようになりました。

### サンドボックスでの環境変数のマスク

**Setting**: `setting(chat.agent.sandbox.credentials.envVars)`

機密情報を保護するために、サンドボックス化されたセッションでどの環境変数をマスクし、エージェントツールから隠すかを設定できます。サンドボックス化されたツールにはプレースホルダーが渡され、実際の値は承認されたHTTPS宛先にのみ提供されます。

この例では、サンドボックス化によって`API_TOKEN`環境変数の値がプレースホルダーに置き換えられます。実際の値は、`injectHosts`にリストされているホスト（ここでは`api.example.com`）への外向きのHTTPSリクエストでのみ復元されます。他のホストへのリクエストではプレースホルダーが保持され、実際の値は受け取られません。

```json
{
    "chat.agent.sandbox.credentials.envVars": {
        "API_TOKEN": {
            "injectHosts": ["api.example.com"]
        }
    }
}
```

設定にはシークレットの値ではなく変数名を入力してください。Windowsでは、環境変数のマスクにローカルネットワークアクセスが必要です。macOSおよびWindowsでは、OS証明書の信頼を必要とするツールに対してサンドボックスCA証明書を信頼してください。

詳細については、[サンドボックスのネットワークアクセス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_configure-network-access)と[証明書の信頼](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_trust-the-sandbox-ca-certificate-on-windows-and-macos)を参照してください。

### チャット入力欄でのサンドボックスステータス表示

「権限」メニューを開かなくても、ターミナルのサンドボックス化が有効かどうかを確認できます。エディターとAgentsウィンドウの両方で、「ターミナルのサンドボックス化(Sandboxing for terminal)」がオンになっている場合、空のチャット入力欄に**(sandbox enabled)**と表示されます。このプレースホルダーは、チャットを切り替えたり設定を変更したりしても同期されたままになります。

![Screenshot showing the chat input placeholder reading Chat with Copilot (sandbox enabled).](images/1_146/sandbox-enabled-placeholder.webp)


## アクセシビリティ

### 「ようこそ」ページでの視覚的なキーボードフォーカス

「ようこそ」ページ自体にキーボードフォーカスがあるときに見やすい枠線が表示されるため、ナビゲーション中現在地を把握できます。このページは、スクリーンリーダーユーザーに対してもフォーカス可能なまま維持されます。

## エディターのエクスペリエンス

### Mermaid 12のサポート

チャット、マークダウンプレビュー、ノートブックでMermaidダイアグラムをレンダリングする際、VS CodeでMermaid 12が使用されるようになりました。ユースケース図を含む新しいダイアグラムタイプを使用できるようになり、更新された自動レイアウト動作のメリットを活用できます。

| 以前: Mermaid 11 | 今後: Mermaid 12 |
| --- | --- |
| ![Screenshot showing Mermaid 11 rendering with older flowchart and subgraph layouts and a use-case diagram error.](images/1_146/mermaid-11.png) | ![Screenshot showing Mermaid 12 rendering with updated flowchart and subgraph layouts and a rendered use-case diagram.](images/1_146/mermaid-12.png) |

### 統合ブラウザーでのローカルHTMLファイルのアドレスのコピー

[統合ブラウザー](https://code.visualstudio.com/docs/debugtest/integrated-browser)でローカルHTMLファイルをプレビューする際、その`file://`アドレスを選択してコピーし、外部ブラウザーやターミナルに貼り付けることができます。

## エンタープライズ

### エンタープライズプロキシの背後でのCopilotセッション

ローカル、WSL、またはローカルのDev Containerで実行されている場合、Copilotセッションは、プロキシ自動設定(PAC)やKerberos認証を含め、VS Codeの[プロキシ設定](https://code.visualstudio.com/docs/setup/network)に従います。組織のルーティングルールにより、すべてのリクエストを単一のプロキシ経由で強制するのではなく、宛先ごとに異なるプロキシまたは直接接続を選択できます。

### ポリシー制限に関する組織のヘルプリンク

組織は、[enterprise-managed settings](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)で`communication.support.url`を設定することで、ブロックされた開発者を独自のヘルプページに誘導できます。従業員が組織のCopilot使用ポリシーやサポート案内を確認できるページへのURLを指定することをお勧めします。有効な絶対HTTPまたはHTTPS URLを指定すると、無効化されたAgentや組織で無効化されたモデルなどのサポート対象のポリシー制限に**Contact Admin**リンクが追加されます。

たとえば、組織の管理設定では次のようになります。

```json
{
  "communication": {
    "support": {
      "url": "https://ai.example.com/your-companys-ai-landing-support-page"
    }
  }
}
```

### canvas拡張機能のエンタープライズ制御

Copilotハネスセッションでは、`strictPluginOnlyCustomization`により、スタンドアロンのスキル、エージェント、フック、MCPサーバーがすでに制限されていました。今回の変更により、ユーザー、プロジェクト、セッションディレクトリからのスタンドアロンのcanvas拡張機能もブロックされるため、管理者は使用されるcanvas拡張機能が適格なプラグインからのものであることを必須にできます。

[enterprise-managed settings](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-enterprise/use-managed-settings/get-started)で`true`を使用して、サポートされているすべてのスタンドアロンカテゴリをブロックしつつ、適格なプラグインコンテンツを許可します。

```json
{
  "strictPluginOnlyCustomization": true
}
```

選択したカテゴリのみを制限するには、`true`を`"skills"`、`"agents"`、`"hooks"`、`"mcp"`、`"extensions"`のいずれかを含むリストに置き換えます。

> **注:**ブール値のみをサポートするVS Codeの`ChatStrictPluginOnlyCustomization`ポリシーは、canvas拡張機能を制御しません。これらはCopilot SDKが管理するため、上記のCopilot管理設定を使用してください。

ポリシーの詳細については、[enterprise-managed settings reference](https://docs.github.com/en/copilot/reference/enterprise-administrators/enterprise-managed-settings)を参照してください。

## 非推奨になった機能と設定

### このリリースでの新しい非推奨情報

* [The Local harness is deprecated](#copilot-harness-and-deprecation-of-the-local-harness)。2027年2月に削除される予定です。

### 今後非推奨になる予定の機能

なし

## 主な修正

### エージェントの編集メトリックにおける過剰カウントの修正

[GitHub Copilot usage metrics](https://docs.github.com/en/copilot/reference/copilot-usage-metrics)を介して報告されるエージェントの編集メトリックでは、編集間の変更されていないテキストが新規追加または削除されたコードとしてカウントされなくなりました。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

### Issueの追跡

Issue追跡への貢献者:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

### pull request

`vscode`への貢献:

* [@Aditya-kumar-yadav (Aditya Kumar Yadav)](https://github.com/Aditya-kumar-yadav): terminal: collapseTildePathの部分文字列の衝突と正確なホームの折りたたみを修正[PR #343203](https://github.com/microsoft/vscode/pull/343203)
* [@alok-108 (Alok Pandey)](https://github.com/alok-108): debug:例外ブレークポイントのモードをデバッグアダプターに送信[PR #341972](https://github.com/microsoft/vscode/pull/341972)
* [@andysalerno (Andy Salerno)](https://github.com/andysalerno):エージェントホストのチャットでCopilot Fusionの推論を表示[PR #346434](https://github.com/microsoft/vscode/pull/346434)
* [@Carrotstudiosoftwarehouse (Carrotstudio.it)](https://github.com/Carrotstudiosoftwarehouse):プロンプトのURL確認ダイアログで完全なURIにアクセスできるように維持[PR #332937](https://github.com/microsoft/vscode/pull/332937)
* [@Chethan616 (Chethan Krishna)](https://github.com/Chethan616):インラインチャットウィジェットの下の空白をクリックしたときにターミナルにフォーカスが当たらない問題を修正[PR #334804](https://github.com/microsoft/vscode/pull/334804)
* [@ericbaum (Eric Baum)](https://github.com/ericbaum): mcp:ホームディレクトリ検出用のアダプターにURIベースのdefaultCwdを使用[PR #345650](https://github.com/microsoft/vscode/pull/345650)
* [@genius-0963 (Saurabh Sungh)](https://github.com/genius-0963): #345692の修正:新しいドラフトセッションに置き換える際にドラフトのオープンエディターを維持[PR #345807](https://github.com/microsoft/vscode/pull/345807)
* [@LuisPeixoto (Luis Peixoto)](https://github.com/LuisPeixoto): Fix Hooks section description [PR #346593](https://github.com/microsoft/vscode/pull/346593)
* [@maxteneff (Max Bartenev)](https://github.com/maxteneff):すでに開いているターミナルでparentTerminalが無視される問題を修正[PR #342420](https://github.com/microsoft/vscode/pull/342420)
* [@mcumming (Michael Cummings (MSFT))](https://github.com/mcumming)
  * Marketplaceの403応答によって繰り返しサインインが求められる問題を修正[PR #343686](https://github.com/microsoft/vscode/pull/343686)
  * プライベートMarketplace拡張機能のブロック:ワークベンチのUXを追加し、ゲート処理を更新[PR #341049](https://github.com/microsoft/vscode/pull/341049)
  * リダイレクト時にオリジン間でリクエストの資格情報を転送しないように修正[PR #343690](https://github.com/microsoft/vscode/pull/343690)
  * Marketplaceの保護されたリソースの検出結果をキャッシュして結合[PR #343687](https://github.com/microsoft/vscode/pull/343687)
* [@minwookshin (Minwook Shin)](https://github.com/minwookshin):明示的なインライン編集のガターメニューの表示状態を尊重[PR #339575](https://github.com/microsoft/vscode/pull/339575)
* [@monil-patel](https://github.com/monil-patel): VS Codeの設定を通じたポリシーヘルパーの登録を許可[PR #345712](https://github.com/microsoft/vscode/pull/345712)
* [@nkramber](https://github.com/nkramber)
  * ターミナルエディターを別Editor Groupに移動した後も動作するように維持[PR #339488](https://github.com/microsoft/vscode/pull/339488)
  * PATHに含まれていない場合にログインシェルのパスでターミナルプロファイルを検索[PR #339556](https://github.com/microsoft/vscode/pull/339556)
* [@RealThanhNguyxn (Thanh Nguyen)](https://github.com/RealThanhNguyxn):プロセスタスクのコマンドパスで未解決の変数を維持(#160891を修正) [PR #316369](https://github.com/microsoft/vscode/pull/316369)
* [@rksharma-owg (RKS)](https://github.com/rksharma-owg)
  * tasks:プロバイダーのファンアウトを防ぐためにITaskHandleDTOを通じてタスクタイプを渡す[PR #336159](https://github.com/microsoft/vscode/pull/336159)
  * 完了通知の前に最終的なタスクマーカーをフラッシュ[PR #339551](https://github.com/microsoft/vscode/pull/339551)
  * 同じリソースからの個別のタスクエラーを保持[PR #339550](https://github.com/microsoft/vscode/pull/339550)
* [@ShehabSherif0 (Shehab Sherif)](https://github.com/ShehabSherif0):アクセシビリティシグナルのプロパティ変更検出における重複した条件を修正[PR #303604](https://github.com/microsoft/vscode/pull/303604)
* [@SimonSiefke (Simon Siefke)](https://github.com/SimonSiefke)
  * perf:多数のテストを実行する際のTest Explorerの動作を高速化[PR #345896](https://github.com/microsoft/vscode/pull/345896)
  * fix:ノートブックのテキストdiffエディターにおけるメモリリークを修正[PR #331805](https://github.com/microsoft/vscode/pull/331805)
  * fix:カラーピッカーにおけるメモリリークを修正[PR #345461](https://github.com/microsoft/vscode/pull/345461)
  * fix: aiSearchModelにおけるメモリリークを修正[PR #342528](https://github.com/microsoft/vscode/pull/342528)
  * fix:ファイル検索リスナーにおけるメモリリークを修正[PR #345781](https://github.com/microsoft/vscode/pull/345781)
  * fix:ターミナルの検索ウィジェットにおけるメモリリークを修正[PR #346139](https://github.com/microsoft/vscode/pull/346139)
  * fix:検索進捗エミッターにおけるメモリリークを修正[PR #346126](https://github.com/microsoft/vscode/pull/346126)
  * perf:メモリ使用量を24 kB削減[PR #342397](https://github.com/microsoft/vscode/pull/342397)
  * fix:タスクプロバイダーのカウンターのバグを修正[PR #339387](https://github.com/microsoft/vscode/pull/339387)
  * fix:マーカーリソースマップにおけるメモリリークを修正[PR #346501](https://github.com/microsoft/vscode/pull/346501)
  * fix: debouncedObservableにおけるメモリリークを修正[PR #346498](https://github.com/microsoft/vscode/pull/346498)
  * fix:キーバインド検索におけるメモリリークを修正[PR #346268](https://github.com/microsoft/vscode/pull/346268)
* [@sumit-2007-git (Sumit kumar)](https://github.com/sumit-2007-git): fix(chat):幅の狭いチャットでのオーバーフローを防ぐために提案されたプロンプトのタイトルを切り詰める(#275257を修正) [PR #345436](https://github.com/microsoft/vscode/pull/345436)
* [@vscodebot-pr (VS Code PR Bot)](https://github.com/vscodebot-pr)
  * fix:レンダラーがアタッチされる前のターミナルのスクロール操作を保護(#339313を修正) [PR #339330](https://github.com/microsoft/vscode/pull/339330)
  * fix:セル破棄中のノートブックのカーソル選択の表示を保護(#328986を修正) [PR #329000](https://github.com/microsoft/vscode/pull/329000)
* [@xingsy97 (xingsy97)](https://github.com/xingsy97): terminal:有効なスタイルシーケンスを誤って拒否するタイプアヘッド予測を修正[PR #305103](https://github.com/microsoft/vscode/pull/305103)
* [@zohnannor](https://github.com/zohnannor): fix:ミニマップに常に不透明度が適用される原因となる回帰を削除[PR #311689](https://github.com/microsoft/vscode/pull/311689)

<!-- RELEASE_THANK_YOU_END -->
---

新しい機能が準備でき次第すぐにお試しいただくことを強く推奨しておりますので、ぜひ頻繁にこちらを確認して新機能をご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

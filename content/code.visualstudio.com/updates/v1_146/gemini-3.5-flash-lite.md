---
Order: 156
TOCTitle: "1.146"
PageTitle: "Visual Studio Code 1.146"
MetaDescription: "Visual Studio Code 1.146の新機能"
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

重要な作業のために思考力を温存しましょう。Inbox modeは、エージェントがモデルの比較を行っている間も、適切なセッションをレーダーに捉え続けます。チャットウィンドウと拡張機能を使用して、タスクに合わせてエージェントのワークスペースを構築します。

* [Inbox mode (Experimental)](#inbox-mode-for-sessions-experimental):すべてのプロジェクトの中で、注意が必要なセッションに集中し、他のセッションは後で確認できるようにスヌーズします。

* [Model comparison (Preview)](#model-comparison-improvements-preview): Copilot Fusionを交えて結果を比較したり、エージェントに比較を実行させたりできます。

* [Chat windows (Preview)](#chat-windows-preview):チャットに専用のウィンドウを割り当て、タスクに合わせてチャット、エディター、ターミナルを再配置します。

* [Extensions in the Agents window (Experimental)](#install-and-manage-extensions-in-the-agents-window-experimental):より充実したエージェント体験のために拡張機能を検索してインストールします。

* [Local harness deprecation](#copilot-harness-and-deprecation-of-the-local-harness): 2027年2月のLocal harness削除の前に、Copilot harnessに移行してください。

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

## Agents

### Copilot harnessとLocal harnessの非推奨化

Copilot harnessは最新のエージェントharnessであり、[VS Code 1.143](https://code.visualstudio.com/updates/v1_143#_copilot-harness-as-the-default)以降、新規セッションのデフォルトとなっています。これはCopilot SDKをベースに構築されており、Copilot製品間で動作、機能、改善を統一するのに役立つ共有基盤です。Copilot harnessのセッションは[Agent Host](https://code.visualstudio.com/docs/agents/concepts/agent-host)を介して実行されるため、バックグラウンドで実行し続けながら、VS CodeのエディターウィンドウとAgentsウィンドウの両方からアクセスできます。組織にとっても、Copilot harnessはLocal harnessにはない管理されたサンドボックスおよび権限ポリシーを適用します。

Copilot harnessをデフォルトとして使用したフィードバックを共有してくださった皆様に感謝いたします。皆様からのフィードバックによりharnessのエクスペリエンスが形作られており、この次のステップでも私たちを導き続けてくれます。このリリースより、**Local harnessは非推奨となり、3か月後（2027年2月）に削除されます**。

* **今後3か月間**:ワークフローを移行している間も引き続きLocal harnessを使用できますが、機能的には凍結されます。新機能や改善はCopilot harnessに重点が置かれ、Local harnessでサポートされる保証はありません。
* **3か月後**: Local harnessは利用できなくなります。VS Code 1.142で導入された、[Local harnessをデフォルトとして維持する](https://code.visualstudio.com/docs/enterprise/manage-ai-settings#_keep-local-harness-as-default)ための企業管理設定`vscode.temporaryDefaultToLocalHarness`も削除されます。

Copilot harnessは新規セッションですでにデフォルトになっているため、新しいアクションを実行する必要がない場合があります。Copilot harnessを使用していることを確認するには、新しいセッションを開始するときにharnessピッカーで**Copilot**を探してください。

![Screenshot showing Copilot selected in the harness picker with a hover description of its Copilot SDK and Agent Host integration.](images/1_146/harness-copilot-description.webp)

まだLocal harnessを使用している場合は、2027年2月までにCopilot harnessへ完全に移行する計画を立ててください。[Local-to-Copilot harness transition guide](https://code.visualstudio.com/docs/agents/run/move-to-copilot)では、カスタマイズの互換性、既存のLocalの会話の継続、および組織へのロールアウトと検証について説明しています。問題が発生した場合は、[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### セッションの受信トレイモード(実験的)

**Setting**: `setting(sessions.list.inboxEnabled)`

各ワークスペースを確認しなくても、エージェントの状況を把握できます。Inbox modeを使用すると、注意が必要な項目、実行中の項目、マージ準備が完了した項目を1つのビューで確認できます。

`setting(sessions.list.inboxEnabled)`設定（デフォルトではオフ）を有効にしてから、Agentsウィンドウのセッションリストで**Grouping > Inbox Mode**を選択します。

![Screenshot showing Inbox Mode selected in the Grouping menu in the Agents window.](images/1_146/sessions-inbox-mode.webp)

注意が必要なセッションは、**Working**、**Ready to merge**、**On hold**、**Done**グループの上の最上部に表示されます。後回しにできるセッションの場合は、**Dismiss from Inbox**、**Put on Hold**、または**Snooze**を使用して脇に置きます。気が変わった場合は**Undo**を選択します。

セッションを非表示にしてもアーカイブされません。アーカイブするには、**Mark Session as Done**を選択します。

![Screenshot showing sessions needing attention in the Inbox above the Working, Ready to merge, On hold, and Done categories.](images/1_146/sessions-inbox.webp)

### セッションリストのインラインアクション(実験的)

**Setting**: `setting(sessions.list.inlineActions)`

Agentsウィンドウのセッションリストから直接、失敗したチェックの修正やレビューコメントへの対応を行います。この設定（デフォルトではオフ）を有効にすると、チェックの修正、コメントへの対応、またはその両方を行うためのインラインアクションが表示されます。

各大アクションは、その行のセッションまたはネストされたセッションに対して、ウィンドウを開くことなくバックグラウンドでリクエストを送信します。この設定によってAgent Mergeが有効になったり、アクションの権限が変更されたりすることはありません。

![Screenshot showing an Address Comments button beneath a session in the Agents window's sessions list.](images/1_146/inline-session-actions.webp)

### Chat windows (Preview)

**Setting**: `setting(sessions.chatWindows.enabled)`

複数のチャットを同時に実行している場合、それらをすべて1つのAgentsウィンドウに保持していると、ウィンドウを切り替える必要が生じ、待機中のチャットが見えなくなってしまいます。チャットウィンドウを使用すると、チャットを独自のウィンドウで開き、タスクに合わせてチャット、エディター、ターミナルが収まるようにそのウィンドウを配置できます。

Stableでこのプレビュー機能を試すには、`setting(sessions.chatWindows.enabled)`を有効にします。VS Code Insidersではデフォルトで有効になっており、Stableではデフォルトでオフになっています。

詳細については、ドキュメントの[chat windows](https://code.visualstudio.com/docs/agents/run/agents-window#_open-chats-in-separate-windows)を参照してください。

チャットを新しいウィンドウで開くには、セッションリスト内のセッションまたはチャットを右クリックして**Open in** > **New Window**を選択します。Agentsウィンドウからチャットをドラッグして新しいウィンドウを作成することもできます。**Move to Main Window**コマンドを使用して元のウィンドウに戻すことも可能です。

次のビデオでは、独自のウィンドウでチャットを開く様子を示しています。

<video src="images/1_146/chat-windows-open.mp4" title="Video showing a chat opened in a new window from the Agents window, with the chat beside its editors." autoplay loop controls muted></video>

チャットウィンドウには、1つ以上のセッションから複数のチャットを保持できます。タイトルバーで別のセッションを選択したり、別のウィンドウからチャットをドラッグしたり、タイトルバーの左側にある**New Session** (<span class="dynamic-keybinding" data-command="sessions.chatWindow.newSession" data-osx="⌘N" data-win="Ctrl+N" data-linux="Ctrl+N"><span class="keybinding">⌘N</span> (Windows, Linux <span class="keybinding">Ctrl+N</span>)</span>)を選択してそのウィンドウで新しいセッションを開始したりします。チャットウィンドウは、VS Codeを再起動した後もチャットやエディターとともに再度開きます。

チャットウィンドウ内のコンテンツはパーツに整理されており、ワークフローに合わせて自由に配置できます。

* **パーツの移動:**カードの上端にあるグラバーを使用してパーツをウィンドウの別の側にドラッグするか、別のパーツの横にドラッグします。**Move Part Left**、**Move Part Right**、**Move Part Up**、**Move Part Down**を使用することもできます。
* **パーツ間でのタブの移動:**タブを別のパーツにドラッグするか、パーツの端にドロップしてそのパーツを分割します。コマンドパレットから同様の操作を行うには、**Move Editor to Part**または**Move Editor into New Part Left/Right/Above/Below**を使用します。エディタータブをチャット入力にドラッグして、コンテキストとしてチャットに添付します。
* **ターミナルの配置:**ターミナルをエディターの下またはチャットの下にドラッグすると、**Terminal Position**が**Under Editor**または**Under Chat**に設定されます。ウィンドウの下端にドロップすると**Full Width**に設定されます。ターミナルの**...**メニューから位置を変更することもできます。
* **レイアウトの切り替え:**タイトルバーの**Configure Layout**を使用して、チャット、エディター、またはその両方を並べて表示したり、積み重ねて表示したりします。スタックレイアウトでは、**Agents: Toggle Chat Conversation**によってチャットが入力のみに折りたたまれるため、エディターがウィンドウの残りの部分を占有します。

**Developer: Reset Chat Window Layout**を使用して、ウィンドウを最初に開いた状態に戻します。

次のビデオでは、チャットウィンドウの再配置とレイアウトのリセットを示しています。

<video src="images/1_146/chat-windows-layout.mp4" title="Video showing parts and tabs of a chat window being rearranged, and the layout being reset." autoplay loop controls muted></video>

[issueを作成して](https://github.com/microsoft/vscode/issues)ご意見をお聞かせください。

### Agentsウィンドウでの拡張機能のインストールと管理(実験的)

Agent Customizationsの**Extensions**セクションを使用すると、エディターウィンドウでの有効状態を変更せずに、Agentsウィンドウで実行するインストール済み拡張機能を選択できます。以前は、拡張機能を追加するにはエディターウィンドウに切り替えてインストールする必要がありました。このリリースでは、Agentsウィンドウを離れることなく拡張機能の検索、インストール、アンインストールを行うことができます。

* **マーケットプレイスからのインストール**:検索を行うとマーケットプレイスもクエリされ、まだ所持していない一致する拡張機能が、そのパブリッシャー、インストール数、評価とともにリストされます。拡張機能をインストールすると、それがVS Codeに追加され、Agentsウィンドウで有効になります。プレリリースなどの別のバージョンをインストールするには、**Install**の横にあるドロップダウンを使用します。
* **インストールする前に動作しない機能を把握する**: Agentsウィンドウのサポートを宣言せずに、ビュー、デバッガー、ステータスバー項目、またはウォークスルーを提供している拡張機能には、サポートされていない機能のリストが表示されます。組織で許可されていないなどの理由でインストールできない拡張機能には、その理由が表示されます。
* **キーボードショートカットで開く**: <span class="dynamic-keybinding" data-command="workbench.view.extensions" data-osx="⇧⌘X" data-win="Ctrl+Shift+X" data-linux="Ctrl+Shift+X"><span class="keybinding">⇧⌘X</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+X</span>)</span>を押すか、**Extensions: Manage Extensions**を実行してセクションを開きます。エディターウィンドウでの拡張機能ビューのショートカットを変更した場合、そのショートカットはAgentsウィンドウでも機能します。

![Screenshot showing the Extensions section in the Agents window.](images/1_146/extensions-agents-window.webp)

### Model comparison improvements (Preview)

**Setting**: `setting(sessions.chat.compareAgents.tools.enabled)`

Agentsウィンドウの[Compare Models](https://code.visualstudio.com/docs/agents/run/compare-models)を使用すると、複数のモデル間で同じプロンプトを実行し、ジャッジでその結果を評価し、シンセサイザーでそれぞれの長所を組み合わせることができます。このリリースにより、比較の構成、整理、および自動化がより簡単になりました。

* **チャットのみのレスポンスのジャッジと合成**:ワークスペースを選択せずにジャッジとシンセサイザーを追加します。**Synthesize**を選択すると合成が開始され、元の試行を変更せずに新しいチャットが作成されます。
* **Copilot Fusionの比較**:試行、ジャッジ、またはシンセサイザー用にFusionとそれがサポートする努力度ティアを選択します。
* **エージェントに評価を実行させる(Experimental)**: `setting(sessions.chat.compareAgents.tools.enabled)`を有効にすると、エージェントがモデルの検出、比較の起動、結果と会話リファレンスの読み取りを行い、シナリオ全体にわたる所見を要約できるようになります。このツールはデフォルトではオフになっており、Compare Modelsが有効になっている必要があります。無効にしても、手動での比較は引き続き利用できます。

### Canvases improvements (Preview)

**Setting**: `setting(chat.canvases.enabled)`

[Canvases](https://code.visualstudio.com/docs/agents/run/canvases)は、あなたとCopilotが計画、ダッシュボード、その他の成果物について共同作業を行うための共有型のインタラクティブサーフェスです。このリリースでは、権限プロンプトが追加され、canvasの検出と継続性が向上しています。

* **canvas拡張機能の権限**: Copilot harnessセッションでは、canvas拡張機能は、フックなどの特権機能を初期化する前に承認を求めます。
* **canvasの検出と再開**: canvasメニューでは、実行中の**Running** canvasと、新しいインスタンスを作成できる利用可能な**Available** canvasが区別されます。Agentsウィンドウでは、canvasを作成またはインストールするためのアクションが**Discover More**の下に表示されます。
* **別のプロンプトなしで再開**:非アクティブだったCopilot harnessセッションに戻ると、別のメッセージを送信することなくそのcanvasが復元されます。
* **よりスムーズな再接続**: canvasプロバイダーの再起動中、最後のcanvas画像は再接続インジケーターとともに表示されたままになります。
* **canvasをチャットと一緒に保持する**:個別のチャットウィンドウでは、チャットがウィンドウから離れるとcanvasタブが閉じ、チャットと一緒に再度開くことができます。また、ウィンドウをリロードした後も、フォーカスを奪うことなくcanvasが復元されます。

### Configure computer sharing (Experimental)

**Setting**: `setting(sessions.chat.experimental.remoteEnvironmentsThisComputer)`

AgentsウィンドウのRemote Environmentsエディターは、リモート接続を管理するための中央の場所です。このリリースでは、このコンピューターを他のクライアントと共有する方法を管理できるようになりました。共有が有効かどうかにかかわらず、ローカルセッションはこのコンピューター上で直接実行され続けます。

GitHub EnvironmentsまたはDev Tunnelsを介してこのコンピューターを共有するか、共有をオフにします。他のクライアントに表示されるコンピューター名に変更することもできます。

チャット内の環境ピッカー、コマンドパレット、またはタイトルバーの**Remote Connections**メニュー（アンテナアイコン）から**Manage Remote Environments**を使用してエディターを開きます。このメニューからも同じ共有オプションを提供しています。

![Screenshot showing the This Computer section of the Remote Environments editor, sharing via Dev Tunnels under the name dev-workstation, above the Other Environments table.](images/1_146/remote-environments-this-computer.webp)

[リモートアクセスのホストを有効にする方法](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions#_make-a-host-available-for-remote-access)の詳細を確認してください。

### 仮想リポジトリのAgent Hostサポート

VS Codeは仮想ワークスペースをサポートしており、[GitHubリポジトリをクローンせずに表示する](https://code.visualstudio.com/docs/sourcecontrol/github#_github-repositories-extension)などの操作を行うことができます。

Copilot harnessはこれまで仮想リポジトリでは動作しませんでした。このリリースでは仮想リポジトリのサポートが追加されたため、ローカルフォルダと同じCopilotの機能とワークフローを使用できます。

## Chat

### Continue a Copilot CLI session in VS Code (Experimental)

VS Codeの外側のターミナルで[GitHub Copilot CLI](https://github.com/features/copilot/cli)を操作しているときに、セッションをVS Codeに移動して続行できるようになりました。

CLIに`/code`（VS Code Insidersの場合は`/code-insiders`）を入力します。CLIが終了し、VS CodeはセッションのフォルダのウィンドウのChatビューで同じセッションを開きます（VS Codeが実行されていない場合は起動します）。セッションは、会話履歴、モデルと推論の努力度、モードと権限を保持します。

<video src="images/1_146/copilot-cli-code.mp4" title="Video showing the /code-insiders command in the Copilot CLI launching VS Code Insiders, which opens the same session in the Chat view with its history, model, and permissions." autoplay loop controls muted></video>

`/code`コマンドはCopilot CLIでは実験的機能です。これには、実験的機能が有効になっている（`/settings experimental on`）Copilot CLI 1.0.107以降が必要です。`--allow-tool`やセッションに対して付与した承認など、CLIプロセスにのみ適用される権限は引き継がれず、CLIは引き渡し前にそれらをリストします。別のCopilot CLIプロセスがセッションを開いたままにしている場合、VS Codeは開く前に確認を求めます。CLIに戻るには、引き渡し時にCLIが表示する`copilot --resume`コマンドを実行します。

### バックグラウンド送信アクションの設定可能なショートカット

**Setting**: `setting(chat.sendInBackgroundTip.enabled)`

Agentsウィンドウのコンポーザーで<span class="dynamic-keybinding" data-command="sessions.sendInBackground" data-osx="⌘Enter" data-win="Ctrl+Enter" data-linux="Ctrl+Enter"><span class="keybinding">⌘Enter</span> (Windows, Linux <span class="keybinding">Ctrl+Enter</span>)</span>を押すと、開かずに新しいセッションを開始できます。**Keyboard Shortcuts**で**Chat: Send in Background**のショートカットを再バインドまたは削除できます。

オプションのヒントには、設定されたショートカットが表示され、**Keyboard Shortcuts**へのリンクが示されます。`setting(chat.sendInBackgroundTip.enabled)`（実験的機能、デフォルトではオフ）で有効にします。

## MCP

### Skills over MCP (Preview)

**Setting**: `setting(chat.agentHost.mcpSkills.enabled)`

このバージョンのVS Codeでは、SEP-2640 [Skills over MCP](https://github.com/modelcontextprotocol/ext-skills)のサポートが追加され、MCPサーバーがモデルにスキルを自動的に提供できるようになりました。

スキルを提供するMCPサーバーに初めて接続するときに、モデルコンテキストへのそれらの許可を求められます。その後、モデルはこれらのスキルと対話できるようになり、Agent Customizationsエディターの**Skills**タブで確認できます。

## Trust and security

### Improved permission prompts

Copilot harnessは以前、ウェブのフェッチ、ターミナルコマンド、ファイル読み取りなどの操作に対して、広範すぎるツールレベルの許可を提案していました。たとえば、URLをフェッチする場合のデフォルトのアクションは「Allow in this Session」であり、モデルはそのセッション中に任意のURLにアクセスできるようになっていました。

現在、権限プロンプトはよりきめ細かくなっており、デフォルトで特定のドメイン、コマンド、ディレクトリの許可が追加されます。

### サンドボックスでの環境変数のマスク

**Setting**: `setting(chat.agent.sandbox.credentials.envVars)`

機密情報を保護するために、サンドボックス化されたセッションでどの環境変数をマスクし、エージェントツールから隠すかを構成できます。サンドボックス化されたツールはプレースホルダーを受け取り、実際の値は承認されたHTTPS宛先にのみ提供されます。

この例では、サンドボックス化によって`API_TOKEN`環境変数の値がプレースホルダーに置き換えられます。実際の値は、`injectHosts`にリストされているホスト（ここでは`api.example.com`）への発信HTTPSリクエストにおいてのみ復元されます。他のホストへのリクエストではプレースホルダーが保持され、実際の値は取得されません。

```json
{
    "chat.agent.sandbox.credentials.envVars": {
        "API_TOKEN": {
            "injectHosts": ["api.example.com"]
        }
    }
}
```

設定には秘密の値ではなく変数名を入力してください。Windowsでは、環境変数のマスキングにローカルネットワークアクセスが必要です。macOSおよびWindowsでは、OSの証明書信頼を必要とするツールのためにサンドボックスCA証明書を信頼してください。

詳細については、[sandbox network access](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_configure-network-access)と[certificate trust](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_trust-the-sandbox-ca-certificate-on-windows-and-macos)を参照してください。

### チャット入力におけるサンドボックスのステータス

権限メニューを開かずに、ターミナルのサンドボックス化が有効になっているかどうかを確認できます。エディターとAgentsウィンドウの両方で、**Sandboxing for terminal**がオンの場合、空のチャット入力に**(sandbox enabled)**が表示されます。プレースホルダーは、チャットを切り替えたり設定を変更したりしても同期されたままになります。

![Screenshot showing the chat input placeholder reading Chat with Copilot (sandbox enabled).](images/1_146/sandbox-enabled-placeholder.webp)


## Accessibility

### Welcome画面での視覚的なキーボードフォーカス

Welcomeページ自体にキーボードフォーカスがあるときに見やすい外枠が表示されるため、ナビゲーション中に現在位置を追跡できます。このページはスクリーンリーダーユーザーに対してもフォーカス可能なままになります。

## Editor Experience

### Mermaid 12 support

VS Codeは、チャット、Markdownプレビュー、ノートブックでMermaidダイアグラムをレンダリングする際にMermaid 12を使用するようになりました。ユースケース図などの新しいダイアグラムタイプを使用できるようになり、更新された自動レイアウト動作の恩恵を受けることができます。

| Before: Mermaid 11 | After: Mermaid 12 |
| --- | --- |
| ![Screenshot showing Mermaid 11 rendering with older flowchart and subgraph layouts and a use-case diagram error.](images/1_146/mermaid-11.png) | ![Screenshot showing Mermaid 12 rendering with updated flowchart and subgraph layouts and a rendered use-case diagram.](images/1_146/mermaid-12.png) |

### Integrated BrowserでのローカルHTMLファイルのアドレスのコピー

[Integrated Browser](https://code.visualstudio.com/docs/debugtest/integrated-browser)でローカルのHTMLファイルをプレビューするときに、その`file://`アドレスを選択してコピーし、外部ブラウザーやターミナルに貼り付けることができます。

## Enterprise

### エンタープライズプロキシの背後にあるCopilotセッション

Copilotセッションは、ローカル、WSL、またはローカルのDev Containerで実行されている場合、プロキシ自動設定（PAC）やKerberos認証を含め、VS Codeの[proxy configuration](https://code.visualstudio.com/docs/setup/network)に従います。組織のルーティングルールにより、単一のプロキシを経由するよう強制するのではなく、宛先ごとに異なるプロキシまたは直接接続を選択できます。

### ポリシー制限に関する組織のヘルプリンク

組織は、[enterprise-managed settings](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)で`communication.support.url`を設定することで、ブロックされた開発者を独自のヘルプページに誘導できます。このURLには、従業員が組織のCopilot使用ポリシーやサポート案内を確認できるページを指定することをお勧めします。有効な絶対HTTPまたはHTTPS URLを指定すると、エージェントが無効化されている場合や組織でモデルが無効化されている場合など、サポートされているポリシー制限に**Contact Admin**リンクが追加されます。

たとえば、組織の管理設定では次のように指定します。

```json
{
  "communication": {
    "support": {
      "url": "https://ai.example.com/your-companys-ai-landing-support-page"
    }
  }
}
```

### キャンバス拡張機能のエンタープライズ制御

Copilotハネスセッションでは、`strictPluginOnlyCustomization`によってスタンドアロンのスキル、エージェント、フック、MCPサーバーがすでに制限されていましたが、ユーザー、プロジェクト、セッションディレクトリからのスタンドアロンのキャンバス拡張機能もブロックされるようになりました。これにより、管理者は、使用されるキャンバス拡張機能が適格なプラグインからのものであることを必須にできます。

[enterprise-managed settings](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-enterprise/use-managed-settings/get-started)で`true`を使用すると、サポートされているすべてのスタンドアロンカテゴリをブロックしつつ、適格なプラグインコンテンツを許可できます。

```json
{
  "strictPluginOnlyCustomization": true
}
```

選択したカテゴリのみを制限するには、`true`を`"skills"`、`"agents"`、`"hooks"`、`"mcp"`、`"extensions"`のいずれかを含むリストに置き換えます。

> **メモ:**ブール値のみをサポートするVS Codeの`ChatStrictPluginOnlyCustomization`ポリシーでは、キャンバス拡張機能は制御されません。これらはCopilot SDKによって管理されるため、上記のCopilot管理設定を使用してください。

ポリシーの詳細については、[enterprise-managed settings reference](https://docs.github.com/en/copilot/reference/enterprise-administrators/enterprise-managed-settings)を参照してください。

## 非推奨となった機能と設定

### このリリースでの新しい非推奨機能

* [The Local harness is deprecated](#copilot-harness-and-deprecation-of-the-local-harness)および2027年2月に削除されます。

### 今後の非推奨予定

なし

## 主な修正

### エージェントの編集メトリックにおける過剰計数の修正

[GitHub Copilot usage metrics](https://docs.github.com/en/copilot/reference/copilot-usage-metrics)を通じて報告されるエージェントの編集メトリックにおいて、編集間の変更されていないテキストが新しく追加または削除されたコードとしてカウントされないようになりました。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

### Issueの追跡

Issueの追跡への貢献者:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

### Pull request

`vscode`への貢献者:

* [@Aditya-kumar-yadav (Aditya Kumar Yadav)](https://github.com/Aditya-kumar-yadav): terminal: collapseTildePathの部分文字列の衝突と正確なホームの折りたたみを修正[PR #343203](https://github.com/microsoft/vscode/pull/343203)
* [@alok-108 (Alok Pandey)](https://github.com/alok-108): debug:例外ブレークポイントのモードをデバッグアダプターに送信[PR #341972](https://github.com/microsoft/vscode/pull/341972)
* [@andysalerno (Andy Salerno)](https://github.com/andysalerno):エージェントホストチャットでCopilot Fusionの推論を表示[PR #346434](https://github.com/microsoft/vscode/pull/346434)
* [@Carrotstudiosoftwarehouse (Carrotstudio.it)](https://github.com/Carrotstudiosoftwarehouse):プロンプトURL確認ダイアログで完全なURIにアクセス可能な状態を維持[PR #332937](https://github.com/microsoft/vscode/pull/332937)
* [@Chethan616 (Chethan Krishna)](https://github.com/Chethan616):インラインチャットウィジェットの下の空白部分をクリックしたときにターミナルにフォーカスが当たらない問題を修正[PR #334804](https://github.com/microsoft/vscode/pull/334804)
* [@ericbaum (Eric Baum)](https://github.com/ericbaum): mcp:ホームディレクトリ検出アダプターにURIベースのdefaultCwdを使用[PR #345650](https://github.com/microsoft/vscode/pull/345650)
* [@genius-0963 (Saurabh Sungh)](https://github.com/genius-0963): #345692の修正:新しいドラフトセッションに置き換えるときに下書きの開いているエディターを保持[PR #345807](https://github.com/microsoft/vscode/pull/345807)
* [@LuisPeixoto (Luis Peixoto)](https://github.com/LuisPeixoto): Hooksセクションの説明を修正[PR #346593](https://github.com/microsoft/vscode/pull/346593)
* [@maxteneff (Max Bartenev)](https://github.com/maxteneff):既に開いているターミナルでparentTerminalが無視される問題を修正[PR #342420](https://github.com/microsoft/vscode/pull/342420)
* [@mcumming (Michael Cummings (MSFT))](https://github.com/mcumming)
  * マーケットプレイスの403応答によって繰り返しサインインが求められる問題を修正[PR #343686](https://github.com/microsoft/vscode/pull/343686)
  * プライベートマーケットプレイスの拡張機能のブロック:ワークベンチのUXを追加し、ゲーティングを更新[PR #341049](https://github.com/microsoft/vscode/pull/341049)
  * リダイレクト時にオリジン間でリクエストの資格情報を転送しない[PR #343690](https://github.com/microsoft/vscode/pull/343690)
  * マーケットプレイスの保護されたリソースの検出をキャッシュおよび合算[PR #343687](https://github.com/microsoft/vscode/pull/343687)
* [@minwookshin (Minwook Shin)](https://github.com/minwookshin):インライン編集のガターメニューの明示的な表示設定を尊重[PR #339575](https://github.com/microsoft/vscode/pull/339575)
* [@monil-patel](https://github.com/monil-patel): VS Code設定を通じたポリシーヘルパーの登録を許可[PR #345712](https://github.com/microsoft/vscode/pull/345712)
* [@nkramber](https://github.com/nkramber)
  * ターミナルエディターを別のエディターグループに移動した後も機能するように維持[PR #339488](https://github.com/microsoft/vscode/pull/339488)
  * PATHにない場合にログインシェルのパスでターミナルプロファイルを探す[PR #339556](https://github.com/microsoft/vscode/pull/339556)
* [@RealThanhNguyxn (Thanh Nguyen)](https://github.com/RealThanhNguyxn):プロセスセスクマンドパス内の未解決の変数を保持(fixes #160891) [PR #316369](https://github.com/microsoft/vscode/pull/316369)
* [@rksharma-owg (RKS)](https://github.com/rksharma-owg)
  * tasks:プロバイダーのファンアウトを防ぐため、ITaskHandleDTOを経由してタスクタイプを渡す[PR #336159](https://github.com/microsoft/vscode/pull/336159)
  * 完了通知の前に最終的なタスクマーカーをフラッシュ[PR #339551](https://github.com/microsoft/vscode/pull/339551)
  * 同じリソースからの個別のタスクエラーを保持[PR #339550](https://github.com/microsoft/vscode/pull/339550)
* [@ShehabSherif0 (Shehab Sherif)](https://github.com/ShehabSherif0):アクセシビリティシグナルのプロパティ変更検出における重複した条件を修正[PR #303604](https://github.com/microsoft/vscode/pull/303604)
* [@SimonSiefke (Simon Siefke)](https://github.com/SimonSiefke)
  * perf:多くのテストを実行する際のテストエクスプローラーを高速化[PR #345896](https://github.com/microsoft/vscode/pull/345896)
  * fix:ノートブックテキスト差分エディターのメモリリークを修正[PR #331805](https://github.com/microsoft/vscode/pull/331805)
  * fix:カラーピッカーのメモリリークを修正[PR #345461](https://github.com/microsoft/vscode/pull/345461)
  * fix: aiSearchModelのメモリリークを修正[PR #342528](https://github.com/microsoft/vscode/pull/342528)
  * fix:ファイル検索リスナーのメモリリークを修正[PR #345781](https://github.com/microsoft/vscode/pull/345781)
  * fix:ターミナル検索ウィジェットのメモリリークを修正[PR #346139](https://github.com/microsoft/vscode/pull/346139)
  * fix:検索進捗エミッターのメモリリークを修正[PR #346126](https://github.com/microsoft/vscode/pull/346126)
  * perf:メモリ使用量を24 kB削減[PR #342397](https://github.com/microsoft/vscode/pull/342397)
  * fix:タスクプロバイダーのカウンターのバグを修正[PR #339387](https://github.com/microsoft/vscode/pull/339387)
  * fix:マーカーリソースマップのメモリリークを修正[PR #346501](https://github.com/microsoft/vscode/pull/346501)
  * fix: debouncedObservableのメモリリークを修正[PR #346498](https://github.com/microsoft/vscode/pull/346498)
  * fix:キーバインド検索のメモリリークを修正[PR #346268](https://github.com/microsoft/vscode/pull/346268)
* [@sumit-2007-git (Sumit kumar)](https://github.com/sumit-2007-git): fix(chat):幅の狭いチャットでのオーバーフローを防ぐために提案されたプロンプトタイトルを切り詰める(fixes #275257) [PR #345436](https://github.com/microsoft/vscode/pull/345436)
* [@vscodebot-pr (VS Code PR Bot)](https://github.com/vscodebot-pr)
  * fix:レンダラーがアタッチされる前のターミナルスクロール操作をガード(fixes #339313) [PR #339330](https://github.com/microsoft/vscode/pull/339330)
  * fix:セル破棄時のノートブックカーソル選択の表示をガード(fixes #328986) [PR #329000](https://github.com/microsoft/vscode/pull/329000)
* [@xingsy97 (xingsy97)](https://github.com/xingsy97): terminal:有効なスタイルシーケンスを誤って拒否する先読み予測の不具合を修正[PR #305103](https://github.com/microsoft/vscode/pull/305103)
* [@zohnannor](https://github.com/zohnannor): fix:ミニマップに常に不透明度が適用される原因となる回帰を修正[PR #311689](https://github.com/microsoft/vscode/pull/311689)

<!-- RELEASE_THANK_YOU_END -->
---

新しい機能が準備でき次第すぐにお試しいただけることを大変嬉しく思っております。ぜひ頻繁にこちらを確認して、新機能についてご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

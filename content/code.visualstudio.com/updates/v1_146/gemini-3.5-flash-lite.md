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

脳のパワーを、それを必要とする仕事のために温存しましょう。Inboxモードを使用すると、必要なセッションを常に把握しながら、エージェントにモデルの比較を任せることができます。チャットウィンドウと拡張機能を使用して、タスクに合わせたエージェントワークスペースを構築します。

* [Inboxモード(実験的機能)](#inbox-mode-for-sessions-experimental):すべてのプロジェクトの中で注意が必要なセッションに集中し、その他のセッションは後で確認できるようにスヌーズします。

* [モデル比較(プレビュー)](#model-comparison-improvements-preview): Copilot Fusionを組み込んで結果を比較したり、エージェントに比較を実行させたりできます。

* [チャットウィンドウ(プレビュー)](#chat-windows-preview):チャットに独自のウィンドウを割り当て、チャット、エディター、ターミナルをタスクに合わせて再配置します。

* [Agentsウィンドウでの拡張機能(実験的機能)](#install-and-manage-extensions-in-the-agents-window-experimental):より豊かなエージェント体験のために拡張機能を検索してインストールします。

* [ローカルハーネスの非推奨化](#copilot-harness-and-deprecation-of-the-local-harness): 2027年2月のローカルハーネス削除の前に、Copilotハーネスへ移行してください。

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

### Copilotハーネスとローカルハーネスの非推奨化

Copilotハーネスは最新のエージェントハーネスであり、[VS Code 1.143](https://code.visualstudio.com/updates/v1_143#_copilot-harness-as-the-default)以降、新規セッションのデフォルトになっています。これはCopilot SDKを基盤として構築されており、Copilot製品間での動作、機能、改善の足並みを揃えるのに役立つ共有基盤です。Copilotハーネスのセッションは[Agent Host](https://code.visualstudio.com/docs/agents/concepts/agent-host)を経由して実行されるため、バックグラウンドで実行し続けながら、VS CodeエディターウィンドウとAgentsウィンドウの両方からアクセスできます。組織向けには、Copilotハーネスはローカルハーネスにはない管理されたサンドボックスおよび権限ポリシーも強制します。

デフォルトとしてCopilotハーネスを使用することについてフィードバックを共有してくださったすべての方々に感謝いたします。皆様からのフィードバックがハーネスのエクスペリエンスを形作り、この次のステップへと私たちを導き続けます。このリリースより、**ローカルハーネスは非推奨となり、3ヶ月後(2027年2月)に削除されます**。

* **今後3ヶ月間**:ワークフローを移行する間もローカルハーネスを引き続き使用できますが、機能的には凍結されます。新機能や改善はCopilotハーネスに焦点を当てており、ローカルハーネスでサポートされる保証はありません。
* **3ヶ月後以降**:ローカルハーネスは利用できなくなります。VS Code 1.142で導入された、[ローカルハーネスをデフォルトに維持する](https://code.visualstudio.com/docs/enterprise/manage-ai-settings#_keep-local-harness-as-default)ための企業管理設定`vscode.temporaryDefaultToLocalHarness`も削除されます。

Copilotハーネスは新規セッションですでにデフォルトになっているため、新しいアクションを実行する必要がない場合があります。Copilotハーネスを使用していることを確認するには、新しいセッションを開始するときにハーネスピッカーで**Copilot**を探してください。

![ハーネスピッカーでCopilotが選択され、Copilot SDKおよびAgent Host統合についてのホバー説明が表示されているスクリーンショット](images/1_146/harness-copilot-description.webp)

まだローカルハーネスを使用している場合は、2027年2月までにCopilotハーネスへ完全に移行する計画を立ててください。[ローカルからCopilotへのハーネス移行ガイド](https://code.visualstudio.com/docs/agents/run/move-to-copilot)では、カスタマイズの互換性、既存のローカル会話の継続、および組織への展開と検証について説明しています。問題が発生した場合は、[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### セッションのInboxモード(実験的機能)

**設定**: `setting(sessions.list.inboxEnabled)`

各ワークスペースを確認しなくても、エージェントを追跡できます。Inboxモードを使用すると、注意が必要なもの、まだ実行中のもの、マージの準備ができているものを1つのビューで確認できます。

`setting(sessions.list.inboxEnabled)`設定(デフォルトではオフ)を有効にし、Agentsウィンドウのセッションリストで**Grouping > Inbox Mode**を選択します。

![Agentsウィンドウの[Grouping]メニューで[Inbox Mode]が選択されているスクリーンショット](images/1_146/sessions-inbox-mode.webp)

注意が必要なセッションは、**Working**、**Ready to merge**、**On hold**、**Done**グループの上の最上部に表示されます。セッションを後回しにできる場合は、**Dismiss from Inbox**、**Put on Hold**、または**Snooze**を使用して脇に置きます。考えが変わった場合は**Undo**を選択します。

セッションを非表示にしてもアーカイブされるわけではありません。アーカイブするには、**Mark Session as Done**を選択します。

![Working、Ready to merge、On hold、Doneの各カテゴリの上のInboxに、注意が必要なセッションが表示されているスクリーンショット](images/1_146/sessions-inbox.webp)

### セッションリストのインラインアクション(実験的機能)

**設定**: `setting(sessions.list.inlineActions)`

Agentsウィンドウのセッションリストから直接、失敗したチェックを修正し、レビューコメントに対応します。この設定(デフォルトではオフ)を有効にすると、チェックの修正、コメントへの対応、またはその両方を行うためのインラインアクションが表示されます。

各アクションは、その行のセッションまたはネストされたセッションに対して、開くことなくバックグラウンドでリクエストを送信します。この設定によってAgent Mergeが有効になったり、アクションの権限が変更されたりすることはありません。

![Agentsウィンドウのセッションリストで、セッションの下に[Address Comments]ボタンが表示されているスクリーンショット](images/1_146/inline-session-actions.webp)

### チャットウィンドウ(プレビュー)

**設定**: `setting(sessions.chatWindows.enabled)`

複数のチャットを同時に実行している場合、それらをすべて1つのAgentsウィンドウに保持していると、ウィンドウ間の切り替えが発生し、待機しているチャットを見失ってしまいます。チャットウィンドウを使用すると、チャットを独自のウィンドウで開き、チャット、エディター、ターミナルがタスクに適合するようにそのウィンドウを配置できます。

Stableでこのプレビュー機能を試すには、`setting(sessions.chatWindows.enabled)`を有効にします。VS Code Insidersではデフォルトで有効になっており、Stableではデフォルトでオフになっています。

[チャットウィンドウ](https://code.visualstudio.com/docs/agents/run/agents-window#_open-chats-in-separate-windows)の詳細については、ドキュメントを参照してください。

チャットを新しいウィンドウで開くには、セッションリスト内のセッションまたはチャットを右クリックし、**Open in** > **New Window**を選択します。チャットをAgentsウィンドウの外へドラッグして新しいウィンドウを作成することもできます。**Move to Main Window**コマンドを使用して元のウィンドウに戻すことも可能です。

次の動画は、チャットを独自のウィンドウで開く様子を示しています。

<video src="images/1_146/chat-windows-open.mp4" title="Video showing a chat opened in a new window from the Agents window, with the chat beside its editors." autoplay loop controls muted></video>

チャットウィンドウには、1つまたは複数のセッションから複数のチャットを保持できます。タイトルバーで別のセッションを選択したり、別のウィンドウからチャットをドラッグしたり、タイトルバーの左側にある**New Session** (<span class="dynamic-keybinding" data-command="sessions.chatWindow.newSession" data-osx="⌘N" data-win="Ctrl+N" data-linux="Ctrl+N"><span class="keybinding">⌘N</span> (Windows, Linux <span class="keybinding">Ctrl+N</span>)</span>)を選択してそのウィンドウで新しいセッションを開始したりできます。チャットウィンドウは、VS Codeの再起動後もチャットやエディターとともに再度開きます。

チャットウィンドウ内のコンテンツはパーツに整理されており、ワークフローに合わせて自由に配置できます。

* **パーツの移動:**パーツカードの上端にあるグラバーをつかんでウィンドウの別の側や別のパーツの横にドラッグします。**Move Part Left**、**Move Part Right**、**Move Part Up**、**Move Part Down**を使用することもできます。
* **パーツ間でのタブの移動:**タブを別のパーツにドラッグするか、パーツの端にドロップしてそのパーツを分割します。コマンドパレットから同様の操作を行うには、**Move Editor to Part**または**Move Editor into New Part Left/Right/Above/Below**を使用します。エディタータブをチャット入力にドラッグすると、コンテキストとしてチャットに添付できます。
* **ターミナルの配置:**ターミナルをエディターの下またはチャットの下にドラッグすると、**Terminal Position**が**Under Editor**または**Under Chat**に設定されます。ウィンドウの下端にドロップすると**Full Width**に設定されます。ターミナルの**...**メニューから位置を変更することもできます。
* **レイアウトの切り替え:**タイトルバーの**Configure Layout**を使用して、チャット、エディター、またはその両方を並べて表示するか、積み重ねて表示します。スタックレイアウトでは、**Agents: Toggle Chat Conversation**によってチャットが入力のみに折りたたまれるため、エディターがウィンドウの残りの部分を占有します。

ウィンドウを最初に開いた状態に戻すには、**Developer: Reset Chat Window Layout**を使用します。

次の動画は、チャットウィンドウの再配置とレイアウトのリセットを示しています。

<video src="images/1_146/chat-windows-layout.mp4" title="Video showing parts and tabs of a chat window being rearranged, and the layout being reset." autoplay loop controls muted></video>

[issueを作成して](https://github.com/microsoft/vscode/issues)ご意見をお聞かせください。

### Agentsウィンドウでの拡張機能のインストールと管理(実験的機能)

Agent Customizationsの**Extensions**セクションを使用すると、エディターウィンドウでの有効化状態を変更することなく、インストールされているどの拡張機能をAgentsウィンドウで実行するかを選択できます。以前は、拡張機能を追加するにはエディターウィンドウに切り替えてインストールする必要がありました。このリリースでは、Agentsウィンドウを離れることなく、拡張機能の検索、インストール、アンインストールを行うことができます。

* **マーケットプレイスからのインストール**:検索を行うとマーケットプレイスもクエリされ、まだ持っていない一致する拡張機能が、パブリッシャー、インストール数、評価とともに一覧表示されます。拡張機能をインストールすると、VS Codeに追加され、Agentsウィンドウで有効になります。プレリリースなどの別のバージョンをインストールするには、**Install**の横にあるドロップダウンを使用します。
* **インストール前に動作しないものを把握する**: Agentsウィンドウのサポートを宣言せずにビュー、デバッガー、ステータスバー項目、またはウォークスルーを提供している拡張機能には、サポートされていない機能の一覧を示す警告が表示されます。組織で許可されていないなどの理由でインストールできない拡張機能には、その理由が表示されます。
* **キーボードショートカットで開く**: <span class="dynamic-keybinding" data-command="workbench.view.extensions" data-osx="⇧⌘X" data-win="Ctrl+Shift+X" data-linux="Ctrl+Shift+X"><span class="keybinding">⇧⌘X</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+X</span>)</span>を押すか、**Extensions: Manage Extensions**を実行してセクションを開きます。エディターウィンドウの拡張機能ビューのショートカットを変更した場合、そのショートカットはAgentsウィンドウでも機能します。

![AgentsウィンドウのExtensionsセクションを示すスクリーンショット](images/1_146/extensions-agents-window.webp)

### モデル比較の改善(プレビュー)

**Setting**: `setting(sessions.chat.compareAgents.tools.enabled)`

Agentsウィンドウの[Compare Models](https://code.visualstudio.com/docs/agents/run/compare-models)を使用すると、複数のモデルにわたって同じプロンプトを実行し、ジャッジでその結果を評価し、シンセサイザーでそれぞれの長所を組み合わせることができます。このリリースにより、比較の構成、整理、および自動化がより簡単になります。

* **チャットのみの応答のジャッジと合成**:ワークスペースを選択せずにジャッジとシンセサイザーを追加します。**Synthesize**を選択すると合成が開始され、元の試行を変更せずに新しいチャットが作成されます。
* **Copilot Fusionの比較**:試行、ジャッジ、またはシンセサイザー用に、Fusionおよびそれがサポートする労力階層を選択します。
* **エージェントに評価を実行させる(実験的機能)**: `setting(sessions.chat.compareAgents.tools.enabled)`を有効にすると、エージェントがモデルの検出、比較の開始、結果と会話参照の読み取りを行って、シナリオ全体の調査結果を要約できるようになります。これらのツールはデフォルトではオフになっており、Compare Modelsが有効になっている必要があります。無効にしても、手動での比較は引き続き利用できます。

### キャンバスの改善(プレビュー)

**設定**: `setting(chat.canvases.enabled)`

[Canvases](https://code.visualstudio.com/docs/agents/run/canvases)は、あなたとCopilotが計画、ダッシュボード、その他のアーティファクトで共同作業を行うための共有型インタラクティブサーフェスです。このリリースでは、権限プロンプトが追加され、キャンバスの検出と継続性が改善されます。

* **キャンバス拡張機能の権限**: Copilotハーネスセッションでは、キャンバス拡張機能は、フックなどの特権機能を初期化する前に承認を求めます。
* **キャンバスの検索と再オープン**:キャンバスメニューでは、**Running** (実行中)のキャンバスと、新しいインスタンスを作成できる**Available** (利用可能)のキャンバスが区別されます。Agentsウィンドウでは、キャンバスを作成またはインストールするためのアクションが**Discover More**の下に表示されます。
* **プロンプトなしでの再開**:非アクティブなCopilotハーネスセッションに戻ると、別のメッセージを送信しなくてもキャンバスが復元されます。
* **よりスムーズな再接続**:キャンバスプロバイダーの再起動中も、最後のキャンバス画像が再接続インジケーターとともに表示されたままになります。
* **チャットと一緒にキャンバスを保持する**:個別のチャットウィンドウでは、チャットがウィンドウから離れるとキャンバスタブが閉じ、そのチャットと一緒に再度開くことができます。また、ウィンドウをリロードした後も、フォーカスを奪うことなくキャンバスが復元されます。

### コンピューター共有の構成(実験的機能)

**設定**: `setting(sessions.chat.experimental.remoteEnvironmentsThisComputer)`

AgentsウィンドウのRemote Environmentsエディターは、リモート接続を管理するための中央ハブです。このリリースでは、このコンピューターを他のクライアントと共有する方法を管理できるようになりました。共有が有効かどうかにかかわらず、ローカルセッションはこのコンピューター上で直接実行され続けます。

GitHub EnvironmentsまたはDev Tunnelsを介してこのコンピューターを共有するか、共有をオフにします。他のクライアントに表示されるコンピューター名を変更することもできます。

チャット内の環境ピッカー、コマンドパレット、または共有オプションも提供するタイトルバーの**Remote Connections**メニュー(アンテナアイコン)から**Manage Remote Environments**を使用してエディターを開きます。

![Remote Environmentsエディターの[This Computer]セクションを示し、[Other Environments]テーブルの上のdev-workstationという名前でDev Tunnelsを介した共有が表示されているスクリーンショット](images/1_146/remote-environments-this-computer.webp)

[ホストをリモートアクセス用に利用可能にする方法](https://code.visualstudio.com/docs/agents/run/remote-agent-sessions#_make-a-host-available-for-remote-access)の詳細を確認してください。

### 仮想リポジトリに対するAgent Hostのサポート

VS Codeは仮想ワークスペースをサポートしており、[GitHubリポジトリをクローンせずに表示する](https://code.visualstudio.com/docs/sourcecontrol/github#_github-repositories-extension)などの操作を行うことができます。

Copilotハーネスは従来、仮想リポジトリでは動作しませんでした。このリリースで仮想リポジトリのサポートを追加したため、ローカルフォルダーの場合と同様のCopilot機能とワークフローを使用できます。

## チャット

### VS CodeでCopilot CLIセッションを継続する(実験的機能)

VS Code外のターミナルで[GitHub Copilot CLI](https://github.com/features/copilot/cli)を操作しているときに、セッションをVS Codeに移動してそのまま続行できるようになりました。

CLIに`/code`を入力するか、VS Code Insidersの場合は`/code-insiders`を入力します。CLIが終了し、VS Codeが実行されていない場合は起動した上で、セッションのフォルダーのウィンドウのチャットビューで同じセッションが開きます。セッションは、会話履歴、モデルと推論の労力、モードと権限を保持します。

<video src="images/1_146/copilot-cli-code.mp4" title="Video showing the /code-insiders command in the Copilot CLI launching VS Code Insiders, which opens the same session in the Chat view with its history, model, and permissions." autoplay loop controls muted></video>

`/code`コマンドはCopilot CLIの実験的機能です。実験的機能が有効になっている(`/settings experimental on`) Copilot CLI 1.0.107以降が必要です。`--allow-tool`やセッションに対して許可した承認など、CLIプロセスにのみ適用される権限は引き継がれず、引き渡しの前にCLIに一覧表示されます。別のCopilot CLIプロセスがセッションを開いている場合、VS Codeは開く前に確認を求めます。CLIに戻るには、引き渡し時にCLIが表示する`copilot --resume`コマンドを実行します。

### バックグラウンド送信アクションの構成可能なショートカット

**設定**: `setting(chat.sendInBackgroundTip.enabled)`

Agentsウィンドウのコンポーザーで<span class="dynamic-keybinding" data-command="sessions.sendInBackground" data-osx="⌘Enter" data-win="Ctrl+Enter" data-linux="Ctrl+Enter"><span class="keybinding">⌘Enter</span> (Windows, Linux <span class="keybinding">Ctrl+Enter</span>)</span>を押すと、開かずに新しいセッションを開始できます。**Keyboard Shortcuts**で**Chat: Send in Background**のショートカットを再バインドまたは削除できます。

構成されたショートカットを表示し、**Keyboard Shortcuts**へのリンクを提供するオプショナルなヒントが表示されます。`setting(chat.sendInBackgroundTip.enabled)` (実験的機能、デフォルトではオフ)で有効にします。

## MCP

### MCPを介したスキル(プレビュー)

**設定**: `setting(chat.agentHost.mcpSkills.enabled)`

このバージョンのVS Codeでは、SEP-2640 [MCPを介したスキル](https://github.com/modelcontextprotocol/ext-skills)のサポートが追加され、MCPサーバーがモデルに自動的にスキルを提供できるようになりました。

スキルを提供するMCPサーバーに初めて接続するときに、モデルコンテキストへの許可を求められます。その後、モデルはこれらのスキルと対話できるようになり、Agent Customizationsエディターの**Skills**タブで確認できます。

## 信頼性とセキュリティ

### 権限プロンプトの改善

Copilotハーネスは以前、ウェブフェッチ、ターミナルコマンド、ファイル読み取りなどの操作に対して、広すぎるツールレベルの許可を提案していました。たとえば、URLをフェッチする場合のデフォルトのアクションは「このセッションで許可」であり、モデルはそのセッション中に任意のURLにアクセスできるようになっていました。

現在、権限プロンプトはよりきめ細かくなっており、デフォルトで特定のドメイン、コマンド、およびディレクトリの許可が追加されます。

### サンドボックスでの環境変数のマスク

**設定**: `setting(chat.agent.sandbox.credentials.envVars)`

機密情報を保護するために、サンドボックス化されたセッションでマスクされ、エージェントツールから隠される環境変数を構成できます。サンドボックス化されたツールにはプレースホルダーが提供され、実際の値は承認されたHTTPS宛先にのみ提供されます。

この例では、サンドボックス化によって`API_TOKEN`環境変数の値がプレースホルダーに置き換えられます。実際の値は、`injectHosts`にリストされているホスト(ここでは`api.example.com`)に対する外向きのHTTPSリクエストでのみ復元されます。他のホストへのリクエストではプレースホルダーが維持され、実際の値は受け取られません。

```json
{
    "chat.agent.sandbox.credentials.envVars": {
        "API_TOKEN": {
            "injectHosts": ["api.example.com"]
        }
    }
}
```

設定には秘密の値ではなく変数名を入力してください。Windowsでは、環境変数のマスクにローカルネットワークアクセスが必要です。macOSおよびWindowsでは、OS証明書の信頼を必要とするツールに対してサンドボックスCA証明書を信頼してください。

詳細については、[サンドボックスのネットワークアクセス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_configure-network-access)と[証明書の信頼](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_trust-the-sandbox-ca-certificate-on-windows-and-macos)を参照してください。

### チャット入力におけるサンドボックスの状態

[Permissions]メニューを開かずに、ターミナルのサンドボックス化が有効になっているかどうかを確認できます。「Sandboxing for terminal」がオンの場合、エディターとAgentsウィンドウの両方の空のチャット入力に**(sandbox enabled)**と表示されます。チャットを切り替えたり設定を変更したりしても、プレースホルダーは同期されたままになります。

![チャット入力のプレースホルダーに「Chat with Copilot (sandbox enabled)」と表示されているスクリーンショット](images/1_146/sandbox-enabled-placeholder.webp)


## アクセシビリティ

### Welcomeページでの可視化されたキーボードフォーカス

Welcomeページ自体にキーボードフォーカスがあるときに見やすいアウトラインが表示されるため、ナビゲーション中に現在地を追跡できます。このページはスクリーンリーダーユーザーに対してもフォーカス可能なまま維持されます。

## エディターのエクスペリエンス

### Mermaid 12のサポート

VS Codeは、チャット、Markdownプレビュー、およびノートブックでMermaidダイアグラムをレンダリングする際にMermaid 12を使用するようになりました。ユースケース図を含む新しいダイアグラムタイプを使用できるようになり、更新された自動レイアウト動作の恩恵を受けられます。

| 変更前: Mermaid 11 | 変更後: Mermaid 12 |
| --- | --- |
| ![古いフローチャートおよびサブグラフのレイアウトとユースケース図のエラーでレンダリングされているMermaid 11を示すスクリーンショット](images/1_146/mermaid-11.png) | ![更新されたフローチャートおよびサブグラフのレイアウトとレンダリングされたユースケース図で表示されているMermaid 12を示すスクリーンショット](images/1_146/mermaid-12.png) |

### 統合ブラウザーでのローカルHTMLファイルのアドレスのコピー

[統合ブラウザー](https://code.visualstudio.com/docs/debugtest/integrated-browser)でローカルHTMLファイルをプレビューするときに、その`file://`アドレスを選択してコピーし、外部ブラウザーやターミナルに貼り付けることができます。

## エンタープライズ

### エンタープライズプロキシの背後にあるCopilotセッション

Copilotセッションは、ローカル、WSL、またはローカルDev Containerで実行されている場合、プロキシ自動設定(PAC)やKerberos認証を含め、VS Codeの[プロキシ構成](https://code.visualstudio.com/docs/setup/network)に従います。組織のルーティングルールにより、単一のプロキシを経由するよう強制するのではなく、宛先ごとに異なるプロキシまたは直接接続を選択できます。

### ポリシー制限に関する組織のヘルプリンク

組織は[enterprise-managed settings](https://code.visualstudio.com/docs/enterprise/manage-ai-settings)で`communication.support.url`を設定することにより、ブロックされた開発者を独自のヘルプページに誘導できます。従業員が組織のCopilot利用ポリシーやサポートの案内を見つけられるページへのURLを指定することをお勧めします。有効な絶対HTTPまたはHTTPS URLを指定すると、無効化されたAgentsや組織で無効化されたモデルなどの、サポートされているポリシー制限に**Contact Admin**リンクが追加されます。

たとえば、組織の管理された設定では次のようになります。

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

Copilot harnessセッションでは、`strictPluginOnlyCustomization`によってスタンドアロンのスキル、エージェント、フック、およびMCPサーバーがすでに制限されていました。今回の更新により、ユーザー、プロジェクト、およびセッションディレクトリからのスタンドアロンのcanvas拡張機能もブロックされるようになったため、管理者は使用されるcanvas拡張機能が対象となるプラグインからのものであることを必須にできます。

[enterprise-managed settings](https://docs.github.com/en/copilot/how-tos/administer-copilot/manage-for-enterprise/use-managed-settings/get-started)で`true`を使用すると、対象となるプラグインコンテンツを許可しながら、サポートされているすべてのスタンドアロンカテゴリをブロックできます。

```json
{
  "strictPluginOnlyCustomization": true
}
```

選択したカテゴリのみを制限するには、`true`を`"skills"`、`"agents"`、`"hooks"`、`"mcp"`、`"extensions"`のいずれかを含むリストに置き換えます。

> **Note:** VS Codeのブール値専用の`ChatStrictPluginOnlyCustomization`ポリシーはcanvas拡張機能を制御しません。これらはCopilot SDKが管理するため、上記のCopilot管理設定を使用してください。

ポリシーの詳細については、[enterprise-managed settings reference](https://docs.github.com/en/copilot/reference/enterprise-administrators/enterprise-managed-settings)を参照してください。

## 非推奨になった機能と設定

### このリリースでの新しい非推奨

* [The Local harness is deprecated](#copilot-harness-and-deprecation-of-the-local-harness)しており、2027年2月に削除される予定です。

### Upcoming deprecations

なし

## Notable fixes

### エージェントの編集メトリックにおける過剰カウントを修正しました

[GitHub Copilot usage metrics](https://docs.github.com/en/copilot/reference/copilot-usage-metrics)を通じて報告されるエージェント編集の指標において、編集間の変更されていないテキストが新しく追加または削除されたコードとして誤ってカウントされないようになりました。

<!-- RELEASE_THANK_YOU_START -->
## Thank you

### Issue tracking

イシュー追跡への貢献:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

### Pull requests

`vscode`への貢献:

* [@Aditya-kumar-yadav (Aditya Kumar Yadav)](https://github.com/Aditya-kumar-yadav): terminal: collapseTildePathの部分文字列の衝突と正確なホームの折りたたみを修正[PR #343203](https://github.com/microsoft/vscode/pull/343203)
* [@alok-108 (Alok Pandey)](https://github.com/alok-108): debug:例外ブレークポイントのモードをデバッグアダプターに送信[PR #341972](https://github.com/microsoft/vscode/pull/341972)
* [@andysalerno (Andy Salerno)](https://github.com/andysalerno):エージェントホストのチャットでCopilot Fusionの推論を表示[PR #346434](https://github.com/microsoft/vscode/pull/346434)
* [@Carrotstudiosoftwarehouse (Carrotstudio.it)](https://github.com/Carrotstudiosoftwarehouse):プロンプトのURL確認ダイアログで完全なURIにアクセスできるように維持[PR #332937](https://github.com/microsoft/vscode/pull/332937)
* [@Chethan616 (Chethan Krishna)](https://github.com/Chethan616):インラインチャットウィジェットの下の空白をクリックしたときにターミナルにフォーカスが当たらない問題を修正[PR #334804](https://github.com/microsoft/vscode/pull/334804)
* [@ericbaum (Eric Baum)](https://github.com/ericbaum): mcp:ホームディレクトリ検出アダプターにURIベースのdefaultCwdを使用[PR #345650](https://github.com/microsoft/vscode/pull/345650)
* [@genius-0963 (Saurabh Sungh)](https://github.com/genius-0963): #345692の修正:新しいドラフトセッションの置き換え時にドラフトの未保存エディターを保持[PR #345807](https://github.com/microsoft/vscode/pull/345807)
* [@LuisPeixoto (Luis Peixoto)](https://github.com/LuisPeixoto): Fix Hooks section description [PR #346593](https://github.com/microsoft/vscode/pull/346593)
* [@maxteneff (Max Bartenev)](https://github.com/maxteneff):既に開いているターミナルでparentTerminalが無視される問題を修正[PR #342420](https://github.com/microsoft/vscode/pull/342420)
* [@mcumming (Michael Cummings (MSFT))](https://github.com/mcumming)
  * マーケットプレイスの403応答によって繰り返しサインインが求められる問題を修正[PR #343686](https://github.com/microsoft/vscode/pull/343686)
  * プライベートマーケットプレイスの拡張機能ブロック:ワークベンチのUXを追加し、ゲーティングを更新[PR #341049](https://github.com/microsoft/vscode/pull/341049)
  * リダイレクト時にオリジン間でリクエスト資格情報を転送しないように修正[PR #343690](https://github.com/microsoft/vscode/pull/343690)
  * マーケットプレイスで保護されたリソースの検出をキャッシュおよび合流[PR #343687](https://github.com/microsoft/vscode/pull/343687)
* [@minwookshin (Minwook Shin)](https://github.com/minwookshin):明示的なインライン編集ガターメニューの表示設定を尊重[PR #339575](https://github.com/microsoft/vscode/pull/339575)
* [@monil-patel](https://github.com/monil-patel): VS Codeの設定を通じたポリシーヘルパーの登録を許可[PR #345712](https://github.com/microsoft/vscode/pull/345712)
* [@nkramber](https://github.com/nkramber)
  * 別のエディターグループに移動した後もターミナルエディターが機能するように維持[PR #339488](https://github.com/microsoft/vscode/pull/339488)
  * PATH上にない場合にログインシェルのパスでターミナルプロファイルを探す[PR #339556](https://github.com/microsoft/vscode/pull/339556)
* [@RealThanhNguyxn (Thanh Nguyen)](https://github.com/RealThanhNguyxn):プロセスタスクコマンドパス内の未解決の変数を保持(fixes #160891) [PR #316369](https://github.com/microsoft/vscode/pull/316369)
* [@rksharma-owg (RKS)](https://github.com/rksharma-owg)
  * tasks:プロバイダーのファンアウトを防ぐためにITaskHandleDTOを介してタスクタイプを渡す[PR #336159](https://github.com/microsoft/vscode/pull/336159)
  * 完了通知の前に最終的なタスクマーカーをフラッシュ[PR #339551](https://github.com/microsoft/vscode/pull/339551)
  * 同じリソースからの異なるタスクエラーを保持[PR #339550](https://github.com/microsoft/vscode/pull/339550)
* [@ShehabSherif0 (Shehab Sherif)](https://github.com/ShehabSherif0):アクセシビリティシグナルプロパティの変更検知における重複した条件を修正[PR #303604](https://github.com/microsoft/vscode/pull/303604)
* [@SimonSiefke (Simon Siefke)](https://github.com/SimonSiefke)
  * perf:多数のテストを実行する際のテストエクスプローラーの動作を高速化[PR #345896](https://github.com/microsoft/vscode/pull/345896)
  * fix:ノートブックテキスト差分エディターのメモリリークを修正[PR #331805](https://github.com/microsoft/vscode/pull/331805)
  * fix:カラーピッカーのメモリリークを修正[PR #345461](https://github.com/microsoft/vscode/pull/345461)
  * fix: aiSearchModelのメモリリークを修正[PR #342528](https://github.com/microsoft/vscode/pull/342528)
  * fix:ファイル検索リスナーのメモリリークを修正[PR #345781](https://github.com/microsoft/vscode/pull/345781)
  * fix:ターミナル検索ウィジェットのメモリリークを修正[PR #346139](https://github.com/microsoft/vscode/pull/346139)
  * fix:検索進行状況エミッターのメモリリークを修正[PR #346126](https://github.com/microsoft/vscode/pull/346126)
  * perf:メモリ使用量を24 kB削減[PR #342397](https://github.com/microsoft/vscode/pull/342397)
  * fix:タスクプロバイダーのカウンターのバグを修正[PR #339387](https://github.com/microsoft/vscode/pull/339387)
  * fix:マーカーリソースマップのメモリリークを修正[PR #346501](https://github.com/microsoft/vscode/pull/346501)
  * fix: debouncedObservableのメモリリークを修正[PR #346498](https://github.com/microsoft/vscode/pull/346498)
  * fix:キーバインド検索のメモリリークを修正[PR #346268](https://github.com/microsoft/vscode/pull/346268)
* [@sumit-2007-git (Sumit kumar)](https://github.com/sumit-2007-git): fix(chat):幅の狭いチャットでのオーバーフローを防ぐために候補プロンプトのタイトルを切り詰め(fixes #275257) [PR #345436](https://github.com/microsoft/vscode/pull/345436)
* [@vscodebot-pr (VS Code PR Bot)](https://github.com/vscodebot-pr)
  * fix:レンダラーがアタッチされる前のターミナルスクロール操作をガード(fixes #339313) [PR #339330](https://github.com/microsoft/vscode/pull/339330)
  * fix:セル破棄中のノートブックのカーソル選択の露見をガード(fixes #328986) [PR #329000](https://github.com/microsoft/vscode/pull/329000)
* [@xingsy97 (xingsy97)](https://github.com/xingsy97): terminal:先読み予測が有効なスタイルシーケンスを誤って拒否する問題を修正[PR #305103](https://github.com/microsoft/vscode/pull/305103)
* [@zohnannor](https://github.com/zohnannor): fix:ミニマップに常に不透明度が発生する回帰バグを修正[PR #311689](https://github.com/microsoft/vscode/pull/311689)

<!-- RELEASE_THANK_YOU_END -->
---

新機能が準備でき次第すぐにお試しいただけるよう努めておりますので、ぜひ頻繁にこちらをご確認いただき、新機能についてご確認ください。

>以前のVS Codeバージョンのリリースノートを読むには、[code.visualstudio.com](https://code.visualstudio.com)の[Updates](https://code.visualstudio.com/updates)にアクセスしてください。

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

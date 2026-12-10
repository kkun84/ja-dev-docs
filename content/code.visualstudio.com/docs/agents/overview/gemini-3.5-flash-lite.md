---
ContentId: 7c4b8b5e-2d3f-4e8a-9b2c-1a5d6f8e9c0b
DateApproved: 12/9/2026
MetaDescription: "インラインサジェストからリモートセッションまで、VS CodeでAIワークフロー、モデル、およびエージェントを選択します。"
Keywords:
- GitHub Copilot
- AI
- agents
- autonomous
- agentic
- multi-file editing
- architecture
- refactoring
- cloud sessions
- copilot cli
- third-party agents
- language models
- MCP
- plugins
- enterprise
- overview
- getting started
- free
- copilot free
- bring your own key
- BYOK
- local models
- agent harness
- continuity
- {% data variables.copilot.github_environments %}
---

# VS CodeでAIを活用した開発を行う

Visual Studio Codeでは、タスクの必要に応じてAIを必要な分だけ活用できます。入力に応じたサジェストの取得、コード、テスト、デバッガーの横でのエージェントとの協業、またはAgents windowでの同時進行タスクや数日間にわたるタスクの調整を行います。作業の変化に合わせてこれらのアプローチを組み合わせます。

複数のプロバイダーからモデルを選択し、サポートされているアカウントまたは独自のAPIキーを使用して、Copilot、Claude、またはCodexエージェントハーネスを利用します。ハーネスは、モデルの周囲にツールとワークフローを提供します。カスタマイズとプラグインは、作業に合わせてエージェントを調整するのに役立ちます。

継続性(Continuity)により、最初からやり直すことなく、サポートされているインターフェイス間でエージェントの作業を引き継ぐことができます。GitHub environmentsを介して自分のマシンのセッションに接続するか、ローカルホストをオンラインのままにせずにクラウドセッションを使用します。

## 開始方法を選択する

<div class="card-grid">
    <a class="card" href="/docs/agents/quickstart">
        <i class="codicon codicon-hubot" aria-hidden="true"></i>
        <div>
            <p><strong>最初のAIタスクを完了する</strong></p>
            <p>AIコーディングが初めてですか?推奨されるデフォルト設定で小さなアプリを構築および検証し、変更内容を確認します。</p>
        </div>
    </a>
    <a class="card" href="/docs/agents/guides/overview#experienced-agent-fast-track">
        <i class="codicon codicon-tools" aria-hidden="true"></i>
        <div>
            <p><strong>AIワークフローをVS Codeに導入する</strong></p>
            <p>すでにAIコーディングツールを使用していますか?アカウントまたはモデルを接続し、エージェントハーネスを選択して、自分のリポジトリで作業します。</p>
        </div>
    </a>
</div>

* **最初にアカウントを接続する必要がある場合:** [GitHub Copilotのセットアップ](/docs/setup/copilot.md)を行うか、[その他のAIアクセスオプション](/docs/setup/copilot.md#other-ai-access-options)を確認してください。
* **チャットを開始せずにタイピング中にヘルプが必要な場合:**エディターで直接コード補完と次の編集の提案を行う[インラインサジェスト](/docs/editing/ai-powered-suggestions.md)を試してください。
* **自分のコードから開始したい場合:** [ファイルを変更せずにコードベースを探索](/docs/agents/guides/explore-a-codebase.md)してから、コードに対して説明を検証します。
* **特定のコーディングタスクがある場合:**バグ、機能、テスト、リファクタリング、またはカスタマイズに関する[ステップバイステップガイドを検索](/docs/agents/guides/overview.md)します。
* **使用するAI機能がわからない場合:** [AI機能早見表](/docs/agents/reference/ai-features-cheat-sheet.md#choose-a-feature)を確認して、タスクに一致する機能と最初のアクションを見つけてください。
* **VS Codeが初めての場合:**まず[エディターをインストールしてワークスペースを開きます](/docs/getstarted/overview.md)。

<video src="images/agents-overview/build-with-ai-overview-2026112501.mp4" title="Video showing code suggestions, agent edits reviewed alongside code, parallel reviews, and a destination filter checked in the integrated browser." autoplay loop controls muted></video>

<a name="what-you-can-do-with-ai"></a>
<a name="ways-to-work-with-agents"></a>

## 作業方法を選択する

タスクに応じて異なるエクスペリエンスを切り替え、[インターフェイス間でエージェントセッションを継続](#continue-across-interfaces-and-machines)して、中断したところから再開します。

<div class="card-grid">
    <a class="card" href="/docs/editing/ai-powered-suggestions">
        <i class="codicon codicon-edit" aria-hidden="true"></i>
        <div>
            <p><strong>支援を受けながらコードを書く</strong></p>
            <p>次の編集の提案を含め、入力時にインラインサジェストを取得します。</p>
        </div>
    </a>
    <a id="work-alongside-your-code" class="card" href="/docs/agents/run/chat-view">
        <i class="codicon codicon-comment-discussion" aria-hidden="true"></i>
        <div>
            <p><strong>コードの横で協業する</strong></p>
            <p>Chat view内のエージェントと協力し、エディター、ターミナル、テスト、デバッガーと並行して現在のワークスペースに集中して作業します。</p>
        </div>
    </a>
    <a id="delegate-and-manage-tasks" class="card" href="/docs/agents/run/agents-window">
        <i class="codicon codicon-hubot" aria-hidden="true"></i>
        <div>
            <p><strong>作業を委任して調整する</strong></p>
            <p>Agents window内で、1つのリポジトリ内またはプロジェクト間で、同時進行のタスクをこなし、数日間にわたるエージェントセッションを追跡します。</p>
        </div>
    </a>
</div>

[エージェント](/docs/agents/concepts/agents.md)は、モデルとツールを使用して関連コードを見つけ、変更を加え、チェックを実行します。Chat viewとAgents windowの両方がエージェントを実行します。ユーザーが目標を設定し、作業をガイドし、結果を確認します。

| インターフェイス | 最適な用途 | ワークスペースのスコープ | 並行タスク |
|-----------|----------|-----------------|----------------|
| [インラインサジェスト](/docs/editing/ai-powered-suggestions.md) | 補完や次の編集を入力しながらフローを維持する。 | アクティブなエディターファイル。 | カーソル位置での単一の編集。 |
| [インラインチャット](/docs/chat/inline-chat.md) | コードを離れずに集中した編集やターミナルコマンドを実行する。 | 選択したコードまたはアクティブなターミナル。 | 一度に1つの集中したプロンプト。 |
| [Chat view](/docs/agents/run/chat-view.md) | 集中したワークスペースタスクについて、エディター、デバッガー、テスト、ターミナルの横でエージェントと協業する。 | 現在のワークスペース。 | 複数のチャットとバックグラウンドセッションをサポートする。 |
| [Agents window](/docs/agents/run/agents-window.md) | 同時進行タスクの切り替え、継続中の数日間にわたるセッションの追跡、リポジトリ間での作業の調整。 | 1つのリポジトリ、複数のプロジェクト、ワークツリー、またはリモートホスト。 | 並行セッション、受信トレイのトリアージ、ワークツリー、PRレビュー向けに設計されている。 |

定常的な作業のために、プロンプトを[自動化](/docs/agents/run/automations.md)として保存します。ローカルでスケジュールに従って実行するか、コンピューターの電源がオフの間も継続するスケジュールまたはイベントトリガーによるリポジトリ作業のためにクラウド自動化<span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--preview" data-feature="cloud-automations" data-status="preview" data-description="Cloud automationsはプレビュー版です。一般提供の前に変わることがあります。">プレビュー</span>を使用します。定期的な作業を有効にする前に、手動実行を確認してください。

特定のタスクの機能を比較するには、[AI機能早見表](/docs/agents/reference/ai-features-cheat-sheet.md#choose-a-feature)を使用してください。

## モデル、エージェント、およびツールを選択する

最初のエージェントタスクでは、すべてのオプションを設定せずに[クイックスタートを使用します](/docs/agents/quickstart.md)。ニーズの変化に合わせて、以下の選択肢を適宜調整できます。

| 選択項目 | オプション |
|--------|---------|
| **モデル** | GitHub Copilotを通じて[複数のプロバイダーのモデル](/docs/agent-customization/language-models.md)を選択するか、独自の[APIキー(BYOK)](/docs/agent-customization/model-providers.md#bring-your-own-language-model-key)またはサポートされているローカルモデルを使用します。決定に迷った場合は、[タスク用のモデルを比較して選択する](/docs/agents/guides/choose-a-model.md)を参照してください。 |
| **エージェントハーネス** | それぞれの[ツールとワークフロー](/docs/agents/run/agent-harnesses.md#compare-agent-harnesses)に基づいて、Copilot、Claude、またはCodexから選択します。 |
| **アクセスと課金** | 既存のGitHub Copilotプラン、サポートされているプロバイダーアカウント、またはAPIキーを使用します。[ハーネスの要件](/docs/agents/run/agent-harnesses.md#requirements-and-setup)を確認してください。 |
| **カスタマイズ** | [プラグイン](/docs/agent-customization/agent-plugins.md)、[プロジェクトの指示](/docs/agents/guides/customize-copilot-guide.md)、および[スキル](/docs/agent-customization/agent-skills.md)を使用してエージェントを調整します。[Model Context Protocol (MCP)サーバー](/docs/agent-customization/mcp-servers.md)を介して外部ツールを接続します。 |

## インターフェイスとマシンをまたいだ継続性

ローカルでエージェントの作業を開始するために、リモートやクラウドの設定を行う必要はありません。最初からやり直すことなく、サポートされているインターフェイスやマシン間でエージェントの作業を再開する準備ができたら、ワークスペースと実行がホストに残ったまま、エージェントと対話する場所を選択します。セッションのサポートと要件は、ハーネスや宛先によって異なります。

| 作業を行う場所 | ここから開始 |
|------------------------|------------|
| **Copilotのアプリとデバイス間** | [GitHub environments](/docs/agents/run/remote-agent-sessions.md#github-environments) <span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--preview" data-feature="github-environments" data-status="preview" data-description="GitHub environmentsはプレビュー版です。一般提供の前に変わることがあります。">プレビュー</span>を使用して開発マシンの登録を行い、VS Code、GitHub Copilot app、Copilot CLI、GitHub.com、またはGitHub Mobileからエージェントセッションを継続します。使用できるアクションはクライアントによって異なります。 |
| **マネージドクラウドコンピューティング上** | 自分のマシンをオンラインにしたままにすることなく対話型のエージェント作業を行うには、[クラウドセッション](/docs/agents/run/cloud-sandbox-sessions.md) <span class="docs-feature-lifecycle-inline docs-feature-lifecycle-inline--experimental" data-feature="cloud-sessions" data-status="experimental" data-description="Cloud sessionsは試験的な機能です。変わったり、削除されたりすることがあります。">試験的</span>を使用します。既存のクラウドセッションを再度開いて会話を継続します。実行はクラウド環境で行われ、その可用性とライフタイムはサービスによって管理されます。 |
| **エディターまたはAgents window** | VS CodeでGitHub Copilot、Claude、またはCodexエージェントハーネスを使用し、[インターフェイス間でセッションを継続](/docs/agents/run/sessions/manage-sessions.md#continue-between-the-chat-view-and-agents-window)します。 |
| **別のマシンのVS Code** | [SSH](/docs/agents/run/remote-agent-sessions.md#connect-via-ssh)または[devトンネル](/docs/agents/run/remote-agent-sessions.md#connect-via-dev-tunnel)を介したVS Code固有のリモート接続を使用します。devトンネルは[ブラウザーベースのAgents window](/docs/agents/run/remote-agent-sessions.md#use-the-agents-window-in-the-browser)もサポートしています。 |

自分のマシンで実行されるセッションの場合、ホストを稼働状態にしてアクセス可能な状態に維持してください。クラウドセッションでは、代わりにマネージドコンピューティングを使用します。クラウドでの作業のためにクラウドセッションを開始し、そのセッションを再度開いて続行します。

自分のプライベートリポジトリを使用して、[VS Codeでクラウドエージェントタスクを開始し、Copilot CLIでそれを継続します](/docs/agents/cloud-continuity-tutorial.md)（実験的機能）。

ツールの実行場所とモデルのホスト先は別々の選択です。エージェントは、ホストされたプロバイダーにモデルリクエストを送信しながら、マシン上のファイルを編集できます。

## 制御を維持する

AIは不正確なコードを生成したり、意図を誤解したりする可能性があります。コードベースにどの変更を取り入れるかを決定する責任はユーザーにあります。

* **統合する前にレビューする。**エージェントはセッションフォルダーまたはワークツリーに直接編集内容を保存できます。変更をコミットまたはマージする前に、[差分を確認して結果を検証](/docs/agents/run/review-code-edits.md)してください。
* **アクションを制御し、作業をリダイレクトする。** [権限と承認](/docs/agents/run/approvals.md)を使用して、どのアクションに確認が必要かを決定します。[リクエストを誘導または停止](/docs/chat/chat-overview.md#send-messages-while-a-request-is-running)できますが、停止しても完了したアクションや外部サービスへの変更は元に戻りません。
* **分離を理解する。** Gitワークツリーはコードの変更を分離しますが、セキュリティ境界ではありません。エージェントが実行するターミナルコマンドに対するファイルシステムとネットワークの制限については、[プラットフォーム固有のサンドボックスオプション](/docs/agents/run/agent-sandboxing.md)を確認してください。

既存のプロジェクトでエージェントを使用する前に、[推奨されるセキュリティベースライン](/docs/agents/run/security.md#recommended-security-baseline)を確認してください。管理されたデバイスでは、組織が[エンタープライズAIポリシー](/docs/enterprise/manage-ai-settings.md)を通じて、使用可能なエージェント、モデル、およびツールを制限している場合があります。チャットにエージェントが表示されない場合は、[可用性のトラブルシューティング手順](/docs/agents/agent-troubleshooting/faq.md#agents-are-not-available-in-chat)を確認してください。

キーボード、スクリーンリーダー、およびロービジョン向けのワークフローについては、[アクセシブルビューおよびその他のアクセシビリティ機能](/docs/configure/accessibility/accessibility.md#accessible-view)の使用方法を確認してください。

## 次のステップ

* [エージェントのベストプラクティスをプロジェクトに適用する](/docs/agents/best-practices.md)。
* [品質、信頼性、およびAIクレジットの使用量を比較する](/docs/agents/guides/optimize-usage.md)。

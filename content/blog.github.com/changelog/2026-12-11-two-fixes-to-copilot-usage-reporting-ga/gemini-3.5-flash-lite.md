---
title: "GitHub Copilot usage reportingの改善"
intro: "Copilot code reviewがCopilot cloud agentの活動としてカウントされていたバグを修正しました。また、code reviewセッションのカウント方法を変更し、各レビューが1回ずつカウントされるようにしました。2026年12月10日以降のレポートから、クラウドエージェントのカウントやcode reviewセッションのカウントが減少している場合があります。チームの実際のCopilotの使用状況が変わったわけではなく、カウント方法のみが変更されています。"
collection: "changelog"
published: "2026-12-12T00:11:13.000Z"
changeType: "Improvement"
labels: "Copilot, Enterprise Management Tools, Account Management"
---
### 新機能

- **Code reviewがクラウドエージェントの活動としてカウントされなくなりました。** Copilot code reviewは今年初めにCopilot cloud agentと同じプラットフォームに移行したため、その活動もクラウドエージェントの使用量としてカウントされていました。クラウドエージェントのアクティブユーザー数、`used_copilot_cloud_agent`、およびそのエイリアス`used_copilot_coding_agent`には、Copilot cloud agentの使用のみが含まれるようになります。
- **各code reviewは1セッションとしてカウントされます。** 1回のレビューの裏で複数のセッションが実行される場合があり、それぞれがカウントされていました。今後は、`code_review`クライアントの`session_count`において、各レビューが1回としてカウントされます。

### この変更の重要性

クラウドエージェントとcode reviewのカウントが、開発者が各機能を実際にどのように使用しているかを反映するようになったため、確信を持って比較できるようになります。

### 重要な注意事項

- **課金への影響はありません。**リクエスト数、トークン総数、および`ai_credits_used`は変更されません。
- **以前にレポートされた日数はそのまま維持されます。**修正されたカウントは2026年12月10日以降に適用されます。移行期間中は、以前の日数が古くなって対象外になるまで、28日間のレポートや週次・月次の合計に以前のカウントと修正後のカウントが混在します。最も明確なトレンド比較を行うには、28日間すべてが経過するのを待ってください。
- **移行期間中はAIの導入フェーズが調整される場合があります。**以前のクラウドエージェントのアクティビティが28日間のウィンドウから外れるにつれて、一部のユーザーのフェーズは実際のクラウドエージェントの使用状況に合わせて更新されます。これは導入の低下ではなく、より正確なアトリビューションを反映したものです。フェーズの定義は変更されていません。
- **セッション数のカウントには、有効なセッションIDが必要になりました。**クライアントが有効なセッションIDを送信しなかったリクエストは、どのクライアントであっても`session_count`のカウント対象から除外されます。これらのリクエストは、リクエスト総数およびトークン総数には引き続き完全に含まれます。
- **アクセス権:** Enterpriseオーナー、Enterprise課金マネージャー、組織オーナー、および`View Copilot Metrics`権限を付与するカスタム組織またはEnterpriseロールを持つユーザーは、これらのレポートにアクセスできます。Copilot usage metricsポリシーが有効である必要があります。

### 1月の予定

1月には、開発者がエージェントとどのように連携するかをより正確に反映させるため、Copilot usage metricsのAI adoption phasesを更新します。

- **Phase 1 (Code first):**変更なし。
- **Phase 2 (Agent use):** Copilot cloud agent、Copilot code review、またはCopilot CLIの使用。
- **Phase 3 (Agent first):** CopilotアプリまたはVS CodeのAgentsウィンドウの使用。Phase 3は、Phase 2のツールをいくつ使用したかではなく、どのエージェントツールを使用しているかに基づいて決定されます。

更新されたphaseで計算されたレポートでは、`ai_adoption_phase.version`が`v2`に設定されるため、簡単に区別できます。以前の日数は`v1`を維持し、再計算されないため、変更をまたいで比較するとphaseのカウントが変動する可能性があります。

フィールドの定義については、[Copilot usage metrics API and export fields reference](https://docs.github.com/copilot/reference/copilot-usage-metrics/metrics-api-fields)を参照してください。
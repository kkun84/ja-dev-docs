---
title: "Copilot使用状況メトリクスにおけるVS Codeエージェントのカウントの修正"
intro: "Visual Studio CodeでのCopilotエージェントのアクティビティが二重にカウントされていたCopilot使用状況メトリクスのバグを修正しました。開発者の実際のCopilotの使用状況に変更はありません。カウント方法のみが変更されています。"
collection: "changelog"
published: "2026-12-18T00:58:37.000Z"
changeType: "Improvement"
labels: "Copilot, Enterprise Management Tools, Account Management"
---
### 表示内容

修正前は、VS Codeにおけるagent_editが、`agent_edit`機能配下と`chat_panel_agent_mode`配下の両方で2回カウントされていました。また、一部の編集はプロンプトとしてもカウントされていました。2026年12月11日以降のレポートからは、各編集は`agent_edit`配下で1回のみカウントされます。

VS Codeでは、以下の変更を確認できます。

- `totals_by_feature`などの機能別内訳にある**`chat_panel_agent_mode`**では、以下のようになります。
  - 重複していた行がなくなったため、`loc_added_sum`および`loc_deleted_sum`は減少します。
  - 編集がプロンプトとしてカウントされなくなったため、`user_initiated_interaction_count`は減少します。
- 機能別内訳にある**`agent_edit`**では、`loc_added_sum`および`loc_deleted_sum`はほぼ同じままになります。
- `loc_added_sum`、`loc_deleted_sum`、および`user_initiated_interaction_count`の全体的な合計値は減少します。

### 発生した理由

2026年9月中旬、Visual Studio Codeはagent modeをCopilot SDKに移行しました。その後、VS Codeは各エージェントの編集をSDKと既存の編集用テレメトリの両方から報告し、使用状況メトリクスではその両方がカウントされていました。現在では、JetBrains IDEやVisual Studioと同様に、SDKからのVS Codeエージェント編集のみをカウントしています。

### 重要な注意事項

- 対象範囲には、1日および28日のレポートについて、エンタープライズ、組織、ユーザーのレポートが含まれます。
- **過去の日付の修正は行われません。** 2026年9月中旬頃から2026年12月10日までのレポートには、依然として二重カウントが含まれています。それらの日数が経過してレポートから外れるまでの間、28日間のレポートおよび週次・月次の合計値には、修正前と修正後のカウントが混在します。
- **課金への影響はありません。**変更されたのは使用状況メトリクスのカウント方法のみです。
- エンタープライズオーナー、エンタープライズ課金マネージャー、組織オーナー、および`View Enterprise Copilot Metrics`または`View Organization Copilot Metrics`の権限が付与されたカスタムロールを持つユーザーは、これらのレポートにアクセスできます。Copilotの使用状況メトリクスに関するポリシーが有効になっている必要があります。

フィールドの定義については、[Copilot usage metrics API and export fields reference](https://docs.github.com/copilot/reference/copilot-usage-metrics/metrics-api-fields)を参照してください。
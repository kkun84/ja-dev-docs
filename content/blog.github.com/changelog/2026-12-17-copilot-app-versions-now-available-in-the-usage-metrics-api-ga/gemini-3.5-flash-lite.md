---
title: "利用メトリクスAPIでGitHub Copilotアプリのバージョンが利用可能になりました"
intro: "ユーザーごとのCopilot利用メトリクスレポートで、各ユーザーに対して記録された最新のCopilotアプリのバージョンを確認できるようになりました。"
collection: "changelog"
published: "2026-12-18T00:46:43.000Z"
changeType: "Improvement"
labels: "Copilot, Enterprise Management Tools, Account Management"
---
### 新機能

- **`totals_by_copilot_app.last_known_app_version`**:その日、ユーザーに対して確認された最新のCopilotアプリのバージョンです。`app_version`と`sampled_at`のUTCタイムスタンプが含まれます。

### この機能の重要性

アプリのロールアウトの追跡、古いバージョンを使用しているユーザーの特定、およびトラブルシューティング時のバージョン確認に使用します。

### 重要な注意事項

- **スコープ:**企業および組織のユーザーごとの1日レポート、ならびにユーザーごとの28日レポートの日別レコード。集計レポートには含まれません。
- **バージョンが取得できない場合:**その日にユーザーのアプリバージョンが確認されなかった場合、このフィールドはnullになるか、省略されます。バックフィルはありません。
- **アクセス:**企業オーナー、企業請求マネージャー、組織オーナー、および`View Copilot Metrics`を付与するカスタム組織ロールまたは企業ロールを持つユーザーが利用できます。Copilot利用メトリクスのポリシーが有効になっている必要があります。

開始するには、[Copilot usage metrics API documentation](https://docs.github.com/rest/copilot/copilot-usage-metrics)を参照してください。
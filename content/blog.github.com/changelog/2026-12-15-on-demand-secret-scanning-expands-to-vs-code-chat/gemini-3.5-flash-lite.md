---
title: "オンデマンドシークレットスキャンがVS Code Chatに拡張"
intro: "オンデマンドシークレットスキャンがVS Code ChatのCopilotハーネスセッションにも拡張され、Copilot CLI、Copilotアプリ、およびサポートされているCopilot SDK統合での既存のサポートに加わりました。2027年1月29日まではオプトインのままですが、同日以降はこれらのサーフェス全体でオンデマンドセキュリティレビュー中にデフォルトで実行されるようになります。"
collection: "changelog"
published: "2026-12-16T02:12:13.000Z"
changeType: "Release"
labels: "Copilot, Application Security"
---
### VS Code Chatでのシークレットスキャン

[VS Code 1.149パブリックプレビュー](https://code.visualstudio.com/updates/v1_149#_detect-secrets-with-security-review-preview)では、パスワードなど、形式が認識しにくい資格情報を検出するために、`/security-review`でGitHubの専用シークレット検出モデルを使用できます。

試すには、VS Codeの設定で`chat.copilot.securityReview.secretDetection.enabled`を有効にし、Copilotハーネスセッションで`/security-review`を実行します。この設定は、新規セッションおよび再開されたセッションに適用されます。組織でプレビュー機能が許可されている必要があります。

### Copilotでのデフォルトのシークレットスキャン

**2027年1月29日**より、`security-review`でのシークレットスキャンが一般提供(GA)となり、Copilot CLI、Copilotアプリ、VS Code ChatのCopilotハーネスセッション、およびGitHubで認証されたサポート対象のCopilot SDK統合で`security-review`をリクエストした際にデフォルトで実行されるようになります。

SDK統合は、[オンデマンドシークレットスキャンの発表](https://github.blog/changelog/2026-11-17-secret-scanning-on-demand-for-developers-and-agents/#enable-secret-scanning)に記載されている認証要件を満たす必要があります。シークレットスキャンは、リポジトリの履歴ではなく、レビュー対象の変更をスキャンします。また、関連のないチャットリクエストでは実行されません。現在のセットアップ手順については、オンデマンドシークレットスキャンの発表を参照してください。


### シークレット検出の推定消費量

シークレットスキャンでは、[Secret Protection AI Credits](https://docs.github.com/billing/concepts/product-billing/github-advanced-security#secret-protection-ai-credits)が使用されます。次の表は、レビューのシークレット検出コンポーネントによる推定AIクレジット消費量を示しています。

| シークレットスキャンが実行される場所 | スキャンあたりの一般的な範囲 |
| -------------------------- | ---------------------- |
| VS Code Chat、Copilot CLI、Copilotアプリ、およびCopilot SDK用のオンデマンド`security-review`エージェント | 2～10 AIクレジット(0.02米ドル～0.10米ドル) |
| BalancedまたはMaxのレビュー労力レベルでのCopilotコードレビュー | 2～10 AIクレジット(0.02米ドル～0.10米ドル) |
| Liteのレビュー労力レベルでのCopilotコードレビュー | なし。シークレットスキャンは実行されません。 |

これらの数値はあくまで推定値であり、レビューのシークレットスキャンコンポーネントを対象としています。レビューの総消費量の範囲を示すものではありません。推定値は、1～5個の異なるファイルに対する1回のスキャンを前提としており、各ファイルは最大1 MiBのスキャン対象コンテンツとともに1回送信されます。

消費量は、検出されたシークレットの数ではなく、コンテンツの量とスキャンされたファイルの数によって決まります。実際の消費量がこれらの範囲から外れる場合や、変更される場合があります。

Liteレビューではシークレットスキャンが実行されないため、Secret Protection AI Creditsは消費されません。Copilotコードレビューに関するその他の料金は引き続き適用されます。
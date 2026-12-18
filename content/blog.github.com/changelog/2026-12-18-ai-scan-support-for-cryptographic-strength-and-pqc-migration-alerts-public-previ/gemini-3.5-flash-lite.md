---
title: "AI Scanが弱い暗号および古典的な暗号のアラートを追加"
intro: "GitHubのコードスキャンでリポジトリのAI Scanを使用して、弱い暗号を見つけ出し、耐量子暗号（PQC）への移行の準備ができるようになりました。"
collection: "changelog"
published: "2026-12-18T13:37:18.000Z"
changeType: "Improvement"
labels: "Application Security"
---
リポジトリ間で暗号技術をレビューする場合、アルゴリズム名を検索しても、それがどこに表示されるかはわかりますが、接続の保護、署名の検証、テストの実行のいずれに使用されているかはわかりません。

AI Scanは、以下の特定の用途を検出します。

- **弱い暗号技術**:交換したり、より安全に設定したりする必要がある場合があります。
- **古典的な暗号技術**:現在は弱いと見なされていなくても、PQC移行を計画する際にレビューが必要になる場合があります。

各アラートは関連するコードや設定を指し示し、AI Scanがフラグ付けした理由を説明し、調査または変更すべき内容を推奨します。リポジトリのコードスキャンアラートで検出結果を確認し、修正や移行作業の優先順位を決定します。アラートは出発点であり、完全な暗号インベントリやコンプライアンス評価ではありません。

これらの検出機能はGitHub.comでパブリックプレビュー中であり、AI Scanを使用するリポジトリではデフォルトで有効になっています。AI Scanは、パブリックリポジトリ、およびGitHub Code SecurityまたはGitHub Advanced Securityを利用するプライベートまたは内部組織のリポジトリで使用できます。GitHub Enterprise Serverでは使用できません。GitHub Copilotライセンスは不要ですが、スキャンごとにCode Security AIクレジットとGitHub Actionsの分数が消費されます。

セットアップ、可用性、および課金の詳細については、[AI Scan documentation](https://docs.github.com/code-security/concepts/code-scanning/ai-scan-for-repositories)を参照してください。
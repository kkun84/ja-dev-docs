---
title: "Secret scanningにDatadogおよびSiemensの検出器が追加されました"
intro: "リポジトリ内でDatadog v2アプリケーションキーまたはSiemensコードトークンが検出されたときに、Secret scanningがアラートを発出するようになりました。"
collection: "changelog"
published: "2026-12-16T02:20:04.000Z"
changeType: "Improvement"
labels: "Application Security"
---
## 追加された検出器

| プロバイダー | シークレットのタイプ |
|---|---|
| Datadog | `datadog_app_key` |
| Siemens | `siemens_code_token` |

[secret scanning partnership program](https://docs.github.com/code-security/secret-scanning/secret-scanning-partnership-program/secret-scanning-partner-program)を通じて公開リポジトリでシークレットが検出された場合、`Partner`アラートによってシークレット発行者に通知されます。リポジトリでシークレットが検出された場合、`User`アラートによって通知されます。

これらのアップデートはパブリックリポジトリでは無料で利用でき、GitHub Secret Protectionを利用する組織所有のプライベートおよび内部リポジトリでも利用できます。

## 詳細情報

[secret scanning](https://docs.github.com/code-security/secret-scanning/introduction/about-secret-scanning)の詳細を確認し、[サポートされているシークレットの完全なリスト](https://docs.github.com/code-security/secret-scanning/introduction/supported-secret-scanning-patterns)を参照してください。
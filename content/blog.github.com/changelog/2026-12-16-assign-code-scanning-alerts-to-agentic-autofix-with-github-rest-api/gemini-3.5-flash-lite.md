---
title: "REST APIを介してcode scanningアラートをagentic autofixに割り当てる"
intro: "GitHub REST APIを使用して、同じリポジトリ内の最大25件のGitHub code scanningアラートを1つのagentic autofixセッションに割り当てることができるようになりました。これにより、アラートリストでアラートを選択してCopilotに割り当てるのと同じワークフローを自動化できます。"
collection: "changelog"
published: "2026-12-16T19:42:21.000Z"
changeType: "Improvement"
labels: "Application Security"
---
GitHub REST APIを使用して、同じリポジトリ内の最大25件のGitHub code scanningアラートを1つのagentic autofixセッションに割り当てることができるようになりました。これにより、アラートリストでアラートを選択してCopilotに割り当てるのと同じワークフローを自動化できます。

開始するには、割り当てたいアラートを含む`alert_numbers`配列を指定して、`POST`リクエストを`/repos/{owner}/{repo}/code-scanning/agentic-autofixes`に送信します。リポジトリへの書き込みアクセス権、code scanningアラートを管理する権限、およびリポジトリでagentic autofixが有効になっている必要があります。`202 Accepted`レスポンスは、セッションがキューに追加されたことを示します。

code scanningアラートをagentic autofixに送信する方法については、[our code scanning docs](https://docs.github.com/enterprise-cloud@latest/rest/code-scanning/code-scanning#send-code-scanning-alerts-to-agentic-autofix)を参照してください。

agentic autofixは、データレジデンシー対応のGitHub Enterprise Cloudを含むGitHub Enterprise Cloud上のGitHub Code SecurityおよびGitHub Advanced Securityのお客様にご利用いただけます。GitHub Enterprise Serverではご利用いただけません。
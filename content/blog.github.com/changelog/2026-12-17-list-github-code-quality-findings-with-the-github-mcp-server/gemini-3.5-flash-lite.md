---
title: "GitHub MCPサーバを使用したGitHub Code Qualityの検出結果の一覧表示"
intro: "GitHub MCPサーバにlist_code_quality_findingsツールが追加されました。これにより、AIエージェントがリポジトリ内のGitHub Code Qualityの検出結果を検索してトリアージできるようになり、ユーザーが事前に検出結果番号を調べる必要がなくなります。"
collection: "changelog"
published: "2026-12-17T21:38:38.000Z"
changeType: "Improvement"
labels: "Application Security"
---
GitHub MCPサーバーに`list_code_quality_findings`ツールが追加され、AIエージェントが指摘番号を事前に調べなくても、リポジトリ内のGitHub Code Qualityの指摘を見つけてトリアージできるようになりました。

この新しいツールを使用すると、エージェントは以下の操作を実行できます。

- リポジトリのオープンな、または却下されたコード品質の指摘を一覧表示する。
- 指摘を新しい順または古い順に並び替え、結果をページ送りして確認する。
- 指摘を既存の`get_code_quality_finding`ツールに渡して詳細を確認した後、修正作業を行う。

たとえば、「このリポジトリにはどのようなオープンなコード品質の指摘がありますか？」や「最新のコード品質の指摘を10件表示し、最初の1件を修正してください」とエージェントに依頼できます。

このツールを使用するには、GitHub MCPサーバーの設定で`code_quality`ツールセットを有効にします。また、リポジトリでGitHub Code Qualityが有効になっており、その指摘を表示する権限が必要です。

GitHub Code QualityはGitHub TeamおよびGitHub Enterprise Cloudで利用できますが、GitHub Enterprise Serverでは利用できません。[`code_quality`ツールセット](https://github.com/github/github-mcp-server#tools)および[GitHub Code Quality](https://docs.github.com/code-security/concepts/code-quality/code-quality)の詳細を確認してください。

![social](https://blog.github.com/media/changelog/list-github-code-quality-findings-with-the-github-mcp-server/image-1.jpg)
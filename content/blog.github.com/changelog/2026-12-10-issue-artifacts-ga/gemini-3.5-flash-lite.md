---
title: "Issueアーティファクトが一般提供（GA）を開始しました"
intro: "Issueアーティファクトが一般提供（GA）を開始し、エージェントが生成した出力やその他の重要なコンテキストをissueに直接添付できるようになりました。計画、調査、リンク、ビジュアライゼーションを作業と並行して保持することで、コーディングエージェントにはより豊富なコンテキストが、チームには作業の進展に伴う永続的な記録が提供されます。"
collection: "changelog"
published: "2026-12-10T18:37:50.000Z"
changeType: "Release"
labels: "Projects and Issues"
---
一般提供（GA）の開始に伴い、以下の機能を利用できるようになります。

- アーティファクトをフルスクリーンモードで表示します。
- GitHub Copilotアプリで直接HTMLアーティファクトを作成、編集、表示します。
- [GitHub Slack app](https://slack.github.com/)を使用してSlackスレッドからissueを作成し、そのスレッドをissueアーティファクトとして自動的に添付します。Teamsアプリのサポートもまもなく開始されます。

開始方法：

- GitHub.comでissueを開き、**Add artifact**ボタンをクリックします。
- GitHub Copilotアプリでissueの作業を行い、計画やHTMLモックアップなどのアーティファクトを作成するようセッションに依頼します。セッション中に作成されたアーティファクトは、issueに自動的に添付されます。
- GitHub CLIを使用する他のコーディングエージェントや開発者ツールでも、`gh issue artifact`コマンドを呼び出してissueアーティファクトの作成、編集、一覧表示、表示、ダウンロード、削除を行うことができます。

Issueアーティファクトは、GitHub.comのGitHub Free、GitHub Team、GitHub Enterprise Cloudで利用できます。GitHub Enterprise Serverのサポートはバージョン3.25で、データレジデンシーを利用するGitHub Enterprise Cloudのサポートは2027年早々に予定されています。

詳細については、[Using artifacts with issues](https://docs.github.com/issues/tracking-your-work-with-issues/using-issues/using-artifacts-with-issues)を参照してください。[GitHub Community](https://github.com/orgs/community/discussions/214991)内のディスカッションに参加してください。
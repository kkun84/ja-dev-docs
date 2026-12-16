---
title: "Agent Merge in the cloudにレビュー修正機能と簡単なロールアウト機能が追加されました"
intro: "Agent Mergeを使用すると、Copilotがプルリクエストを監視し、マージの妨げとなるブロック要素を自動的に修正するため、プルリクエストをより迅速にマージできます。Agent Mergeはクラウド上で利用できるほか、GitHub Copilot AppやVisual Studio Codeでもローカルで利用できます。"
collection: "changelog"
published: "2026-12-15T15:42:40.000Z"
changeType: "Improvement"
labels: "Copilot"
---
Agent Merge in the cloud機能により、プルリクエストに対するレビューのフィードバックやコードスキャンアラートを自動的に処理できるようになりました。また、組織内のリポジトリ全体で自動的に有効にすることもできるため、開発者がプルリクエストごとに有効化する手間が省けます。

## プルリクエストのフィードバックを自動的に処理する

失敗したActionsワークフローの修正やマージコンフリクトの解決に加え、Agent Merge in the cloudは以下の項目にも自動的に対応できるようになりました。

* Copilot code reviewからのプルリクエストレビュー
* 人間のレビュアーからのプルリクエストレビュー
* GitHub Advanced Securityからのコードスキャンアラート

Agent Mergeを有効にする際に、Copilotが自動的に対処するissueを選択できます。選択したissueが発生すると、Copilotはクラウド開発環境で修正作業を開始します。作業が開始されると、Copilotはプルリクエストのタイムラインに更新情報を投稿し、マージボックスでその進捗を確認できます。

![Screenshot of a pull request's merge box where Agent Merge is fixing review comments](https://blog.github.com/media/changelog/agent-merge-in-the-cloud-adds-review-fixes-and-easier-rollout-at-scale/merge-box@2x.png)

## すべてのプルリクエストでAgent Mergeを自動的に有効にする

**pull request policies**を使用すると、Agent Mergeを自動的に有効にしてCopilotが対処するissueを選択できるため、開発者はプルリクエストごとに**Watch and fix**をクリックする必要がなくなります。

* **リポジトリ管理者**は、リポジトリ内の対象となるすべてのプルリクエストでAgent Mergeを有効にできます。
* **組織オーナー**は、単一のポリシーを使用して複数のリポジトリにまたがってAgent Mergeを有効にできます。ルールセットと同様に、特定のリポジトリを選択したり、名前やプロパティによって対象のリポジトリを指定したりできます。

![Screenshot of the form for creating a pull request policy at the repository level](https://blog.github.com/media/changelog/agent-merge-in-the-cloud-adds-review-fixes-and-easier-rollout-at-scale/policy@2x.png)

Agent Mergeの利用料金は、プルリクエストを作成したユーザーに請求されます。Copilotライセンスを持っていないユーザー（ボットを含む）によって作成されたプルリクエストは、Agent Mergeの対象に自動登録されません。

## Agent Merge in the cloudの使いはじめ方

Agent Mergeを試すには、プルリクエストのマージボックスにある**Watch and fix**をクリックします。Copilotに修正させたい内容を選択できます。Agent Mergeが気に入った場合は、ユーザー設定から作成するすべてのプルリクエストで有効にできます。

Agent Merge in the cloudは、すべての有料のGitHub Copilotプランで利用できます。詳細については、[getting pull requests ready to merge with Agent Merge](https://docs.github.com/copilot/how-tos/copilot-on-github/use-copilot-agents/watch-and-fix-pull-requests#enabling-agent-merge-automatically)を参照してください。
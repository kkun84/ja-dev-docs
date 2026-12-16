---
title: "Copilot Automations:共有の簡素化と新しいツール"
intro: "リポジトリ間で自動化をコピーしたり、リンクを使用して他のユーザーと共有したりできるようになりました。また、自動化でissueやpull requestの成果物を扱い、ブランチ間を切り替えることも可能です。"
collection: "changelog"
published: "2026-12-15T15:42:40.000Z"
changeType: "Improvement"
labels: "Copilot"
---
自動化機能を使用すると、プロンプト、トリガー、ツールを組み合わせて、チームに合わせたワークフローを構築できます。Copilotは、許可したツールのみを使用して、クラウド上で自律的に実行されます。

## 自動化のコピーと共有

自動化を構築したら、最初から作り直すことなく、複数のリポジトリ間で再利用できます。

* 書き込み権限を持つ別のリポジトリに、自動化を直接**コピー**します。
* 他のユーザーが自分のリポジトリにインポートするために使用できるリンクを使用して、自動化を**共有**します。

どちらのオプションでも、自動化のトリガー、ツール、プロンプトが保持されます。

!["コピー"および"Share"オプションが表示された、メニューが開いている自動化のスクリーンショット](https://blog.github.com/media/changelog/copilot-automations-easier-sharing-and-new-tools/automations-menu@2x.png)

自動化を共有すると、作成時の自動化のスナップショットがリンクに保存されます。後から変更を加えた場合は、変更を共有するために新しいリンクを生成する必要があります。

## issueおよびpull requestの成果物の操作

自動化でissueおよびpull requestの成果物の読み取り、作成、管理ができるようになりました。これにより、Copilotはその出力や調査結果をissueやpull requestに直接添付できます。

たとえば、次のような自動化を構築できます。

* **報告されたバグの再現**: `bug`というラベルが付けられたissueが開かれると、Copilotはバグの再現を試み、再現の手順や証拠を成果物としてissueに添付します。
* **ブラウザでのpull requestのテスト**: pull requestがレビューの準備完了としてマークされると、Copilotはブラウザで変更をテストし、動画を含む結果を成果物としてpull requestに添付します。

![自動化によって追加された再現手順のissue成果物があるissueの動画](https://blog.github.com/media/changelog/copilot-automations-easier-sharing-and-new-tools/automation-issue-artifact.mp4#t=0.001)

開始するには、**Read issue artifacts**、**Write issue artifacts**、**Read PR artifacts**、**Write PR artifacts**のいずれか1つ以上のツールを自動化に追加します。

## ブランチの切り替え

デフォルトでは、自動化の実行は1つのブランチに固定されます。pull requestからトリガーされた自動化は、そのブランチを使用します。その他の自動化は、リポジトリのデフォルトブランチから作成された、ランダムな名前の新しく作成されたブランチで開始されます。

自動化に**Change branch**ツールを付与して、ブランチ間を切り替えられるようにできるようになりました。たとえば、スケジュールされた自動化によって、複数の実行にわたって同じ長期にわたるpull requestを更新したり、Copilotにチームのブランチ命名規則に従わせたりすることができます。

## 自動化を使い始める

自動化は、すべての有料Copilotプランのプライベートリポジトリおよび内部リポジトリで使用できます。

自動化の作成と管理は、次の場所から行えます。

* github.comのリポジトリにある**Agents**タブ。
* GitHub Copilotアプリの**Automations**タブ。
* Visual Studio CodeのAgentsウィンドウにある**Automations**タブ。

開始するには、[Creating automations with Copilot cloud agent](https://docs.github.com/enterprise-cloud@latest/copilot/how-tos/use-copilot-agents/cloud-agent/create-automations)を参照するか、[three examples of workflows you can automate](https://docs.github.com/enterprise-cloud@latest/copilot/tutorials/automate-workflows)を確認してください。

質問やフィードバックがある場合は、[Community discussion](https://github.com/orgs/community/discussions/215594)にコメントを残してください。
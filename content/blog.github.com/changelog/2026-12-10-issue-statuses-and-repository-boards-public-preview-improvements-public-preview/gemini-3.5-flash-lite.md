---
title: "issueステータスおよびリポジトリボードのプレビューの改善"
intro: "issueステータスとリポジトリボードのパブリックプレビューのリリース以降、いただいたフィードバックに基づいていくつかの改善を行いました。"
collection: "changelog"
published: "2026-12-10T19:43:04.000Z"
changeType: "Improvement"
labels: "Projects and Issues"
---
## issueステータスとプロジェクトステータスを同期させる機能のオプトイン

issueステータスをプロジェクトの**Status**フィールドと同期させるかどうかを選択できるようになりました。同期機能は、新規および既存のプロジェクトのいずれにおいても、デフォルトではオフになっています。

有効にするには、プロジェクトの**Workflows**メニューを開き、「Statuses」の下にある**Sync with issue status**を有効にします。同期は、次回のissueステータスの変更、アイテムの移動、または組み込みワークフローの更新時に開始されます。

![Project workflows showing sync with issue status workflow](https://blog.github.com/media/changelog/issue-statuses-and-repository-boards-public-preview-improvements-public-preview/project_workflow.png)

## リポジトリボードでのStatusカラムの非表示化

「Status」カラムを非表示にして、必要な情報にボードを集中させることができます。カラムを非表示にするには、その`...`メニューを使用します。再度表示するには、ボードの右側にある「Hidden columns」リストを使用します。

![Repository board showing hiding a status column](https://blog.github.com/media/changelog/issue-statuses-and-repository-boards-public-preview-improvements-public-preview/hiding_column.png)

## ピン留めされた保存済みビューのリストの統合

ピン留めされたすべての保存済みビューがリポジトリ内の1つのリストに表示されるようになり、各ビューの`…`メニューから編集、ピン留め解除、複製、並べ替え、または削除を行うことができます。鍵アイコンはプライベートビューを示します。

![Pinned saved views section showing context menu for a pinned saved view](https://blog.github.com/media/changelog/issue-statuses-and-repository-boards-public-preview-improvements-public-preview/pinned_menu.png)

## issueをクローズするステータスの確認

ステータスメニューでは、issueをクローズするステータスが専用のセクションにグループ化されるようになったため、どのステータスがissueをクローズするのかが明確になります。

![Issue with status menu showing separate sections](https://blog.github.com/media/changelog/issue-statuses-and-repository-boards-public-preview-improvements-public-preview/status_menu.png)

## フィードバックをお寄せください

[コミュニティディスカッション](https://github.com/orgs/community/discussions/212171)でフィードバックを共有してください。
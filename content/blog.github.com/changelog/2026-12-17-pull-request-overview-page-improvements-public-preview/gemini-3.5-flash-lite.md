---
title: "pull request Overviewからチェックの再実行やレビューの管理を行う"
intro: "新しいpull request Overviewページから、失敗したチェックの再実行やレビューの管理がより簡単に行えるようになりました。"
collection: "changelog"
published: "2026-12-17T20:17:50.000Z"
changeType: "Improvement"
labels: "Collaboration Tools"
---
新しい[pull request Overview page](https://blog.github.com/changelog/2026-11-05-new-pull-request-overview-page-in-public-preview/)から、失敗したチェックの再実行やレビューの管理がより簡単に行えるようになりました。

## 🔄概要から失敗したチェックを再実行する

詳細ページを開かなくても、失敗したGitHub Actionsチェックを再試行できるようになりました。Overviewで**Checks**を展開し、失敗したチェックの横にあるメニューを開いて、**Re-run job**を選択します。このオプションは、リポジトリへの書き込み権限があり、対象となるジョブの場合に利用できます。

![失敗したlintチェックのメニューにRe-run jobが表示されている展開されたChecksリスト。](https://blog.github.com/media/changelog/pull-request-overview-page-improvements-public-preview/changelog-rerun-checks.png)

## 💬レビューカードから直接レビューをディスミスする

レビューをディスミスする権限がある場合、マージボックスを開くことなく、**Comments**内のレビューカードから直接実行できるようになりました。カードの右上にある**More actions**メニュー（**…**）を開き、**Dismiss review**を選択して、理由を入力します。入力した理由はディスミスされたレビューに表示されます。

![アクティブなレビューのメニューにDismiss reviewが表示されている。別のディスミスされたレビューには、ディスミスの理由が表示されている。](https://blog.github.com/media/changelog/pull-request-overview-page-improvements-public-preview/changelog-dismiss-review.png)

## 🔧修正と機能の復元

1. **説明の変更内容を確認する：** pull requestの説明にある**Edited**を選択すると、以前のバージョンを確認できます。最終編集時刻が正確に表示されるようになりました。
2. **Copilotレビューにフィードバックを提供する：**レビューのサマリーにある高評価または低評価を使用して、レビューが役に立ったかどうかをお知らせください。
3. **アクティビティからブランチを復元する：**削除のエントリにどのブランチが削除されたかが表示されます。オプションが利用可能な場合は、そのエントリで**Restore**を選択します。
4. **レビュアーの提案によってリストがずれなくなる：** **Reviewers**リストは、名前を表示する前に提案の読み込みを待つため、Copilotのような遅れて届く提案によって、チームメイトの名前をクリックしようとした瞬間に動いてしまうことがなくなります。

![アクティビティ内の説明の編集履歴、Copilotレビューの高評価と低評価、および削除されたブランチのRestoreリンクを示す番号付きのコールアウト。](https://blog.github.com/media/changelog/pull-request-overview-page-improvements-public-preview/changelog-fixes.png)

## ✨新しいOverviewページを試してフィードバックを送る

Overviewページは、GitHub Free、Team、およびEnterpriseプランのパブリックプレビューで利用できます。参加するには、ヘッダーにある**✨ Try the Overview page**ボタンを選択します。プレビュー期間中は、同じメニューを使用して従来のOverviewページに戻ることができます。

[the Overview preview feedback discussion](https://github.com/orgs/community/discussions/212186)でフィードバックの共有やissueの報告を行ってください。
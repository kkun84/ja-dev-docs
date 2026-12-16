---
title: "リポジトリ向け週次スケジュールAIスキャン"
intro: "AI Scan for repositoriesのデフォルトブランチでの週次実行をスケジュールできるようになり、手動で毎回開始することなくスキャンを継続して実行できるようになりました。週次スキャンは、リポジトリの設定またはREST APIから有効にできます。"
collection: "changelog"
published: "2026-12-16T11:50:25.000Z"
changeType: "Release"
labels: "Application Security"
---
## 週次スキャンをスケジュールする

AI Scan for repositoriesが有効化されると、リポジトリ管理者およびセキュリティマネージャーは、リポジトリの設定で週次スケジュールを有効にできます。

![AI Scan for repositoriesと週次スキャンがどちらも有効になっているリポジトリの設定。](https://blog.github.com/media/changelog/code-scanning-automatic-triggers-for-full-repo-ai-scans-public-preview/weekly-scan-settings.png)

週次スキャンは1週間を通じて分散して実行されるため、最初のおスキャンがすぐに実行されない場合があります。最初のスケジュールされたスキャンが完了すると、リポジトリは毎週同じ曜日と時間にスキャンされます。より早く結果が必要な場合は、コードスキャンアラートリストページから単一のリポジトリに対して手動でスキャンを開始するか、組織レベルのコードスキャンアラートリストから最大20個のリポジトリを選択できます。オンデマンドスキャンを開始しても、週次スケジュールは変更されません。週次スキャンの実行予定時刻にすでにオンデマンドスキャンが実行中の場合、週次スキャンはスキップされます。

コードスキャンページには、最後のスキャンが実行された日時と、それが週次スケジュールによるものかオンデマンドでトリガーされたものかが表示されます。また、次回の週次スキャンの予定日時を確認することもできます。

リポジトリレベルのAI Scan REST APIを使用して週次スケジュールを管理するには、リポジトリのAI Scan有効化を更新する際に、`scheduled_repository_scan`を`enabled`または`disabled`に設定します。

## 利用可能なユーザー

リポジトリ向けの週次スケジュールされたAI Scanは、GitHub TeamおよびGitHub Enterprise Cloudでパブリックプレビュー中です。GitHub Enterprise Serverでは利用できません。

スケジュールされたスキャンであれオンデマンドで開始されたスキャンであれ、各スキャンは、GitHubホステッドランナー上のCode Security AIクレジットとGitHub Actionsの分数を消費します。

## 詳細情報

[AI Scan for repositories documentation](https://docs.github.com/code-security/concepts/code-scanning/ai-scan-for-repositories)と[REST API reference for AI Scan enablement](https://docs.github.com/rest/code-scanning/code-scanning?apiVersion=2026-03-10#update-ai-scan-enablement-for-a-repository)をお読みください。
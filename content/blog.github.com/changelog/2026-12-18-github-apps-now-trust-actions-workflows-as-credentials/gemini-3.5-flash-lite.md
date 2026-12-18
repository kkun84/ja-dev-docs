---
title: "GitHub AppsがActionsワークフローを認証情報として信頼するようになりました"
intro: "GitHub Actionsのセキュリティを強化する継続的な取り組みの一環として、GitHub AppsはGitHub Actionsワークフローのワークフローフェデレーションサポートを導入しました（現在パブリックプレビュー中）。信頼されたワークフローは、OpenID Connect (OIDC)トークンをフェデレーテッド認証情報として使用してアプリとして認証できるため、Actionsシークレットに静的なGitHub認証情報を保存してローテーションする必要性が軽減されます。"
collection: "changelog"
published: "2026-12-18T19:13:01.000Z"
changeType: "Release"
labels: "Actions, Ecosystem and Accessibility, Application Security"
---
以前は、ワークフローでGitHub Appを使用して組織のリソースや他のリポジトリにアクセスする場合、アプリのプライベートキーを保存してローテーションする必要がありました。フェデレーテッド認証情報を使用すると、GitHub Appのプライベートキーに関するシークレット管理のオーバーヘッドなしに、実行時にワークフローのOpenID Connect (OIDC)トークンを交換してインストールアクセストークンを取得できます。

### はじめる

1. 組織のオーナーまたはアプリマネージャーに依頼して、ワークフローに必要なリソースにアクセスできるワークフローフェデレーションポリシーをGitHub Appに作成してもらいます。ポリシーの設定には、信頼されたアクションワークフローのリポジトリ、ワークフローファイル、ブランチ、イベントタイプを含める必要があります。
2. ワークフローを更新して`actions/create-github-app-token` v3.5.0以降を使用します。アプリの`client-id`を指定し、`private-key`入力を省略し、ジョブに必要な他の権限とともに`id-token: write`を付与します。
3. ワークフローの実行がポリシーに一致すると、アクションはOpenID Connect (OIDC)トークンを有効期間の短いインストールアクセストークンと交換します。後続のステップでアクションの`token`出力を使用します。トークンのアクセスは、アプリのインストールに付与された権限とリポジトリに制限されます。
4. 各GitHub Appに対して最大10個のポリシーを定義します。各ポリシーは、1つのブランチで実行される1つのリポジトリ内の1つのワークフローファイルのみを信頼します。より多くのワークフローまたはブランチを信頼するには、それぞれに対してポリシーを作成する必要があります。
5. キーを使用するすべてのワークフローを移行した後、Actionsシークレットから静的シークレットを削除します。

![リポジトリ、ワークフローファイル、ブランチ、トリガーイベント、オーディエンス、追加のクレームのフィールドがある新しいワークフローフェデレーションポリシーフォーム](https://blog.github.com/media/changelog/github-apps-now-trust-actions-workflows-as-credentials/workload-federation-policy.png)

このプレビューでは、所有している組織にのみインストール可能なプライベートGitHub Appsと、同じ組織内のワークフローがサポートされます。GitHub Actionsは最初にサポートされる発行元であり、今後のリリースでは、より柔軟なポリシー設定や信頼された発行元が予定されています。

[GitHub Appsのワークフローフェデレーションの設定](https://docs.github.com/apps/creating-github-apps/registering-a-github-app/creating-a-workload-federation-policy-for-a-github-app)および[GitHub Appsのワークフローフェデレーションサポートを使用したActionsワークフローのセキュリティ強化](https://docs.github.com/actions/how-tos/secure-your-work/security-harden-deployments/workload-federation-in-github-apps)の詳細を確認します。
---
title: "dotfilesを使用してクラウド上のGitHub Copilotをカスタマイズする"
intro: "個人のスキル、カスタムエージェント、カスタム指示をdotfilesリポジトリにプッシュすることで、クラウド上のCopilotに反映できるようになりました。github.comやGitHub Mobileなど、どのクライアントを使用してクラウドセッションを開始した場合でも、カスタマイズはセッションをまたいで引き継がれます。"
collection: "changelog"
published: "2026-12-17T17:45:23.000Z"
changeType: "Release"
labels: "Copilot"
---
従来、`~/.copilot`ディレクトリに保存されたカスタマイズはローカルでのみ利用可能でした。リポジトリで定義されたスキルやエージェントは、そのリポジトリのクラウドセッションでは利用できましたが、個人のパーソナライズされたものではなく、プロジェクトをまたいで利用することもできませんでした。

dotfilesを使用すると、以下のことが可能です。

- クラウド上のCopilotは、Codespacesのdotfilesで既に使用している可能性のあるリポジトリと同じdotfilesリポジトリから`.copilot`ディレクトリを読み込みます。
- 個人のスキル、カスタムエージェント、カスタム指示は、ローカルの`.copilot`ディレクトリと同じフォルダ構造に従います。
- 個人のスキルとカスタムエージェントは、[Customize page](https://github.com/copilot/customize?tab=installed)の**Installed**タブに表示されます。また、github.comからクラウドセッションを開始した際のエージェント選択画面にもカスタムエージェントが表示されます。

### はじめに

1. dotfiles用の個人リポジトリを作成するか、既存のリポジトリを使用します。設定のヘルプについては、[Personalizing your cloud sessions](https://docs.github.com/copilot/how-tos/copilot-on-github/customize-copilot/customize-cloud-agent/personalize-cloud-sessions#enabling-dotfiles-for-your-cloud-sessions)のプロンプトをコピーし、ローカルのCopilotセッションで実行してください。
2. [Copilot in the cloud settings](https://github.com/settings/copilot/coding_agent)に移動し、dotfilesリポジトリを選択して、**Sync your customizations to the cloud**を有効にします。
3. 同期されたカスタマイズを[Customize page](https://github.com/copilot/customize)で確認します。

この機能は、github.comおよびGitHub Enterprise Cloudで現在ご利用いただけます。また、GitHub Enterprise Server 3.25でもサポートされる予定です。
---
title: "GitHub MobileでのCopilotに対する個別のポリシー"
intro: "エンタープライズの設定から、チームがGitHub MobileでGitHub Copilotを使用できるかどうかを個別に制御できるようになりました。このポリシーは一般提供(GA)されています。"
collection: "changelog"
published: "2026-12-18T13:32:36.000Z"
changeType: "Improvement"
labels: "Copilot, Platform Governance"
---
以前は、**Copilot in the cloud**ポリシーによって、GitHub.comとGitHub Mobileでのアクセスがまとめて管理されていました。モバイル用の設定がその包括的なポリシーの下に配置されたため、GitHub.comでCopilotを利用可能な状態にしたまま、モバイルアプリでのCopilotを無効化できるようになりました。Copilot in the cloudのサブポリシーとして、この設定はオフに切り替えられるまで親の設定を引き継ぎます。

Copilot BusinessまたはCopilot Enterpriseを管理している場合は、エンタープライズの**AI controls**でモバイル用の設定を確認します。[steps to find the Copilot in the cloud policy](https://docs.github.com/copilot/how-tos/administer-copilot/manage-for-enterprise/manage-agents/manage-copilot-in-the-cloud#managing-the-copilot-in-the-cloud-policy)の手順に従ってください。
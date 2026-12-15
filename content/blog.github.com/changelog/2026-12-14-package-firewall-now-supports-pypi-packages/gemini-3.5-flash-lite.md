---
title: "Package firewallがPythonパッケージをサポートするようになりました"
intro: "GitHub package firewallがPyPIから取得したPythonパッケージを企業のポリシーに対してチェックするようになり、これまでnpmパッケージのみを対象としていた保護が拡張されます。"
collection: "changelog"
published: "2026-12-14T18:23:16.000Z"
changeType: "Improvement"
labels: "Supply Chain Security"
---
これまで、パブリックなPyPIレジストリからPythonの依存関係をインストールするチームでは、npmのインストールの保護ですでにパッケージファイアウォールを使用している場合でも、それらのインストールにパッケージファイアウォールのセキュリティポリシーを適用する方法がありませんでした。今後は、Pythonパッケージマネージャーを企業のパッケージファイアウォールのエンドポイントに向けることで、そのエンドポイント経由で取得されるすべてのパッケージがインストール前にチェックされます。

Pythonパッケージのサポートにより、以下のことが可能になります。

- 既知のマルウェアアドバイザリが含まれるパッケージをブロックします。
- 選択した深刻度以上の脆弱性を持つパッケージをブロックします。
- インストール可能なパッケージの最小経過日数を設定します。
- アテストのダウングレードをブロックします。

ポリシーに違反したパッケージは自動的にブロックされます。npmと同様に、企業管理者は特定のパッケージの許可またはブロック、および企業設定からの例外リクエストのレビューを行うことができます。

パッケージファイアウォールのPythonパッケージサポートは、データレジデンスを含めてGitHub Enterprise Cloudのパブリックプレビュー段階にあり、プレビュー期間中は無料で利用できます。設定方法については、[Protecting endpoints with GitHub package firewall](https://docs.github.com/enterprise-cloud@latest/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/protecting-endpoints-with-package-firewall)を参照してください。

[GitHub Community](https://github.com/orgs/community/discussions/210809)でのディスカッションに参加してください。
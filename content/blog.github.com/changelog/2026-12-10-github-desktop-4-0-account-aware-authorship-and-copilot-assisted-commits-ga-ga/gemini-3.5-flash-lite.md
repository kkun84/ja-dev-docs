---
title: "GitHub Desktop 4.0：Copilot支援コミットとアカウントごとのコミット"
intro: "GitHub Desktop 4.0がリリースされました。コミットに関する2つの大きな変更として、各アカウントに独自のコミットIDが付与される機能と、GitHub Copilotが変更をグループ化して焦点を絞ったコミットを自動作成する機能が追加されています。"
collection: "changelog"
published: "2026-12-10T17:56:49.000Z"
changeType: "Release"
labels: "Client Apps, Copilot"
---
## アカウント認識型コミットの作者情報

以前のリリースでマルチドメインサポートが追加され、GitHub Desktop 3.7.0では、同じホスト上の複数のアカウントを含め、個人用アカウントと仕事用アカウントを並行してサインインできるようになりました。これまでは、リポジトリに割り当てられたアカウントによってDesktopのサインイン方法が決まっていましたが、コミットでは引き続きGit設定の名前とメールアドレスが使用されていたため、仕事用リポジトリでのコミットに個人用のメールアドレスが含まれる（あるいはその逆の）現象が発生していました。今回のリリースでは、各リポジトリも割り当てられたアカウントとしてコミットを行います。GitHub Desktop 4.0では、次のことが可能です。

- **アカウントごとにコミット名とメールアドレスを設定する。**そのアカウントに割り当てられたリポジトリは、他のGitアプリケーションが使用するIDを変更することなく、自動的にその設定を使用します。
- 「Accounts」設定から直接、**どのアカウントを使用するリポジトリを選択する。**
- **新しいリポジトリを作成するときにアカウントを選択する。**
- **これらのIDを外部のGitアプリケーションと共有することを選択する。**ターミナルやエディターで同じ作者情報のデフォルト値を使用したい場合は、これを有効にできます。選択しない限り無効になっています。

[![Promo video for multi-account support in GitHub Desktop, with music and on-screen text. It shows GitHub.com and GitHub Enterprise accounts signed in together, a clone dialog that groups repositories by account and host, assigning repositories to an account, and committing with a separate name and email for each account. It ends with "Work. Personal. Enterprise. One Desktop."](https://blog.github.com/media/changelog/github-desktop-4-0-account-aware-authorship-and-copilot-assisted-commits-ga-ga/account-aware-authorship.png)](https://blog.github.com/media/changelog/github-desktop-4-0-account-aware-authorship-and-copilot-assisted-commits-ga-ga/account-aware-authorship.mp4)

## Copilot支援によるコミット

Copilotはこれまで一度に1つのコミットメッセージを作成することができました。Copilot支援によるコミットでは、含めたい変更を選択すると、Copilotが計画、分割、コミットの作成を自動で行い、それぞれが焦点を絞った独自の生成メッセージを持つようになります。Git操作の制御はユーザーが維持し、問題が発生した場合でも復旧できます。

Copilot支援によるコミットは、すべての[GitHub Copilot plans](https://docs.github.com/copilot/get-started/plans)のユーザーが利用できます。

[![Promo video for Copilot-assisted commits in GitHub Desktop, with music and on-screen text. Mona selects changes and chooses Commit with Copilot, Copilot groups search, export, and archive changes from a shared file into three proposed commits, and the Desktop history shows the three focused commits. It ends with "You pick the changes. Copilot finds the commits."](https://blog.github.com/media/changelog/github-desktop-4-0-account-aware-authorship-and-copilot-assisted-commits-ga-ga/copilot-assisted-commits.png)](https://blog.github.com/media/changelog/github-desktop-4-0-account-aware-authorship-and-copilot-assisted-commits-ga-ga/copilot-assisted-commits.mp4)

### 4.0への道のり

GitHub Desktop 4.0は、コミット、レビュー、Copilotの活用方法を変えてきた一連のリリースを基盤として構築されています。

- **ワークフローにおけるCopilot：** Copilotは単一のコミットメッセージの生成から始まり、その後共同作者としての追加や、Copilotによるマージ競合の解決が追加されました。Git worktreesは、Copilotを使用して複数の作業ストリームを並行して実行することをサポートしています。
- **履歴とpull request：**以前のコミットへのリセット、任意のコミットのチェックアウト、オープン前のpull requestのプレビュー、pull requestのコメントに関する通知の取得を行います。
- **コミットワークフローとセーフガード：** Signed-off-byトレーラーの追加、空のコミットの作成、バイパスオプション付きのGitフックの実行、リポジトリのルール違反やシークレットスキャンによるプッシュプロテクションブロックの確認、カスタムエディターやシェルの使用、短期トークンでのサインインを行います。

## はじめに

[Download or update to GitHub Desktop 4.0](https://github.com/apps/desktop)を行って開始してください。GitHub Desktopは無料でダウンロードして使用でき、Copilotを利用した機能にはGitHub Copilotへのアクセスが必要です。

これらのワークフローの詳細については、[GitHub Desktop documentation](https://docs.github.com/desktop)を参照してください。フィードバックがある場合やissueを見つけた場合は、[Open an issue in the desktop/desktop repository](https://github.com/desktop/desktop/issues/new/choose)からお願いします。
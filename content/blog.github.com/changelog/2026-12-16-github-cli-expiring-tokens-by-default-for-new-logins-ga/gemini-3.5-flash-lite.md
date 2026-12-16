---
title: "GitHub CLI:新規サインインにおける有効期限付きトークンのデフォルト化"
intro: "GitHub CLI 2.108以降では、ブラウザーでのOAuthデバイスフローを通じてgh auth loginでサインインすると、デフォルトで短命なOAuthアクセストークンが要求されるようになります。10月以降、有効期限付きトークンへのオプトインが可能になっています。GitHub CLIは必要に応じて自動的にトークンを更新するため、漏洩したアクセストークンが悪用される時間を制限しつつ、サインイン状態を維持できます。"
collection: "changelog"
published: "2026-12-16T21:58:26.000Z"
changeType: "Improvement"
labels: "Application Security, Client Apps, Account Management"
---
GitHub CLI 2.108以降では、ブラウザーでのOAuthデバイスフローを通じて`gh auth login`でサインインすると、デフォルトで短命なOAuthアクセストークンが要求されるようになります。10月以降、[有効期限付きトークンへのオプトイン](https://blog.github.com/changelog/2026-10-21-github-cli-opt-in-to-expiring-auto-refreshing-oauth-tokens/)が可能になっています。GitHub CLIは必要に応じて自動的にトークンを更新するため、漏洩したアクセトークンが悪用される時間を制限しつつ、サインイン状態を維持できます。

## 切り替えるための再サインイン

既存の認証情報は自動的には変更されません。有効期限付きトークンに切り替えるには、`gh auth logout`でサインアウトしてから、再度`gh auth login`でサインインすることを強くお勧めします。`--expiring`フラグは不要になりました。

## Gitでの有効期限付きトークンの使用

HTTPS経由でGitを使用する場合は、`gh auth setup-git`を使用してGitHub CLIを認証ヘルパーとして設定し、Gitのトークンを更新できるようにします。GitHub CLIが認証情報キャッシュヘルパーに対して有効期限付きトークンを保存しないよう指示できるようにするため、Git 2.46以降の使用をお勧めします。詳細については、[Gitでの有効期限付きトークンの使用](https://docs.github.com/github-cli/github-cli/authenticating-with-github-cli#using-expiring-tokens-with-git)を参照してください。

## 注意点

スクリプトや拡張機能でCLIアクセストークンが必要な場合は、キャッシュするのではなく、必要なときに`gh auth token`で取得してください。GitHub CLIは自身が管理するトークンを更新しますが、スクリプトがすでに保存したコピーを更新することはできません。

## 利用可能な環境

有効期限付きトークンは、github.com、ghe.com、およびGitHub Enterprise Server 3.23以降で利用できます。それより前のバージョンのGitHub Enterprise Serverでは、GitHub CLIは有効期限のないトークンにフォールバックします。

新しいデフォルトは、新規のOAuthサインインに適用されます。ご自身で用意したトークンには影響しません。

## オプトアウト

有効期限のないトークンが必要な場合は、`gh auth login --no-expiring`を使用するか、GitHub CLIの設定で`expiring_credentials`を`disabled`に設定してください。`gh auth login`の`--expiring`フラグは非推奨になりました。

トラブルシューティングやフィードバックの共有については、[`cli/cli`リポジトリのピン留めされた有効期限付きトークンに関するissue](https://gh.io/cli-expiring-tokens)を参照してください。
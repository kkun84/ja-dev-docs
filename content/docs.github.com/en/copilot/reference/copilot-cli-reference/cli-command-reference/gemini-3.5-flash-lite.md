---
title: "GitHub Copilot CLIコマンドリファレンス"
shortTitle: "CLIコマンドリファレンス"
intro: "Copilot CLIを効果的に使用するためのコマンドやキーボードショートカットを見つけます。"
versions:
  feature: copilot
category:
  - Author and optimize with Copilot # Copilot discovery page
  - Build with Copilot CLI # Copilot CLI bespoke landing page
contentType: reference
redirect_from:
  - /copilot/reference/cli-command-reference
docsTeamMetrics:
  - copilot-cli
---

## コマンドラインコマンド

| コマンド                | 目的                                            |
|------------------------|----------------------------------------------------|
| `copilot`              | インタラクティブなユーザーインターフェイスを起動します。             |
| `copilot app`          | 現在のディレクトリでGitHub Copilot appを開き、新しいセッションに直接ディープリンクします。ディープリンクを処理できない場合はブラウザーでアプリのダウンロードページを開くフォールバックを行うか、ブラウザーを利用できない場合は開くためのURLを出力します。 |
| `copilot completion SHELL` | Copilot CLIのタブ補完を有効にするために使用できる、選択したシェルのシェルスクリプトを出力します。サポートされているシェル: `bash`、`zsh`、`fish`。[`copilot completion`の使用](#using-copilot-completion)を参照してください。 |
| `copilot config [KEY] [VALUE]` | インタラクティブセッションの外で、コマンドラインからCopilot設定を読み取るか変更します。[`copilot config`の使用](#using-copilot-config)を参照してください。 |
| `copilot help [TOPIC]` | ヘルプ情報を表示します。ヘルプのトピックには、`billing`、`config`、`commands`、`environment`、`logging`、`monitoring`、`permissions`、`providers`、`sandbox`が含まれます。 |
| `copilot init`         | このリポジトリ用のCopilotカスタムインストラクションを初期化します。 |
| `copilot login [OPTION]` | OAuthを介してCopilotに対して認証を行います。[`copilot login`のオプション](#copilot-login-options)を参照してください。 |
| `copilot mcp`          | コマンドラインからMCPサーバーの設定を管理します。 |
| `copilot memories import FILE` | JSONLファイルから準備されたメモリをインポートします。[メモリのインポート](#importing-memories)を参照してください。 |
| `copilot plugin`       | プラグインとプラグインマーケットプレイスを管理します（一覧表示、有効化、無効化、アンインストールなど）。複数形の`copilot plugins`はレガシーのエイリアスです。[GitHub Copilot CLIプラグインリファレンス](/copilot/reference/copilot-cli-reference/cli-plugin-reference)を参照してください。 |
| `copilot instruction` | 現在の作業ディレクトリで見つかったカスタムインストラクションのソースを非対話形式で一覧表示します。[`copilot instruction`の使用](#using-copilot-instruction)を参照してください。 |
| `copilot lsp`          | 設定されている言語サーバーを非対話形式で一覧表示します。[`copilot lsp`の使用](#using-copilot-lsp)を参照してください。 |
| `copilot sandbox ca`   | インタラクティブセッションの外からサンドボックスのプロキシ証明機関を管理します。[`copilot sandbox ca`の使用](#using-copilot-sandbox-ca)を参照してください。 |
| `copilot skill`        | コマンドラインからエージェントスキルを管理します（スキルのリスト表示、追加、削除、有効化、無効化）。[スキルの非対話型管理](#managing-skills-non-interactively)を参照してください。 |
| `copilot update`       | 最新バージョンをダウンロードしてインストールします。特定のバージョンを使用するには、[GitHub Copilot CLIプログラマティックリファレンス](/copilot/reference/copilot-cli-reference/cli-programmatic-reference#pinning-the-cli-version)の「CLIバージョンの固定」を参照してください。 |
| `copilot version`      | バージョン情報を表示し、アップデートを確認します。 |
| `copilot workflow run WORKFLOW-NAME` | チャットプロンプトを送信せずに、既存の動的ワークフローを直接実行します。実行が完了または停止するのを待ちます。[`copilot workflow run`の使用](#using-copilot-workflow-run)を参照してください。 |

### `copilot login`オプション

| オプション                  | 目的                                                                                       |
|-------------------------|-----------------------------------------------------------------------------------------------|
| `--host HOST`         | GitHubホストURL。デフォルトは`COPILOT_GH_HOST`、次に`GH_HOST`、そして`https://github.com`です。データresidencyを使用するGitHub Enterprise Cloudインスタンス（例: `https://example.ghe.com`）に対して認証を行う場合にこれを使用します。 |
| `--web-flow`          | ブラウザーベースの（Web）認証フローを強制します。これはローカルターミナルでのデフォルトです。 |
| `--device-code`       | OAuthデバイスコードフローを強制します。これはリモートターミナルやCIでのデフォルトです。 |
| `--with-token`        | OAuthフローを開始する代わりに、標準入力から認証トークンを読み取ります。標準入力がターミナルである場合、入力をエコーバックせずにプロンプトを表示します。`--web-flow`および`--device-code`と競合します。 |

ローカルターミナル、またはブラウザーに到達できる非TTYローカルプロセス（例:デスクトップOS、またはディスプレイやブラウザーシグナルを備えたLinux）では、デフォルトの認証モードはブラウザーベースのWebフローです。CLIがブラウザーを開いて承認を行い、ローカルのループバックコールバックで結果をキャプチャします。リモートターミナル（例: SSH、GitHub Codespaces、開発コンテナ）やCIでは、通常ブラウザーがループバックポートに到達できないため、CLIはデフォルトでOAuthデバイスコードフローを使用します。自動選択されたフローを上書きするには、`--web-flow`または`--device-code`を使用してください。

完了後、認証トークンはシステムの資格情報ストアに安全に保存されます。資格情報ストアが見つからない場合、トークンは`~/.copilot/`（または設定されている場合は`COPILOT_HOME`で指定されたディレクトリ）の下にあるプレーンテキストの構成ファイルに保存されます。

または、Copilot CLIは環境変数に見つかる認証トークンを使用します。優先順位に従って、`COPILOT_GITHUB_TOKEN`、`GH_TOKEN`、`GITHUB_TOKEN`が順にチェックされます。この方法は、自動化などのヘッドレス用途に最適です。

サポートされているトークンの種類には、「Copilot Requests」権限を持つfine-grained personal access tokens (v2 PAT)、Copilot CLIアプリからのOAuthトークン、およびGitHub CLI (`gh`)アプリからのOAuthトークンが含まれます。従来のpersonal access tokens (`ghp_`)はサポートされていません。

**例:**

```shell
# Authenticate with github.com
copilot login

# Authenticate with GitHub Enterprise Cloud (data residency)
copilot login --host https://example.ghe.com

# Force the device code flow, for example on a remote terminal
copilot login --device-code

# Force the browser (web) flow, for example on a local terminal
copilot login --web-flow

# Read a token from standard input, bypassing the OAuth flow entirely
copilot login --with-token < mytoken.txt

# Use a fine-grained PAT via environment variable
COPILOT_GITHUB_TOKEN=github_pat_... copilot
```

### `copilot completion`の使用

コマンド`copilot completion SHELL`は、指定されたシェル（bash、zsh、またはfish）用のスクリプトを出力します。

このスクリプトを読み込む（またはシェルの補完ディレクトリに書き込む）ことで、ターミナルで`copilot`のサブコマンド、コマンドオプション、およびコマンドオプションの既知の値の選択肢に対するタブ補完を有効にできます。`copilot config`の場合、補完には設定キー、ブール値および列挙型（enum）の値、パス値の設定に対するファイルやディレクトリも含まれます。

#### 使用例

Bash（現在のセッションのみ）:

```bash copy
source <(copilot completion bash)
```

Bash（永続的、Linux）:

```bash copy
copilot completion bash | sudo tee /etc/bash_completion.d/copilot
```

Zsh —出力を$fpath上のディレクトリに書き込みます。このコマンドを実行した後、シェルを再起動してください:

```shell copy
copilot completion zsh > "${fpath[1]}/_copilot"
```

Fish:

```shell copy
copilot completion fish > ~/.config/fish/completions/copilot.fish
```

### プラグインの非対話型管理

インタラクティブセッションを開かずに、コマンドラインからプラグインのインストール、一覧表示、更新、有効化、無効化、アンインストールを行うには、`copilot plugin`を使用します。複数形の`copilot plugins`は、同じコマンドのレガシーなエイリアスです。コマンドとオプションのリファレンス全体については、[GitHub Copilot CLIプラグインリファレンス](/copilot/reference/copilot-cli-reference/cli-plugin-reference)を参照してください。

### `copilot config`の使用

インタラクティブセッションの外で、コマンドラインからCopilotの設定を読み取って変更するには、`copilot config`を実行します。これは、`/settings`（または`/config`）スラッシュコマンドの非対話型の対応機能です。設定ファイルとそのキーの詳細については、[GitHub Copilot CLI設定ディレクトリ](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#settingsjson)を参照してください。

```bash
# Print a setting
copilot config theme

# Set a nested value (dot notation)
copilot config footer.showQuota off

# Append an item to a list setting (added only if not already present)
copilot config allowedUrls github.com

# Append an item that starts with a dash
copilot config powershellFlags -- -NoProfile

# Remove a key, or one list item
copilot config --rm theme
copilot config --rm allowedUrls github.com

# List settings as key=value lines, or as JSON
copilot config --list
copilot config --repo --list --json
```

| オプション/引数 | 説明                                                                                |
| --------------- | -------------------------------------------------------------------------------------------- |
| `KEY`           | ドット記法による設定キー（例: `footer.showQuota`）。 |
| `VALUE`         | 設定する値、または`--rm`を使用してリストに追加またはリストから削除する値。 |
| `--list`        | 設定を`key=value`行として一覧表示します。`KEY`/`VALUE`/`--rm`と競合します。 |
| `--json`        | `--list`をJSONとして出力します。`--list`が必要です。 |
| `--rm`          | キー、またはリストから指定されたアイテムのみを削除します。`KEY`が必要です。 |
| `--global`      | ユーザー設定ファイルを使用します（デフォルト）。`--repo`/`--local`と競合します。 |
| `--repo`        | リポジトリの`.github/copilot/settings.json`を使用します。`--global`/`--local`と競合します。 |
| `--local`       | リポジトリの`.github/copilot/settings.local.json`を使用します。`--global`/`--repo`と競合します。 |

値は設定の型と一致している必要があります:ブール値の場合は`on`/`off`または`true`/`false`、数値設定の場合は数値、列挙型（enum）の場合は許可された選択肢のいずれかです。リストの読み取りでは1行につき1項目が出力され、グループの読み取りではJSONが出力されます。設定されていないキーはステータス`1`で終了します。機密の値は出力からマスクされます。

コマンドはデフォルトでユーザー設定ファイル（`~/.copilot`内の`settings.json`、または設定されている場合は`$COPILOT_HOME`内）を使用します。`--repo`と`--local`は、リポジトリがオーバーライドできる設定のみを受け入れます。[GitHub Copilot CLI設定ディレクトリ](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#repository-settings-githubcopilotsettingsjson)を参照してください。利用可能な設定を表示するには、`copilot help config`を実行します。

### `copilot instruction`の使用

現在の作業ディレクトリで見つかったカスタムインストラクションのソースを非対話形式で一覧表示するには、`copilot instruction list`を実行します。これは、提供が終了した`copilot plugins list --kind instruction`の代替となります。

```bash
copilot instruction list
copilot instruction list --json
```

| オプション                | 説明                                                                       |
|-----------------------|------------------------------------------------------------------------------------|
| `--json`              | テキストの代わりにJSONを出力します。                                                            |
| `--config-dir=DIRECTORY` | 構成ディレクトリへのパス。このオプションは非推奨です。代わりに`COPILOT_HOME`を使用してください。 | <!-- markdownlint-disable-line GHD046 -->

各`--json`エントリは`{ id, label, description?, location, type, sourcePath, defaultDisabled, applyTo? }`の形状を持ちます。この一覧表示では、プラグインによって提供されたインストラクションをグローバルなユーザー設定に対してのみ解決します。信頼されたリポジトリまたは管理された設定によって有効化されたインストラクションは、ライブセッションでは適用されても、ここには表示されない場合があります。

### `copilot lsp`の使用

設定されている言語サーバーを非対話形式で一覧表示するには、`copilot lsp list`を実行します。これは、提供が終了した`copilot plugins list --kind lsp`の代替となります。このコマンドは検査専用です。言語サーバーの開始、停止、またはリロードを行うには、インタラクティブセッション内で`/lsp`スラッシュコマンドを使用してください。

```bash
copilot lsp list
copilot lsp list --json
```

| オプション                | 説明                                                                       |
|-----------------------|------------------------------------------------------------------------------------|
| `--json`              | テキストの代わりにJSONを出力します。                                                            |
| `--config-dir=DIRECTORY` | 構成ディレクトリへのパス。このオプションは非推奨です。代わりに`COPILOT_HOME`を使用してください。 | <!-- markdownlint-disable-line GHD046 -->

各`--json`エントリは`{ id, fileExtensions?, sourcePlugin? }`の形状を持ちます。

カスタムエージェントおよびセッションスコープのフックは、`copilot instruction`、`copilot lsp`、`copilot plugin`、`copilot mcp`、`copilot skill`の対象外です。これらはすべてライブセッションを必要とします。

### メモリのインポート

JSONLファイルからユーザーレベルの設定とリポジトリレベルのファクトを検証してインポートするには、`copilot memories import`を使用します。

```shell
copilot memories import PATH-TO-FILE
```

| オプション | 説明 |
| --- | --- |
| `--dry-run` | 認証やメモリの送信を行わずに、ファイル全体を検証します。 |
| `--on-conflict skip\|error` | 競合するレコードをスキップするか、エラーとして扱います。デフォルトは`error`です。 |
| `--output json` | 人間が読める形式のテキストの代わりに、インポート結果をJSONとして返します。 |

スキーマ検証に失敗した行がある場合、レコードは送信されません。検証が成功した後、レコードは個別に送信されるため、サービス障害により一部のみがインポートされる可能性があります。レコードごとの結果を確認し、失敗したレコードのみを再試行してください。`--on-conflict skip`オプションは、入力ファイル内の重複IDや、メモリサービスによって報告された競合をスキップします。インポートの再実行によって重複するメモリが確実に回避されるわけではありません。ファイル形式と例については、[GitHub Copilotのメモリを手動で作成する](/copilot/how-tos/use-copilot-agents/copilot-memory/create-memories#importing-memories-with-copilot-cli)を参照してください。

### `copilot workflow run`の使用

インタラクティブセッションを開かずに、拡張機能によって提供される動的ワークフローを実行します:

```shell copy
copilot workflow run WORKFLOW-NAME [OPTIONS]
```

`WORKFLOW-NAME`は、拡張機能ファイルのパスではなく、拡張機能によって登録された名前です。このコマンドは実行を開始し、それが完了、一時停止、またはその他の方法で停止するのを待ちます。

| オプション | 説明 |
| ------ | ----------- |
| `--args JSON`または`--args @PATH` | ワークフローの入力を指定します。ここでの「JSON」をインラインJSONに置き換えるか、「PATH」をUTF-8 JSONファイルへのパスに置き換えます。省略された場合のデフォルトは`{}`です。受け入れられる入力はワークフローによって異なります。 |
| `--result-file PATH` | 返された値を標準出力に含める代わりに、JSONとしてファイルに書き込みます。ワークフローが完了し、結果を返したときにのみ書き込まれます。既存のファイルは、新しい結果が正常に書き込まれた後にのみ置き換えられます。 |
| `-s`, `--silent` | 進行状況の出力を抑制します。ファイルに出力するように指定されていない限り、最終結果は引き続き出力されます。エラーおよびステータスの診断情報は、標準エラー出力に引き続き表示される場合があります。 |
| `--output-format FORMAT` | 標準出力の形式を`text`（デフォルト）または`json`（JSONL、1行につき1つのJSONレコード）に設定します。最終的なワークフローレコードのみを受け取るには、`json`と`--silent`を組み合わせて使用します。`--result-file`のJSON形式は変更されません。 |

引数ファイルおよび結果ファイルの相対パスは、作業ディレクトリからの相対パスとして解決されます。`--silent`がない場合、出力にはワークフローによって報告されたフェーズと進捗メッセージが含まれます。

このコマンドは、CLIの認証、モデル、権限、およびサンドボックスの設定を使用します。`--allow-tool`や`--allow-url`などの権限オプションは、ワークフローのエージェントに適用されます。権限の承認プロンプトは表示されません。

プロンプトおよびセッションモードのオプションをこのコマンドと組み合わせることはできません。例として、`-p`、`-i`、`--agent`、`--fleet`、`--autopilot`、`--resume`、`--continue`が挙げられます。パイプされた標準入力は、プロンプトまたはワークフローの引数としては使用されません。

詳細については、[動的ワークフローの使用](/copilot/how-tos/use-copilot-agents/use-dynamic-workflows#running-a-dynamic-workflow-from-the-command-line)および[GitHub Copilot CLIプログラマティックリファレンス](/copilot/reference/copilot-cli-reference/cli-programmatic-reference#running-dynamic-workflows)を参照してください。

### `copilot sandbox ca`の使用

TTYのない管理対象デバイスをプロビジョニングする場合など、インタラクティブセッションの外からサンドボックスのプロキシ証明機関を管理するには、`copilot sandbox ca`を実行します。これは、`/sandbox ca`スラッシュコマンド（`create`、`trust`、`rotate`、`remove`）に`status`チェックを追加したものです。

```bash
copilot sandbox ca status
copilot sandbox ca create
copilot sandbox ca trust
copilot sandbox ca rotate
copilot sandbox ca remove
```

| サブコマンド                     | 説明                                                               |
|---------------------------------|-----------------------------------------------------------------------------|
| `copilot sandbox ca status`    | 何も変更せずに信頼状態を報告します。 |
| `copilot sandbox ca create`    | 信頼せずに、必要に応じて証明機関を作成します。 |
| `copilot sandbox ca trust [CA.PEM]` | OSの信頼リストに機関を追加します（デフォルト:自身の機関）。 |
| `copilot sandbox ca rotate`    | 現在の信頼状態を維持したまま、機関を置き換えます。 |
| `copilot sandbox ca remove`    | OSの信頼リストから機関を削除します。バンドルベースのパスは引き続き機能します。 |

証明機関はそのユーザーのCopilot CLIホームディレクトリに保存されるため、これらは`SYSTEM`や`root`として昇格させず、Copilot CLIを実行するユーザーとして実行してください。無人セットアップのガイダンスについては、`copilot sandbox ca trust --help`を実行してください。残りのCLIと同様に、`--config-dir`（または`COPILOT_HOME`）はこれらのコマンドのデフォルト以外のCopilot CLIホームをターゲットにします。

## セッションサイドバー

セッションサイドバーは、現在の会話の横にドッキングされるパネルであり、ローカルのGitHub Copilot CLIセッションを操作する迅速な方法を提供します。

サイドバーにフォーカスがあるときは、次のキーボードショートカットを使用できます。

| ショートカット | 目的 |
|----------|---------|
| <kbd>←</kbd> | 会話からサイドバーを開き、そこにフォーカスを移動します（Vim: `h`）。 |
| <kbd>→</kbd> | フォーカスを会話に戻します。もう一度押すとサイドバーが閉じます（Vim: `l`）。 |
| <kbd>↑</kbd>/<kbd>↓</kbd> | サイドバー内のセッション間を移動します（`k`/`j`も使用可能）。 |
| <kbd>Enter</kbd> | 選択したセッションを開き、フォーカスを会話に戻します。 |
| `n` | 新しいセッションを開始します。 |
| `x`を2回 | 選択したセッションを閉じます。 |
| <kbd>↑</kbd>その後<kbd>Tab</kbd> | セッションリストの一番上から、<kbd>↑</kbd>でヘッダーボタン（**←**サイドバーを閉じる、**+**新しいセッション）に移動します。<kbd>Tab</kbd>でそれらの間を切り替えます。 |
| `?` | サイドバーのヘルプを表示します。 |

サイドバーはマウス操作にも応答します。

| ジェスチャー | 目的 |
|---------|---------|
| セッションをクリックする | そのセッションに切り替えて、会話に戻ります。 |
| セッションをダブルクリックする | そのセッションに切り替えて、サイドバーにとどまります。 |
| 区切り線をドラッグする | サイドバーのサイズを変更します。 |
| サイドバーにマウスオーバーしてスクロールする | セッションリストをスクロールします。 |
| ヘッダーボタンをクリックする | **←**でサイドバーを閉じ、**+**で新しいセッションを開始します。 |
| セッションの右側にマウスオーバーする | 閉じるボタンを表示します（`sidebar.showCloseButton`が必要です）。 |

### セッションステータスインジケーター

サイドバー内の各セッションには、現在の状態を示すインジケーターが表示されます。

| インジケーター | 意味 |
|-----------|---------|
| 緑色の`●`（点灯） | セッションはアイドル状態です。次のプロンプトを待っています。 |
| 紫色の`●`（点滅） | ターンが実行中です。エージェントがアクティブに作業しています。 |
| 青色の`●`（点灯） | 別のセッションにいる間にエージェントがターンを完了しましたが、まだそのセッションを開いていません。セッションを開くと、この未読状態がクリアされます。 |
| 黄色の`●`（点灯） | エージェントがエラーで停止したか、または何らかの理由で対応を必要としています。 |
| 灰色の`○`（点灯） | 再開可能なセッションです。保存されていますが、現在は実行されていません。 |
| 黄色の`!` | 続行するにはセッションの許可が必要です。 |
| 黄色の`?` | 質問への回答または選択を求めてセッションが待機しています。 |

上記の色名は目安です。正確な色合いは、ターミナルのカラースキームや、`/theme`で設定したテーマによって異なります。たとえば、`github`テーマには独自の固定色が使用され、`colorblind`テーマでは緑と赤の代わりに青と黄が使用されます。フルカラーをサポートしていないターミナルでは、ドットにターミナル固有の緑、青、黄が使用されます。

上記の色はデフォルトのチャットモードに関するものです。プランモードとオートパイロットモードでは、一部のドットの色が異なります。それらのモードでは、セッション名のテキストの色も変化します。ターミナル、テーマ、モードによって色が変化する可能性があるため、点灯または点滅の形状と、`!`、`?`、`○`のマーカーが最も信頼できる手がかりになります。

### セッションサイドバーの設定

ローカルのインタラクティブCLIセッションで`/settings`と入力し、**Interface**の下の**Sidebar**を選択して、<kbd>Enter</kbd>キーを押すとこれらの設定を調整できます。`/settings sidebar.showCloseButton on`などのように、個別の値を直接設定することもできます。`/settings sidebar`を実行すると、エディターを開く代わりに現在の値が表示されます。

<!-- This table is written as an HTML table, rather than Markdown, so that the Description column can be given more width. -->
<table>
  <colgroup>
    <col width="25%">
    <col width="65%">
    <col width="10%">
  </colgroup>
  <thead>
    <tr>
      <th>設定</th>
      <th>説明</th>
      <th>デフォルト</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>sidebar.enabled</code></td>
      <td>セッションサイドバーの表示を許可します。</td>
      <td>オン</td>
    </tr>
    <tr>
      <td><code>sidebar.showResumableSessions</code></td>
      <td>The sidebar includes previous sessions that you can resume. When set to <code>off</code>, only active sessions are listed. Changes to this setting take effect the next time Copilot CLI is started.</td>
      <td>オン</td>
    </tr>
    <tr>
      <td><code>sidebar.showHeaderButtons</code></td>
      <td>サイドバーの折りたたみ（<strong>←</strong>）と新しいセッションの開始（<strong>+</strong>）を行うための、サイドバー上部のボタン行を表示します。</td>
      <td>オン</td>
    </tr>
    <tr>
      <td><code>sidebar.showCloseButton</code></td>
    <td><kbd>X</kbd>をクリックする代わりに、サイドバー内のセッションの右側にマウスオーバーすると、<strong>セッションを閉じる</strong>ボタンが表示されます。これをクリックし、もう一度クリックして確認します。実行中であったかどうかにかかわらず、セッションは完全に削除されます。このようにして削除されたセッションを再開することはできません。</td>
      <td>オフ</td>
    </tr>
    <tr>
      <td><code>sidebar.hoverFocus</code></td>
      <td>マウスポインターの位置に応じて、フォーカスがメインのCLIタブからサイドバーに切り替わります。</td>
      <td>オフ</td>
    </tr>
    <tr>
      <td><code>sidebar.coloredHints</code></td>
      <td>サイドバーが開いていて会話にフォーカスがある間、注意を引くためにサイドバーのアクセントカラーで<strong>サイドバーを使用する</strong>ヒントを表示します。オフの場合は、他のヒントと同じ色が使用されます。サイドバーが閉じているときは、常に他のヒントと同じ色が使用されます。</td>
      <td>オン</td>
    </tr>
    <tr>
      <td><code>sidebar.accentActiveSession</code></td>
      <td>サイドバーでのセッション選択のハイライトを変更します。オンの場合、会話で現在開いているセッションにメインのハイライトが適用されます。オフの場合、キーボードの上下矢印（またはマウス）で選択されたセッションにメインのハイライトが適用されます。</td>
      <td>オン</td>
    </tr>
  </tbody>
</table>

セッションサイドバーの詳細については、[複数のGitHub Copilot CLIセッションでの作業](/copilot/how-tos/copilot-cli/use-copilot-cli/work-with-multiple-sessions)を参照してください。

## インタラクティブインターフェイスのグローバルショートカット

| ショートカット                            | 目的                               |
|-------------------------------------|---------------------------------------|
| `@ FILENAME`                        | ファイルの内容をコンテキストに含めます。 |
| `# NUMBER`                          | GitHubのissueまたはpull requestをコンテキストに含めます。 |
| `! COMMAND`                                         | Copilotをバイパスして、ローカルシェルでコマンドを実行します。これらのコマンドとその出力は会話コンテキストに追加されません。空のプロンプトで`!`のみを入力すると、複数のシェルコマンドを順番に実行するためのシェルモードに入ります。空のプロンプトで<kbd>Esc</kbd>または<kbd>Ctrl</kbd>+<kbd>C</kbd>を押すと、シェルモードを終了します。 |
| `$`                                 | プロンプトで`$`のみを入力し、<kbd>Enter</kbd>キーを押すと、セッションの作業ディレクトリをルートとする実際の対話型シェル(Unixでは`$SHELL`、Windowsでは`%COMSPEC%`)にターミナルを渡します。`!`シェルモードとは異なり、これによりCLI UIが完全に一時停止されるため、ジョブ制御、フルスクリーンアプリ、タブ補完、および色がネイティブで機能します。シェルを終了して(Unixでは`exit`または<kbd>Ctrl</kbd>+<kbd>D</kbd>) CLIに戻ります。実際のTTY上のローカルで信頼されたアイドル状態のセッションでのみ有効になります。エンタープライズ管理設定で無効にすることができます。デフォルトで有効になっています。`shellShortcut`設定で無効にします。[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#configuration-file-settings)を参照してください。 |
| `?`                                 | クイックヘルプを開きます（空のプロンプトで）。もう一度押すと非表示になり、リテラルの`?`が挿入されます。 |
| <kbd>Esc</kbd>                      | 現在の操作をキャンセルします。2回押すと、実行中のターンを中断するか、メインエージェントがアイドル状態のときにバックグラウンドエージェントを停止します。ローカルセッションで、モデルがまだターンの回答を開始していない場合、2回目のプレスで編集用のプロンプトボックスにプロンプトが再び表示されます。 |
| <kbd>Ctrl</kbd>+<kbd>C</kbd>        | 操作のキャンセル/入力のクリア。2回押すと終了します。 |
| <kbd>Ctrl</kbd>+<kbd>D</kbd>        | シャットダウン。                             |
| <kbd>Ctrl</kbd>+<kbd>G</kbd>        | 外部エディター（`$EDITOR`）でプロンプトを編集します。 |
| <kbd>Ctrl</kbd>+<kbd>L</kbd>        | 画面をクリアします。                     |
| <kbd>Ctrl</kbd>+<kbd>Enter</kbd>または<kbd>Ctrl</kbd>+<kbd>Q</kbd> | エージェントがビジーなときに送信するメッセージをキューに入れます。 |
| <kbd>Ctrl</kbd>+<kbd>R</kbd>        | コマンド履歴を逆方向に検索します。 |
| <kbd>Ctrl</kbd>+<kbd>Space</kbd>    | 音声入力のオンとオフを切り替えます（<kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`v`を押すことのエイリアス）。これは、ターミナルとOSがそれをパススルーする場合にのみ機能します。OSまたはターミナルのキーバインドでこれを解放する必要がある場合があります。代替として<kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`v`を使用してください。 |
| <kbd>Ctrl</kbd>+<kbd>V</kbd> | クリップボードから添付ファイルとして貼り付けます。 |
| <kbd>Alt</kbd>+<kbd>V</kbd> | クリップボードから画像を添付ファイルとして貼り付けます。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`/`  | プロンプトの入力を開始した後、スラッシュコマンドを実行できるようになります。たとえば、プロンプトを再入力せずにモデルを変更したい場合に便利です。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`e`  | 外部エディター（`$EDITOR`）でプロンプトを編集します。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`b`  | 実行中のタスクまたはシェルコマンドをバックグラウンドに移行します。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`g`  | オートパイロット目標パネルを折りたたむか展開します。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`h`  | 現在のセッションのサイドバーを非表示にします。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`o`  | タイムラインから最新のリンクを開きます。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`v`  | 音声入力のオンとオフを切り替えます。 |
| <kbd>Ctrl</kbd>+<kbd>X</kbd>の後に`x`  | 現在のセッションを閉じます。フィードバックまたはAutoティアの推奨ヒントが表示されている場合は、代わりにヒントを非表示にします。 |
| <kbd>Ctrl</kbd>+<kbd>Z</kbd>        | プロセスをバックグラウンドにサスペンドします（Unix）。 |
| <kbd>Shift</kbd>+<kbd>Enter</kbd>または<kbd>Option</kbd>+<kbd>Enter</kbd>（Mac）/ <kbd>Alt</kbd>+<kbd>Enter</kbd>（Windows/Linux） | 入力に改行を挿入します。 |
| <kbd>Shift</kbd>+<kbd>Tab</kbd>     | 標準、プラン、オートパイロットの各モードを切り替えます。 |

`/terminal-setup`を実行した後、<kbd>Shift</kbd>+<kbd>Enter</kbd>または<kbd>Ctrl</kbd>+<kbd>Enter</kbd>を使用して複数行の入力を行うことができます。複数行のテキストを貼り付けたり、行の末尾に`\`を付けたりすることでも、別の行にプロンプトを続けることができます。

ローカルセッションでは、現在のタスクが終了した後に順番に実行するように、プロンプト、シェルコマンド、およびサポートされているスラッシュコマンドをキューに入れることができます。エージェントの実行中に<kbd>Ctrl</kbd>+<kbd>Q</kbd>を押すと、現在の入力がキューに入ります。キューに入った項目には「保留中（pending）」ラベルが表示され、実行前であれば個別にキャンセルできます。

プロンプトボックスが空の状態で<kbd>↑</kbd>キーを押すと、最近キューに入れられたプロンプトやステアリングプロンプトを再送信する前に編集するためプロンプトボックスに呼び戻すことができます。これが利用可能な場合、キューの横に「リコール（recall）」ヒントが表示されます。送信されたコマンド履歴を非破壊的に移動するには、代わりに<kbd>Ctrl</kbd>+<kbd>P</kbd>を使用してください。

ローカルセッションで、モデルがまだ回答を開始していない送信済みプロンプトに対して<kbd>Esc</kbd>を2回押すと、プロンプトがプロンプトボックスに戻され、会話から削除されます。モデルがすでに回答を開始している場合、同じ2回目の<kbd>Esc</kbd>押下により、実行中のターンが中断されます。その後、プロンプトボックスが空の状態で<kbd>↑</kbd>キーを押すと、プロンプトがプロンプトボックスに復元されます。

## インタラクティブインターフェイスのタイムラインショートカット

| ショートカット                     | 目的                               |
|------------------------------|---------------------------------------|
| <kbd>Ctrl</kbd>+<kbd>F</kbd> | タイムライン検索を開きます。 |
| <kbd>Ctrl</kbd>+<kbd>O</kbd> | プロンプト入力に何もない状態で、Copilotの応答タイムライン内の最近のアイテムを展開して詳細を表示します。 |
| <kbd>Ctrl</kbd>+<kbd>E</kbd> | プロンプト入力に何もない状態で、Copilotの応答タイムライン内のすべてのアイテムを展開します。 |
| <kbd>Ctrl</kbd>+<kbd>T</kbd> | 応答における推論の表示を展開/折りたたみます。 |
| <kbd>Page Up</kbd> / <kbd>Page Down</kbd> | タイムラインを1ページ分上下にスクロールします。 |

## タスクダイアログのショートカット

タスクダイアログが開いているとき(`/tasks`で開かれます):

| ショートカット | 目的 |
|----------|---------|
| <kbd>↑</kbd>/<kbd>K</kbd> | 選択範囲を上に移動します。 |
| <kbd>↓</kbd>/<kbd>J</kbd> | 選択範囲を下に移動します。 |
| <kbd>Enter</kbd> | タスクの詳細を表示するか、選択したサブエージェント自身のセッションビューにジャンプします。 |
| `a` | ネストされたすべてのサブエージェントのレベルを表示するか、このレベルのタスクのみを表示するかを切り替えます。 |
| `f` | アクティブなサブエージェントとシェルだけでなく、完了したサブエージェントとシェルも表示するように切り替えます。 |
| <kbd>X</kbd> | 選択したアクティブなタスクを強制終了します。 |
| <kbd>R</kbd> | 選択した完了済みタスクを削除します。 |
| <kbd>B</kbd> | 選択した同期タスクをバックグラウンドに昇格します。 |
| <kbd>Esc</kbd> | ダイアログを閉じます(またはリストに戻ります)。 |

独自のネストされたサブエージェントを生成するサブエージェントは、インデントされたツリーとして表示されます。テレポート先の行は「current」としてハイライトされます。サブエージェントのビューにドリルダウンしている間は、メインセッションの場合と同じように、プロンプトボックスからステアリングメッセージを送信できます。

## 中断されたセッションの復元

クラッシュやマシンの再起動などにより、CLIプロセスが終了したときにセッションがまだ開いていた場合、次の`copilot`の起動時にセッションの復元を提案し、どのセッションを復元するか、または新しく開始するかを選択できます。エージェントがターン途中だったセッションは、復元されると自動的にその作業を再開します。

この復元動作は、起動ダイアログが再設計されている間、一時的にオプトインになります。有効にするには、`COPILOT_ENABLE_INTERRUPTED_SESSION_RESTORE`環境変数を`1`に設定します。[Environment variables](#environment-variables)を参照してください。

## セッションピッカーのショートカット

セッションピッカーが開いているとき(`/resume`または`--resume`で開かれます):

| ショートカット | 目的 |
|----------|---------|
| <kbd>↑</kbd>/<kbd>↓</kbd> | 選択範囲を上下に移動します。 |
| <kbd>Enter</kbd> | 選択したセッションを開きます。 |
| `s` | ソート順を循環します: relevance → last used → created → name。 |
| <kbd>←</kbd>/<kbd>→</kbd> | 一覧表示されるセッションを変更します(例: **All**、**Local**、**Remote**)。 |
| `x` | 選択したセッションを削除します。 |
| <kbd>Esc</kbd> | ピッカーを閉じます。 |

セッションは次のモードでソートされます:

| モード | 説明 |
|------|-------------|
| `relevance` | 現在の作業ディレクトリとの一致度に基づいてセッションのスコアを付けます(デフォルト)。 |
| `last used` | 最近変更されたセッションを最初に表示します。 |
| `created` | 最近作成されたセッションを最初に表示します。 |
| `name` | セッション名によるアルファベット順。名前のないセッションは最後にソートされます。 |

別のウィンドウですでに開いているセッションは、relevance以外のすべてのソートモードで最上位に浮動表示されます。作業ディレクトリのコンテキストが利用できない場合、`relevance`モードはスキップされます。

## 会話前の環境ピッカー

新しいセッションで最初のメッセージを送信する前に、空のプロンプトボックスで<kbd>Ctrl</kbd>+<kbd>E</kbd>を押し、ローカルマシンまたはクラウド環境のどちらで会話を実行するかを選択します。環境は、最初のメッセージを送信するときにプロビジョニングされます。

> [!NOTE]
> 環境ピッカーでは、アカウントでクラウドセッションを利用できる必要があります。これは`--remote`、`--no-remote`、`--remote-export`、`--no-remote-export`、および`--connect`オプションと同じ要件です。[Command-line options](#command-line-options)を参照してください。

会話が始まると、<kbd>Ctrl</kbd>+<kbd>E</kbd>は他の動作に戻ります。入力中にカーソルを行末に移動するか、空のプロンプトボックスでタイムライン内のすべてのアイテムを展開します。[Navigation shortcuts in the interactive interface](#navigation-shortcuts-in-the-interactive-interface)および[Timeline shortcuts in the interactive interface](#timeline-shortcuts-in-the-interactive-interface)を参照してください。

## サイドバーとセッションタブのショートカット

現在のセッションのサイドバーを使用すると、現在いるセッションを離れることなく、セッションを閲覧して切り替えることができます。プロンプトボックスが空の状態で、<kbd>←</kbd>/<kbd>→</kbd>は、閉じている状態、タイムラインにフォーカスがある状態、サイドバーにフォーカスがある状態の3つの状態のフォーカスサイクルを移動します。`sidebar`設定でサイドバーを完全に無効にします。[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#configuration-file-settings)を参照してください。

| ショートカット | 目的 |
|----------|---------|
| <kbd>←</kbd> (現在のタブ、閉じている状態) | サイドバーを開きます。タイムラインのフォーカスは維持されます。 |
| <kbd>←</kbd> (タイムラインにフォーカスがある状態) | サイドバーにフォーカスを移動します。 |
| <kbd>→</kbd> (サイドバーにフォーカスがある状態) | タイムラインにフォーカスを戻します。 |
| <kbd>→</kbd> (タイムラインにフォーカスがある状態) | サイドバーを閉じます。 |
| <kbd>Tab</kbd>/<kbd>Shift</kbd>+<kbd>Tab</kbd> | タブを切り替えます(**Current**、**Sessions**など)。 |
| <kbd>↑</kbd>/<kbd>↓</kbd> (サイドバーにフォーカスがある状態) | 選択カーソルを移動します。`j`/`k`はエイリアスです。 |
| <kbd>Enter</kbd> (サイドバーにフォーカスがある状態) | フォアグラウンドセッションを選択したカードに切り替えます。 |
| `n` (サイドバーにフォーカスがある状態) | 新しいバックグラウンドセッションを生成し、フォアグラウンドに表示します。 |
| `s` (サイドバーにフォーカスがある状態) | ソート順を循環します: recent → created → name → none。 |
| `x`、`x` (サイドバーにフォーカスがある状態) | 選択したカードを閉じます(1回のキーストロークに備え、閉じる前に赤色で表示されます)。 |

サイドバーの区切り線をドラッグしてサイズを変更できます。最小使用可能幅を下回ると、自動的に折りたたまれます。各カードには、ステータスドット、セッション名、およびGitブランチ(ブランチがない場合は作業ディレクトリ)が表示されます。フォアグラウンドセッションのタイトルはアクセントカラーでハイライトされ、そのカードには永続的な微妙な塗りつぶしが適用されます。

ドットはセッションのステータスを示します。各ドットの意味については、[Session status indicators](#session-status-indicators)を参照してください。

アクティブなソート順(`recent`、`created`、`name`、または挿入順の場合は`none`)は、再起動後も保持されます。

マウス操作はキーボードをミラーリングします。カードをクリックしてフォアグラウンドセッションを切り替え、カードまたは空のレールスペースをダブルクリックしてサイドバーにフォーカスし、サイドバーにフォーカスがあるときにタイムラインペインをクリックしてフォーカスを戻します。

**Sessions**タブには、現在のセッションと、「Resumable」区切り線の下にある再開可能なセッション履歴全体が表示されます:

| ショートカット | 目的 |
|----------|---------|
| <kbd>↑</kbd>/<kbd>↓</kbd> | 行を移動します。 |
| <kbd>Shift</kbd>+<kbd>↑</kbd>/<kbd>↓</kbd> | ページを上下にスクロールします。 |
| <kbd>Enter</kbd> | 選択したセッションを再開します。 |
| `n` | 新しいセッションを開始します。 |
| `a` | フィルタースコープを循環します: all → local → remote (cloud)。 |
| `/` | 名前、ブランチまたは作業ディレクトリ、リポジトリ、セッションIDを横断してライブ検索します。 |
| `x`, `x` | 選択した行を閉じるか削除します(1回のキーストロークに備え、実行前に赤色で表示されます)。<kbd>Ctrl</kbd>+<kbd>X</kbd>その後の`x`は、引き続き2キーのエイリアスとして機能します。 |
| <kbd>←</kbd>/<kbd>→</kbd> | タブを切り替えます。 |

**Sessions**タブのリモート(クラウド)行には、オンラインまたはオフラインのステータスとリポジトリも表示されます。

行で`x`を2回押すと、実行中のセッションが閉じるか、ローカルの再開可能な行の場合は、そのセッションの保存された履歴が完全に削除されます。<kbd>Esc</kbd>キーを押す、他のキーを押す、ハイライトを移動する、またはタイムアウトすると、保留中の確認がキャンセルされます。

## 差分モードのショートカット

差分モードが開いているとき(`/diff`で入力されます):

| ショートカット | 目的 |
|----------|---------|
| <kbd>↑</kbd> / `k` | 選択範囲を1行上に移動します。 |
| <kbd>↓</kbd> / `j` | 選択範囲を1行下に移動します。 |
| <kbd>←</kbd> / `h` | 前のファイルにジャンプします。 |
| <kbd>→</kbd> / `l` | 次のファイルにジャンプします。 |
| <kbd>Home</kbd> / `g` | 最初の行にジャンプします。 |
| <kbd>End</kbd> / `G` | 最後の行にジャンプします。 |
| <kbd>Page Up</kbd> | 1ページ上にスクロールします。 |
| <kbd>Page Down</kbd> | 1ページ下にスクロールします。 |
| <kbd>Ctrl</kbd>+<kbd>U</kbd> | 半ページ上にスクロールします。 |
| <kbd>Ctrl</kbd>+<kbd>D</kbd> | 半ページ下にスクロールします。 |
| `Click` | クリックした差分行を選択します(マウスのサポートが必要)。 |
| マウススクロール | 上下にスクロールします。 |
| <kbd>Alt</kbd>/<kbd>Option</kbd>+スクロール | きめ細やかな制御のために1行ずつスクロールします。 |
| `c` | 選択した行にコメントを追加または編集します。 |
| `s` | コメントの概要を表示します(コメントが存在する場合)。 |
| `b` | ステージされていない変更とブランチの差分を切り替えます。 |
| `w` | 空白文字のみの変更の非表示を切り替えます。 |
| <kbd>Enter</kbd> | すべてのコメントを送信します（コメントが存在する場合）。 |
| `r` | 差分を更新します（リモートセッションのみ）。 |
| <kbd>Esc</kbd> / <kbd>Ctrl</kbd>+<kbd>C</kbd> | 差分モードを終了します。 |

最初の10回の素早い押下以降、<kbd>↑</kbd>または<kbd>↓</kbd>を押し続けるとスクロールが加速します。スクロール中に<kbd>Alt</kbd>（macOSの場合は<kbd>Option</kbd>）を押したままにすると、差分モードだけでなくすべてのスクロール可能なビューで詳細な制御が可能になります。

## インタラクティブインターフェイスでのナビゲーションショートカット

| ショートカット                            | 目的                                      |
|-------------------------------------|----------------------------------------------|
| <kbd>Ctrl</kbd>+<kbd>A</kbd>        | 行の先頭に移動します（入力時）。 |
| <kbd>Ctrl</kbd>+<kbd>B</kbd>        | 前の文字に移動します。              |
| <kbd>Ctrl</kbd>+<kbd>D</kbd>        | 入力時に次の文字を削除します。 |
| <kbd>Ctrl</kbd>+<kbd>E</kbd>        | 行の末尾に移動します（入力時）。 |
| <kbd>Ctrl</kbd>+<kbd>F</kbd>        | 次の文字に移動します。                  |
| <kbd>Ctrl</kbd>+<kbd>H</kbd>        | 前の文字を削除します。               |
| <kbd>Ctrl</kbd>+<kbd>K</kbd>        | カーソルから行末までを削除します。カーソルが行末にある場合は、改行を削除します。 |
| <kbd>Ctrl</kbd>+<kbd>U</kbd>        | カーソルから行頭までを削除します。 |
| <kbd>Ctrl</kbd>+<kbd>W</kbd>        | 前の単語を削除します。                    |
| <kbd>Home</kbd>                     | 現在の視覚的な行の先頭に移動します。               |
| <kbd>End</kbd>                      | 現在の視覚的な行の末尾に移動します。                 |
| <kbd>Ctrl</kbd>+<kbd>Home</kbd>     | テキストの先頭に移動します。                              |
| <kbd>Ctrl</kbd>+<kbd>End</kbd>      | テキストの末尾に移動します。                                |
| <kbd>Alt</kbd>+<kbd>←</kbd>/<kbd>→</kbd>（Windows/Linux）<br><kbd>Option</kbd>+<kbd>←</kbd>/<kbd>→</kbd>（Mac） | 単語単位でカーソルを移動します。             |
| <kbd>↑</kbd>/<kbd>↓</kbd>           | コマンド履歴を移動します。プロンプトボックスが空の場合、利用可能な場合は、<kbd>↑</kbd>を押すと代わりに最近キューに入れられたプロンプトやステアリングプロンプトが呼び出されます。 |
| <kbd>Ctrl</kbd>+<kbd>P</kbd>        | キューに入れられたプロンプトの呼び出し動作をトリガーせずに、非破壊的に送信済みコマンド履歴を移動します。 |
| <kbd>Tab</kbd> / <kbd>Ctrl</kbd>+<kbd>Y</kbd> | 現在インライン補完候補を受け入れます。 |

## インタラクティブインターフェイスでのスラッシュコマンド

これらは、インタラクティブなCLIセッション内から使用できるスラッシュコマンドです。これらのスラッシュコマンドの一部は、ACPサーバー経由でCLIを使用するクライアントで利用できます。詳細については、[Copilot CLI ACP server](/copilot/reference/copilot-cli-reference/acp-server)を参照してください。

| コマンド                                             | 目的 |
|-----------------------------------------------------|---------|
| `/add-dir PATH`                                     | ディレクトリへのファイルアクセスを許可し、そのスキル（`.github/`、`.agents/`、`.claude/`）およびエージェント（`.github/`、`.claude/`）を信頼された構成として読み込みます。サンドボックスが有効な場合、現在のセッションのディレクトリへのアクセスもサンドボックスに付与します。 |
| `/after [DELAY PROMPT]`, `/after`                 | 現在のセッションに対して、繰り返しのないプロンプト、スキル、またはスケジュール可能なスラッシュコマンドをスケジュールします（例: `/after 30m remind me the time`または`/after 1h /chronicle standup`）。引数なしの場合、スケジュールマネージャーが表示されます。実験的モードでのみ利用可能です。 |
| `/agent`                                            | 利用可能なエージェント（存在する場合）を閲覧して選択します。[Custom agents](/copilot/concepts/customizations/custom-agents)を参照してください。 |
| `/app`                                              | GitHub Copilot appで現在のセッションを開くか（バージョン1.1.3以降が必要）、アプリがインストールされていない場合はダウンロードURLを表示します。 |
| `/ask [QUESTION]`, `/btw [QUESTION]`                    | 会話履歴に追加せずに、簡単なサイドの質問をします。応答はMarkdownとしてレンダリングされます。回答ダイアログで、<kbd>Ctrl</kbd>+<kbd>E</kbd>を押すと展開され、<kbd>Ctrl</kbd>+<kbd>Y</kbd>を押すと完全な回答がコピーされます。質問なしでコマンドを入力すると、現在のセッションで最後のサイドの質問の回答を再度開きます。[Asking a side question in GitHub Copilot CLI](/copilot/how-tos/copilot-cli/use-copilot-cli/ask-a-side-question)を参照してください。 |
| `/allow-all [on\|off\|show]`, `/yolo [on\|off\|show]` | すべての権限（ツール、パス、URL）を有効にします。これは`/permissions allow-all`のエイリアスです。正規のコマンドとそのサブコマンドについては`/permissions`の行を参照してください。 |
| `/autopilot [OBJECTIVE]`, `/goal [OBJECTIVE]` | 自動opilotモードを開始または再フォーカスします。オプションで明示的な目標を指定できます（例: `/goal Refactor the auth module`）。目標がない場合、オートパイロットはコンテキストから意図を推測し、ステータスパネルに最後のプロンプトが推測された目標として表示されます。`--max-ai-credits N`を使用して目標のAIクレジット消費に上限を設定できます（例: `/goal Refactor the auth module --max-ai-credits 5`）。上限に達すると、オートパイロットは一時停止し、上限に対して使用されたクレジットを報告するパネルを開きます。新しい金額を入力して新しいクレジットウィンドウで再開するか、パネルを非表示にして一時停止を維持します。目標テキストなしでオプションを単独で実行して、パネルなしで自分で一時停止した目標を再開することもできます（例: `/goal --max-ai-credits 5`）。これはパネルが実行するのと同じアクションです。指定したクレジットの新しいウィンドウ（増分ではなく完全な新しい上限）を開き、目標を続行します。`/goal on`および`/goal off`は、目標を設定せずにオートパイロットモードを切り替え、`--max-ai-credits`を受け入れません。アクティブな目標は、プロンプトボックスの上に固定パネルとしてレンダリングされ、目標、使用されたクレジット、todoの進捗状況が表示されます。パネルは、短い端末（30行未満）では単一のアイデンティティ行に自動的に折りたたまれ、その閾値を超えると展開されます。<kbd>Ctrl</kbd>+<kbd>X</kbd>を押してから`g`を押すと、手動で自動サイズ変更を上書きできます。 |
| `/changelog [summarize] [VERSION\|last N\|since VERSION]`, `/release-notes [summarize] [VERSION\|last N\|since VERSION]` | CLIの変更履歴を表示します。オプションで、バージョン、最近のリリース数、または開始バージョンを指定します。AI生成の要約のためにキーワード`summarize`を追加します。 |
| `/chronicle <standup\|tips\|improve\|reindex\|skills create\|skills review\|skills status>` | セッション履歴ツールとインサイト。`skills`サブコマンドは、観察された使用状況から生成されたリポジトリスキル提案の下書き、レビュー、およびステータスの追跡を行います。[Using GitHub Copilot CLI session data](/copilot/how-tos/copilot-cli/use-copilot-cli/chronicle#using-the-chronicle-slash-command)を参照してください。 |
| `/clear [PROMPT]`, `/new [PROMPT]`, `/reset [PROMPT]` | 新しい会話を開始します。`/new worktree`は、現在のセッションをクリアする代わりに新しいGitワークツリーで空のセッションを開始し、現在の会話とその作業ディレクトリを変更しないままにします。 |
| `/clikit [COMPONENT]`                               | CLIのビジネスコンポーネントのプレビューを表示します（例：クォータ情報）。 |
| `/collect-debug-logs [file\|gist\|share] [PATH]`    | デバッグログをアーカイブ、GitHub gistに収集するか、GitHubにアップロードします（`share`）。[Collecting and sharing debug logs](#collecting-and-sharing-debug-logs)を参照してください。 |
| `/compact [FOCUS-INSTRUCTIONS]`                     | 会話履歴を要約してコンテキストウィンドウの使用量を削減します。オプションで、要約を誘導するためのフォーカス指示を提供します（例: `/compact focus on the auth module`）。[Managing context for GitHub Copilot](/copilot/concepts/prompting-and-context/context-management#compaction)を参照してください。 |
| `/context`                                          | コンテキストウィンドウのトークン使用量と視覚化を表示します。[Managing context for GitHub Copilot](/copilot/concepts/prompting-and-context/context-management#checking-your-context-usage)を参照してください。 |
| `/copy`                                             | 最後の応答をクリップボードにコピーします。 |
| `/cwd`, `/cd [PATH]`                                | 作業ディレクトリを変更するか、現在のディレクトリを表示します。 |
| `/delegate [PROMPT]`                                | AIが生成したプルリクエストを使用して、変更をリモートリポジトリに委任します。[Delegating tasks to Copilot](/copilot/how-tos/copilot-cli/use-copilot-cli/delegate-tasks-to-cca)を参照してください。 |
| `/diagnose [PROMPT]`, `/diagnose`                   | エラー、予期しない動作、その他の問題について現在のセッションログを分析します。オプションでカスタムプロンプトを含めて、特定の問題に診断の焦点を当てます。 |
| `/diff`                                             | 現在のディレクトリの変更をレビューします。作業ツリーがクリーンな場合は自動的にブランチ差分に切り替わります（実験的）。 |
| `/downgrade VERSION`                              | 特定のCLIバージョンをダウンロードして再起動します。チームアカウントで利用可能です。 |
| `/env`                                              | 読み込まれた環境の詳細を表示します（指示、MCPサーバー、スキル、エージェント、フック、プラグイン、LSP、拡張機能）。 |
| `/every [INTERVAL] PROMPT`, `/every`              | 現在のセッションに対して、繰り返しのプロンプト、スキル、またはスケジュール可能なスラッシュコマンドをスケジュールします（例: `/every 1h run tests`または`/every 1d /chronicle standup`）。引数なしの場合、スケジュールマネージャーが表示されます。実験的モードでのみ利用可能です。 |
| `/exit`, `/quit`                                    | 現在のセッションを閉じます。他のセッションが実行中の場合、終了する代わりに最も新しい残りのセッションをフォアグラウンドにします。最後に開いているセッションである場合にのみCLIを終了します。`/exit print`は常にCLIを破棄し、トランスクリプトのダンプを提案します。`/exit`および`/quit`（`print`バリアントを含む）は、エージェントの実行中に<kbd>Ctrl</kbd>+<kbd>Q</kbd>でキューに入れることもできます。エージェントは、現在のターンとその前にあるキューに入れられたシェルコマンドが終了すると、セッションを閉じます。 |
| `/extensions [manage\|mode]`, `/extension`          | CLI拡張機能を管理します。実験的モードでのみ利用可能です。 |
| `/experimental [on\|off\|show]`                     | 実験的機能の切り替え、設定、または表示を行います。 |
| `/feedback`, `/bug`                                 | CLIに関するフィードバックを提供します。ログ付きフィードバックルートを提供できます。[Collecting and sharing debug logs](#collecting-and-sharing-debug-logs)を参照してください。 |
| `/fleet [PROMPT]`                                   | タスクの一部の並列サブエージェント実行を有効にします。[Speeding up task completion with the `/fleet` command](/copilot/how-tos/copilot-cli/use-copilot-cli/speed-up-task-completion)を参照してください。 |
| `/help`                                             | インタラクティブコマンドのヘルプを表示します。 |
| `/ide`                                              | IDEワークスペースに接続します。[Connecting GitHub Copilot CLI to VS Code](/copilot/how-tos/copilot-cli/use-copilot-cli/connecting-vs-code#managing-the-connection-with-the-ide-slash-command)を参照してください。 |
| `/init [suppress\|INSTRUCTIONS]`                 | このリポジトリのCopilotカスタム指示とエージェント機能を初期化します。コマンドの後のテキストが書き込まれる内容をガイドします。`suppress`はこのリポジトリの起動リマインダーを非表示にします。[Project initialization for Copilot](#project-initialization-for-copilot)を参照してください。 |
| `/instructions`                                     | カスタム指示ファイルを表示および切り替えます。 |
| `/keep-alive [on\|off\|busy\|DURATION]`, `/caffeinate [on\|off\|busy\|DURATION]` | マシンのスリープを防ぎます：CLIセッションがアクティブな間、エージェントが忙しい間、または指定された時間。`30`、`30m`、`2h`、`1d`などの期間を受け入れます（数値のみの場合はデフォルトで分になります）。 |
| `/limits`                                           | インタラクティブな応答制限ダイアログを開きます。 |
| `/limits set max-ai-credits VALUE`                  | 応答ごとに許可されるAIクレジットのソフト最大値を設定します。応答制限は、各ユーザーメッセージでリセットされるソフトリミットです。[Setting an AI credit session limit in GitHub Copilot CLI](/copilot/how-tos/copilot-cli/use-copilot-cli/set-session-limit)を参照してください。 |
| `/limits unset [max-ai-credits\|all]`               | 特定の応答制限、またはすべての応答制限を削除します。 |
| `/list-dirs`                                        | ファイルアクセスが許可されているすべてのディレクトリを表示します。 |
| `/login`                                            | Copilotにログインします。 |
| `/logout`                                           | Copilotからログアウトします。 |
| `/lsp [show\|test\|reload\|logs\|help] [SERVER-NAME]` | 言語サーバーの構成を管理します。`logs`サブコマンドは、ライブLSPサービスログパネルを開きます。 |
| `/mcp [config\|list\|show\|add\|edit\|delete\|disable\|enable\|auth\|reload\|search] [SERVER-NAME]` | MCPサーバーの構成を管理します。サブコマンドがない場合、または`config`を使用する場合、プラグインダッシュボードがMCPサーバーリストに固定されて開きます。追加、編集、および認証のフォームもそのダッシュボード内で開くため、フォームを閉じるとサーバーリストに戻ります。`show`または`show SERVER-NAME`を使用して、構成されたすべてのサーバーを表示するか、利用可能なツールを含む1つのサーバーの詳細を直接開き、有効または無効にします。プラグイン提供のサーバーの場合、`show SERVER-NAME`はソースの帰属も表示します（例: `Source: Plugin my-plugin (1.2.0)`）。`list`（エイリアス`ls`）は、接続ステータスとライブ状態を持つ構成されたサーバーのプレーンテキストリストを出力します。裸の`/mcp`、`config`、`show`、および`list`（エイリアス`ls`）は読み取り専用であるか、ダッシュボードを開くため、エージェントがターンの処理で忙しい間でも実行できます。変異サブコマンド（`add`、`edit`、`delete`、`disable`、`enable`、`auth`、`reload`、`search`）は、ターンが終了するまでブロックされます。`edit <name>`は、ユーザーター-層ウィザードを開く代わりに、ワークスペースソースのサーバー（リポジトリの`.mcp.json`で定義されたもの）を拒否します。保存すると、ワークスペースのエントリが依然として隠蔽する同名のユーザーエントリがサイレントに作成されるためです。エラーは直接編集するファイル名を報告します。`delete <name>`は、ワークスペースソースのサーバーの削除を要求されたときに同じファイルを報告します。サンドボックス化されたローカルサーバーには`connected (sandboxed)`ステータスが表示されます。[Adding MCP servers for GitHub Copilot CLI](/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers#managing-mcp-servers)を参照してください。 |
| `/model [--session\|--global\|--repo\|--local] [MODEL\|auto TIER]`, `/models`      | 使用するAIモデルを選択するか、**Auto**を選択します。モデルIDは大文字と小文字を区別せず、正規のIDが保存されます。デフォルト（または`--session`、エイリアス`-s`を使用）では、保存された設定を変更せずに、現在のセッションのモデル、推論の度合い、またはコンテキストウィンドウのみを変更します。`--repo`/`--local`はリポジトリ設定でデフォルトモデルをピン留めします。`--global`（または`/config model`）は将来のセッションのデフォルトを設定します。長いコンテキストのバリアントを持つモデルで<kbd>Tab</kbd>を押すと、Context列がデフォルトと長いコンテキストウィンドウの間で切り替わります。ピッカーはモデルをセクションにグループ化します。<kbd>Shift</kbd>+<kbd>Tab</kbd>を押すと、グループ化が推奨（最近、推奨、新着、その他のモデル）、ベンダー、カテゴリの間で循環します。ピッカーは、選択可能な場合、有効な管理対象のデフォルトモデルにデフォルトバッジを付けます。ベンダー固有のデータ保持条項を持つモデルには、ベンダーのポリシーへのリンクを含むデータ保持の警告バナーが表示されます。ターン中の使用が可能：エージェントの実行中に要求された変更は、リクエストの途中でライブモデルを切り替える代わりに、キャンセル可能な（<kbd>Ctrl</kbd>+<kbd>C</kbd>）コマンドとしてキューに入れられ、現在のターンが終了したときに適用されます。`/model auto TIER`（`efficiency`、`balance`、または`intelligence`）を使用して、Autoルーティング階層を直接選択します（Auto階層の推奨ヒントの「switch」アクションからの選択も含みます）。Autoがモデルを選択すると、APIが提供する場合はいつでも、タイムラインにその選択の理由が表示されます。ローカルセッションでは、ピッカー内で<kbd>Ctrl</kbd>+<kbd>X</kbd>を押してから<kbd>A</kbd>を押すと、プロバイダー名、エンドポイント、プロトコル、モデルID、およびオプションのAPIキーを指定してカスタムプロバイダーモデルを追加するフォームが開きます。オプションで新しいモデルに切り替えることができます。[About GitHub Copilot auto model selection](/copilot/concepts/models/auto-model-selection)を参照してください。 |
| `/permissions [default\|assisted\|allow-all\|show]`  | 権限モード（`default`、`assisted`、`allow-all`）を切り替えるか、現在のモードを表示します（`show`）。これは権限モード変更のための正規のコマンドです。`/allow-all`および`/yolo`は引き続きエイリアスとしてサポートされます。アシスト付き権限については、[Allowing safe commands to run without manual approval](/copilot/concepts/customizations/allowing-safe-commands)を参照してください。 |
| `/permissions reset`                                | 現在のセッションのメモリ内のすべてのツールとパスの承認をリセットします（次回使用時に再プロンプト）。 |
| `/plan [PROMPT]`                                    | コーディング前に実装計画を作成します。 |
| `/plugin`                            | インストール済みのプラグインを表示するプラグインダッシュボードを開きます。プラグインを選択し、<kbd>Enter</kbd>を押してその詳細を表示し、有効化、無効化、更新、アンインストールなどのアクションを実行します。<kbd>←</kbd>キーと<kbd>→</kbd>キーを使用して、**Installed**、**Online**、**Marketplace**の各ビューを切り替えます。ダッシュボードにはプラグインのみが表示されます。MCPサーバーには`/mcp`を使用し、スキルには`/skills`を使用します。[Plugins for GitHub Copilot](/copilot/concepts/agents/about-plugins)を参照してください。 |
| `/plugin install SOURCE`             | マーケットプレイス仕様、GitHubリポジトリ、git URL、またはローカルパスからプラグインをインストールします。 |
| `/plugin update PLUGIN[@MARKETPLACE]` | インストール済みのプラグインを更新します。 |
| `/plugin uninstall PLUGIN[@MARKETPLACE]`（エイリアス`remove`、`rm`） | プラグインをアンインストールします。 |
| `/plugin list`（エイリアス`ls`）          | インストール済みのプラグインを一覧表示します。チームプラグインの割り当ては、チームメンバーのオプションのデフォルトを設定します。デフォルトで有効として割り当てられたプラグインは有効として表示され、無効にするか管理対象の設定がデフォルトを上書きしない限り、そのスキルが読み込まれます。対照的に、エンタープライズチームの設定を含む管理対象の`enabledPlugins`を通じて強制されるプラグインは、ローカルで無効にすることはできません。[GitHub Copilot CLI plugin reference](/copilot/reference/copilot-cli-reference/cli-plugin-reference#cli-commands)を参照してください。 |
| `/plugin marketplace add SOURCE`     | マーケットプレイスを追加します。 |
| `/plugin marketplace remove NAME`    | マーケットプレイスを削除します。 |
| `/plugin marketplace list`           | 登録されているマーケットプレイスを一覧表示します。 |
| `/plugin marketplace browse NAME`    | マーケットプレイス内のプラグインを閲覧します。 |
| `/plugin marketplace update [NAME]`（エイリアス`refresh`） | マーケットプレイスのプラグインカタログを再取得するか、名前が指定されていない場合は登録されているすべてのマーケットプレイスを再取得します。 |
| `/pr [view\|create\|fix\|auto\|automerge]`          | 現在のブランチのプルリクエストを管理します。`auto`はプルリクエストをグリーンにして停止します。`automerge`（エイリアス: `agentmerge`）はプルリクエストをグリーンにしてマージします。リポジトリにプルリクエストテンプレート（`.github/pull_request_template.md`または`.github/PULL_REQUEST_TEMPLATE/`下のファイル）がある場合、`create`はデフォルトでそれに従います。一般的な本文を書く代わりに、見出し、コメント、チェックリスト項目を保持し、正確な詳細を入力します。テンプレートを適用したくない場合は、Copilotにスキップするように依頼してください。[Managing pull requests with the /pr command](/copilot/how-tos/copilot-cli/use-copilot-cli/manage-pull-requests)を参照してください。 |
| `/refine TEXT`                                      | 大まかに作成されたプロンプトを、レビュー用に明確なプロンプトに書き換えます。現在の入力ボックスをクリーンアップするには、引数なしで実行します（<kbd>Ctrl</kbd>+<kbd>X</kbd>を押してから`/refine`経由）。音声入力によって入力されたプロンプトに特に役立ちます。 |
| `/remote [on\|off]`                                 | リモートコントロールのステータスを表示し（引数が指定されていない場合）、リモートステアリングを有効にする（`on`）か、リモート接続を終了します（`off`）。[Steering a GitHub Copilot CLI session from another device](/copilot/how-tos/copilot-cli/use-copilot-cli/steer-remotely)を参照してください。 |
| `/rename [NAME]`                                    | 現在のセッションの名前を変更します（省略した場合は名前を自動生成します。`/session rename`のエイリアス）。 |
| `/research TOPIC`                                   | GitHubの検索とWebソースを使用して、ディープリサーチ調査を実行します。[Researching with GitHub Copilot CLI](/copilot/how-tos/copilot-cli/use-copilot-cli/research-with-copilot-cli)を参照してください。 |
| `/reset-allowed-tools`                              | 現在のセッションの権限をリセットします。これにより、セッションのツール承認がクリアされ、権限モードが手動に戻り（どちらかが有効になっている場合はall-allowまたはassisted permissionsをオフにします）、現在の場所のために保存された承認がクリアされます。`--allow-tool`、`--deny-tool`、`--allow-url`、`--deny-url`などの明示的な起動ルールは、セッションのベースラインの一部として残ります。 |
| `/restart`                                          | フォアグラウンドだけでなく、現在のプロセスのすべてのライブセッションを復元して、CLIを再起動します。ターゲットのCLIバージョンが複数のセッションを復元できない場合は、フォアグラウンドセッションのみで続行するかキャンセルするかを確認するプロンプトが表示されます。`-w`または`--worktree`を使用してGitワークツリーで開始されたセッションは、同じワークツリーで再開されます。`/model`で選択されたモデルは保持されます。 |
| `/resume [SESSION-ID]`, `/continue [SESSION-ID]`    | リストから選択して別のセッションに切り替えます（オプションでセッションIDを指定します）。 |
| `/review [PROMPT]`                                  | コードレビューエージェントを実行して変更を分析します。[Requesting a code review with GitHub Copilot CLI](/copilot/how-tos/copilot-cli/use-copilot-cli/agentic-code-review)を参照してください。 |
| `/rubber-duck [PROMPT]`                             | 計画、コード、テストについてラバーダックエージェントに第二の意見を求めます。[Getting a second opinion with the rubber duck agent](/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/getting-a-second-opinion)を参照してください。 |
| `/sandbox [config\|status\|policy [COMMAND]\|enable\|disable]` | ファイルシステムとネットワークアクセスに対するサンドボックスの制限を管理します。`config`（または裸の`/sandbox`）は設定ダイアログを開きます。このダイアログは、環境のシークレット候補を提案し、保存する前にマスキングホストを追加できるようにします。ダイアログの**General**タブには、現在のセッションのサンドボックス化を有効にするための個別のオプションと、新しいセッションのデフォルトを設定するためのオプションがあります。どちらのオプションを変更しても、もう一方は変更されません。`/sandbox enable session`および`/sandbox disable session`は、保存されたデフォルトを変更せずに現在のセッションのサンドボックス化を変更します。`status`は、現在のセッションでサンドボックス化が有効になっているかどうかを示します。サンドボックス化が有効な場合、`policy`は、ソースとアクセスタイプ、ネットワーク設定、開発者ツールアクセス、およびサンドボックス機能によってグループ化されたパスの許可と制限を表示します。オプションで、`/sandbox policy npm install`などのコマンドを追加して、実行せずに開発者ツールアクセスを検査します。`enable`および`disable`は通常、保存された設定を更新します。組織でサンドボックス化が必要な場合、バイパスが許可されていない限り、`disable`は拒否されます。その場合、無効化は現在のセッションにのみ適用されます。 |
| `/sandbox ca [create\|trust\|rotate\|remove]`       | サンドボックスのプロキシ証明書局を管理します。`create`は信頼せずに書き込みます。`trust`はOSの信頼に追加します。`rotate`は信頼状態を維持しながら置き換えます。`remove`はOSの信頼を削除します。管理対象デバイスなどで、セッション外で同じ操作を実行するには、[Using `copilot sandbox ca`](#using-copilot-sandbox-ca)を参照してください。 |
| `/search [QUERY]`, `/find [QUERY]`                  | 会話のタイムラインを検索します。 |
| `/security-review [PROMPT]`                         | アクティブなローカルコード変更の焦点を絞ったセキュリティレビューを実行し、修復の提案とともに優先順位付けされた脆弱性の検出結果を返します。このコマンドは、完全なリポジトリセキュリティ監査ではありません。 |
| `/session [info\|checkpoints [n]\|files\|plan\|rename [NAME]\|cleanup\|prune\|delete [ID]\|delete-all]`, `/sessions [info\|checkpoints [n]\|files\|plan\|rename [NAME]\|cleanup\|prune\|delete [ID]\|delete-all]`  | セッション情報を表示し、セッションを管理します。`info`サブコマンドは、セッションリンク（利用可能な場合）を含むセッションの詳細を表示します。サブコマンド：`info`、`checkpoints`、`files`、`plan`、`rename`、`cleanup`、`prune`、`delete`、`delete-all`。 |
| `/settings [KEY\|KEY VALUE\|show KEY\|unset KEY]` | 引数なしの場合、ローカルセッションでは設定ダッシュボードを開き、リモートセッションではスタンドアロンの設定エディターを開きます。ダッシュボードは、設定とリソースを領域ごとにグループ化し、グローバル検索を提供します。設定リストはデフォルトで**User**を使用します。サポートされている場所では、代わりに**Repo**または**Repo (local)**を選択して、そのスコープの設定ファイルを表示および編集します。「**Modified in**」列の`!repo`などのラベルは、表示されている値を上書きするスコープを識別します。ポリシーでロックされた設定は読み取り専用です。**Problems**はサイドバーの**Maintenance**の下にあります。`KEY`は、設定用の集中型エディターを開くか、`theme`または`model`用の専用ピッカーを開くか、`sidebar`などの設定グループの値を表示します。`KEY VALUE`はユーザー設定を保存し、`show KEY`は機密情報をマスクしてその値を表示し、`unset KEY`は保存された値を削除します。[`/settings`コマンドによる設定の変更](/copilot/how-tos/copilot-cli/customize-copilot/change-settings)を参照してください。 |
| `/settings --repo\|--local KEY VALUE`,<br>`/settings --repo\|--local show KEY`,<br>`/settings --repo\|--local unset KEY` | `.github/copilot/settings.json` (`--repo`)または`.github/copilot/settings.local.json` (`--local`)の値を設定、表示、または削除します。この方法で変更できるのは、[リポジトリで上書き可能なキー](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#repository-settings-githubcopilotsettingsjson)のみです。例: `/settings --repo includeCoAuthoredBy false`。スコープオプション単体ではダッシュボードは開きません。 |
| `/config [NAME]` | 引数なしの場合、`/settings`と同じダッシュボードを開きます。ローカルセッションでは、`NAME`が設定名と重複しない場合にのみ領域を開きます。たとえば、`/config mcp`は**MCP servers**を開きますが、`/config sandbox`は現在の設定を出力します。`/config model`と`/config theme`は、専用のピッカーを開きます。`/config`は、`/settings`のインライン形式であるset、show、unset、およびscopeも受け付けます。リモートセッションでは、ダッシュボード領域のナビゲーションなしで、単体設定エディタと設定コマンドが維持されます。 |
| `/share [link\|off\|file\|html\|gist\|research] [...]`, `/export [...]` | 現在のセッションを共有します。サブコマンドなしの場合、何も共有やエクスポートを行わずに共有メニューを開きます。`link`はセッションを共有し、共有可能なGitHubのリンクを出力します。`off`または`link off`はリンクの共有を停止します。`file [session\|research] [PATH]`はMarkdownファイルにエクスポートします。`html [session\|research] [PATH]`はHTMLファイルにエクスポートします。`gist [session\|research]`はGitHubのgistを作成します。`research [PATH]`は調査レポートをエクスポートします。 |
| `/skills`                                            | Skillsタブでプラグインダッシュボードを開きます。 |
| `/skills list`                                       | 利用可能なすべてのスキルを一覧表示します。 |
| `/skills info NAME`                                  | 特定のスキルの詳細を表示します。 |
| `/skills add [--project] <FILE\|URL\|DIRECTORY>`     | ファイル、URL、またはディレクトリからスキルを追加します。`--project`を使用すると、ファイルまたはURLのインストール先をユーザーアカウントではなくこのリポジトリに限定できます。 |
| `/skills remove <NAME\|DIRECTORY>`                   | 名前でスキルを削除するか、カスタムスキルディレクトリの登録を解除します。 |
| `/skills reload`                                     | すべてのディレクトリからスキルを再読み込みします。[Adding agent skills for GitHub Copilot CLI](/copilot/how-tos/copilot-cli/customize-copilot/add-skills)を参照してください。 |
| `/statusline`, `/footer`                            | ステータス行に表示する項目を設定します。 |
| `/streamer-mode`, `/on-air`                         | ストリーマーモードを切り替えて、プレビューモデル名、クォータの詳細、プロンプトのタイムスタンプ、およびアップデート通知を非表示にします。 |
| `/subagents`, `/agents`                             | デフォルトおよびエージェントごとのサブエージェントモデルを設定します。エージェントに`modelPolicy: "required"`が設定されている場合（エージェント自体の定義で設定されているか、`subagents`の設定オーバーライドで設定されているかにかかわらず）、ピッカーにはロックされた**Model**エントリーと、「required - cannot be overridden」（またはエージェント定義自体でポリシーが設定されている場合は「required by agent definition」）と読み取れる**Model enforcement**行が表示されます。エージェント定義で必須とされていない限り、ピッカーからポリシーを`"preferred"`に戻すことで、再度オーバーライドを許可できます。[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#configuration-file-settings)を参照してください。 |
| `/tasks`                                            | タスク（サブエージェントおよびシェルコマンド）の表示と管理を行います。 |
| `/terminal-setup`      | 複数行入力サポート（<kbd>Shift</kbd>+<kbd>Enter</kbd>および<kbd>Ctrl</kbd>+<kbd>Enter</kbd>）用にターミナルを設定します。 |
| `/theme [default\|github\|dim\|high-contrast\|colorblind]`   | カラーモードの表示または設定を行います。 |
| `/tuikit [colors\|icons\|select\|tabbar]`           | TUIkitのデザインシステムコンポーネントとカラーをプレビューします。 |
| `/undo`, `/rewind`                                  | リワインドピッカーを開き、セッションを過去のユーザーのターンに巻き戻します。**Conversation only**（会話のみを巻き戻し、ファイルはそのままにする）または**Conversation + files**（そのターンおよび以降に破棄されたターンでCopilotが変更したファイルを、編集前の内容に復元します。ただし、ご自身でその後編集したファイルはスキップされます）から選択します。ファイルの変更は、編集ツール、シェルコマンド、サブエージェントをまたいでターンごとに追跡されるため、Gitは必要ありません。巻き戻しは元に戻すことができません。以降のターンはセッションから削除されます。コピーを保持するには、事前に`/fork`を使用してください。 |
| `/update`, `/upgrade`                               | CLIを最新バージョンにアップデートします。`/update stable`または`/update prerelease`を使用すると、将来のアップデートのために選択したチャネルも保存されます。 |
| `/usage`                                            | モデルごとのトークン合計を含む、セッションの使用量指標と統計情報を表示します。トークンベース課金のアカウントの場合、各モデルの行にはそれぞれのAI creditの消費量（例：`1 AIC`）も表示されます。トークン数が表示されない課金対象モデルの場合は、クレジットのみが表示されます。 |
| `/user [show\|list\|switch]`                        | サインイン済みのアカウントを管理します。 |
| `/version`                                          | バージョン情報を表示し、アップデートを確認します。 |
| `/vim`                                              | プロンプトボックスのVimモードを切り替え、Vimスタイルのモーダル編集を有効にします。モーション（例：`hjkl`、`w`、`b`、`e`、`ge`、`0`、`^`、`$`、`gg`、`G`）、文字検索（`f`/`F`/`t`/`T`/`;`/`,`）、挿入コマンド（`i`/`a`/`o`）、編集コマンド（`r`/`~`/`J`/`x`/`D`/`C`）、オペレータ（`d`/`c`/`y`）、ヤンクとプット（`y`/`p`/`P`）、繰り返し（`.`）、元に戻す・やり直し（`u`/<kbd>Ctrl</kbd>+<kbd>R</kbd>）、カウント、およびノーマルモードに戻るための<kbd>Esc</kbd>が利用可能です。`editorMode`設定でも設定可能です。[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#user-settings-copilotsettingsjson)を参照してください。 |
| `/voice [on\|off\|models\|devices]`                 | 音声モードの切り替え、利用可能な音声モデルの閲覧、または入力デバイス（マイク）の選択を行います。 |
| `/workflows`                                        | ワークフローの実行、フェーズ、エージェント、進捗を観察します。トークンベース課金のプランが必要です。登録済みのワークフローを直接実行するには、[Using `copilot workflow run`](#using-copilot-workflow-run)を参照してください。 |
| `/fork [NAME]`, `/branch [NAME]`                    | 現在のセッションを新しいセッションにフォークします（必要に応じて名前を指定できます）。エージェントの実行中にも使用でき、ソースセッションはバックグラウンドで動作し続けます。`/fork worktree`は、現在のセッションを会話コンテキストを維持したまま、`HEAD`から分岐した新しいGitワークテナにフォークします。 |
| `/worktree [branch\|task]`                          | 新しいGitワークツリーを作成してそこに切り替え、現在のワークツリーに未コミットの変更を残します。ブランチ名、タスク説明（複数行対応、新しいワークツリーでの最初のプロンプトとして使用されます）を渡すか、引数を省略して会話からブランチ名を自動生成します。デフォルトでは現在のチェックアウト（`HEAD`）から分岐します。リモートのデフォルトブランチから分岐させるには、`worktreeBaseRef`設定を`"defaultBranch"`に設定してください。[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#user-settings-copilotsettingsjson)を参照してください。Gitリポジトリが必要です。 |
| `/worktree new [PROMPT]`                            | 非推奨です。代わりに`/new worktree`を使用してください。現在の会話とその作業ディレクトリを変更せずに、新しいGitワークツリーで新しい会話を開始します。必要に応じて最初のプロンプトを指定します。`new`はサブコマンドキーワードとして予約されており、リテラルなブランチ名として使用することはできません。`/worktree`と同じ`worktreeBaseRef`設定に従います。 | <!-- markdownlint-disable-line GHD046 -->
| `/move [branch\|task]`                              | 未コミットの変更を新しいGitワークツリーに移動してそこに切り替えます。ブランチ名、タスク説明（複数行対応、新しいワークツリーでの最初のプロンプトとして使用されます）を渡すか、引数を省略して会話からブランチ名を自動生成します。Gitリポジトリが必要です。 |

利用可能なスラッシュコマンドの完全なリストを表示するには、CLIのインタラクティブインターフェースで`/help`と入力します。

指定なしの`/every`または`/after`によって開かれたスケジュールマネージャーでは、<kbd>↑</kbd>/<kbd>↓</kbd>を使用してエントリを選択し、`x`で削除します。スケジュールは、引数付きの`/every`または`/after`を使用してプロンプト入力からのみ追加できます。ダイアログ自体は読み取りと削除専用です。

`/every`および`/after`が有効になっていない場合でも、セッションにアクティブなスケジュールがあるときは、デフォルトでフッターに「N scheduled」インジケーターが表示されます。

`/plugin`は、アップストリームで新しいバージョンが利用可能な場合にインストール済みのプラグインまたはマーケットプレイスにフラグを立て、ダッシュボードから**Update**アクションを提供します。

`/mcp list`/`ls`および`/plugin list`/`ls`（指定なしの`/plugin`を含みます）は読み取り専用であり、エージェントがターンの処理で忙しい間も実行できます。その他のすべての`/mcp`および`/plugin`サブコマンドは、ターンが完了するまでブロックされます。

`/sandbox status`と`/sandbox policy`は読み取り専用であり、エージェントが処理中の間も実行できます。`config`、`enable`、および`disable`サブコマンドは、ターンが完了するまでキューに登録されます。

> [!NOTE]
> 実験的な`/plugins`コマンドは削除されました。そのリソースは`/plugin`、`/mcp`、および`/skills`に移動されました。エージェントと指示には`/subagents`および`/instructions`を使用してください。

### デバッグログの収集と共有

トラブルシューティングのためにデバッグログを収集するには、`/collect-debug-logs [file|gist|share] [PATH]`を使用します。

| ターゲット  | 説明 |
|---------|-------------|
| `file`  | `PATH`のローカルアーカイブにログを保存します（`PATH`が省略された場合に使用されるデフォルトの場所です）。 |
| `gist`  | 秘密のGitHub gistにログをアップロードします。 |
| `share` | ローカルアーカイブを保存した後、GitHubにアップロードします。 |

`/collect-debug-logs share`、および`/feedback`から提供されるログ付きフィードバックルートは、最初にローカルアーカイブを保存してから、GitHubにアップロードする前の新たな同意（デフォルトは**No**）を求めます。アップロードは現在、GitHubのスタッフおよび内部ユーザーのみが利用可能であり、一般にはまだ提供されていません。GitHub以外のユーザーは、既存のアーカイブおよびgistルート、および既存のパブリックフィードバックルートを引き続き使用します。

## コマンドラインオプション

| オプション                             | 用途                                  |
|------------------------------------|------------------------------------------|
| `--add-dir=PATH`                   | ディレクトリへのファイルアクセスを許可し、そのスキル（`.github/`、`.agents/`、`.claude/`）とエージェント（`.github/`、`.claude/`）を信頼された設定として読み込みます（複数回使用できます）。相対パスは、オプションの順序に関係なく、セッション作業ディレクトリ（`--resume`、`--worktree`、または`-C`ディレクトリ）に対して解決されます。パスは既存のディレクトリである必要があります。パスが存在しない場合や通常のファイルである場合は、すべてのモードで同様に、フラグ特有のエラーにより即座に起動に失敗します。 |
| `--add-github-mcp-tool=TOOL`       | デフォルトのCLIサブセットの代わりに、GitHub MCPサーバーで有効にするツールを追加します（複数回使用できます）。すべてのツールには`*`を使用します。 |
| `--add-github-mcp-toolset=TOOLSET` | デフォルトのCLIサブセットの代わりに、GitHub MCPサーバーで有効にするツールセットを追加します（複数回使用できます）。すべてのツールセットには`all`を使用します。 |
| `--additional-mcp-config=JSON`     | このセッションにのみMCPサーバーを追加します。サーバー設定は、JSON文字列またはファイルパス（`@`をプレフィックスとして付与します）として提供できます。相対的な`@file`パスは、オプションの順序に関係なく、セッション作業ディレクトリ（`--resume`、`--worktree`、または`-C`ディレクトリ）に対して解決されます。`~/.copilot/mcp-config.json`からの設定を拡張します。同じ名前を持つインストール済みのMCPサーバー設定を上書きします。[Adding MCP servers for GitHub Copilot CLI](/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers)を参照してください。 |
| `--agent=AGENT`                    | 使用するcustom agentを指定します。[Custom agents](/copilot/concepts/customizations/custom-agents)を参照してください。 |
| `--allow-all`                      | すべての権限を有効にします（`--allow-all-tools --allow-all-paths --allow-all-urls`と同等です）。 |
| `--allow-all-mcp-server-instructions` | システムプロンプトにすべてのMCPサーバーからの初期化指示を含めます。デフォルトでは、許可リストに登録されたサーバーの指示のみが事前に含まれ、他のサーバーの指示は必要に応じて取得されます。 |
| `--allow-all-paths`                | ファイルパスの検証を無効にし、任意のパスへのアクセスを許可します。 |
| `--allow-all-tools`                | モデルの安全性レビューや個別の承認プロンプトなしで、一括のツール権限を付与します。拒否ルールとエンタープライズ制限は引き続き適用されます（環境変数：`COPILOT_ALLOW_ALL`）。 |
| `--allow-all-urls`                 | 確認なしですべてのURLへのアクセスを許可します。 |
| `--allow-tool=TOOL ...`            | CLIの使用が許可されているツール。許可を求めるプロンプトは表示されません。複数のツールの場合は、引用符で囲んだカンマ区切りのリストを使用します。[Allowing and denying tool use](/copilot/how-tos/copilot-cli/use-copilot-cli/allowing-tools#allowing-or-denying-permission-for-specific-tools)を参照してください。 |
| `--allow-url=URL ...`              | 特定のURLまたはドメインへのアクセスを許可します。複数のURLの場合は、引用符で囲んだカンマ区切りのリストを使用します。 |
| `--acp`                            | Agent Client Protocolサーバーとして起動します。 |
| `--assisted-approval`              | 実行用にassisted permissionsを有効にし、安全性レビューによって対象となる許可リクエストを承認できるようにします。非インタラクティブな実行（つまり、`-p`または`--prompt`を使用する実行、およびターミナルが接続されていない環境での実行）にのみ有効です。正常に有効化された場合、`--allow-all-tools`よりも優先されますが、`--allow-all-paths`や`--allow-all-urls`には影響しません（環境変数：`COPILOT_ASSISTED_APPROVAL`）。[Allowing safe commands to run without manual approval](/copilot/concepts/customizations/allowing-safe-commands)を参照してください。 |
| `--attachment PATH`                | 初期プロンプトにファイルを添付します（複数回使用できます）。画像ファイルも受け付けられますが、正常に送信するには、選択されたモデルと組織ポリシーでビジョン入力が許可されている必要があります。 |
| `--autopilot`                      | オートパイロットの継続を有効にします。`task_complete`が呼び出されるまでエージェントが作業を続け、その後インタラクティブモードに戻ります。[Using Autopilot mode in GitHub Copilot CLI](/copilot/how-tos/copilot-cli/use-copilot-cli/use-autopilot-mode)を参照してください。 |
| `--available-tools=TOOL ...`       | モデルで使用できるのはこれらのツールのみになります。複数のツールの場合は、引用符で囲んだカンマ区切りのリストを使用します。[Allowing and denying tool use](/copilot/how-tos/copilot-cli/use-copilot-cli/allowing-tools)を参照してください。 |
| `--banner`, `--no-banner`          | 起動バナーを表示または非表示にします。 |
| `--bash-env`                       | bashシェル用の`BASH_ENV`サポートを有効にします。 |
| `-C DIRECTORY`                     | 他の何を行うよりも前に作業ディレクトリを変更します。 |
| `--connect[=SESSION-ID]`           | リモートセッションに直接接続します（必要に応じてセッションIDまたはタスクIDを指定します）。`--resume`および`--continue`と競合します。 |
| `--context TIER`.                  | 階層型価格モデルのコンテキストウィンドウ階層を設定します（永続的な設定を上書きし、新しいインタラクティブセッションで適用されます）。選択肢：「default」、「long_context」。 |
| `--config-dir=DIRECTORY`           | 設定ディレクトリを設定するためのこのオプションは非推奨です。代わりに`COPILOT_HOME`環境変数を使用してください。 | <!-- markdownlint-disable-line GHD046 -->
| `--continue`                       | 現在地のリポジトリとブランチの最新のセッションを再開します。見つからない場合は、現在地のリポジトリ、現在の作業ディレクトリ、グローバルで最も新しいセッションの順にフォールバックします。`--resume`と競合します。 |
| `--deny-tool=TOOL ...`             | CLIの使用が許可されていないツール。許可を求めるプロンプトは表示されません。複数のツールの場合は、引用符で囲んだカンマ区切りのリストを使用します。 |
| `--deny-url=URL ...`               | 特定のURLまたはドメインへのアクセスを拒否します。`--allow-url`よりも優先されます。複数のURLの場合は、引用符で囲んだカンマ区切りのリストを使用します。 |
| `--disable-builtin-mcps`           | この実行用に組み込みサーバーセットを無効にします。これにより、すべてのプラグイン提供サーバーが無効になるわけではありません。影響を受けるサーバーとコンピュータ使用を無効にする方法については、[Built-in MCP servers](#built-in-mcp-servers)を参照してください。 |
| `--disable-client-telemetry`       | CLIによって送信されるテレメトリを無効にします。サーバー側のテレメトリには影響しません。 |
| `--disable-mcp-server=SERVER-NAME` | 特定のMCPサーバーを無効にします（複数回使用できます）。 |
| `--disallow-temp-dir`              | システム一時ディレクトリへの自動アクセスを防止します。 |
| `--effort=LEVEL`, `--reasoning-effort=LEVEL` | 推論の努力レベルを設定します（`low`、`medium`、`high`、`xhigh`、`max`）。`max`は、Anthropicモデルの最高深度階層です。 |
| `--enable-all-github-mcp-tools`    | デフォルトのCLIサブセットの代わりに、すべてのGitHub MCPサーバーツールを有効にします。`--add-github-mcp-toolset`および`--add-github-mcp-tool`オプションを上書きします。 |
| `--enable-mcp-server=SERVER-NAME`  | 設定で無効になっているMCPサーバーを、このセッションに限り再度有効にします（複数回使用できます）。この変更は設定に永続化されません。 |
| `--enable-memory`                  | プロンプトモードでメモリを有効にします（デフォルトでは無効です）。 |
| `--enable-reasoning-summaries`     | 非推奨の互換性オプションです（受け付けられますが無視されます）。サポートされているOpenAIモデルの詳細な推論サマリーはデフォルトで表示されます。<kbd>Ctrl</kbd>+<kbd>T</kbd>で切り替えます。 | <!-- markdownlint-disable-line GHD046 -->
| `--excluded-tools=TOOL ...`        | これらのツールはモデルで使用できなくなります。複数のツールの場合は、引用符で囲んだカンマ区切りのリストを使用します。 |
| `--experimental`                   | 実験的機能を有効にします（無効にするには`--no-experimental`を使用します）。 |
| `--extension-sdk-path DIRECTORY`   | 拡張機能の子プロセスにインジェクトされるバンドルされた`@github/copilot-sdk`を、ローカルの`copilot-sdk/`フォルダで上書きします。無効なパスの場合は、バンドルされたSDKにフォールバックします。 |
| `--fleet`                          | プロンプトをフリートモード（並列サブエージェントオーケストレーション）で実行します。`-i`、`-p`、またはパイプで渡された標準入力を組み合わせます。これにはそれらのソースからのプロンプトが必要であり、単体では効果がありません。これは、インタラクティブなプロンプトの先頭に`/fleet`スラッシュコマンドを付与することと同等です。`-p`またはパイプ入力を使用すると、非対話型で同じフリートオーケストレーションがディスパッチされます。[Speeding up task completion with the `/fleet` command](/copilot/how-tos/copilot-cli/use-copilot-cli/speed-up-task-completion)を参照してください。 |
| `-h`, `--help`                     | ヘルプを表示します。 |
| `-i PROMPT`, `--interactive=PROMPT`  | インタラクティブセッションを開始し、このプロンプトを自動的に実行します。 |
| `--log-dir=DIRECTORY`              | ログファイルディレクトリを設定します（デフォルト：`~/.copilot/logs/`）。先頭の`~`はホームディレクトリに展開されます。 |
| `--log-level=LEVEL`                | ログレベルを設定します（選択肢：`none`、`error`、`warning`、`info`、`debug`、`all`、`default`）。 |
| `--max-ai-credits=CREDITS`         | 各応答で許可されるAIクレジットのソフト上限を設定します。上限はユーザーメッセージごとにリセットされ、`/limits`を使用してセッション中に調整できます。[Setting an AI credit session limit in GitHub Copilot CLI](/copilot/how-tos/copilot-cli/use-copilot-cli/set-session-limit)を参照してください。 |
| `--max-autopilot-continues=COUNT`  | アクティブなオートパイロットの目的外での自動継続の最大回数（デフォルト：5）。非負の整数である必要があります。不正な値（`NaN`、負数、小数、または指数表記）は拒否されます。[Using Autopilot mode in GitHub Copilot CLI](/copilot/how-tos/copilot-cli/use-copilot-cli/use-autopilot-mode)を参照してください。 |
| `--mode=MODE`                      | 初期のエージェントモードを設定します（選択肢：`interactive`、`plan`、`autopilot`）。計画してからオートパイロットを実行するには、`--plan`と組み合わせます（`--plan --mode autopilot`として）。セッションは計画モードで開始され、人間の承認を待つ代わりに、計画の準備ができたら自動的にオートパイロットモードに移行します。その他の`--plan --mode MODE`の組み合わせは拒否されます。 |
| `--model=MODEL`                    | 使用するAIモデルを設定します。Copilotに最適な利用可能モデルを自動的に選ばせるには、値を`auto`として渡します。エージェントが`model-policy: required`を設定していない限り、明示的な`--model`はカスタムエージェントの`model`よりも優先されます。[About GitHub Copilot auto model selection](/copilot/concepts/models/auto-model-selection)を参照してください。 |
| `--mouse[=VALUE]`                  | インタラクティブインターフェースでのマウスサポートを有効または無効にします。VALUEには`on`（デフォルト）または`off`を指定できます。有効にすると、CLIはタイムラインのスクロールやタブのクリックなどの独自インターフェースを操作するために、マウスイベント（スクロールホイール、クリックなど）をキャプチャします。無効にすると、テキスト選択やスクロールバックなどのターミナルのネイティブなマウス動作が維持されます。このオプションを明示的に設定すると、その値が設定ファイルに永続化されます。 |
| `-n NAME`, `--name=NAME`           | 新しいセッションの名前を設定します。`--resume`および`/resume`が名前でセッションを検索するために使用されます。 |
| `--no-ask-user`                    | `ask_user`ツールを無効にします（エージェントが質問をせずに自律的に作業を行います）。 |
| `--no-auto-update`                 | CLIの自動アップデートを無効にし、インストールされているバージョンの代わりに新しくキャッシュされたバージョンが実行されるのを防ぎます。 |
| `--no-bash-env`                    | bashシェル用の`BASH_ENV`サポートを無効にします。 |
| `--no-color`                       | すべてのカラー出力を無効にします。 |
| `--no-custom-instructions`         | `AGENTS.md`および関連ファイルからのカスタム指示の読み込みを無効にします。 |
| `--no-experimental`                | 実験的機能を無効にします。 |
| `--no-mouse`                       | マウスサポートを無効にします。 |
| `--no-remote`                      | 削除されました。インタラクティブセッション中にリモート接続を終了するには`/remote off`を使用してください。 |
| `--no-remote-export`               | `--sync-session=off`に名前が変更されました。 |
| `--output-format=FORMAT`           | FORMATには`text`（デフォルト）または`json`（JSONLを出力します：1行につき1つのJSONオブジェクト）を指定できます。 |
| `-p PROMPT`, `--prompt=PROMPT`     | プロンプトをプログラムで実行します。完了するとCLIは終了します。実行が中断された場合や、モデルが完全に空の最終応答を返した場合は、非ゼロのステータスで終了します。中断された場合の終了ステータスは、起動中を含めて、<kbd>Ctrl</kbd>+<kbd>C</kbd>の場合は`130`、`SIGTERM`の場合は`143`です。終了サマリーには、セッションを継続するための`copilot --resume=SESSION-ID`のヒントが含まれます。プロンプトにファイルまたはディレクトリパスを含めてコンテキストとして追加するには、`@`の後にパスを続けます（例：`copilot -p "Explain @src/app.js"`）。[Running GitHub Copilot CLI programmatically](/copilot/how-tos/copilot-cli/automate-copilot-cli/run-cli-programmatically)を参照してください。 |
| `--plan`                           | 計画モードで開始します。`--mode plan`の短縮形です。`--autopilot`と組み合わせることはできません。計画してからオートパイロットを実行するために`--mode autopilot`と組み合わせることができます。その他の`--mode`の値は拒否されます。 |
| `--plain-diff`                     | リッチなdiffレンダリングを無効にします（Git設定で指定されたdiffツールによる構文ハイライト）。 |
| `--plugin-dir=DIRECTORY`           | ローカルディレクトリからプラグインを読み込みます（複数回使用できます）。相対パスは、オプションの順序に関係なく、セッション作業ディレクトリ（`--resume`、`--worktree`、または`-C`ディレクトリ）に対して解決されます。`--plugin-dir`プラグインによって提供されるエージェントは、インタラクティブおよび`-p`セッションだけでなく、サーバーモード（`--server`）セッションでも利用可能です。 |
| `--remote`                         | インタラクティブな起動時や`-p`との組み合わせではサポートされていません。代わりにインタラクティブセッション中に`/remote on`を使用してください。このフラグは、`--server`または`--headless`を使用したレガシーSDKサーバーの起動に対して引き続きサポートされます。[Steering a GitHub Copilot CLI session from another device](/copilot/how-tos/copilot-cli/use-copilot-cli/steer-remotely)を参照してください。 |
| `--remote-export`                  | `--sync-session=on`に名前が変更されました。 |
| `-r`, `--resume[=VALUE]`           | リストから選択して以前のインタラクティブセッションを再開します。必要に応じて、セッションID、IDプレフィックス、またはセッション名を指定します。名前の一致は大文字と小文字を区別しない完全一致であり、明示的な名前に一致するものがない場合は自動生成されたサマリーにフォールバックします。`--continue`と競合します。値のない指定なしの`--resume`は、インタラクティブなセッションピッカーを表示します（TTYが必要です）。複数のセッションが存在し、ピッカーを表示できない場合（`-p`、非TTYの`-i`、またはパイプされた標準入力などの場合）、新しくセッションをサイレント起動する代わりに、CLIはエラー終了します。明示的な`--resume=SESSION-ID`を渡すか、`--continue`を使用してください。 |
| `-s`, `--silent`                   | エージェントの応答のみを出力します（使用統計情報なし）。`-p`を使用したスクリプト作成に便利です。 |
| `--screen-reader`                  | このセッションに限りスクリーンリーダーの最適化を有効にし、設定に好みを保存するかどうかを尋ねます。 |
| `--secret-env-vars=VAR ...`        | シェルおよびMCPサーバーの環境変数から環境変数を機密情報として除外します（複数回使用できます）。複数の変数の場合は、引用符で囲んだカンマ区切りのリストを使用します。`GITHUB_TOKEN`および`COPILOT_GITHUB_TOKEN`環境変数の値は、デフォルトで出力から除外されます。 |
| `--session-id ID`                  | IDプレフィックスやセッション名による`--resume`の広範囲な一致ではなく、正確なセッションIDまたはタスクIDを使用したい場合に指定します。IDが既存のセッションまたはタスクに一致する場合、そのセッションまたはタスクが再開されます。一致するものがない場合、値が有効なUUIDである場合にのみ新しいセッションが作成されます。名前やIDプレフィックスでは新しいセッションは作成されません。どのセッションを開くか、または作成するかを競合するため、このオプションを`--resume`、`--continue`、`--connect`などの他のセッション選択・開始オプションと組み合わせないでください。 |
| `--trust-folder`                   | 1つの新しい非インタラクティブセッション（`-p`またはパイプされた標準入力）について、作業ディレクトリのフック、ワークスペースMCPサーバー、およびリポジトリプラグイン設定を信頼します。この信頼は`trustedFolders`に保存されず、ツールやパスの権限付与ではありません。`--resume`、`--continue`、または`--session-id`と組み合わせることはできません。 |
| `--sandbox`                        | 保存されたサンドボックス設定を変更せずに、このセッションに限りOSレベルのシェルサンドボックスを有効にします。`-p`と併用すると便利です。 |
| `--no-sandbox` | 保存されたサンドボックス設定を変更せずに、このセッションに限りローカルサンドボックスを無効にします。エンタープライズ管理のポリシーがサンドボックスを強制するように設定されている場合、このオプションは無視されます。 |
| `--share=PATH`                     | プログラムによるセッションの完了後に、セッションをMarkdownファイルに共有します（デフォルトパス：`./copilot-session-<ID>.md`）。 |
| `--share-gist`                     | プログラムによるセッションの完了後に、セッションを秘密のGitHub gistに共有します。 |
| `--stream=MODE`                    | ストリーミングモードを有効または無効にします。これにより、完全な応答が届くのを待つのではなく、Copilotの応答が生成されるにつれて順次表示されます（モードの選択肢: `on`または`off`、デフォルト: `on`）。
| `--sync-session[=on\|off]`         | この実行における読み取り専用のセッション履歴の同期を有効または無効にします。値を指定しない場合は同期を有効にします。リモートコントロールは有効になりません。省略した場合は、設定とデフォルトの動作が使用されます。組織のクラウドセッションストレージポリシーが無効であるか確認できない場合、同期は拒否されます。 |
| `-v`, `--version`                  | バージョン情報を表示します。 |
| `-w`, `--worktree[=NAME]`          | デフォルトで`<repo>.worktrees/`の下に独立したGitワークツリーを作成または再利用し、その中でセッションを開始します。場所を設定するには`worktreePathTemplate`設定を使用します。`NAME`はオプションです。省略するとブランチ名が自動生成されます。デフォルトでは現在のチェックアウト（`HEAD`）から分岐します。リモートのデフォルトブランチから分岐するように設定するには、`worktreeBaseRef`設定を`"defaultBranch"`に設定してください。`--resume`、`--continue`、および`--connect`と競合します。 |
| `--yolo`                           | すべての権限を有効にします（`--allow-all`と同等です）。 |

コマンドとオプションの完全なリストについては、`copilot help`を実行してください。

> [!NOTE]
> リモートセッション機能を利用するには、アカウントで利用可能である必要があります。レガシーの`--remote`オプションはインタラクティブセッションの制御ではなく、`--no-remote`はサポートされなくなりました。
> 
> インタラクティブセッション中にリモートコントロールを有効にするには、`/remote on`を使用します。リモート接続を終了するには、`/remote off`を使用します。

クラッシュやマシンの再起動などにより、CLIプロセスの終了時にセッションがまだ開いていた場合、次に`copilot`を起動したときにセッションを復元するオプションが提示されます。復元可能なセッションを確認するか、代わりに新しいセッションを開始することができます。エージェントが処理途中だった復元されたセッションは、その作業を自動的に再開します。

### Plan-then-autopilot

Plan-then-autopilotを使用すると、人間の承認を待たずに、計画が準備でき次第、セッションをプランモードで開始し、自動的にオートパイロットモードに継続させることができます。`--plan --mode autopilot`を使用して有効にするか、コマンドラインオプションではなく環境変数のみをインジェクトできるハーネスの場合は`COPILOT_PLAN_THEN_AUTOPILOT`環境変数を使用して有効にします。両方が設定されている場合、明示的なオプションが優先され、環境変数が無視されたという警告がCLIに表示されます。

### 企業管理されたサンドボックスの下限値

企業管理されたポリシーにより、最小限の下限値としてOSレベルのシェルサンドボックスを強制することができます。言い換えると、`--no-sandbox`を指定した場合でも、ポリシーによってサンドボックス化を強制することができます。これはオプション自体の障害ではなく、ポリシーによる上書きです。対照的に、`--sandbox`はサンドボックスを有効にするだけで決して削除しないため、影響を受けません。有効なポリシーでサンドボックスのバイパスが許可されている場合は、アクティブなバイパス権限のプロンプトに応答している間、現在のセッションの残りの期間についてサンドボックスを明示的に無効にすることができます。

管理された下限値によってサンドボックス化が強制され、実効的な`sandbox.allowBypass`が`true`（ポリシーによって`sandbox.enabled`のみが`true`に設定されている場合のデフォルト）である場合、`/sandbox disable`を実行して、現在のセッションの残りの期間サンドボックスをオプトアウトします（最初にバイパスプロンプトは必要ありません）。オプトアウトはセッション限定であり、`settings.json`には何も保存されず、新しいセッションは再びサンドボックス化された状態で開始され、`/sandbox enable`は新しいセッションを待たずに即座にサンドボックス化を復元します。`allowBypass`が`false`の場合、`/sandbox disable`はサンドボックス化が管理ポリシーによって強制されており無効化できないというメッセージとともに拒否されます。

管理ポリシーによって設定が上書きされた場合、動作がオプションの機能不全ではなくポリシー適用によるものであることが明確になるように、CLIはインタラクティブタイムライン内（または`-p`を使用している場合はstderr）に警告を表示します。ポリシーの変更が必要な場合は、管理者に連絡してください。セッションの実効的な制限を検査するには、`/sandbox status`または`/sandbox policy`を使用してください。

管理された`sandbox.failIfUnavailable`設定を`true`に設定し、さらに`sandbox.enabled`を`true`に設定すると、サンドボックスを確立できない場合にサンドボックスが必須になります。ポリシーを検証、コンパイル、または使用可能なサンドボックスバックエンドによって強制できない場合、Copilotは、サンドボックス化されていないコマンドの実行にフォールバックする代わりに、モデルとツールの実行をブロックします。[Enterprise managed settings](/copilot/reference/enterprise-administrators/enterprise-managed-settings#sandbox)を参照してください。

CLIは、`--no-sandbox`を上書きする場合だけでなく、要求していないセッションで管理ポリシーがサンドボックスを有効にした場合にも警告を発します。これには、サーバー管理設定がログイン後にのみ利用可能になるため、起動後にポリシーが届いたセッションが含まれます。セッション状態が想定通りになるため、独自の設定や`--sandbox`オプションによってすでにサンドボックスが要求されていた場合、警告は省略されます。

読み取れなかった管理ポリシーがデバイスにある場合、CLIはフェイルクローズし、最も制限の厳しいレベルでサンドボックスを強制します。通知には、ポリシーを特定できなかったことが説明され、ポリシーが解決されるのを待つように指示されます。サポートされていないホストに対する起動時の警告も同じ文言を使用します。

### すべて許可オプションの制限

`permissions.disableBypassPermissionsMode`が`"disable"`に設定されている場合、すべての権限を許可するコマンドラインオプション（`--allow-all-tools`、`--allow-all-paths`、`--allow-all-urls`、`--allow-all`、`--yolo`）は起動時に抑制され、昇格された権限を付与するために使用できなくなります。これらのオプションを抑制した際、CLIはポリシー警告を表示します。`/permissions allow-all`スラッシュコマンド、およびそのエイリアスである`/allow-all`と`/yolo`も抑制されます。この設定はassisted permissionsをオフにしません。これらは個別に制御されます。

完全な「すべて許可」のブロックを維持しつつ、`/allow-all auto`（`/permissions assisted`のエイリアス）を引き続き許可するには、代わりに`permissions.disableBypassPermissionsMode`を`"allow-auto-only"`に設定してください。assisted permissionsを使用すると、CLIは引き続き権限要求のプロンプトを表示し、LLMの安全性チェックが受け入れ可能と見なした要求のみを自動承認します。

| 値 | 効果 |
|-------|--------|
| `"disable"` | すべての「すべて許可」オプションとコマンドをブロックします。 |
| `"allow-auto-only"` | 完全な「すべて許可」のエスカレーションをブロックしますが、`/allow-all auto`（assisted permissions）を許可します。 |

#### `disable`がオフにするもの

`permissions.disableBypassPermissionsMode`の値が`disable`の場合、すべての権限を付与するコマンドラインオプションは効果を持ちません。これらのオプションは、`--allow-all-tools`、`--allow-all-paths`、`--allow-all-urls`、`--allow-all`、および`--yolo`です。

この制限はインタラクティブセッション中にも適用されます。すべて許可モードを有効にするスラッシュコマンドは引き続き利用可能ですが、説明メッセージとともに拒否されます。

| コマンド | `disable`での結果 |
|---------|------------------------|
| `/permissions allow-all` | 拒否されます |
| 引数なしの`/allow-all`（およびそのエイリアスの`/yolo`）、または`on` | 拒否されます |
| `/permissions assisted` | 許可されます |
| `/allow-all off`, `/allow-all show`, `/permissions default`, `/permissions show` | 許可されます |

すべて許可コマンドが拒否された場合、メッセージは制限の由来によって異なります。独自の設定による制限の場合、「Bypass permissions mode has been disabled in your settings.」というメッセージが報告されます。管理ポリシーまたはMDMポリシーによる制限の場合、「Bypass permissions mode has been disabled by policy. Contact your administrator for more information.」というメッセージが報告されます。

#### 認識されない値

`permissions.disableBypassPermissionsMode`にこのバージョンが認識しない値が設定されている場合、CLIはその値を拒否しません。代わりにその値をログに記録し、安全なデフォルトとして`disable`を強制します。不正な形式のポリシーであっても、黙って許可するのではなく、引き続きすべて許可オプションを制限します。

#### 設定の由来となる場所

`permissions.disableBypassPermissionsMode`を設定できるソースは3つあります。永続性が高い順に並べられています。

| ソース | スコープ | アカウントの切り替えによってクリアされますか？ |
|--------|-------|---------------------------|
| ユーザー設定（`~/.copilot/settings.json`） | マシン | いいえ。すべてのアカウントに適用されます。 |
| 管理設定（アカウントごとにサーバーから取得） | アカウント | はい。CLIは新しくアクティブになったアカウントのポリシーを読み込みます。 |
| MDMポリシー（plist /レジストリ/ファイル） | デバイス | いいえ。デバイスレベルのポリシーはアカウントの切り替えによって上書きされません。 |

### ポリシーを確認できない場合の制限の動作

ポリシーチェックの失敗によって、セッションが無制限になるわけではありません。CLIは、管理されていないアカウントまたはデバイスと、適用される管理ポリシーを確認できないアカウントまたはデバイスを区別します。

* **確認されていない管理ポリシーによって権限を制限できます。**ポリシーチェックの保留中、または管理対象アカウントやデバイスのポリシーを確認できない場合、CLIは権限のエスカレーションをブロックし、アクションに対する明示的な承認を要求することができます。これは、以前のポリシーで「すべて許可」オプションが無効化されていなかった場合でも適用されることがあります。
* **サーバーポリシーはアカウント固有です。**更新が失敗した場合でも、同じアカウントに対して以前に取得したポリシーが有効なままになることがあります。アカウントを切り替えると、前のアカウントのサーバーポリシーを引き継ぐのではなく、新しいアカウントのポリシーが読み込まれます。
* **デバイスの制限はアカウント間で持続します。**アカウントを切り替えても、権限モードをブロックするMDMの制限やユーザー設定が削除されることはありません。設定を省略したサーバー応答は、それらの制限を上書きしません。

## サポートされているモデル

AIモデルを選択するには、`--model=MODEL`または`COPILOT_MODEL`環境変数を使用します。Copilotが利用可能な最適なモデルを自動的に選択するようにするには、`auto`を渡します。

| モデル | 最適な用途 |
|-------|----------|
| `claude-sonnet-5.5` | 汎用コーディング（デフォルト） |
| `gpt-5.4` | 複雑な推論タスク |
| `gpt-6.2-sol` | 推奨、オプトイン（自動デフォルトではありません） |
| `gpt-6.1-sol` | 推奨、オプトイン（自動デフォルトではありません） |
| `gpt-6.1-terra` | 推奨、オプトイン（自動デフォルトではありません） |
| `gpt-6.2-astra` | 推奨、オプトイン（自動デフォルトではありません） |
| `gpt-6-astra` | 推奨、オプトイン（自動デフォルトではありません） |
| `gpt-6-luna` | 推奨、オプトイン（自動デフォルトではありません） |
| `claude-opus-5.5` | 推奨、高い能力を持つ複雑なタスク |
| `claude-haiku-5.5` | 高速で軽量な操作 |
| `claude-haiku-4.5` | 高速で軽量な操作 |
| `gpt-5.3-codex` | コードに特化したタスク |
| `gemini-3.7-flash` | 高速なGoogle Geminiの応答 |
| `gemini-3.8-flash` | 高速なGoogle Geminiの応答 |
| `gemini-4-hydrogen` | 非常に高い推論サポートを備えたGoogle Gemini |

`/model`スラッシュコマンドを使用して、インタラクティブセッション中にモデルを切り替えることもできます。

## ツールの可用性の値

`--available-tools`および`--excluded-tools`オプションは、以下の値をサポートしています。

### シェルツール

| ツール名 | 説明 |
|---|---|
| `bash` / `powershell` | コマンドを実行する |
| `list_bash` / `list_powershell` | アクティブなシェルセッションを一覧表示する |
| `read_bash` / `read_powershell` | シェルセッションから出力を読み取る |
| `stop_bash` / `stop_powershell` | シェルセッションを終了する |
| `write_bash` / `write_powershell` | シェルセッションに入力を送信する |

### ファイル操作ツール

| ツール名 | 説明 |
|---|---|
| `apply_patch` | パッチを適用する（一部のモデルでは`edit`/`create`の代わりに使用されます） |
| `create` | 新しいファイルを作成する |
| `edit` | 文字列置換によってファイルを編集する |
| `view` | ファイルまたはディレクトリを読み取る |

### エージェントおよびタスク委任ツール

| ツール名 | 説明 |
|---|---|
| `list_agents` | 利用可能なエージェントを一覧表示する |
| `read_agent` | バックグラウンドエージェントのステータスを確認する |
| `task` | サブエージェントを実行する |
| `write_agent` | 実行中のエージェントにメッセージを送信する |

### その他のツール

| ツール名 | 説明 |
|---|---|
| `ask_user` | ユーザーに質問する |
| `glob` | パターンに一致するファイルを検索する |
| `grep`（または`rg`） | ファイル内のテキストを検索する |
| `skill` | カスタムスキルを呼び出す |
| `web_fetch` | Webコンテンツを取得してパースする |

## ツールの権限パターン

`--allow-tool`および`--deny-tool`オプションは、`Kind(argument)`の形式で権限パターンを受け入れます。引数はオプションです。省略すると、その種類のすべてのツールに一致します。

| 種類 | 説明 | パターンの例 |
|------|-------------|-----------------|
| `memory` | エージェントのメモリに事実を保存します。[About GitHub Copilot Memory](/copilot/concepts/agents/copilot-memory)を参照してください。 | `memory` |
| `read` | ファイルまたはディレクトリの読み取り | `read`, `read(.env)` |
| `shell` | シェルコマンドの実行 | `shell(git push)`, `shell(git:*)`, `shell` |
| `url` | web-fetchまたはシェルを通じたURLアクセス | `url(github.com)`, `url(https://*.api.com)` |
| `write` | ファイルの作成または修正 | `write`, `write(src/*.ts)` |
| SERVER-NAME | MCPサーバツールの呼び出し | `MyMCP(create_issue)`, `MyMCP` |

`shell`ルールの場合、`:*`サフィックスはコマンドの語幹の後にスペースが続く形式に一致するため、部分一致を防ぎます。たとえば、`shell(git:*)`は`git push`および`git pull`に一致しますが、`gitea`には一致しません。

拒否ルールは、`--allow-all`が設定されている場合でも、常に許可ルールよりも優先されます。

```shell
# Allow all git commands except git push
copilot --allow-tool='shell(git:*)' --deny-tool='shell(git push)'

# Allow a specific MCP server tool
copilot --allow-tool='MyMCP(create_issue)'

# Allow all tools from a server
copilot --allow-tool='MyMCP'

# Deny writes to a specific path (exact or trailing-path-segment match; no glob support yet)
copilot --deny-tool='write(secret.txt)'
```

`--deny-tool='write(PATH)'`は、そのパスに対する拒否のスコープを制限します（他の書き込みは影響を受けません）。一致の解決では、シンボリックリンクおよび`.`/`..`セグメントが解決され、macOSおよびWindowsでは大文字と小文字が区別されません。

## 環境変数

| 変数 | 説明 |
|----------|-------------|
| `COPILOT_ALLOW_ALL` | すべての権限を自動的に許可します（`--allow-all`と同等）。有効にするには、`true`、`1`、`yes`、`on`、または`y`を受け付けます（大文字と小文字は区別されず、前後の空白は無視されます）。無効にするには、`false`、`0`、`no`、`off`、`n`、または空の値を受け付けます。正確に`true`に設定すると、プロンプトなしで作業ディレクトリも信頼され、そのディレクトリのスキル、プラグイン、MCPサーバ、フック（シェルコマンドを実行するフックを含む）が読み込まれます。その他の真値の表記は、ツールを自動承認するだけです。 |
| `COPILOT_ASSISTED_APPROVAL` | 非対話型実行でassisted permissionsを有効にするには`true`に設定します（`--assisted-approval`と同等）。 |
| `COPILOT_AUTO_UPDATE` | CLIおよびファーストパーティプラグインの自動アップデートを無効にし、インストールされているバージョンの代わりに新しくキャッシュされたCLIバージョンが実行されるのを防ぐには、`false`に設定します。 |
| `COPILOT_CACHE_HOME` | キャッシュディレクトリ（マーケットプレイスのキャッシュ、自動アップデートパッケージ、その他のエフェメラルデータに使用される）を上書きします。プラットフォームのデフォルトについては、[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#changing-the-location-of-the-configuration-directory)を参照してください。 |
| `COPILOT_CHILD_OOM_SCORE_ADJ` | Linuxのみ。CLIによって生成されたシェルコマンドプロセスツリーに適用される`oom_score_adj`バイアスを上書きし、カーネルのアウトオブメモリ（OOM）キラーがCLI自体よりも先に暴走した子プロセスツリー（ビルドなど）を回収できるようにします。デフォルト: `300`。範囲: `-1000`～`1000`。バイアスを無効にするには`off`に設定します。 |
| `COPILOT_CUSTOM_INSTRUCTIONS_DIRS` | カスタム指示用の追加ディレクトリのカンマ区切りリスト。 |
| `COPILOT_EDITOR` | 対話型編集用のエディタコマンド（`$VISUAL`と`$EDITOR`の後に確認されます）。いずれも設定されていない場合は、デフォルトで`vi`になります。 |
| `COPILOT_ENABLE_HTTP2` | HTTP/2トランスポートオプトインするには、`1`または`true`に設定します。デフォルトはHTTP/1.1です。 |
| `COPILOT_ENABLE_INTERRUPTED_SESSION_RESTORE` | クラッシュやマシンの再起動などによりCLIプロセスが終了したときに、終了時点でまだ開いていたセッションの復元を有効にするには、`1`に設定します。この復元動作は、起動ダイアログがリワークされている間、一時的なオプトイン機能となっています。[Restoring an interrupted session](#restoring-an-interrupted-session)を参照してください。 |
| `COPILOT_GH_HOST` |Copilot CLI専用のGitHubホスト名で、`GH_HOST`を上書きします。`GH_HOST`がGitHub Enterprise Serverをターゲットにしているが、CopilotがGitHub.comまたはGitHub Enterprise Cloudホスト名に対して認証を行う必要がある場合に使用します。 |
| `COPILOT_GITHUB_TOKEN` | 認証トークン。`GH_TOKEN`および`GITHUB_TOKEN`よりも優先されます。 |
| `COPILOT_HOME` | 設定および状態ディレクトリを上書きします。デフォルト: `$HOME/.copilot`。 |
| `COPILOT_LARGE_OUTPUT_THRESHOLD_BYTES` | モデルに直接返されるツール出力の最大UTF-8バイトサイズ。デフォルト: `20480`（20 KiB）。[Managing context for GitHub Copilot](/copilot/concepts/prompting-and-context/context-management#managing-large-tool-output-for-copilot-cli)を参照してください。 |
| `COPILOT_MCP_TOOL_CACHE` | プロセス全体でローカルMCPサーバツールのスナップショットの読み込みと永続化を無効にするには、`false`に設定します。[Tool snapshot caching](#tool-snapshot-caching)を参照してください。 |
| `COPILOT_MODEL` | AIモデルを設定します。 |
| `COPILOT_PLAN_THEN_AUTOPILOT` | 環境変数のみをインジェクトできるハーネスに対して、プラン作成後に自動パイロットを実行する（`--plan --mode autopilot`と同等）ように要求するには、`1`、`true`、`yes`、または`on`に設定します。明示的な`--mode`、`--autopilot`、または`--plan`オプションが渡された場合は、警告とともに無視されます。[Plan-then-autopilot](#plan-then-autopilot)を参照してください。 |
| `COPILOT_PROMPT_FRAME` | 入力プロンプトの周囲の装飾的なUIフレームを有効にするには`1`に設定し、無効にするには`0`に設定します。現在のセッションの`PROMPT_FRAME`実験的機能フラグを上書きします。 |
| `COPILOT_PROVIDER_API_KEY_COMMAND` | 各プロバイダリクエストの前に、最新のBYOK（Bring-Your-Own-Key）APIキーを出力するシェルコマンド。`COPILOT_PROVIDER_API_KEY`環境変数よりも優先されます。`COPILOT_PROVIDER_HEADERS`を介して設定されたカスタムヘッダーが競合する場合でも、その出力は一致する認証情報ヘッダーを置き換えます。 |
| `COPILOT_PROVIDERS_CONFIG` | BYOKプロバイダおよびモデルレジストリを定義するJSONファイルへのパス。`providers`および`models`キーを持つオブジェクトとして指定します。デフォルト: `<COPILOT_HOME>/providers.json`。このファイルでプロバイダまたはモデルが宣言されている場合、レガシーの`COPILOT_PROVIDER_*`環境変数よりも優先されます。[`providers.json`](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#providersjson)を参照してください。 |
| `COPILOT_SKILLS_DIRS` | スキル用の追加ディレクトリのカンマ区切りリスト。 |
| `PLUGINS_DASHBOARD` | 引数なしの`/plugin`、`/mcp`、および`/skills`によって開かれるプラグインダッシュボードを無効にし、非対話型の`copilot plugin`/`copilot plugins`コマンドを無効にするには、`false`に設定します。 |
| `COPILOT_STRIP_REASONING_ON_RESUME` | セッションの再開時にBYOK推論トークンを削除せずに保持するには、`0`または`false`に設定します。デフォルトでは削除されます。 |
| `COPILOT_SUBAGENT_MAX_CONCURRENT` | セッションあたりの最大同時サブエージェント数（デフォルト: `32`、範囲: `1`～`256`）。 |
| `COPILOT_SUBAGENT_MAX_DEPTH` | サブエージェントの最大ネスト深度（デフォルト: `4`、範囲: `1`～`128`）。 |
| `COPILOT_TASK_WAIT_TIMEOUT_SECONDS` | 保留中のバックグラウンドエージェントまたはシェルコマンドが終了するのを`-p`（および`-p --autopilot`）が待機する最大秒数（デフォルト: `600`。`0`は待機せずに直ちに終了します）。 |
| `GH_HOST` | GitHub CLIおよびCopilot CLIの両方のGitHubホスト名（デフォルト: `github.com`）。データレジデンスホスト名を持つGitHub Enterprise Cloudに設定します。Copilot CLIのみに対して`COPILOT_GH_HOST`で上書きします。 |
| `GH_TOKEN` | 認証トークン。`GITHUB_TOKEN`よりも優先されます。 |
| `GITHUB_COPILOT_PROMPT_MODE_EXTENSIONS` | プロンプトモード（`-p`）でプロジェクト拡張機能を読み込み、拡張機能管理ツールを許可するには`true`に設定します。インタラクティブな信頼なしでリポジトリ制御された拡張機能コードが実行されるのを防ぐため、デフォルトでは無効になっています。 |
| `GITHUB_COPILOT_PROMPT_MODE_REPO_HOOKS` | プロンプトモード（`-p`）でリポジトリフックを読み込むには`true`に設定します。リポジトリフックは、フォルダがすでに信頼されている場合や`COPILOT_ALLOW_ALL`が設定されている場合にも自動的に読み込まれます。 |
| `GITHUB_COPILOT_PROMPT_MODE_WORKSPACE_MCP` | プロンプトモード（`-p`）でワークスペースのMCPソースを読み込むには`true`に設定します。インタラクティブな信頼なしでリポジトリ制御されたMCPサーバが起動するのを防ぐため、デフォルトでは無効になっています。 |
| `GITHUB_TOKEN` | 認証トークン。GitHub Codespacesでは、自動的にインジェクトされたトークンは、`/login`で認証されたアカウントよりも優先されません。明示的にエクスポートされた`GITHUB_TOKEN`、`COPILOT_GITHUB_TOKEN`、または`GH_TOKEN`は、通常の優先順位を維持します。 |
| `PLAIN_DIFF` | リッチdiffのレンダリングを無効にするには`true`に設定します。 |
| `USE_BUILTIN_RIPGREP` | バンドルされているバージョンの代わりにシステムのripgrepを使用するには`false`に設定します。 |
 | `USE_TGREP` | Gitリポジトリの外や、仮想化されたファイルシステムもしくはネットワークファイルシステム（Gitチェックアウト用のVFSやSMB/9pマウントなど）上であっても、トライグラムインデックス型検索エンジンである[tgrep](https://github.com/microsoft/tgrep)を常に使用するには`true`に設定します。または、常にripgrepを使用するには`false`に設定します。Gitリポジトリの外で強制された場合、tgrepは作業ディレクトリ自体をインデックス化するため、ホームディレクトリなどの大規模な場所で強制することは避けてください。Windowsのクラウド同期フォルダ（OneDriveなど）では、これが`true`に設定されている場合でも、常にripgrepが使用されます。未設定の場合、Copilot CLIは、Gitリポジトリ内で、非仮想化ファイルシステム上であり、かつ`TGREP_FILE_COUNT_THRESHOLD`で設定されたファイル数のしきい値に達した場合にのみ、ripgrepからtgrepに自動的に切り替えます。`USE_TGREP=true`を設定すると、このしきい値を完全にバイパスします。`USE_TGREP=false`は引き続きtgrepを無効にします。 |
| `TGREP_FILE_COUNT_THRESHOLD` | 自動tgrepインデックス検索の最小ファイル数（非負の整数。デフォルト: Windowsでは`10000`、その他の環境では`50000`）。無効な値はプラットフォームのデフォルトにフォールバックします。`0`はファイル数の要件のみを削除し、その他の自動開始チェックは引き続き適用されます。 |

## 設定ファイルの設定

ユーザー設定、リポジトリ設定、ローカル設定の完全なリストや、それらがどのようにカスケードされるかを含む、設定ファイルの設定に関する詳細については、[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#configuration-file-settings)を参照してください。

## Copilotのプロジェクト初期化

コマンド`copilot init`、またはインタラクティブセッション内でスラッシュコマンド`/init`を使用すると、Copilotがコードベースを分析し、リポジトリに`.github/copilot-instructions.md`ファイルを作成または更新します。このカスタム指示ファイルには、今後のCLIセッションを改善するためのプロジェクト固有のガイダンスが含まれています。

通常、新しいプロジェクトを開始するときや、既存のリポジトリでCopilot CLIの使用を開始するときに、`copilot init`または`/init`を使用します。

作成または更新される`copilot-instructions.md`ファイルには、通常、次の内容が記載されます。

* ビルド、テスト、およびリントのコマンド。
* 高レベルのアーキテクチャ。
* コードベース固有の規約。

ファイルがすでに存在する場合、Copilotは改善案を提案します。ユーザーはこれを適用するか拒否するかを選択できます。

CLIは起動時に`copilot-instructions.md`ファイルを検索し、存在しない場合は次のメッセージを表示します。

> 💡 Copilotの指示が見つかりませんでした。/initを実行して、このプロジェクト用のcopilot-instructions.mdファイルを生成してください。

このファイルを作成したくない場合は、スラッシュコマンド`/init suppress`を使用して、現在のリポジトリのこの起動メッセージを永続的に非表示にすることができます。

詳細については、[Adding repository custom instructions for GitHub Copilot](/copilot/how-tos/copilot-on-github/customize-copilot/add-custom-instructions/add-repository-instructions)を参照してください。

保存されたサンドボックス設定を変更せずに、初期化セッションのみでOSレベルのシェルサンドボックスを有効または無効にするには、`copilot init`と共に`--sandbox`または`--no-sandbox`を使用します。これらのオプションは、他のエントリポイントと同様に、企業管理のサンドボックス下限の対象となります。[Enterprise-managed sandbox floor](#enterprise-managed-sandbox-floor)を参照してください。

### カスタム指示の場所

Copilot CLIは、これらの場所から同時にカスタム指示を読み込みます（すべて結合されます）。

| 場所 | 備考 |
|----------|-------|
| `CLAUDE.md` | Gitルートおよびcwd |
| `GEMINI.md` | Gitルートおよびcwd |
| `AGENTS.md` | Gitルートおよびcwd |
| `.github/instructions/**/*.instructions.md` | Gitルートおよびcwd |
| `.claude/rules/**/*.md` | Gitルートおよびcwd |
| `.github/copilot-instructions.md` | Gitルートおよびcwd |
| `$HOME/.copilot/copilot-instructions.md` | — |
| `$HOME/.copilot/instructions/**/*.instructions.md` | — |
| `COPILOT_CUSTOM_INSTRUCTIONS_DIRS` | 環境変数による追加ディレクトリ。 |

Copilot CLIは、`.github/instructions/**/*.instructions.md`ファイルを読み込むのと同じ方法で、`.claude/rules/**/*.md`からClaude Codeルールファイルを読み込みます。`paths`（または`applyTo`）フロントマターキーを使用して、一致するファイルにルールをスコープします。

```markdown
---
paths: "src/api/**/*.ts"
description: API layer conventions
---

Use the shared `ApiError` type for all thrown errors in this directory.
```

リポジトリのルートおよび作業ディレクトリにあるスコープ付きルールは、エージェントが一致するファイルを読み取るか編集するときに自動的に配信されます。

### カスタム指示のインポート

指示ファイルは`@path`インポートをサポートしています。別のファイルの内容をインライン化するには、行の先頭に`@`とパスを続けて記述します。パスは、指示ファイルのディレクトリからの相対パスまたは絶対パスを指定できます。インポートは再帰的に解決され、深さ制限があり、循環およびサイズのガードが適用されます。これは`AGENTS.md`、`CLAUDE.md`、および`.github/copilot-instructions.md`でサポートされています。

## フックリファレンス

フックの設定形式、フックイベント、入力ペイロード、決定制御など、フックに関する詳細については、[GitHub Copilot hooks reference](/copilot/reference/hooks-reference)を参照してください。

## MCPサーバの設定

MCPサーバは、CLIエージェントに追加のツールを提供します。永続的なサーバを`~/.copilot/mcp-config.json`で設定します。単一のセッション用のサーバを追加するには`--additional-mcp-config`を使用します。

サンドボックス内で生成されるローカル（stdio）サーバ（`/sandbox`スラッシュコマンドを参照）は、`copilot mcp list`および`/mcp list`で`connected (sandboxed)`ステータスを表示します。リモート（HTTP/SSE）サーバはローカルでサンドボックス化されませんが、CLIからの接続はサンドボックスのネットワークポリシーによって制限される場合があります。

`copilot mcp list`および`/mcp list`は、テキスト出力では無効なサーバに`(disabled)`サフィックスを付加してマークし、`--json`出力ではサーバごとに`"enabled": false`を付加してマークします。`copilot mcp get`は`Status: Enabled`/`Disabled`行を表示します。

`/sandbox`の切り替えは、サンドボックス内で生成されるローカル（stdio）MCPサーバのみを再起動します。リモート（HTTP/SSE）サーバは接続されたままになります。

`/mcp edit <name>`は、ユーザー層のウィザードを開く代わりに、ワークスペース由来のサーバ（リポジトリの`.mcp.json`で定義されているもの）を拒否します。これは、保存するとワークスペース側のエントリが依然としてシャドウイングする同名のユーザーエントリがサイレントに作成されてしまうためです。エラーでは、直接編集するファイル名が示されます。`/mcp delete <name>`は、ワークスペース由来のサーバの削除を求められたときに同じファイルを報告します。

### `copilot mcp`サブコマンド

対話型セッションを開始せずにコマンドラインからMCPサーバの設定を管理するには、`copilot mcp`を使用します。

| サブコマンド | 説明 |
|------------|-------------|
| `list [--json]` | プラグイン提供のサーバや、`--additional-mcp-config`または`--plugin-dir`を介して提供されたサーバを含め、ソースごとにグループ化された、設定済みのすべてのMCPサーバを一覧表示します。 |
| `get <name> [--json]` | 特定のサーバの設定とツールを表示します。プラグイン提供のサーバについては、ソースプラグイン名とバージョンも表示されます。 |
| `add [options] <name> [url]` | ユーザー設定にサーバを追加します。`~/.copilot/mcp-config.json`に書き込みます。 |
| `enable <name>` / `disable <name>` | 名前でサーバを有効または無効にします。変更はユーザー設定に永続化され、将来のセッションに適用されます。 |
| `remove <name>` | ユーザーレベルのサーバを削除します。ワークスペースサーバはその設定ファイルを直接編集する必要があります。 |

ローカル（stdio）サーバの場合は、`--`の後にコマンドを指定します。

```shell copy
copilot mcp add SERVER-NAME -- COMMAND [ARGS...]
```

リモートのHTTPまたはSSEサーバの場合は、トランスポートを指定し、URLを指定します。

```shell copy
copilot mcp add --transport http SERVER-NAME URL
```

**`copilot mcp add`オプション:**

| オプション | 説明 |
|--------|-------------|
| `-- <command> [args...]` | ローカル（stdio）サーバのコマンドと引数。 |
| `<url>` | リモートサーバのURL。 |
| `--transport <transport>` | トランスポートタイプ: `stdio`、`http`、または`sse`。デフォルトは`stdio`です。 |
| `--env KEY=VALUE` | 環境変数（繰り返し可能）。 |
| `--header "HEADER: VALUE"` | リモートサーバのHTTPヘッダー（繰り返し可能）。 |
| `--tools <tools>` | ツールフィルタ:すべての場合は`"*"`、カンマ区切りリスト、またはなしの場合は`""`。 |
| `--timeout <ms>` | ツール検出およびツール呼び出しのタイムアウト（ミリ秒単位）。デフォルト: `30000`。小数部分、単位サフィックス、符号、指数を持たない正の整数である必要があり、`1`から`4294967295`までの範囲を指定します。 |
| `--json` | 追加された設定をJSONとして出力します。 |
| `--show-secrets` | 環境変数とヘッダーの値をすべて表示します。 |

`/mcp add`/`/mcp edit`の対話型フォームで、`env`フィールドにカンマ区切りの`KEY=VALUE`ペア、またはJSONオブジェクト（例: `{"API_KEY":"secret"}`）を入力します。`$PATH`はデフォルトで含まれているため、リストに含める必要はありません。

> [!CAUTION]
> `--show-secrets`は、機密性の高い環境変数やヘッダーの値をターミナルやログに出力できます。このオプションは信頼できる環境でのみ使用し、共有ログや履歴で出力をコピー、貼り付け、またはその他の方法でキャプチャしないようにしてください。

### トランスポートタイプ

| タイプ | 説明 | 必須フィールド |
|------|-------------|----------------|
| `local` / `stdio` | 標準入力/標準出力経由で通信するローカルプロセス。 | `command`, `args` |
| `http` | ストリーマブルHTTPトランスポートを使用するリモートサーバ。`"streamable-http"`もエイリアスとして受け付けられ、`"http"`に正規化されます。 | `url` |
| `sse` | Server-Sent Eventsトランスポートを使用するリモートサーバ。 | `url` |

### ローカルサーバの設定フィールド

| フィールド | 必須 | 説明 |
|-------|----------|-------------|
| `command` | はい | サーバを起動するコマンド。 |
| `args` | はい | コマンド引数（配列）。 |
| `tools` | はい | 有効にするツール:すべての場合は`["*"]`、または特定のツール名のリスト。 |
| `env` | いいえ | 環境変数。`$VAR`、`${VAR}`、および`${VAR:-default}`の展開をサポートしています。 |
| `cwd` | いいえ | サーバーの作業ディレクトリ。ワークスペース構成では、相対パスは構成ファイルを含むディレクトリからの相対パスとして解決されます。 |
| `timeout` | いいえ | ツール検出およびツール呼び出しのタイムアウト（ミリ秒）。デフォルト: `30000`。 |
| `type` | いいえ | `"local"`または`"stdio"`。デフォルト: `"local"`。 |
| `deferTools` | いいえ | `"auto"`（デフォルト）または`"never"`。ツール検索がアクティブな場合でもこのサーバーのツールを常に表示状態に保つには、`"never"`に設定します。 |
| `disableToolCache` | いいえ | このサーバーのツールスナップショットの読み込みと永続化をスキップするには、`true`に設定します。 |
| `slowConnectionThresholdMs` | いいえ | このサーバーの接続に予想より時間がかかっていることをCopilot CLIが警告するまでのミリ秒数。デフォルト: `10000`。この設定は警告が表示されるタイミングにのみ影響し、接続タイムアウトは変更しません。`2147483647`以下の正の整数である必要があります。 |

`slowConnectionThresholdMs`と`timeout`は独立しています。`timeout`は実際の接続予算を設定し（最小値は`60000`ミリ秒）、`slowConnectionThresholdMs`は進行中の接続に対してCopilot CLIが警告を出力するタイミングのみを制御します。ツール呼び出しの許容実行時間を延長することなく、認証フローの背後にあるサーバーなど、遅延が予想されるハンドシェイクの警告を静かにするには、`slowConnectionThresholdMs`を大きくします。

進捗通知を発信し続けるMCPツール呼び出しは、サーバーの`timeout`の10倍の時間実行されるとキャンセルされます。より長く実行する必要があるツールの場合は、`timeout`を増やしてください。

### ツールスナップショットのキャッシュ

Copilot CLIは、各ローカルサーバーのツールリストのスナップショットを永続化し、バックグラウンドでライブ検出が完了するまでの間、起動時にツールをすぐ利用できるようにします。ライブ検出は常に実行され、完了するとスナップショットを置き換えます。

特定のサーバーのみでライブ検出を強制するにはサーバーに`disableToolCache: true`を設定するか、プロセス全体でスナップショットの読み込みと永続化を無効にするには`COPILOT_MCP_TOOL_CACHE=false`環境変数を設定します。どちらのオプトアウト設定でも、既存のキャッシュファイルは変更されません。

### プライベートnpmレジストリ

ArtifactoryやGitHub Packagesフィードなどのプライベートnpmレジストリからパッケージを取得するには、`args`配列内で`--registry`を使用します。

```json
{
    "mcpServers": {
        "my-internal-server": {
            "command": "npx",
            "args": [
                "--registry", "https://npm.pkg.github.com",
                "@my-org/internal-mcp-server"
            ],
            "tools": ["*"]
        }
    }
}
```

`--registry`オプションおよびその他のnpm構成オプション（`--userconfig`、`--globalconfig`、`--prefix`、`--cache`、`--node-options`、`--workspace`、`-w`）は、サーバーの識別フィンガープリントを計算する際の値を受け取る引数として扱われます。これにより、これらのオプションがパッケージ名の前に指定された場合でも、エンタープライズの許可リストチェックとレジストリ検証が正しく機能するようになります。

### リモートサーバー構成フィールド

| フィールド | 必須 | 説明 |
|-------|----------|-------------|
| `type` | はい | `"http"`または`"sse"`（`"streamable-http"`も`"http"`のエイリアスとして受け付けられます）。 |
| `url` | はい | サーバーURL。 |
| `tools` | はい | 有効にするツール。 |
| `headers` | いいえ | HTTPヘッダー。変数の展開をサポートしています。 |
| `oauthClientId` | いいえ | 静的なOAuthクライアントID（動的登録をスキップします）。 |
| `oauthScopes` | いいえ | リクエストするOAuthスコープトークンの空ではない配列。`oauthClientId`が必要です。サーバーの`WWW-Authenticate`チャレンジ内の空ではないスコープが引き続き優先されます。そうでない場合、これにより検出された`scopes_supported`メタデータが上書きされます。 |
| `oauthPublicClient` | いいえ | OAuthクライアントがパブリックかどうか。デフォルト: `true`。シークレットが保存されている機密クライアントの場合は`false`に設定します。 |
| `oauthGrantType` | いいえ | OAuthグラントタイプ: `"authorization_code"`（デフォルト、ブラウザベースのフロー）または`"client_credentials"`（完全にヘッドレス、ブラウザやコールバックなし）。 |
| `oidc` | いいえ | OIDCトークンのインジェクションを有効にします。`true`の場合、CLIはサーバーの`env`ブロックで参照されている`GITHUB_COPILOT_OIDC_MCP_TOKEN`または`GITHUB_COPILOT_OIDC_MCP_TOKEN_<SUFFIX>`変数（ローカルサーバー）のOIDCトークンをインジェクションするか、トークンを`Bearer` `Authorization`ヘッダーとして送信します（リモートサーバー）。ローカルサーバーの場合は、サーバーごとに一意の変数名を割り当てるために、サフィックス付きのバリアント（例: `${GITHUB_COPILOT_OIDC_MCP_TOKEN_MY_SVC}`）を使用することをお勧めします。 |
| `timeout` | いいえ | ツール検出およびツール呼び出しのタイムアウト（ミリ秒）。デフォルト: `30000`。 |
| `deferTools` | いいえ | `"auto"`（デフォルト）または`"never"`。ツール検索がアクティブな場合でもこのサーバーのツールを常に表示状態に保つには、`"never"`に設定します。 |
| `slowConnectionThresholdMs` | いいえ | このサーバーの接続に予想より時間がかかっていることをCopilot CLIが警告するまでのミリ秒数。デフォルト: `10000`。この設定は警告が表示されるタイミングにのみ影響し、接続タイムアウトは変更しません。`2147483647`以下の正の整数である必要があります。 |

### OAuthの再認証

OAuthを使用するリモートMCPサーバーは、トークンの有効期限が切れた場合や別のアカウントが必要な場合に`needs-auth`ステータスを表示することがあります。新しいOAuthフローを開始するには`/mcp auth <server-name>`を使用します。これによりブラウザの認証プロンプトが開き、サインインやアカウントの切り替えが可能になります。フローが完了すると、サーバーは自動的に再接続します。

Windowsでは、Microsoft Entra IDで保護されたリモートMCPサーバーは、OSの認証ブローカー（Web Account Manager）を介して認証を行い、通常はプロンプトが表示されません。OSブローカーが存在しないLinuxおよびmacOSでは、CLIは`/login` → Microsoft Entraを通じて確立されたEntraアカウントから、リソースごとのトークンをバックグラウンドで生成します。サインインしているEntra IDがない、曖昧なアカウントである、または別のクライアント用に事前承認されているリソースであるなど、そのアカウントでリクエストをバックグラウンドで満たせない場合、サインインは前述のブラウザフローにフォールバックします。`--device-code`を渡すと、ブローカーがバイパスされ、ブラウザフローではなくOAuthデバイスコードフローが強制されます。また、ブローカーライブラリのないWindowsマシンもブラウザフローにフォールバックします。

### アカウントベースのWorkIQ

Microsoft Entraアカウントでサインインすると、ホストされたWorkIQ MCPサーバーが`/mcp`で利用可能になります。デフォルトでは無効になっています。検出だけでは接続、トークンの取得、またはツールの公開は行われません。まずサイレント認証を試すには、通常のMCPコントロール（`/mcp enable WorkIQ`または`copilot mcp enable WorkIQ`）で有効にしてください。復旧用に`/mcp auth WorkIQ`も引き続き利用できます。

このサーバーは、別のサービス用に発行されたトークンではなく、サインインしたEntraアカウントに紐付けられた資格情報を使用し、その有効化は別のアカウントに引き継がれるのではなくそのEntra IDに従います。明示的なサーバーの構成と無効化、および組織の許可リストまたは拒否リストポリシーが引き続き優先されます。WorkIQのエントリは`mcp-config.json`に書き込まれません。これは、独立して認証されたstdioサーバーとして`npx @microsoft/workiq mcp`を実行することとは無関係です。

### ヘッドレスOAuth（`client_credentials`グラント）

ブラウザが利用できないCIやcronのユースケースでは、`oauthGrantType: "client_credentials"`を設定します。これには以下が必要です。

* `oauthClientId` - MCPプロバイダーによって発行された静的クライアントID。
* `oauthPublicClient: false` -クライアントが機密情報であることを示します。
* システムキーチェーンに保存された`client_secret`（`/mcp` UIを使用するか、OAuth資格情報ストアに書き込んで一度構成します）。

構成されている場合、CLIはブラウザ、コールバックサーバー、PKCE、および動的クライアント登録を完全にスキップします。401エラーが発生するたびに、サーバーの検出されたトークンエンドポイントに対して`grant_type=client_credentials`を直接送信します。

```json
{
    "mcpServers": {
        "headless-api": {
            "type": "http",
            "url": "https://api.example.com/mcp",
            "tools": ["*"],
            "oauthClientId": "YOUR-CLIENT-ID",
            "oauthPublicClient": false,
            "oauthGrantType": "client_credentials"
        }
    }
}
```

### フィルターマッピング

サーバーの構成にある`filterMapping`フィールドを使用して、MCPツールの出力を処理する方法を制御します。

| モード | 説明 |
|------|-------------|
| `none` | フィルタリングなし。 |
| `markdown` | 出力をMarkdownとしてフォーマットします。 |
| `hidden_characters` | 非表示文字または制御文字を削除します。デフォルト。 |

サーバーの出力に適用するモード名を`filterMapping`に設定するか、ツールごとにフィルタリングを構成するためのツール名をキーとするオブジェクトに設定します。例:

```json
{
  "filterMapping": {
    "fetch": "markdown",
    "query": "none"
  }
}
```

### 組み込みMCPサーバー

無効にするか独自の構成を提供しない限り、認証が利用可能な場合、CLIは自動的に`github-mcp-server`を構成します。その他のサーバーは、アカウント、プラットフォーム、CLIのバージョン、および有効なプラグインによって異なります。すべてがデフォルトで利用可能または有効になるわけではありません。

マネージドサーバーの許可リストや拒否リストの対象外であっても、信頼されたファーストパーティサーバーにはアカウントのCopilot MCPポリシーも適用されます。そのポリシーによってMCPが無効になっている場合、組み込みのGitHub MCPサーバーは起動しません。

| サーバー | 説明 | 可用性とセットアップ |
|--------|-------------|------------------------|
| `github-mcp-server` | リポジトリへのアクセスやコード検索を含むGitHub統合。 | 認証が利用可能で、アカウントのCopilot MCPポリシーでMCPが許可されている場合にデフォルトで有効になります。公開されるツールは構成によって異なります。 |
| `WorkIQ` | Microsoft Entraアカウントに関連付けられたホスト型MCPサーバー。 | Microsoft Entraアカウントでサインインした後に検出されます。デフォルトでは無効になっています。[Account-derived WorkIQ](#account-derived-workiq)を参照してください。 |
| `browser-use` | バンドルされたプラグインを通じたブラウザの操作。 | プラグインが含まれるCLIバージョンで利用可能です。デフォルトでは無効になっています。ブラウザ拡張機能をインストールし、`/plugin`でプラグインを有効にして、新しいセッションを開始してください。レガシーサーバー名は`github-copilot-browser`です。[Using GitHub Copilot CLI to interact with your browser](/copilot/how-tos/copilot-cli/use-copilot-cli/browser-use)を参照してください。 |
| `computer-use` | バンドルされたプラグインを通じたデスクトップアプリケーションの操作。 | macOS、Windows、およびサポートされているLinuxデスクトップ上のローカルセッションで利用可能です。デフォルトでは無効になっています。`/computer on`で有効にしてください。macOSでは、アクセシビリティと画面収録の許可が必要です。[Using GitHub Copilot CLI to interact with desktop applications](/copilot/how-tos/copilot-cli/use-copilot-cli/computer-use)を参照してください。 |

管理設定により、サーバーやそのプラグインの有効化が制限される場合があります。

`--disable-builtin-mcps`は、現在の実行に対して`github-mcp-server`、`WorkIQ`、`browser-use`、およびレガシーブラウザサーバー名`github-copilot-browser`を無効にします。`computer-use`は無効になりません。現在の実行に対してそのサーバーを無効にするには`--disable-mcp-server computer-use`を使用し、プラグインを無効にしてその設定を保存するには`/computer off`を使用します。他の特定のサーバーを現在の実行に対して無効にするには`--disable-mcp-server SERVER-NAME`を使用します。

インタラクティブセッション内で利用可能なサーバーとその接続状態を確認するには`/mcp list`を使用します。セッション外でサーバー構成を検査するには`copilot mcp list`または`copilot mcp get SERVER-NAME`を使用します。サーバーが存在しないか無効になっている場合でも、必ずしも構成エラーとは限りません。上記の可用性とセットアップ要件を確認してください。

#### GitHub MCPサーバーツール

`github-mcp-server`は次のツールを提供します。

| ツール | 説明 |
|-------|-------------|
| `get_file_contents`, `search_code` | リポジトリファイルを閲覧します。 |
| `list_issues`, `issue_read`, `search_issues` | issueの追跡。 |
| `get_pull_request`, `list_pull_requests`, `get_pull_request_files` | pull request。 |
| `list_commits`, `get_commit` | コミット履歴。 |
| `list_workflow_runs`, `get_workflow_run_logs` | GitHub Actions. |
| `get_label`, `list_label`, `label_write` | ラベル管理。 |

### リソースの検出

実験的モードでのみ利用可能です。ローカルの機能が不足している場合、エージェントは組み込みの`discover-resources`スキルを使用して、追加する公開MCPサーバーやスキルをリモートカタログから検索できます。このスキルは、抽象的な機能（「データベースアクセス」や「アーキテクチャ図」など）に一致する、関連度順に並び替えられたMCPサーバーおよびスキルをカタログにクエリし、選択肢を提示します。スキル自体が何かをインストールすることは決してありません。`/plugin`、`/mcp`、および`/skills`のダッシュボードにも、同じリモート結果をローカルリソースリストに統合する型付きカタログ検索が含まれています。

### MCPサーバーの命名

サーバー名には、スペース、Unicode文字、句読点など、印刷可能な文字を含めることができます。制御文字（U+0000〜U+001F、U+007F）および閉じ括弧（`}`）は許可されません。サーバー名はツール名のプレフィックスとして使用されます。たとえば、`my-server`という名前のサーバーは`my-server-fetch`のようなツール名を生成し、`My Server`という名前のサーバーは`My Server-fetch`を生成します。

### MCPツール名のサニタイズ

MCPサーバー名とツール名は、モデルに送信される前にサニタイズされます。ツール名で使用できない文字（`a-z`、`A-Z`、`0-9`、`-`、`_`以外のすべての文字）は`-`に置き換えられます。Unicode文字はPunycodeエンコードされます。Punycodeエンコードとの競合を避けるため、`@`記号も`-`に置き換えられます。

結合された名前（`serverName-toolName`）は最大64文字に制限されます。切り詰めによって名前の競合が発生する場合、一意性を確保するために数値のサフィックス（例: `my-server-tool2`、`my-server-tool3`）が追加されます。

### MCPサーバーの信頼レベル

MCPサーバーは複数のソースから読み込まれ、それぞれ異なる信頼レベルを持っています。

| ソース | 信頼レベル | レビューが必要 |
|--------|-------------|----------------|
| 組み込み | 高 | いいえ |
| リポジトリ（`.github/mcp.json`） | 中 | 推奨 |
| ワークスペース（`.mcp.json`） | 中 | 推奨 |
| ユーザー設定(`~/.copilot/mcp-config.json`) | ユーザー定義 | ユーザーの責任 |
| リモートサーバー | 低 | 常に許可 |

MCPツールの実行は、セッションの許可ルール（既存の承認や、有効な場合のassisted permissionsなど）の対象となります。外部サービスに対する読み取り専用の操作であっても、承認が必要になる場合があります。

### MCPサーバーの読み込み優先度

異なるソースからのMCPサーバーは、優先度順（最も高いものが最初）にマージされます。サーバー名が重複している場合は、優先度の高いソースが優先されます。

1. `--additional-mcp-config`オプション(最高)
1. プラグイン提供のサーバー
1. ワークスペースサーバー—作業ディレクトリからGitルートに向かって上向きに読み込まれる`.mcp.json`および`.github/mcp.json`。フォルダーが信頼されている必要があります。
1. `~/.copilot/mcp-config.json` (最低)

> [!NOTE]
> ワークスペースのMCPサーバー(`.mcp.json`および`.github/mcp.json`)は、作業ディレクトリが信頼されていることを条件に、対話型およびSDKサーバーモードの両方のセッションで読み込まれます。フォルダーの信頼の詳細については、[Allowing and denying tool use](/copilot/how-tos/copilot-cli/use-copilot-cli/allowing-tools)を参照してください。

ワークスペースの`.mcp.json`および`.github/mcp.json`ファイルは、コメントと末尾のカンマをサポートしています。

ワークスペース設定ファイルが無効なサーバーエントリを含んでいる場合、CLIはそのエントリのみをスキップし、有効な他のエントリの読み込みを続行します。また、スキップされた各エントリについて`Warning: workspace MCP config "<path>": <message>`を出力します。CLIは、読み込めないファイル、構文が無効なファイル、または最上位の構造が無効なファイルの現在の内容を無視します。

### エンタープライズMCP許可リスト

GitHub Enterprise組織では、許可されたMCPサーバーの許可リストを適用できます。有効にすると、CLIは接続前に各非デフォルトサーバーをエンタープライズポリシーと照らし合わせて評価します。

GitHub Enterpriseレジストリポリシーが検出された場合（または`MCP_ENTERPRISE_ALLOWLIST`の実験的機能フラグが有効な場合）、CLIは次の処理を行います。

1. 設定された各非デフォルトサーバーのコマンド、引数、およびリモートURLに基づいて、そのフィンガープリントを計算します。
1. フィンガープリントをエンタープライズ許可リストの評価エンドポイントに送信します。
1. フィンガープリントが承認されたサーバーのみを許可し、その他のサーバーはエンタープライズ名を指定したメッセージとともにブロックします。

このチェックはフェイルクローズ方式です。評価エンドポイントに到達できない場合やエラーが返された場合、ポリシーが検証できるようになるまで非デフォルトサーバーはブロックされます。

サーバーがエンタープライズ許可リストによってブロックされた場合、CLIは次のように表示します。

```text
MCP server "SERVER-NAME" was blocked by your enterprise "ENTERPRISE-NAME".
Contact your enterprise administrator to add this server to the allowlist.
```

組み込みのデフォルトサーバーは、常に許可リストの適用の対象外となります。

### `.vscode/mcp.json`からの移行

プロジェクトで`.vscode/mcp.json`（VS CodeのMCP設定形式）を使用している場合は、GitHub Copilot CLI用の`.mcp.json`に移行してください。この移行では、`servers`キーが`mcpServers`に再マッピングされます。

**POSIXシェル(bash、zsh、fishなど):**

```shell
jq '{mcpServers: .servers}' .vscode/mcp.json > .mcp.json
```

[`jq`](https://jqlang.github.io/jq/)が必要です。

**PowerShell:**

```powershell
pwsh -NoProfile -Command "`$json = Get-Content '.vscode/mcp.json' -Raw | ConvertFrom-Json; `$content = ([pscustomobject]@{ mcpServers = `$json.servers } | ConvertTo-Json -Depth 100); [System.IO.File]::WriteAllText('.mcp.json', `$content, (New-Object System.Text.UTF8Encoding `$false))"
```

WindowsでPowerShell Coreの代わりにWindows PowerShellを使用している場合は、`pwsh`を`powershell`に置き換えてください。

### Stdioサーバー出力

MCP stdioトランスポートは、改行区切りのJSON-RPCフレーム専用にstdoutを予約します。CLIは、出力をプロトコルパーサーに渡す前に、プレーンテキストのログ、例外スタックトレース、空白のみの行などの非JSON行を自動的に除外します。

すべての診断出力はstdoutではなく**stderr**に書き込んでください。ログやエラーメッセージをstdoutに書き込むサーバーは、初期化ハンドシェイクを停止させるパースエラーのフィードバックループを引き起こす可能性があります。フィルターはこの問題を防ぐため、非JSONフレームをサイレントに破棄します。

1MBを超える行は、サイズが大きい有効なプロトコルフレーム（大規模な`tools/list`応答など）が分割または破棄されるのを防ぐため、構造チェックをバイパスしてそのまま転送されます。

## スキルリファレンス

スキルは、CLIの機能を拡張するMarkdownファイルです。各スキルは、`SKILL.md`ファイルを含む独自のディレクトリに配置されます。呼び出されたとき（`/SKILL-NAME`を使用するか、エージェントによって自動的に）、スキルのコンテンツが会話に挿入されます。

### スキルフロントマターフィールド

| フィールド | タイプ | 必須 | 説明 |
|-------|------|----------|-------------|
| `name` | string | はい | スキルのユニークな識別子。英字または数字で始まり、英字、数字、ハイフン、アンダースコア、ドット、コロン、スペースのみを含む必要があります。最大64文字。コロンを使用すると、名前空間付きの名前を指定できます（例: `my-plugin:search`）。 |
| `description` | string | はい | スキルの機能と使用するタイミング。最大1024文字。 |
| `argument-hint` | string | いいえ | 期待される引数を説明する自由形式のヒントで、スキルピッカーに表示されます（例: `"[target] [mode]"`）。 |
| `allowed-tools` | stringまたはstring[] | いいえ | スキルがアクティブなときに自動的に許可されるツールのカンマ区切りリストまたはYAML配列。すべてのツールには`"*"`を使用します。 |
| `user-invocable` | boolean | いいえ | ユーザーが`/SKILL-NAME`でスキルを呼び出せるかどうか。デフォルト: `true`。 |
| `disable-model-invocation` | boolean | いいえ | エージェントがこのスキルを自動的に呼び出すのを防ぎます。デフォルト: `false`。 |

### スキルの場所

スキルは優先度順にこれらの場所から読み込まれます（重複する名前の場合は最初に見つかったものが優先されます）。

| 場所 | スコープ | 説明 |
|----------|-------|-------------|
| `.github/skills/` | Project | プロジェクト固有のスキル。 |
| `.agents/skills/` | Project | 代替のプロジェクトの場所。 |
| `.claude/skills/` | Project | Claude互換の場所。 |
| 親`.github/skills/` | 継承 | モノレポの親ディレクトリのサポート。 |
| `~/.copilot/skills/` | Personal | すべてのプロジェクト向けの個人のスキル。 |
| `~/.agents/skills/` | Personal | すべてのプロジェクト間で共有されるエージェントのスキル。 |
| プラグインディレクトリ | Plugin | インストールされたプラグインからのスキル。 |
| `COPILOT_SKILLS_DIRS` | Custom | 追加ディレクトリ（カンマ区切り）。 |
| `--add-dir <path>` | 追加されたルート | `--add-dir`、`/add-dir`、またはSDKの`additionalDirectories`で追加されたディレクトリの下にある`.github/skills/`、`.agents/skills/`、および`.claude/skills/`。これは信頼に関する決定であり、追加されたスキルはプロジェクトのスキルと同じ信頼性で実行されます。 |
| (CLIに同梱) | Built-in | CLIに同梱されているスキル。最低優先度で、他のどのソースからも上書きできます。 |
| (組織/エンタープライズ) | Remote | 組織またはエンタープライズがホストし、AHPリレーを介して投影されるスキル。コンテンツはスキルの呼び出し時にオンデマンドで取得されます。 |

リモートスキルはローカルスキルと並行して投影され、ローカルスキルと同じ名前を持つ場合は同じ名前ベースの優先度に従います。

上記の値に関係なく、特定のディレクトリ（およびその子孫）を検出し除外するには、`ignoredSkillsLocations`設定を使用します。[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#configuration-file-settings)を参照してください。

2つのプラグインが同じ名前のスキルを提供する場合、`/my-plugin/search`や`/other-plugin/search`などのプラグイン修飾された呼び出し名を使用して両方が共存します。プレフィックスのない名前は、優先度の高いプラグインにルーティングされます。これはスキルにのみ適用され、コマンドは標準の階層ベースの重複排除を維持し、優先度の高いソースが勝ちます。

### 非対話形式でのスキルの管理

対話型セッションを開かずにコマンドラインからスキルを管理するには、`copilot skill`を使用します。

| サブコマンド | 説明 |
|------------|-------------|
| `list [--json]` | 検出されたすべてのスキルを一覧表示します。 |
| `add <source> [--project]` | ファイルパス、URL、またはディレクトリからスキルを追加します。 |
| `remove <name-or-directory>` | 個人またはプロジェクトのスキルを削除するか、カスタムスキルディレクトリの登録を解除します。 |
| `enable <name>` / `disable <name>` | 名前でスキルを有効または無効にします。 |

```bash
# Install a skill for your user account (default)
copilot skill add ./my-skill/SKILL.md

# Install a skill into the current project (.github/skills; file or URL skills only)
copilot skill add --project ./my-skill/SKILL.md

# Enable, disable, or remove a skill by name
copilot skill enable my-skill
copilot skill disable my-skill
copilot skill remove my-skill
```

ディレクトリをインストールすると、コピーするのではなく、カスタムスキルソースとして登録されます。ファイルまたはURLをインストールすると、スキルのコンテンツが個人またはプロジェクトのスキルディレクトリにコピーされます。対応する対話型コマンドは`/skills add [--project] <FILE|URL|DIRECTORY>`です。

`copilot skill list --json`の行の形状は`{ name, description, source, path, enabled }`です。`remove`を使用する場合は、スキル名か、追加したカスタムスキルディレクトリへのパスのいずれかを渡します。スキル名を指定するとそのスキルのファイルが削除され、カスタムディレクトリのパスを指定するとディレクトリの登録が解除されるだけでファイルはディスクに残ります。削除できるのは追加した個人およびプロジェクトのスキルのみで、プラグインや組み込みセットによって提供されたスキルはこの方法では削除できません（代わりに無効にしてください）。これは、廃止された`copilot plugins install --skill [--scope project]`および`copilot plugins remove/enable/disable --skill`に代わるものです。

### コマンド(代替スキル形式)

コマンドは、`.claude/commands/`内の個々の`.md`ファイルとして保存されるスキルの代替手段です。コマンド名はファイル名から派生します。コマンドファイルは簡略化された形式を使用し（`name`フィールドは不要）、`argument-hint`、`description`、`allowed-tools`、および`disable-model-invocation`をサポートしています。コマンドは、同名のスキルよりも優先度が低くなります。

## 拡張機能モード

> [!NOTE]
> GitHub Copilot CLI拡張機能は現在実験的な機能であり、変更される可能性があります。

拡張機能には**Enabled**または**Disabled**のコントロールがあります。拡張機能を有効にすると、アクティベーション、信頼、および権限の要件に従って、拡張機能が読み込まれ、Copilotがそれらを管理できるようになります。

拡張機能は任意のコードを実行するため、起動する前に承認が必要です。権限プロンプトには、開示内容と、セッションや場所などの承認スコープの選択肢が含まれます。起動を拒否すると拡張機能の実行が防がれ、CLIは拡張機能の別のコピーをフォールバックとして使用しません。

| モード | 拡張機能の実行 | エージェントによる拡張機能の管理 |
| --- | --- | --- |
| **Enabled** | はい | はい |
| **Disabled** | いいえ | いいえ |

拡張機能が有効な場合、エージェントには、検出された拡張機能の一覧表示、ステータスとログの検査、スターター拡張機能のスキャフォールディング、およびコード変更後の拡張機能の再読み込みを行うためのツールが用意されています。これにより、エージェントはリクエストの一部として拡張機能コードを作成および読み込むことができます。

変更は現在のセッションに即座に適用されます。

* **Disabled**に切り替えると、拡張機能のプロセスが停止し、そのツールが削除されます。
* **Enabled**に切り替えると、有効化、信頼、および権限の要件に従って拡張機能が起動します。

拡張機能の無効化は、再度有効にするまで将来のセッションでも維持されます。すでに実行中の他のセッションは影響を受けません。設定と移行の動作については、[GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#extensions)を参照してください。

拡張機能とそのステータスを調べるには、`/extensions manage`を使用します。検出場所と実装例については、[Creating extensions for GitHub Copilot CLI](/copilot/tutorials/create-an-extension)を参照してください。

## カスタムエージェントリファレンス

カスタムエージェントは、Markdownファイルで定義される特殊なAIエージェントです。ユーザー、プロジェクト、および追加されたルートのエージェントの場合、エージェントIDは`agents`ディレクトリからの相対ファイルパスから派生します。CLIは`.agent.md`または`.md`の拡張子を削除し、ディレクトリ区切り文字を`--`に置き換えます。たとえば、`agents/team/reviewer.agent.md`のIDは`team--reviewer`になります。

### 組み込みエージェント

| エージェント | デフォルトモデル | 説明 |
|-------|--------------|-------------|
| `code-review` | claude-sonnet-4.6 | シグナル対ノイズ比の高いコードレビュー。バグ、セキュリティの問題、ロジックエラーがないかdiffを分析します。コードの変更は行いません。 |
| `explore` | gpt-5.6-luna | 高速なコードベースの探索。ファイルの検索、コードの読み取り、質問への回答を行います。300ワード未満の要点を絞った回答を返します。並行実行しても安全です。 |
| `general-purpose` | claude-sonnet-4.6 | 複雑なマルチステップタスク向けのフル機能エージェント。別のコンテキストウィンドウで実行されます。 |
| `research` | claude-haiku-4.5 | 指示に基づいて徹底的な検索を実行します。GitHubリポジトリの検索、ファイルの取得、主張の検証を行い、引用付きの詳細な検出結果を報告します。 |
| `rubber-duck` | 補完モデル | 提案、設計、実装、またはテストに対する建設的な批判を提供するために補完モデルを使用します。弱点を特定し、改善を提案します。[Getting a second opinion with the rubber duck agent](/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/getting-a-second-opinion)を参照してください。 |
| `security-review` | claude-sonnet-4.6 | セキュリティに焦点を当てたコードレビュー。11のカテゴリにわたって信頼性の高い脆弱性の変更を分析します。悪用の可能性が80%を超える問題のみをフラグ付けします。重大度と信頼度のスコアを報告します。コードの変更は行いません。 |
| `task` | gpt-5.6-luna (claude-haiku-4.5にフォールバックします) | コマンドの実行（テスト、ビルド、lint）。成功時は簡単な要約を返し、失敗時は完全な出力を返します。 |

`code-review`と`security-review`は、完全なレビューを別のレビューエージェントに転送することはありません。レビューアーの「使用」または「呼び出し」の要求はこれを起動するだけで既に満たされているため、ネストされた`code-review`または`security-review`サブエージェントにタスク全体を再帰的に委任するのではなく、自分自身でレビューを実行します。`code-review`は、要求のセキュリティに焦点を当てた部分については引き続き専用の`security-review`スペシャリストに引き渡し、両方のエージェントが絞り込まれた独立したスコープの事実確認作業を`explore`などのレビュー以外のエージェントに委任する場合があります。

ルートエージェントのみが`store_memory`または`vote_memory`を呼び出してメモリを保存したり投票したりできます。サブエージェントは`read_memories`を介して保存されたメモリへの読み取りアクセスを維持しますが、書き込みや投票を行うことはできません。

### カスタムエージェントのフロントマターフィールド

| フィールド | 型 | 必須 | 説明 |
|-------|------|----------|-------------|
| `description` | string | はい | エージェントリストおよび`task`ツールに表示される説明。 |
| `include-custom-instructions` | boolean | いいえ | このエージェントがサブエージェントとして実行されるときに、リポジトリ指示ファイル（`copilot-instructions.md`、`AGENTS.md`、`CLAUDE.md`）を含めます。デフォルト: `false`。[Repository custom instructions for subagents](#repository-custom-instructions-for-subagents)を参照してください。 |
| `infer` | boolean | いいえ | メインエージェントによる自動委任を許可します。デフォルト: `true`。 |
| `mcp-servers` | object | いいえ | 接続するMCPサーバー。`~/.copilot/mcp-config.json`と同じスキーマを使用します。 |
| `model` | string | いいえ | このエージェント用のAIモデル。未設定の場合、外部エージェントのモデルを継承します。セッションモデルが`Auto`（サーバー選択）に設定されている場合、サブエージェントはこのフィールドに関係なく、常に解決されたセッションモデルを継承します。 |
| `models` | string[] | いいえ | 優先順位順の作成されたモデル。ランタイムは、ユーザーのプランがアクセスできる最初のモデルを使用します。どれも解決されない場合、ディスパッチはセッションのモデルにフォールバックします。両方が設定されている場合、`model`を上書きします。 |
| `modelPolicy` | string | いいえ | `"preferred"`（デフォルト）を使用すると、`model`/`models`を`~/.copilot/settings.json`または`/subagents`ピッカーの`subagents`オーバーライドで上書きできます。`"required"`は、作成されたモデルのいずれかにディスパッチを固定します。オーバーライドは拒否され、ピッカーの**Model**エントリが無効になります。 |
| `name` | string | いいえ | 表示名。`--agent`などを使用してエージェントを選択するためにこの値を使用することもできます。デフォルトはエージェントIDです。 |
| `reasoningEffort` | string | いいえ | このエージェントのデフォルトの推論エフォート（例: `"low"`、`"medium"`、または`"high"`）。未設定の場合、外部エージェントのエフォートを継承します。 |
| `tools` | string[] | いいえ | エージェントで使用可能なツール。デフォルト: `["*"]`（すべてのツール）。完全なツールアクセスを付与するには、リストのどこかに`*`を含めます。たとえば、`["view", "*"]`は`view`だけでなくすべてのツールを付与します。 |

`model`、`models`、`modelPolicy`、および`reasoningEffort`は、エージェントが`task`ツールを介してディスパッチされるか、SDKの`session.startSubagent`などを介して直接起動されるかに関係なく適用されます。モデルとエフォートは、最上位を最初とする次の優先順位で解決されます：明示的な呼び出しごとの値、`~/.copilot/settings.json`の`subagents`オーバーライド、エージェント定義の`model`/`models`/`reasoningEffort`フィールド、そして親セッションの値です。適用できない宣言されたモデルまたはエフォートは、ディスパッチを失敗させるのではなく、セッションの値にフォールバックします（ただし、エージェントが`modelPolicy: "required"`を宣言している場合を除きます。その場合、作成されていないモデルに暗黙的に置き換えられるのではなく、ディスパッチが拒否されます）。

### カスタムエージェントの場所

CLIは次の優先順位順にカスタムエージェントをロードします。エージェントのIDが同じ場合、最初にロードされたエージェントが使用されます。

| 優先度 | スコープ | 場所 |
|----------|-------|----------|
| 1（最高） | ユーザー | `~/.copilot/agents/` |
| 2 | プロジェクト | カレントワーキングディレクトリからGitルートに向かう階層にある`.github/agents/` |
| 3 | プロジェクト | カレントワーキングディレクトリからGitルートに向かう階層にある`.claude/agents/` |
| 4 | 追加されたルート | `--add-dir`、`/add-dir`、またはSDKの`additionalDirectories`で追加されたディレクトリの下にある`.github/agents/`および`.claude/agents/`。ディレクトリの追加は信頼に関する決定です。そのエージェントは信頼された構成としてロードされます。 |
| 5 | プラグイン | `<plugin>/agents/` |
| 6（最低） | リモート | 組織またはエンタープライズのエージェント |

プロジェクトの各行内で、CLIは最初にカレントワーキングディレクトリを確認し、次にGitルートまでの各親ディレクトリを確認するため、最も深いディレクトリが最も高い優先度を持ちます。すべてのプロジェクトの`.github/agents/`ディレクトリは、プロジェクトの`.claude/agents/`ディレクトリの前にロードされます。つまり、モノレポ内の各パッケージまたはサブディレクトリが独自のエージェントを提供できます。

オプショナルの`name`フロントマターフィールドは、重複排除を制御しません。同じ`name`を持ちながらIDが異なるエージェントは、両方ともロードされます。`--agent`に渡された値が複数のエージェントのIDまたは`name`に一致する場合、CLIは上記の優先順位順で最初の一致するエージェントを使用します。

### サブエージェント用のリポジトリカスタム指示

`task`ツールまたはSDKの`session.startSubagent`を介してサブエージェントとして生成されたカスタムエージェントは、デフォルトではリポジトリ指示ファイル（`copilot-instructions.md`、`AGENTS.md`、`CLAUDE.md`）を受け取りません。オプトインするには、そのフロントマターに`include-custom-instructions: true`を設定します:

```markdown
---
name: RepoAwareReviewer
description: Reviews a change against this repository's conventions
tools: ["*"]
include-custom-instructions: true
---

Review the change and flag anything that violates the repository's conventions.
```

| エージェント | リポジトリ指示を受け取るか |
|-------|-----------------------------------|
| セッションエージェント（デフォルトのエージェント、または`--agent`で選択されたカスタムエージェント） | はい |
| `general-purpose`サブエージェント | はい |
| 組み込みの`explore`、`task`、および`code-review`サブエージェント | いいえ |
| サブエージェントとして生成されたカスタムエージェント | `include-custom-instructions: true`がある場合のみ |

サブエージェントに`include-custom-instructions: true`がある場合、リポジトリ独自の指示ファイル（`copilot-instructions.md`、`AGENTS.md`、`CLAUDE.md`）を読み取ります。メインセッションのためにのみロードした追加の指示ディレクトリ（例: `COPILOT_CUSTOM_INSTRUCTIONS_DIRS`でセッションに指定した個人のディレクトリなど）は継承されません。`--no-custom-instructions`でセッションを開始することが常に優先されます。そのオプションを使用すると、`include-custom-instructions: true`を設定しているエージェントを含め、どのエージェントもリポジトリ指示を受け取りません。コードのレビューや編集を行うエージェントなど、リポジトリの規約に従う必要があるエージェントに対してのみ、この設定を有効にしてください。リポジトリ指示により、エージェントを実行するたびに処理する内容が増えるため、ファイルを検索したりテキストを要約したりするだけのエージェントなど、必要のないエージェントではこの設定をオフにしておくことで、それらのエージェントの実行をより速く、より安価に保つことができます。

詳細については、[Creating and using custom agents for GitHub Copilot CLI](/copilot/how-tos/copilot-cli/customize-copilot/create-custom-agents-for-cli)を参照してください。

### エージェントの通信

カスタムエージェント内で`list_agents`と`write_agent`を使用して、近くのエージェントを調べ、マルチエージェントセッションでの作業を調整します。

#### `list_agents`内の関係ラベル

関係ラベルは、表示されているエージェントが現在のエージェントとどのように関連しているかを識別します。ラベルは、共有された兄弟の通信が有効になっている親セッション内でサブエージェントが実行されているときに表示されます。

| ラベル | 意味 | 用途 |
|-------|---------|-----------|
| `"self"` | 現在のエージェント | どのエントリがアクティブなエージェントを表しているかを確認する |
| `"sibling"` | 同じ親によって起動されたエージェント | `write_agent`を介してピアエージェントと調整する |
| `"child"` | 現在のエージェントによって起動されたエージェント | 現在のエージェントから委任された後続の作業を追跡する |

#### スコープ付きリスト

ターゲットを選択する前にリストを絞り込むには、`list_agents`で`scope`を使用します。

| `scope`の値 | 戻り値 | 用途 |
|---------------|---------|-----------|
| 省略 | 現在のコンテキスト内の近くのエージェント | 現在のワークフローのデフォルトの作業セットを確認する |
| `"siblings"` | 兄弟エージェントのみ | 同じ親によって起動されたピアエージェントを見つける |
| `"children"` | 現在のエージェントの子エージェントのみ | 現在のエージェントから委任された作業をレビューします。 |
| `"all"` | 表示されているすべてのエージェント | 調整用に使用せずに、完全なセッションツリーを検査します。 |

単一エージェントセッションでは、デフォルトのビューは子エージェントを中心に表示します。マルチエージェントセッションでは、デフォルトのビューはツリー全体ではなく、直近のローカルコンテキストを表示します。

```text
list_agents(scope="siblings")
list_agents(scope="children")
list_agents(scope="all")
```

#### スコープ付きメッセージング

`write_agent`で`scope`を使用して、関連する複数のエージェントに1つのメッセージをブロードキャストします。

共有された兄弟間通信が有効な親セッション内で実行されているサブエージェントからのみ、スコープ付きメッセージングを使用してください。トップレベルのセッションでは、代わりに明示的な`agent_id`値を指定してエージェントをターゲットにします。

| `scope`の値 | 送信先 | 用途 |
|---------------|----------|-----------|
| `"siblings"` | 表示されているすべての兄弟エージェント | 共有セッションでピアの作業を調整する |
| `"children"` | 現在のエージェントのすべての子エージェント | 委任された作業に対して同じフォローアップを送信する |

スコープが多すぎるエージェントに一致する場合、`write_agent`はエラーを返し、代わりに`list_agents`から明示的な`agent_id`値を要求します。

```text
write_agent(scope="children", message="Re-check your findings against the updated schema.")
write_agent(scope="siblings", message="Post status when your current check completes.")
write_agent(agent_id="explore-auth", message="Focus on token refresh flow and report only confirmed issues.")
```

### サブエージェントの制限

CLIは、エージェントの暴走を防ぐために、深度と並行性の制限を適用します。

| 制限 | デフォルト | 最大 |
|-------|---------|-----|
| 最大深度 | `6` | `256` |
| 最大並行数 | プランベース | `32` |

**Depth**は、エージェントが何層ネストされているかをカウントします。深度の制限に達すると、最も内側のエージェントはこれ以上サブエージェントを生成できません。**Concurrency**は、セッションツリー全体で同時に実行されているサブエージェントの数をカウントします。制限に達すると、アクティブなエージェントが完了するまで、新しいサブエージェントの要求は拒否されます。

デフォルトの並行性制限は、お使いのCopilotプランによって異なります。

| プラン | 最大並行数 |
|------|---------------|
| Free / Education | `2` |
| Pro / Pro+ | `4` |
| Max | `8` |
| Business | `16` |
| Enterprise | `32` |
| 従量課金 | `32` |

従量課金をご利用のユーザーは、`subagents.maxConcurrency`および`subagents.maxDepth`設定を使用してこれらの制限を上書きできます。

```json
{
    "subagents": {
        "maxConcurrency": 16,
        "maxDepth": 10
    }
}
```

有効な範囲外の値はクランプされます。`maxConcurrency`は`32`に制限され、`maxDepth`は`256`に制限されます。これらの設定は、従量課金を使用しないプランでは無視されます。[Configuration file settings](/copilot/reference/copilot-cli-reference/cli-config-dir-reference#configuration-file-settings)を参照してください。

## サイドキックエージェント

サイドキックエージェントはバックグラウンドで自動的に実行され、セッションの受信トレイにコンテキストをパブリッシュします。明示的に呼び出されるのではなく、セッションイベントに応答します。

任意のഎージェント定義に`sidekick:`ブロックを追加して、サイドキックエージェントにします。

```yaml
---
name: Context Gatherer
description: Gathers relevant context when the working directory changes
sidekick:
    triggers:
        - session.context_changed
        - event: user.message
          limit: 1
    behavior: persistent
    maxSendsPerTurn: 2
---

Gather useful context about the current repository and working directory.
Summarize recent changes and any relevant project structure.
```

### サイドキックのトリガー

`triggers`内のエントリは、無制限の回数発火する単純なイベント名文字列、または`event`とオプションの`limit`を持つオブジェクトのいずれかです。

| イベント | 説明 |
|-------|-------------|
| `user.message` | すべてのユーザーメッセージで発火します。 |
| `session.context_changed` | 作業ディレクトリ、リポジトリ、またはブランチが変更されたときに発火します（例：`cd`の実行後やGitブランチの切り替え後）。 |

| トリガーフィールド | タイプ | デフォルト | 説明 |
|----------------|------|---------|-------------|
| `event` | `string` | 必須 | このエージェントを起動するセッションイベントタイプ。 |
| `limit` | `number` | 無制限 | セッションごとにこのトリガーが発火する最大回数。設定する場合は正の整数である必要があります。 |

### サイドキックの設定フィールド

| フィールド | タイプ | デフォルト | 説明 |
|-------|------|---------|-------------|
| `triggers` | `string[]`またはobject[] | 必須 | このエージェントを起動するセッションイベントタイプ。少なくとも1つのトリガーが必要です。 |
| `behavior` | `string` | `"restart"` | `"restart"`:以前の実行をすべてキャンセルし、各トリガーで新しく開始します。`"persistent"`:長期実行を維持し、再起動する代わりに新しいメッセージを既存のループに配信します。 |
| `maxSendsPerTurn` | `number` | `1` | トリガーごとに許可される受信トレイへの最大送信数。`"persistent"`モードでは、配信されたユーザーメッセージごとにこの予算がリセットされます。 |

`"restart"`の動作は、ステートレスなコンテキスト収集エージェントに適しています。`"persistent"`の動作は、ターンをまたいで状態を蓄積するエージェントに適しています。

## 権限承認の応答

操作の実行権限を求めるプロンプトがCLIに表示されたときに、次のキーで応答できます。

| キー | 効果 |
|-----|--------|
| `y` | この特定のリクエストを1回だけ許可します。 |
| `n` | この特定のリクエストを1回だけ拒否します。 |
| `!` | セッションの残りの期間、同様のリクエストをすべて許可します。 |
| `#` | セッションの残りの期間、同様のリクエストをすべて拒否します。 |
| `?` | リクエストに関する詳細情報を表示します。 |

完全なダイアログが表示されているときは、これらのオプションから選択することもできます。

| オプション | スコープ | 永続性 |
|--------|-------|-------------|
| 一度限り | 単回使用 | なし |
| この場所 | 手動でクリアされるまで | 場所ごとにディスクに保存される |
| 常に | 永続的 | 設定ファイル |

**This location**オプションは、CLIがロケーションキー（Gitルートまたはカレントディレクトリ）を特定できる場合に表示されます。承認がディスクに永続化されるため、次回そのディレクトリで作業するときに、プロンプトを再度表示することなく同じ権限が自動的に付与されます。

シェルコマンドにツールの承認と許可されたディレクトリ外のパスへのアクセスが必要な場合、CLIは両方の承認を1つのプロンプトにまとめることができます。1回承認すると、その実行に限りパスアクセスが許可されます。セッションまたはロケーション単位で承認すると、セッションの残りの期間もパスアクセスが許可されます。

現在のセッションのセッション承認をクリアするには、`/reset-allowed-tools`を使用します。

### 再開時のセッション承認

`copilot --resume`でセッションを再開すると、CLIはコマンド、ツール、URL、親ドメインのスコープ、およびファイルパスに対してそのセッションの残りの期間許可した承認を復元します。また、セッションの拒否も復元するため、これらの決定の対象となるリクエストに対して再びプロンプトが表示されることはありません。

ディレクトリの承認や、セキュリティレビューまたはポリシーによって自動的に付与された承認は復元されません。現在の管理ポリシーが引き続き適用されます。

### 親ドメインのURL承認

URLの承認プロンプトでは、正確なオリジンに加えて、`https://*.example.com`などの親ドメインのスコープを提供できます。これにより、セッションの残りの期間、`api.example.com`や`flow.example.com`など、登録可能なドメインのすべてのサブドメインが承認されます。

スコープには以下の制限があります。

* 承認は現在のセッションにのみ適用され、設定に保存されることはありません。
* スキームおよびデフォルト以外のポートは一致している必要があります。
* `s3.amazonaws.com`などの個別に所有されているサフィックスの下にあるホストは、`*.amazonaws.com`を承認しても対象外になります。これにより、*.amazonaws.comの承認が、他のテナントに属している可能性のあるs3.amazonaws.comの下のバケットにまで拡張されるのを防ぎます。
* IPアドレス、`localhost`などの単一ラベルホスト、および`github.io`などのパブリックサフィックスには、このオプションが適用されません。

## セキュリティ

### プランモード

`/plan`は、Copilot CLIがコードベースを探索および分析できるが、プロジェクトファイルの編集をブロックされる計画セッションを開始します。具体的には以下のとおりです。

- **プロジェクトファイルは保護されます。**ワークスペース内のファイルを変更する編集、パッチ適用、またはシェルコマンドの実行の試みは、自動的にブロックされます。これはモデルに対する単なる提案ではなく、直接強制されるため、モデルの動作選択に依存しません。
- **計画自体は作成できます。** Copilotはメモを保持し、計画を起草する場所が必要であるため、自身のプライベートな計画ワークスペース内で（レビューして承認する計画ファイルを含め）作成および編集することが許可されます。
- **委任されたサブタスクも保護されます。** Copilotが質問の一部を調査するためにヘルパーセッションを立ち上げた場合、そのヘルパーも同じ制限を継承し、プロジェクトを編集することはできません。
- **これは保証ではなく安全ネットです。**この保護は、ファイルを変更しようとする明確かつ直接的な試みを検出するように設計されており、完全無欠なロックダウンではありません。調査が過度に制限されないように、事前にはっきりと影響を決定できないシェルコマンドや、接続した外部/MCPツールへの呼び出しなど、一部の操作は意図的に許可されています。実際にはこれが問題になることはほとんどありませんが、プランモードは「ディスク上の何も変更できないという絶対的な保証」ではなく、「変更には適用前のレビューが必要である」と考えるべきです。

計画に満足したら、それを承認してプランモードを終了し、Copilotに実際の変更を行わせます。

### コマンドの安全性分析

シェルコマンドは実行前に分析され、潜在的に危険なパターンが特定されます。

* ファイルの削除（`rm -rf`）
* システムの変更（`sudo`、`chmod 777`）
* データの外部持ち出し（機密パスを指定した`curl`）
* 認証情報へのアクセス（`.env`、SSHキーの読み取り）
* 危険な環境変数を上書きするインライン環境変数の割り当て（例：`PATH=...`、`LD_PRELOAD=...`）

リスクの高いコマンドは、追加の警告や承認プロンプトをトリガーする場合があります。リクエストに承認が必要かどうかは、有効な権限によって異なります。

Bashツールは、コマンド引数内の実行ファイル、ファイル書き込みリダイレクト、および可能性のあるURLを識別します。`cat`や`ls`などの読み取り専用コマンドは、適用される制限に従って自動的に承認されます。スクリプトを解析できない場合、CLIは警告を表示し、スクリプト全体の承認を常に求めます。許可ルールとセッション承認はそのリクエストには適用されません。

サンドボックスが有効で、**Allow sandbox bypass**設定がオン（デフォルト）の場合、サンドボックスのファイルシステムまたはネットワークポリシーによってブロックされた同期シェルコマンドは、モデルの往復を必要とせず、サンドボックスの外で再実行するよう促すプロンプトを表示します。プロンプトを承認すると、コマンドが再実行され、その出力が返されます。辞退すると、サンドボックス化された（ブロックされた）結果が維持されます。

サンドボックスバイパスプロンプトには、**Yes, and disable the sandbox for the rest of this session**オプションも用意されています。これを選択すると、承認中のコマンドだけでなく、現在のセッション内の残りのすべてのコマンドについてサンドボックスが無効になります。これは現在のセッションにのみ適用されます。`/new`で新しいセッションを開始すると再びコマンドがサンドボックス化され、このオプションは保存された`sandbox`の設定や他の実行中のセッションには影響しません。

デタッチされた（バックグラウンドの）コマンドは、ツール呼び出しよりも長生きするプロセスをサンドボックスがラップできないため、まったくサンドボックス化できません。**Allow sandbox bypass**設定がオンの場合、これは完全に拒否されるのではなく、コマンドの開始前に承認を求めます。承認すると、最初からサンドボックスなしでコマンドが実行されます。

拒否のキャプチャをサポートするサンドボックスポリシーを持つWindowsホストでは、ブロックされた対話型シェルコマンドは、完全なバイパスに直接ジャンプするのではなく、1つのステップでエスカレートします。承認すると、ブロックではなく記録するようにファイルおよびプロセス制限を設定してコマンドが再実行され（ネットワークポリシーは引き続き適用されます）、コマンドが依然としてブロックされている場合にのみ、開示された完全なバイパスにフォールバックします。エスカレーション全体に対して1つのプロンプトのみが表示されます。拒否されたループバックまたはローカルネットワークソケット（例：`127.0.0.1`へのバインドまたは接続）も、サイレントに失敗するのではなく、この同じエスカレーションに到達します。再試行の結果には、ネットワークポリシーが引き続き適用されている場合は"sandbox relaxed"、完全にサンドボックスなしの場合は"sandbox bypassed"というラベルが付けられます。再試行がそれでも失敗した場合、メッセージにはホストレベルの権限が引き続き適用されることが説明されます。

サンドボックスでブロックされたパスを指定している`EPERM`または`EACCES`の診断で失敗したコマンドは、コマンドライン自体がそのパスを指定していなかった場合でも、サンドボックスの外で実行するオプションを提供します。

拒否が、そのターゲットがサンドボックスポリシーの許可範囲外を指しているシンボリックリンクによって引き起こされた場合、拒否理由には、許可されたパスのリンクが許可範囲外を指していることが説明され、実際のターゲットが示されます。これにより、サンドボックスポリシーに追加すべきパスを正確に把握できます。

詳細については、[Configuring local sandbox settings](/copilot/how-tos/cloud-and-local-sandboxes/configuring-local-sandbox-settings#allowing-sandbox-bypass)を参照してください。

#### ファイルとサブエージェントの権限

デフォルトでは、ファイルアクセスは現在の作業ディレクトリとそのサブディレクトリ、およびシステムのテンポラリディレクトリに制限されます。ファイルの編集には、`write`権限または明示的な承認が必要です。ただし、プランやチェックポイントなどのセッションワークスペースファイルは自動的に承認されます。許可されたディレクトリ外のパスへのアクセスも必要なファイル編集では、1つのプロンプトで両方の承認を要求できます。

サンドボックスが有効で、バイパスが許可されている場合、ファイルシステムのポリシーによってパスが拒否されたときは、`apply_patch`、および`str_replace_editor`の`view`、`create`、`str_replace`、`insert`の各操作を実行するためのプロンプトが表示され、サンドボックス外で実行できるようになります。承認は1回限り適用され、タイムラインにはその操作がサンドボックスバイパスとして記録されます。

サブエージェントは親セッションから権限を継承し、それを昇格させることはできません。

#### 環境変数の拒否リスト

CLIは、読み取り専用のコマンドであっても任意のコードを実行するために悪用される可能性のある環境変数のインライン代入をブロックします。ブロックされるカテゴリには以下が含まれます。

| カテゴリ | 例 |
|----------|----------|
| 動的リンカーインジェクション | `LD_*`、`DYLD_*`（すべてのプレフィックス） |
| Gitインデックス設定のオーバーライド | `GIT_CONFIG_COUNT`、`GIT_CONFIG_KEY_*`、`GIT_CONFIG_VALUE_*`（すべての`GIT_CONFIG_`プレフィックス） |
| Git外部プログラムフック | `GIT_EXTERNAL_DIFF`, `GIT_PROXY_COMMAND` |
| Git設定ファイルのオーバーライド | `GIT_CONFIG`, `GIT_CONFIG_GLOBAL`, `GIT_CONFIG_SYSTEM` |
| シェルPATHとスタートアップファイル | `PATH`, `BASH_ENV`, `ENV` |
| 既存のブロックされた変数 | `PAGER`, `GIT_PAGER`, `GIT_EDITOR`, `VISUAL`, `EDITOR`, `GIT_SSH`, `GIT_SSH_COMMAND`, `GIT_ASKPASS`, `BROWSER`, `GH_BROWSER` |

### `web_fetch` SSRF保護

`web_fetch`ツールは、HTTPリクエストを行う前にサーバーサイドリクエストフォージェリ（SSRF）保護を適用します。

* **プロトコル許可リスト**: `http://`および`https://`のURLのみが許可されます。`file://`およびその他のスキームは拒否されます。
* **IPブロックリスト**:ループバックアドレス（`127.x.x.x`、`::1`）、RFC-1918プライベートレンジ（`10.x`、`172.16–31.x`、`192.168.x`）、およびクラウドメタデータエンドポイント（例: `169.254.169.254`）へのリクエストは、IPリテラルチェックとDNS事前解決によってブロックされます。
* **検証済みリダイレクト**: `web_fetch`は`3xx`リダイレクトに従い（最大10ホップ、60秒のネットワーク予算内）、各ホップに従う前に、同じIPブロックリストに対してターゲットを再検証します。元のURLとは異なるオリジンへのリダイレクトには、他のクロスオリジンフェッチと同様に権限の承認が必要です。同一オリジンのリダイレクトには追加のプロンプトなしで従います。最終結果には、コンテンツが`(redirected from <original URL>)`されたかどうかが記録されます。

サンドボックスが有効な場合、リクエストは権限プロンプトの前にサンドボックスネットワークポリシー（アウトバウンドアクセス、ローカルおよびプライベートホスト）に対してチェックされるため、ポリシーによってブロックされたターゲットはプロンプトを表示せずにただちに失敗します。**Allow sandbox bypass**設定が有効であり、ポリシーによって拒否された場合ではなく、サンドボックスネットワークプロキシがURLに到達できない場合、`web_fetch`はサンドボックス外でリクエストを再試行するよう求めます。承認すると、フェッチがもう一度試行され、その結果が返されます。

開発中に`web_fetch`が`localhost`に到達できるようにするには（ローカルドキュメントサーバーなど）、次の環境変数を設定します。

```bash
export COPILOT_WEB_FETCH_ALLOW_LOCALHOST=1
```

### サンドボックスツールディレクトリの付与

ローカルサンドボックスが有効な場合、Copilot CLIはサンドボックス化されたコマンドが必要とする可能性のあるツールディレクトリを検出し、それぞれに**読み取り専用**アクセス権を付与します。これにより、コマンドはインストールされたツールチェーンを変更することなく実行できます。検出は各コマンドに対してプロセス開始前に実行され、コマンドの環境から2種類のソースを読み取ります。

* **`PATH`**（Windowsでは`Path`）。リストされているすべてのディレクトリが候補となります。
* **名前付きツールチェーン変数。** CLIは以下の表にある変数を検査します。ディレクトリの値はそのディレクトリへのアクセス権を付与します。パスリストはオペレーティングシステムのパス区切り文字（Windowsではセミコロン、その他の環境ではコロン）で分割され、各エントリが候補となります。Gitファイル変数はmacOSとLinuxでのみ検査されます。

ディレクトリの候補は、ディレクトリとして存在する絶対パスである場合にのみ許可されます。相対パス、存在しないパス、ファイルシステムのルート（`/`や`C:\`など）、およびシステムクリティカルな場所は検出から除外されます。除外される場所の例として、Windowsでは`%WINDIR%`、macOSおよびLinuxでは`/bin`、`/sbin`、`/usr/bin`、`/usr/sbin`、`/boot`、`/proc`、`/sys`、`/dev`があります。その理由は`sandbox_spawn`にログに記録されます。

これらの許可では、シンボリックリンクのターゲットを自動的に追加するのではなく、パスの表記法がそのまま維持されます。リンクを通じたアクセスがブロックされる場合は、意図したターゲットを明示的に許可してください。重複するディレクトリは削除されます（Windowsでは大文字と小文字を区別しません）。

| 変数 | ツールチェーン | 値 | 通常設定される対象 |
|----------|-----------|-------|------------------|
| `BAZEL_VC` | Bazel / Visual C++ | 単一ディレクトリ | Windows |
| `BAZEL_VS` | Bazel / Visual Studio | 単一ディレクトリ | Windows |
| `BAZELISK_HOME` | Bazelisk | 単一ディレクトリ | すべて |
| `BAZELISK_HOME_DARWIN` | Bazelisk | 単一ディレクトリ | macOS |
| `BAZELISK_HOME_LINUX` | Bazelisk | 単一ディレクトリ | Linux |
| `BAZELISK_HOME_WINDOWS` | Bazelisk | 単一ディレクトリ | Windows |
| `CONDA_PREFIX` | Conda | 単一ディレクトリ | すべて |
| `DOTNET_ROOT` | .NET | 単一ディレクトリ | すべて |
| `GIT_CONFIG_SYSTEM` | Gitシステム設定 | ファイル | macOSおよびLinux |
| `GIT_EXEC_PATH` | Gitヘルパー | 単一ディレクトリ | すべて |
| `GIT_SSL_CAINFO` | Git証明書バンドル | ファイル | macOSおよびLinux |
| `GIT_SSL_CAPATH` | Git証明書 | 単一ディレクトリ | すべて |
| `GIT_TEMPLATE_DIR` | Gitテンプレート | 単一ディレクトリ | すべて |
| `GOPATH` | Go | パスリスト | すべて |
| `GOROOT` | Go | 単一ディレクトリ | すべて |
| `JAVA_HOME` | Java | 単一ディレクトリ | すべて |
| `LD_LIBRARY_PATH` | 共有ライブラリ | パスリスト | Linux |
| `NODE_PATH` | Node.js | パスリスト | すべて |
| `NVM_HOME` | Node.js (nvm) | 単一ディレクトリ | Windows |
| `NVM_SYMLINK` | Node.js (nvm) | 単一ディレクトリ | Windows |
| `PATH` / `Path` | 実行ファイル（すべて） | パスリスト | すべて |
| `PSModulePath` | PowerShell | パスリスト | すべて |
| `PYENV_ROOT` | Python (pyenv) | 単一ディレクトリ | すべて |
| `PYTHONHOME` | Python | 単一ディレクトリ | すべて |
| `PYTHONPATH` | Python | パスリスト | すべて |
| `RUSTUP_HOME` | Rust (rustup) | 単一ディレクトリ | すべて |
| `VCINSTALLDIR` | Visual C++ | 単一ディレクトリ | Windows |
| `VCPKG_ROOT` | vcpkg | 単一ディレクトリ | すべて |
| `VIRTUAL_ENV` | Python (venv) | 単一のディレクトリ | すべて |
| `VSINSTALLDIR` | Visual Studio | 単一のディレクトリ | Windows |

2つのGitファイル変数を除き、各変数はすべてのプラットフォームで読み取られます。**Typically set on**列には、それぞれの変数が通常どこで設定されるかが示されます。変数が未設定の場合、何も寄与しません。

`CARGO_HOME`は、選択されたCargoのディレクトリおよびファイルに対するツール固有の権限付与を通じて個別に処理されます。Cargoホーム全体へのアクセス権は付与されません。開発者ツールの権限付与は、GoやNuGetのキャッシュを含め、再配置されたキャッシュにも追従できます。

これらだけが自動的な権限付与ではありません。**Allow dev tool access**が有効な場合、Copilot CLIは、macOSおよびLinuxでは`~/.local/bin`や`~/.local/lib`、Windowsでは`%LOCALAPPDATA%\Programs`の直下のサブディレクトリを含む、選択されたユーザープロファイルのアプリケーションディレクトリへのアクセスを許可します。また、npmのキャッシュや共有ビルドキャッシュなど、一部が書き込み可能なツール固有のキャッシュやレジストリへのアクセスも許可します。

解決されたパスをソースおよびアクセス別にグループ化して表示するには、`/sandbox policy`を実行します。**Dev tools**セクションには、現在のディレクトリで検出されたツールとそれらのパスがリスト表示されます。`/sandbox policy npm install`などのコマンドを追加すると、実行せずにその開発者ツールへのアクセスを検査できます。レポートによって不足しているキャッシュが作成されることはありません。ポリシーがどのように組み立てられるかの背後にある概念については、[Understanding filesystem policies for local sandboxing in GitHub Copilot CLI](/copilot/concepts/security-governance-and-network-settings/understanding-local-sandboxing)を参照してください。

## OpenTelemetryモニタリング

Copilot CLIおよびその他のCopilotクライアントは、OpenTelemetry (OTel)モニタリングをサポートしています。設定オプション、エクスポートされるシグナル、および属性については、[OpenTelemetry reference](/copilot/reference/enterprise-administrators/opentelemetry-reference)を参照してください。

OTelはデフォルトでオフになっており、オーバーヘッドは発生しません。次のいずれかの条件を満たすとアクティブになります。

* `COPILOT_OTEL_ENABLED=true`
* `OTEL_EXPORTER_OTLP_ENDPOINT`が設定されている
* `COPILOT_OTEL_FILE_EXPORTER_PATH`が設定されている

## 参考資料

* [GitHub Copilot CLI](/copilot/how-tos/copilot-cli)
* [GitHub Copilot hooks reference](/copilot/reference/hooks-reference)
* [GitHub Copilot CLI plugin reference](/copilot/reference/copilot-cli-reference/cli-plugin-reference)
* [GitHub Copilot CLI programmatic reference](/copilot/reference/copilot-cli-reference/cli-programmatic-reference)
* [GitHub Copilot CLI configuration directory](/copilot/reference/copilot-cli-reference/cli-config-dir-reference)

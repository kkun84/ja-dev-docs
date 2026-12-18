---
title: "カスタムCodeQLクエリのCode Scanningへの追加"
intro: "高度な設定でオプションを構成し、カスタムCodeQLクエリを追加する方法を学びます。"
collection: "blog"
published: "2026-12-18T16:00:00.000Z"
author: "Sylwia Budzynska"
category: "Security"
---
CodeQLは、コード内の脆弱性を検出する静的コード解析ツールであり、GitHubの[Code Scanning](https://docs.github.com/en/code-security/concepts/code-scanning/code-scanning)に組み込まれています。ほとんどの場合、デフォルト設定で十分ですが、例えばコードベース固有のバグクラスを検知したい場合などには、カスタムCodeQLクエリを設定すると効果的です。

CodeQLは、プロジェクトのソースコードを取り込み、そのコードをソースコードに関する事実のデータベース（CodeQLデータベース）にパースし、コード内の脆弱なパターンを見つけ出す特殊なCodeQLクエリを実行することで、脆弱性を検出します。GitHub上のオープンソースリポジトリのメンテナーは、[Code Scanning with CodeQL](https://docs.github.com/code-security/concepts/code-scanning/codeql/codeql-code-scanning)を無料で有効にして、プロジェクト内の脆弱性を検出できます。

Code Scanningは、さまざまな脆弱性タイプのCodeQL解析を実行し、その結果をリポジトリのCode ScanningタブにアップロードするGitHub Actionsワークフローを起動します。

Code ScanningとCodeQLの設定は、次の3つの方法のいずれかで行うことができます。
-	[Default setup](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configure-code-scanning)：解析する言語、実行するクエリスイート、およびスキャンをトリガーするイベントを自動的に選択します。
-	[Advanced setup](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configuring-advanced-setup-for-code-scanning#configuring-advanced-setup-for-code-scanning-with-codeql)：リポジトリにCodeQLワークフローを追加します。CodeQLはアクションワークフローを使用して実行されるため、プロジェクトのニーズに最も適するように、すべてのpush、pull request、スケジュールなどで、任意のアクションワークフローと同様にカスタマイズできます。
-	[外部CIシステム内](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/integrate-with-existing-tools/use-with-existing-ci-system)：CodeQL CLIを直接実行し、結果をGitHubにアップロードします。

デフォルト設定の使用は簡単で、数回クリックするだけで有効にできます。しかし、Code ScanningとCodeQLをさらに活用したい場合は、高度な設定でオプションを構成し、カスタムCodeQLクエリを追加するとよいでしょう。このブログでは、その手順について説明します。

## 高度なCode Scanningの設定

[Exiv2/exiv2](https://github.com/Exiv2/exiv2)および[pypi/warehouse](https://github.com/pypi/warehouse)のコードスキャン設定を例として使用し、存在するオプションを視覚的にわかりやすく説明します。

GitHubでCodeQLによるコードスキャンを有効にすると、[default setup](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configure-code-scanning)と[advanced setup](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/configure-code-scanning/configuring-advanced-setup-for-code-scanning)の2つのオプションが表示されます。高度な設定を選択すると、リポジトリ内のコードをスキャンするように調整された、自動生成されたアクションワークフローファイルが作成されます。または、自分でアクションワークフローを追加することもできます。大まかな観点から言うと、アクションワークフローは次のことを行います。

1.	`actions/checkout`を使用してコードをチェックアウトします。ここで、サブモジュールや依存関係をダウンロードするステップを追加できます。
2.	CodeQL解析を開始するために、`github/codeql-action/init`でCodeQLを初期化します。ここでは、ワークフロー内直接、または別のYAMLファイルでCodeQL設定オプションを追加できます（「CodeQL configuration」セクションを参照してください）。
3.	オプションで、`github/codeql-action/autobuild`を使用してコードをビルドします。または、手動のビルドステップを指定することもできます（「Language and build mode selection」および「Additional build steps (optional)」セクションを参照してください）。
4.	`github/codeql-action/analyze`を使用してCodeQL解析を実行します。

アクションワークフローの仕組みと設定方法のおさらいについては、[このActionsのチートシート](https://github.github.io/actions-cheat-sheet/actions-cheat-sheet.html)を参照してください。

###  ワークフローの設定オプション
Code Scanning用のアクションワークフローをカスタマイズできます。Code Scanningに関連する最も重要なアクション設定オプションの一部を以下に示します。選択した箇条書きには独自のセクションがあります。

-	トリガーオプション- `push`、`pull_request`、`schedule`など。その他のオプションについてはドキュメントを参照してください。
-   スキャンする言語と使用するビルドモード。これらはリポジトリで使用されている言語に基づいて自動的に入力されます。
-	解析対象のコードに含まれるように、追加の依存関係とサブモジュールをインストールします。たとえば、`warehouse`には、Pythonと依存関係をインストールするための[セットアップ手順](https://github.com/pypi/warehouse/blob/6571ef3b05031a00ec10140abdfac2b8b9e4ad66/.github/workflows/codeql-analysis.yml#L39-L53)があります。
-	これらのファイルに対してアラートが作成されないように、`paths-ignore`を使用して無視するファイルとパスを除外します。言語に`manual`ビルドモードを使用している場合は、「Filtering out results from irrelevant folders」セクションのガイドラインに従ってください。
-	そしてもちろん、CodeQLの設定です。これは別の設定ファイルである`codeql-config.yml`で行い、オプションの概要については以下の「CodeQL configuration」セクションで説明します。

例として使用する、[exiv2](https://github.com/Exiv2/exiv2/blob/95e9f03b7ffb95083900a0e19c9bfbb64d4ca29e/.github/workflows/codeql-analysis.yml)および[warehouse](https://github.com/pypi/warehouse/blob/6571ef3b05031a00ec10140abdfac2b8b9e4ad66/.github/workflows/codeql-analysis.yml)のCodeQL解析アクションワークフローを参照してください。

### 言語とビルドモードの選択

生成されたActionsワークフローには、解析対象の言語とマトリックスで使用されるビルドモードを含むセクションが含まれます。デフォルトでは、ワークフローの作成時にリポジトリ内でCodeQLがサポートしているすべての言語を含む言語マトリックスが指定されます。たとえば、リポジトリ内のC/C++およびPythonコードに加えてCodeQLでアクションワークフローをスキャンするには、次のようにします。

```yaml
    strategy:
      fail-fast: false
      matrix:
        include:
        - language: actions
          build-mode: none
        - language: cpp
          build-mode: manual
        - language: python
          build-mode: none
```

ほとんどの場合、生成されたActionsワークフロー内のマトリックスにある`language`および`build-mode`オプションはそのままにしておくことができます。ただし、コンパイル言語を使用する一部のコードベースでは、CodeQLがビルドステップを推測しようとする`autobuild`モードを使用する必要がある場合や、ワークフローの後のステップでビルドステップを明示的にリストする`manual`モードを使用する必要がある場合があります。[コンパイル言語のビルドモードに関する詳細情報](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/manage-your-configuration/codeql-code-scanning-for-compiled-languages)を参照してください。

## CodeQLの設定

`github/codeql-action/init`アクションを使用するステップでは、追加のCodeQLクエリスイートや実行するカスタムクエリを設定できます。

### クエリの選択

[GitHubが提供する言語ごとの3つのクエリスイート](https://docs.github.com/code-security/concepts/code-scanning/codeql/codeql-query-suites)があります。

-  デフォルトのクエリスイート。これはデフォルトのCode Scanning設定に含まれており、誤検知率が最も低い選択されたクエリが含まれています。
- `security-extended`。デフォルトスイートのクエリと、誤検知率が高くなる可能性のあるセキュリティ関連の追加クエリが含まれています。
- `security-and-quality`。`security-extended`のクエリと、コード品質に関連する問題を見つける追加のクエリが含まれています。

ドキュメント（例：[Pythonクエリスイートについてはこちら](https://docs.github.com/code-security/reference/code-scanning/codeql/codeql-queries/python-built-in-queries)）で、各言語のどのクエリスイートにどのクエリが含まれているかを確認できます。

他のクエリスイートやクエリパックを使用したり、独自のクエリを作成したりすることもできます（詳細については、「Creating and sharing custom CodeQL queries」セクションを参照してください）。人気の例をいくつか紹介します。

-	[GitHub Security Lab CodeQL Community Packs](https://github.com/GitHubSecurityLab/CodeQL-Community-Packs)
-	[Trail of Bits CodeQL queries](https://github.com/trailofbits/codeql-queries)

デフォルトのスイートを使用する場合、ここでの変更は必要ありません。たとえば`security-extended`を使用するには、`with:`の下で`queries: security-extended`を使用します。[外部クエリパック](https://docs.github.com/en/code-security/reference/code-scanning/workflow-configuration-options#using-query-packs)の場合は、`packs: scope/pack`を使用します。例：

```yaml
- uses: github/codeql-action/init@v4
  with:
    languages: ${{ matrix.language }}
    build-mode: ${{ matrix.build-mode }}
    packs: githubsecuritylab/codeql-${{ matrix.language }}-queries
```

> [!NOTE]
> 使用されているアクションのバージョン（ここでは`v4`）について：[ワークフローロックファイル](https://docs.github.com/actions/concepts/security/workflow-dependency-lockfiles)の使用をお勧めします。ロックファイルは、ワークフローが依存するすべてのアクションにコミットSHAを固定し、実行するアクションコードのバージョンが期待どおりのものであることを保証します。リポジトリでのワークフローロックファイルの使用については、[このクイックスタートガイド](https://hugovk.dev/blog/2026/lock-github-actions/)を参照してください。または、使用しているアクションバージョンのタグのコミットSHAにワークフローを固定します。

### 個別のCodeQL設定ファイル

別の設定ファイルでクエリ設定を行うこともできます。たとえば、`.github/codeql`フォルダ内の別の`codeql-config.yml`ファイルで行います（ファイルには任意の名前を付けて任意の場所に配置できることに注意してください。ここでの命名規則は単なる慣習です）。クエリ設定用の個別のファイルを用意すると、移植性が高まります。また、[組織内の複数のリポジトリで](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/manage-your-configuration/edit-default-setup#customizing-default-setup-with-a-configuration-file)使用する1つの`codeql-config.yml`を設定することも可能です。

```yaml
    - name: Initialize CodeQL
      uses: github/codeql-action/init@v4
      with:
        languages: ${{ matrix.language }}
        build-mode: ${{ matrix.build-mode }}
        config-file: .github/codeql/codeql-config.yml
```

私たちの例では、`codeql-config.yml`ファイルは、クエリスイート`security-extended`と、`.github/codeql-queries/cpp-queries`フォルダにあるすべてのクエリを実行するように設定されています。クエリフィルターは、関連性のないいくつかのクエリも除外します。

`.github/codeql/codeql-config.yml`

```yaml
query-filters:
  - exclude:
      id:
        - cpp/openssl-heartbleed
        - cpp/cgi-xss
```

### 追加のビルドステップ（オプション）

ほとんどの場合、高度なコードスキャン設定には`build-mode: none`を使用できますが、コードベースでビルドステップを使用している場合は例外があります。これにより、CodeQL解析に含めるべきファイルが生成される可能性があります。ほとんどのコンパイル言語では、[ビルドモード`none`](https://docs.github.com/en/code-security/how-tos/find-and-fix-code-vulnerabilities/manage-your-configuration/codeql-for-compiled-languages#use-none-build-mode-for-codeql)または`autobuild`を使用するだけで十分ですが、CodeQLのビルドエラーが発生する場合は、コードベースのビルドステップを追加する必要がある場合があります。たとえば、使用するビルドプロセスを指定する必要がある場合があります。

```yaml
    - name: Build (manual)
      if: matrix.build-mode == 'manual'
      shell: bash
      run: |
        spin build
```

コードベースのビルドにサブモジュールや依存関係が必要な場合は、それらを実行するステップをここに常駐させるか、`actions/checkout`ステップの後に配置できることに注意してください。

### 関連性のないフォルダーからの結果の除外

CodeQL解析が完了すると、[SARIF形式](https://docs.github.com/code-security/concepts/code-scanning/sarif-files)でアラート結果が生成されます。

インタプリタ言語およびカスタムビルドステップのないコンパイル言語の場合、カスタム設定ファイルに`paths-ignore`を[追加することで、解析から関連性のないフォルダを除外できます](https://docs.github.com/code-security/reference/code-scanning/workflow-configuration-options#specifying-directories-to-scan)。たとえば、[warehouseではいくつかのフォルダを除外しています](https://github.com/pypi/warehouse/blob/main/.github/codeql/codeql-config.yml#L1-L13)。

ただし、`build-mode: manual`を使用している場合は、`paths-ignore`を使用する代わりに、別の`filter-sarif`アクションを使用して解析後の結果から関連性のないフォルダを除外できます。`filter-sarif`を使用すると、関連性のないフォルダにある結果がSARIFから削除されます。例：

```yaml
    - name: Perform CodeQL Analysis
      uses: github/codeql-action/analyze@v4
      with:
        category: "/language:${{matrix.language}}"
        output: sarif-results
        upload: failure-only

    - name: Filter SARIF results
      if: matrix.language == 'cpp'
      uses: advanced-security/filter-sarif@v1
      with:
        patterns: |
          -dist/**
          -build/**
          -test/**
        input: sarif-results/cpp.sarif
        output: sarif-results/cpp.sarif

    - name: Upload SARIF
      uses: github/codeql-action/upload-sarif@v4
      with:
        sarif_file: sarif-results
```

ここでは、`dist`、`build`、および`test`フォルダからの結果を除外しています。

## カスタムCodeQLクエリの作成とCode Scanningへの追加
コードベース固有のバグや脆弱性を検知したい場合は、それらのCodeQLクエリを作成し、Code Scanningの設定に追加して、CodeQLの実行時に毎回実行されるようにすることができます。

または、プロジェクトが他のユーザーによって使用されるライブラリである場合、安全なデフォルトを使用しないなど、独自のソース、シンク、または安全でない使用方法が存在する可能性があります。その場合、ソースやシンク用のCodeQLモデルを作成したり、ライブラリを使用するプロジェクトがCode Scanningの設定に追加できるクエリを作成したりすることができます。

CodeQLクエリまたはモデルを作成およびテストする最も簡単な方法は、[VS Code CodeQL Starter Workspace](https://github.com/github/vscode-codeql-starter)を使用することです。

### Copilotを使用したカスタムCodeQLクエリとモデルの作成

コードベースにどのようなクエリが必要かを把握するには、コードベース、それに影響を与える可能性のあるセキュリティ脆弱性についての深い知識だけでなく、CodeQLの記述方法を知っている必要があります。プロジェクトがスタンドアロンアプリかライブラリかに応じて、コードベースによくあるバグを見つけるためのクエリや、プロジェクトが安全ではない方法で使用される可能性がある場合のCodeQLモデル（たとえば、安全性の低いデフォルトを許可している場合に、ユーザーがCodeQLでそれを検知できるようにしたい場合など）を作成するとよいでしょう。

Copilotにプロンプトを出して、コードスキャン設定で使用できるCodeQLクエリやモデルを提案させることができます。[openapistack/openapi-backend](https://github.com/openapistack/openapi-backend)のメンテナーである[anttiviljami](https://github.com/anttiviljami)は、コードベースの脅威モデルと次のプロンプトをCopilotに入力しました。

```
Research are there insecure setups / uses / configurations of this library, that we could distribute a codeql query for
```

その後、Copilotは、ライブラリの安全でない使用方法を検知するクエリとモデルを含むQLパックを作成しました。`openapi-backend`のユーザーは、高度なコードスキャン設定でこれらのパックとモデルを追加できます。パックは[openapistack/openapi-backend-codeql](https://github.com/openapistack/openapi-backend-codeql)で入手できます。

### VS Code CodeQL StarterワークスペースでのQLパックの作成

CodeQLクエリを実行するには、[CodeQLパック](https://docs.github.com/code-security/tutorials/customize-code-scanning/creating-and-working-with-codeql-packs)が必要です。これは、そのディレクトリ内のクエリを実行するために必要な依存関係に関する情報を含む`qlpack.yml`ファイルを持つディレクトリであり、クエリのパッケージ化とバージョニングに使用されます。

VS Code CodeQL Starter Workspaceには、クエリの記述とテストに使用できる言語ごとのCodeQLパックが含まれていますが、クエリを作成して共有する場合は、独自のCodeQLパックを作成する必要があります。CodeQL CLIを使用して作成するには、[`gh` CLI拡張機能を使用する](https://github.com/github/gh-codeql/)、[自分でインストールする](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/scan-from-the-command-line/setting-up-the-codeql-cli)、またはVS Code CodeQL拡張機能に付属しているCodeQL CLIを使用します。

要するに、まずパックを作成する必要があります。

```sh
codeql pack init my-repo/repo-codeql-queries-cpp
```

次に、依存関係を追加してインストールします。

```sh
codeql pack add codeql/cpp-all
codeql pack install
```

これにより、次の内容を持つQLパックが作成されます。

```yaml
---
library: false
warnOnImplicitThis: false
name: my-repo/repo-codeql-queries-cpp
version: 1.0.0
dependencies:
  codeql/cpp-all: ^8.0.1
```

詳細については、[CodeQLパックを使用してCodeQLクエリを作成および共有するガイド](https://github.blog/security/vulnerability-research/sharing-security-expertise-through-codeql-packs-part-i/)に従ってください。

### CodeQLクエリの記述とリポジトリへのアップロード

[CodeQLゼロからヒーローパート2: CodeQL入門](https://blog.github.com/developer-skills/github/codeql-zero-to-hero-part-2-getting-started-with-codeql/)では、CodeQLクエリの書き方をより詳しく紹介しています。要約すると、コードベースのCodeQLデータベースを取得し、VS Code CodeQL Starter WorkspaceのCodeQLパックがあるフォルダにクエリを記述してコードベースに対して実行し、高度なコードスキャン設定を使用してパックとクエリをリポジトリにアップロードするか、パックを公開してCodeQL設定で参照します。

「Separate CodeQL configuration file」セクションでは、CodeQL設定について説明しました。参照しやすいように、ここに再度貼り付けます。

`.github/codeql/codeql-config.yml`

```yaml
name: "Advanced CodeQL config"

queries:
    - uses: security-extended
    - uses: ./.github/codeql-queries/cpp-queries
query-filters:
  - exclude:
      id:
        - cpp/openssl-heartbleed
        - cpp/cgi-xss
```

この設定では、リポジトリ内の`./.github/codeql-queries/cpp-queries`に保存されているクエリを使用します。たとえば、`exiv2`は[`exiv2-cpp-queries`フォルダ](https://github.com/Exiv2/exiv2/tree/95e9f03b7ffb95083900a0e19c9bfbb64d4ca29e/.github/codeql-queries/exiv2-cpp-queries)に保存されているクエリを使用します。

### 他のユーザーが使用できるように、クエリをQLパックとして公開する

作成したクエリを1つのリポジトリでのみ使用する予定がある場合は、CodeQLパックを公開する必要はないことに注意してください。クエリをリポジトリ内に配置し、「Separate CodeQL configuration file」セクションで説明したように、CodeQLアクションワークフローから直接参照できます。[QLパックの公開に関する詳細情報](https://docs.github.com/code-security/how-tos/find-and-fix-code-vulnerabilities/scan-from-the-command-line/publish-and-use-packs)を参照してください。

## 次のステップ

高度なコードスキャン設定の準備ができたら、[組織全体で大規模に有効にする](https://docs.github.com/code-security/how-tos/secure-at-scale/configure-organization-security/configure-specific-tools/configuring-advanced-setup-for-code-scanning-with-codeql-at-scale)ことができます。デフォルト設定を使用している場合は、[大規模に有効にする](https://docs.github.com/code-security/how-tos/secure-at-scale/configure-organization-security/configure-specific-tools/code-scanning-at-scale)こともできます。

CodeQLとCode Scanningに関する別の視点として、Trail of Bitsによる[この素晴らしいCodeQLガイド](https://appsec.guide/docs/static-analysis/codeql/)もチェックしてください。
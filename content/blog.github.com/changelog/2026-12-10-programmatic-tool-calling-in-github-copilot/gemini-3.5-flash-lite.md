---
title: "GitHub Copilotにおけるプログラムによるツール呼び出し"
intro: "GitHub Copilot CLI、GitHub Copilot app、Visual Studio Code、およびCopilot SDKで、パブリックプレビューとして提供されているプログラムによるツール呼び出しにオプトインできるようになりました。"
collection: "changelog"
published: "2026-12-10T19:34:24.000Z"
changeType: "Release"
labels: "Copilot, CLI"
---
モデルが個別のツール呼び出しごとに応答を返す代わりに、モデルは短いJavaScriptプログラムを作成し、Copilotが`run_program`ツールを通じてそれを実行することで、依存する呼び出しの連鎖、アイテムのループ処理、大きな出力のフィルタリングを行い、最終結果のみを返します。モデルの往復回数が減ることで、多段階のタスクの高速化、コンテキストウィンドウ内のノイズの軽減、予測可能なワークフローでのトークン消費量の抑制を実現できます。

[![Narrated walkthrough of programmatic tool calling in GitHub Copilot](https://blog.github.com/media/changelog/programmatic-tool-calling-in-github-copilot/programmatic-tool-calling-poster.png)](https://blog.github.com/media/changelog/programmatic-tool-calling-in-github-copilot/programmatic-tool-calling.mp4)

## 仕組み

プログラムは、Copilotの既存のツール以外のファイルシステム、ネットワーク、シェルへの直接アクセスを持たない、Copilotランタイムに組み込まれた制限付きのJavaScript環境でローカルに実行されます。すべてのプログラムおよびそれが呼び出すすべてのツール呼び出しは、引き続き通常のアクセス許可プロンプト、フック、およびサンドボックス設定を経由します。

## オプトイン

プログラムによるツール呼び出しは、パブリックプレビュー期間中はデフォルトで無効になっています。

- **GitHub Copilot CLI** (v1.0.123以降): `/settings programmaticToolCalling on`を実行する（または`/settings`の**Behavior**内で`programmaticToolCalling`を切り替える）か、Copilot CLIを再起動します。
- **GitHub Copilot app** (v1.7.0以降): **Settings** → **Experimental**で**Programmatic tool calling**を有効にします（新しいセッションに適用されます）。
- **Visual Studio Code** (v1.150.0以降): Settingsで`chat.copilot.programmaticToolCalling.enabled`を有効にします（新しいセッションおよび再開されたセッションに適用されます）。
- **Copilot SDK** (v2.0.11以降):セッションオプションで`tools.programmaticToolCalling.enabled`を`true`に設定します。

## 利用可能性

プログラムによるツール呼び出しは、すべてのGitHub Copilotプランでパブリックプレビューとして利用可能であり、デフォルトでは無効になっています。Copilot BusinessおよびCopilot Enterpriseでは、アクセスは組織の既存のCopilotポリシーに従います。

[Copilot SDK documentation](https://github.com/microsoft/copilot-sdk)で開始方法を確認してください。
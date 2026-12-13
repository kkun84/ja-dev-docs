---
title: "GitHub CopilotのDecision model"
intro: "Copilot SDKおよびすべてのクライアントにおいて、パブリックプレビューのDecision modelをプログラムから使用できるようになりました。"
collection: "changelog"
published: "2026-12-12T20:14:56.000Z"
changeType: "Release"
labels: "Copilot, CLI, Models"
---
エージェントや自動化ワークフローでは、完全なチャットターンを消費せずに、高速な分類やルーティングの呼び出し（例：issueのエスカレーションが必要かどうかの確認、ツールやワークフローの選択、出力のスコアリングなど）が必要になることがよくあります。Decision modelは、構造化されたYes-No、多肢選択、スコアリングの質問に対し、1パスで各回答の確率を返します。

## Decision modelの使用方法

- **Copilot SDK:**任意のCopilot SDKで`decisions.ask` RPCを使用して、1つのリクエスト内で共有コンテキストに対して最大32個の構造化された質問を行い、`models.list`を使用して利用可能なDecision model（`gpt-6-luna-decisions`および`microsoft-decision-1-1`を含む）を検出します。
- **任意のCopilotクライアントまたはワークフロー:**標準入力をパイプで共有コンテキストとして渡し、`--decision`オプション（ブール値または多肢選択）を指定して`copilot -p`を経由することで、Decision modelをヘッドレスで呼び出し、スクリプト、スキル、ワークフロー向けに簡潔なテキストまたはJSONL出力を返します。

## 提供状況

Decision modelは、プログラムおよびヘッドレスでの使用に向けて、すべてのGitHub Copilotプランでパブリックプレビューとして提供されています。これらはインタラクティブなモデルピッカーには表示されません。

[Copilot SDK documentation](https://github.com/microsoft/copilot-sdk)を確認して始めましょう。
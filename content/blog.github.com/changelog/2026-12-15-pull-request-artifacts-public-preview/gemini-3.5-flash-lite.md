---
title: "pull request artifactsがパブリックプレビューで利用可能になりました"
intro: "pull requestには新たにArtifactsタブが追加され、人間、アプリ、エージェントが変更に関する分析、デモ、その他のインタラクティブな証拠を添付するための専用スペースとして利用できるようになりました。pull request artifactsは現在、パブリックプレビューで利用可能です。"
collection: "changelog"
published: "2026-12-15T15:42:40.000Z"
changeType: "Release"
labels: "Collaboration Tools"
---
pull requestには新たに**Artifacts**タブが追加され、人間、アプリ、エージェントが変更に関する分析、デモ、その他のインタラクティブな証拠を添付するための専用スペースとして利用できるようになりました。pull request artifactsは現在、パブリックプレビューで利用可能です。

Artifactsは、pull requestに配置されるMarkdownまたはHTMLの添付ファイルです。MarkdownのArtifactsには画像や動画を含めることができます。HTMLのArtifactsはリッチなインタラクティブ機能を持たせることも可能です。各Artifactsは特定のコミットに紐付けることができるため、どのバージョンを説明しているのかを把握できます。

Artifactsは開発者が変更を理解するのを助けるものであり、固定された一連のレポートに縛られません。短いMarkdownのサマリーから、リッチで自己完結型のHTMLレポートまで、必要な分析やインタラクションを構築できます。また、エージェントがArtifactsを読み取って、リグレッションの調査、改善の提案、修正の確認を行うことも可能です。

## 共有できる情報

エージェントやワークフローを使用して、次のようなArtifactsを作成します。

1. **視覚的な比較:**コードの変更によってWebサイトのUIがどのように変化したかを示すビフォーアフターのスクリーンショットを生成し、デスクトップレイアウトとモバイルレイアウトを並べて比較します。

   ![UI変更前後のWebサイトを比較するビジュアル差分Artifact](https://blog.github.com/media/changelog/pull-request-artifacts-public-preview/visual-diff-dark.png)

2. **パフォーマンス分析:**コードの変更がページ読み込み時間などのパフォーマンス指標にどのように影響するかを分析し、結果を視覚的に表示します。

   ![コード変更がWebサイトのパフォーマンスに与える影響を提示するパフォーマンス分析Artifact](https://blog.github.com/media/changelog/pull-request-artifacts-public-preview/performance-analysis-dark.png)

3. **アーキテクチャ図:**コードの変更によってシステム設計がどのように変化するかを視覚化し、レビュワーが1行ごとの差分から詳細をつなぎ合わせる手間を省きます。

   ![音楽サーバーを介したアルバムメタデータの流れを図解するアーキテクチャArtifact](https://blog.github.com/media/changelog/pull-request-artifacts-public-preview/architecture-diagram-dark.png)

4. **コードツアー:**変更内容、レビュワー向けの主要なissue、新しいフィールドがシステム内でどのように流れるかを示すビジュアルなど、pull requestの高レベルなサマリーを作成します。

   ![変更内容を説明し、新しいフィールドがシステム内を流れる様子を視覚化するコードツアーArtifact](https://blog.github.com/media/changelog/pull-request-artifacts-public-preview/code-tour-dark.png)

5. **コードレビューのサマリー:** Copilotによるコードレビューは、その発見事項をまとめた概要をArtifactとして公開します。

   ![6つの発見事項とレビュワーが注目すべき点をまとめたCopilotコードレビューArtifact](https://blog.github.com/media/changelog/pull-request-artifacts-public-preview/code-review-summary-dark.png)

## 重要性

エージェントがより多くのコードを記述およびレビューするにつれて、レビュワーは差分の読み込みにかける時間を減らし、変更内容が何をするものか、製品にどのような影響を与えるかを理解することに多くの時間を費やせるようになります。現在、そうした証拠は、コメントやフォローアップと混ざり合いながら、pull request上の詳細な会話の中に存在することが多くなっています。Artifactsは、このコンテキストに対して一貫性があり、リッチでインタラクティブなホームを提供します。

これにより、以下のメリットがもたらされます。

- **より早いレビュー:**レビュワーは、画像、動画、視覚化データなどの証拠や、pull requestにおける最も重要なissueに集中できるようになります。
- **証拠を集約する単一の場所:**人間とエージェントは、変更に関するすべての資産を同じ場所で管理でき、長いタイムラインの中で重要な情報が失われることはありません。
- **エージェントが書いたコードへのより高い信頼:**エージェントがチェックした内容の証明を添付すると、レビュワーはその作業を検証し、最も重要なissueに集中できるようになります。
- **新しいタイプのインタラクティブ性:** Artifactsとエージェントを組み合わせることで、pull requestにおける新しいタイプのインタラクティブ性と洞察が可能になります。

## はじめに

pull request artifactsは、github.com上のパブリックプレビューで、誰でも利用できるようになっています。**Feature Preview**タブを開き、「Pull Request Artifacts」を有効にすることで、Artifactsを利用可能にします。

アカウントでpull request artifactsを有効にした後、pull requestを開き、**Artifacts**タブを選択して共有された内容を確認します。Artifactsを公開する方法にはいくつかあります。

- **[REST API](https://docs.github.com/en/rest):** `PUT /repos/{owner}/{repo}/pulls/{pr_number}/artifacts/{name}`を使用して、Artifactを作成または更新します。
- **[GitHub CLI](https://cli.github.com/):** `gh-pr-artifact`拡張機能（`gh pr-artifact`）を使用してターミナルから公開するか、エージェントに公開させます。
- **[GitHub MCP Server](https://github.com/github/github-mcp-server):** [GitHub MCP Server v2.3.0以降](https://github.com/github/github-mcp-server/blob/v2.3.0/docs/feature-flags.md)で`pull_request_artifacts`機能をオンにすると、エージェントがArtifactsの読み書きを行えるようになります。

GitHub Actions、Agentic Workflows、Copilot自動化を使用して、Artifactsを公開する自動化を作成できます。

[サンプルリポジトリ](https://github.com/github/pr-artifacts-getting-started)や[pull request上のArtifacts](https://github.com/github/pr-artifacts-getting-started/pull/1/artifacts/4)を探索して、視覚的な比較、パフォーマンスレポート、コードツアーの例を確認してください。これらを起点にして、エージェントやワークフローを使用して独自のMarkdownまたは自己完結型のHTMLのArtifactsを構築してください。

[pull requestへのArtifactsの追加に関するドキュメント](https://docs.github.com/pull-requests/how-tos/review-pull-requests/adding-artifacts-to-a-pull-request)で詳細を確認してください。

## フィードバックの共有

[GitHub Community](https://github.com/orgs/community/discussions/214960)に参加してご意見をお聞かせいただき、パブリックプレビューの改善にご協力ください。
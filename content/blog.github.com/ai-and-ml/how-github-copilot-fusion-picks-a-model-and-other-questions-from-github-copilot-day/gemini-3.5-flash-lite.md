---
title: "GitHub Copilot Fusionのモデル選択方法およびGitHub Copilot Dayに関するその他の質問"
intro: "Copilot Fusionによるモデルの選択方法から、コードレビューの微調整、自動化の構築、AIコストの予測可能な維持に至るまで、GitHub Copilot Dayでの主要な質問に対する回答を得ることができます。"
collection: "blog"
published: "2026-12-17T23:34:10.000Z"
author: "Cami Williams"
category: "AI & ML"
---
[2026年12月15日にライブ配信されたGitHub Copilot Day](https://github.com/events/github-copilot-day/2026-12?utm_source=day-qa-blog-day-website&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)では、開発者やプロダクトを支えるメンバーが最新の機能や取り組みについて議論しました。

イベントに参加できなかった方のために、主な内容をご紹介します。

- [GitHub Copilot Fusion](https://www.youtube.com/watch?v=BGAVxG5_ybs&t=840s)は、選択した作業量（エフォートレベル）に応じて、各タスクに最適なモデルまたはモデルの組み合わせを選択します。また、Microsoft AI for Good Labとのパートナーシップにより、[Copilot Fusionによる新たな省エネルギー効果を発表しました](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks?utm_source=day-qa-fusion-energy-saving-blog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)。Claude Codeを使用したOpus 5.5 Maxと比較してコストが58%削減され、エネルギー消費も41%削減されます。
- GitHub Copilotの[ソフトウェアファクトリー](https://www.youtube.com/watch?v=BGAVxG5_ybs&t=2200s)は、チームの標準、チェック、レビューをエージェントが24時間体制で実行できるワークフローに組み込みます。ユーザーが方向性を設定し、結果をレビューして、マージするかどうかを決定します。これらのファクトリーは、[決定モデルおよびプログラムによるツール呼び出し](https://blog.github.com/changelog/2026-12-12-decision-models-in-github-copilot-cli-and-sdk?utm_source=day-qa-blog-decision-model-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)（どちらも現在パブリックプレビュー中）と共に、Copilot SDKを使用して構築できます。
- [クラウドセッションでのComputer use](https://blog.github.com/changelog/2026-12-15-github-copilot-computer-use-available-on-linux-and-in-the-cloud-select-an-option/?utm_source=day-qa-blog-cloud-computer-use-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)により、GitHub Copilotはクラウドサンドボックス内でアプリを実行およびテストし、レビュー用のスクリーンショットやビデオを共有できるようになります。クラウドサンドボックスには、[ファイルブラウザ、ターミナル、ポートフォワーディング、Tailscale接続](https://blog.github.com/changelog/2026-12-15-new-ways-to-build-and-test-with-copilot-in-the-cloud/?utm_source=day-qa-blog-build-test-cloud-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)が追加され、すべて一般提供（GA）が開始されています。
- [自動化（Automations）](https://blog.github.com/changelog/2026-12-15-copilot-automations-easier-sharing-and-new-tools/?utm_source=day-qa-blog-automations-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)は、リポジトリ間でコピーしたり、リンクで共有したりすることができ、その結果をissueやpull requestに添付できます。
- [GitHub Copilotコードレビュー](https://blog.github.com/changelog/2026-12-15-copilot-code-review-max-adaptive-security-scans-and-holiday-discount/?utm_source=day-qa-ccr-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)では、AdaptiveおよびMaxのレビューエフォート、シークレット保護のAIスキャン、依存関係の脆弱性スキャン、ライセンススキャンの一般提供が開始されています。
- [クラウドでのAgent Merge](https://blog.github.com/changelog/2026-12-15-agent-merge-in-the-cloud-adds-review-fixes-and-easier-rollout-at-scale/?utm_source=day-qa-blog-agent-merge-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)では、レビューのフィードバックやコードスキャンのアラートに対処できるようになり、組織は1つのポリシーでこれを有効にできます。
- [Pull request artifacts](https://blog.github.com/changelog/2026-12-15-pull-request-artifacts-public-preview/)がパブリックプレビューとなり、[GitHub Noodles](https://blog.github.com/changelog/2026-12-15-github-noodles-in-technical-preview/?utm_source=day-qa-blog-noodles-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)が招待制のテクニカルプレビューとして提供されています。
- OpenAIの応用AIエンジニアであるMary Shaw氏は、VS Codeのサンプルオンラインストアに3D家具配置機能を追加することで、[GitHub CopilotでのGPT-6.3 Astraのデモを行いました](https://www.youtube.com/watch?v=BGAVxG5_ybs&t=8820s)。[GPT-6.3 AstraはGitHub Copilotで一般提供されており](https://blog.github.com/changelog/2026-12-11-gpt-6-3-astra-in-github-copilot/?utm_source=day-qa-blog-gpt-63-astra-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)、GitHub Copilot Fusionでも利用可能です。
- 開発者でストリーマーのbashbunni氏は、GitHub Copilot CLIでの[1時間のライブコーディング](https://www.youtube.com/watch?v=BGAVxG5_ybs&t=12500s)でイベントを締めくくりました。彼女はStardew Valleyをモデリングしてクラフト可能なプーティンや袋入り牛乳などのカナダのアイテムを追加し、その間GitHub Copilot Fusionにモデルを選ばせました。

ライブの視聴者からは、イベントページ、YouTubeチャット、Xを通じて質問が寄せられました。この記事では、最も多く寄せられた12の質問をまとめて回答します。

![GitHub Copilot Day livestream](https://www.youtube.com/watch?v=BGAVxG5_ybs)

## GitHub Copilot Fusion

### GitHub Copilot Fusionはどのようにモデルを選択しますか？

GitHub Copilot Fusionは、各リクエストに対して、推論、コード生成、デバッグ、ツール使用などのタスクの要件を分析します。次に、選択されたエフォートレベルの品質基準を満たす最も効率的なアプローチを選択し、ルーティング前に各モデルのリアルタイムの稼働状況と可用性を確認します。実行パターンには次の3つのいずれかが使用されます。

- **Single:** 1つのモデルが作業を実行します。ほとんどのリクエストはこの方法で実行されます。
- **Cascade:**効率的なモデルがドラフトを作成し、判定モデル（ジャッジ）がそれを承認するか、より強力なモデルにエスカレーションします。
- **Critique:** 1つのモデルがドラフトを作成し、他のモデルが並行してそれをレビューし、最初のモデルが修正を行います。レビュアーは問題点を指摘しますが、ドラフトを直接編集することはありません。

GitHub Copilot Fusionは、利用中のプランに含まれ、組織で許可されているプロバイダーのモデルから選択します。このプールは、GitHubが新しいモデルを評価するにつれて変化します。どのモデルが応答を処理したかを確認するには、その下にあるエフォートレベルにカーソルを合わせます。詳細については、[GitHub Copilot Fusionについて](https://docs.github.com/en/copilot/concepts/models/copilot-fusion?utm_source=day-qa-blog-fusion-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)をお読みいただき、[最新のブログ](https://blog.github.com/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/?utm_source=day-qa-blog-fusion-blog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)をご覧ください。

### GitHub Copilot Fusionは別の製品ですか？また、料金はかかりますか？

GitHub Copilot Fusionは、すべてのプランにおけるGitHub Copilotの一部です。GitHub Copilotアプリ、GitHub Copilot CLI、VS Code、Visual Studio、JetBrains IDE、github.com、GitHub Mobileで特定のモデルを選択するのと同じ方法で、モデルピッカーから選択できます。

GitHub Copilot Fusion自体の追加料金はありません。呼び出された各モデルの[標準料金](https://docs.github.com/copilot/reference/copilot-billing/models-and-pricing?utm_source=day-qa-blog-fusion-billing-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)に基づいて支払います。HighおよびMaxのエフォートレベルでは、タスクごとに複数のモデルを呼び出すことができるため、Standardよりも多くのAIクレジットを使用する場合があります。

タスクに特定のモデルを使用したい場合は、モデルピッカーでそれを選択します。エンタープライズ管理者は、どのエフォートレベルでも、ユーザーの[デフォルトモデルとしてGitHub Copilot Fusionを設定する](https://blog.github.com/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/?utm_source=day-qa-blog-fusion-route-orchestrate-blog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)ことができます。_2026年12月31日まで、Copilot Fusionの使用量が30%OFFになる特典をご利用いただけます。_

### GitHub Copilot Fusionで使用するモデルを制御できますか？

GitHub Copilot Fusionは、利用中のプランに含まれ、組織で許可されているモデルからのみ選択を行います。エンタープライズ管理者は、すべての場所で無効にすることなく、[GitHub Copilot Fusionのモデルを無効に](https://blog.github.com/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/?utm_source=day-qa-blog-enterprise-controls-fusion-blog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)できます。Maxエフォートレベルで必要なモデルが無効化された場合、モデルピッカーからMaxは表示されなくなります。

[ローカルモデルを追加することもできます。](https://blog.github.com/changelog/2026-10-28-github-copilot-fusion-now-supports-selection-of-local-models/?utm_source=day-qa-blog-fusion-local-models-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)パブリックプレビューでは、Standardエフォートレベルで、Windows上のMAI Code 1.1 Flashや、GitHub Copilot CLIでOllamaなどのプロバイダーを通じて実行されるQwen3.8 Flash Nextへのルーティングが可能です。ローカルモデルを使用するには、まず実験的機能を有効にしてください。GitHub Copilot CLIの場合：

`copilot --experimental`を使用してセッションを開始するか、すでにセッション中の場合は`/experimental on`を使用します。

GitHub Copilotアプリで、**Settings** \> **Experimental**の下にある**Local model auto routing**を有効にします。設定の詳細については、[Copilot Fusionでのローカルモデルの選択](https://docs.github.com/copilot/concepts/models/copilot-fusion?utm_source=day-qa-blog-fusion-local-model-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026#selecting-local-models-in-copilot-fusion)を参照してください。Burke Holland氏は、配信中にローカルモデルで自動化の1つを実行しました。

## GitHub Copilotコードレビュー

### コストをかけずにコードレビューを徹底的に行うにはどうすればよいですか？

一般提供が開始された[Adaptiveレビューエフォート](https://docs.github.com/copilot/how-tos/use-copilot-agents/use-code-review?utm_source=day-qa-blog-review-effort-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026#choosing-a-review-effort-level)を有効にします。各pull requestに対して、Adaptiveは複雑さとリスクを評価し、Lite、Balanced、またはMaxでレビューを行います。エンタープライズ、組織、またはリポジトリで設定された最大エフォートを超えることはなく、すべてのレビューで選択されたレベルが表示されます。_[12月31日まで、Adaptiveエフォートによる自動レビューを30%OFFでご利用いただけます](https://docs.github.com/en/site-policy/promotional-discount-terms/copilot-code-review-holiday-promotion-2026?utm_source=day-qa-blog-ccr-promotion-terms&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)_。

Maxは、異なるプロバイダーのモデルを使用して独立したレビューパスを実行し、それらを1つのレビューに統合します。レビューあたりのAIクレジットの推定消費量は、Liteでは約$0.25、Balancedでは$1.50、Maxでは$10です。[推定消費量](https://docs.github.com/copilot/concepts/agent-capabilities/agent-powered-workflows-and-operations/code-review?utm_source=day-qa-blog-estimated-consumption-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026#estimated-consumption)セクションに一般的な範囲が記載されています。2027年1月14日より、他の設定でレビューエフォートが指定されていないすべての場所で、Adaptiveがデフォルトのレビューエフォートになります。

[3つの新しいセキュリティ機能の一般提供も開始されています](https://blog.github.com/changelog/2026-12-15-copilot-code-review-max-adaptive-security-scans-and-holiday-discount/?utm_source=day-qa-blog-three-security-features-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)。シークレット保護のAIスキャン、依存関係の脆弱性スキャン、ライセンスコンプライアンスです。これらはデフォルトでは無効になっており、それぞれ有効にするとレビューで使用されるAIクレジットが増加します。

## 自動化（Automations）とCopilot SDK

### 配信に出てきたファクトリーを構築するにはどうすればよいですか？

[Burke Holland](https://github.com/burkeholland)の専門用語ビンゴに参加した方なら、「ファクトリー」という言葉を何度も耳にしたことでしょう。イベントページの3つのワークフローではそれぞれ、自動化を使用してファクトリーを構築する手順を説明しています。

- [レガシーコードの近代化](https://docs.github.com/copilot/tutorials/automate-workflows/modernize-legacy-code?utm_source=day-qa-blog-modernize-legacy-code-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)を、テスト済みの小さな単位ごとに実行します。
- ボトルネックを見つけて各修正の効果を測定する継続的なエージェントループにより、[CIをスピードアップ](https://docs.github.com/copilot/tutorials/automate-workflows/speed-up-ci?utm_source=day-qa-blog-speed-up-ci-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)します。
- マージ前にバグが表面化するように、[アプリのテストと修正を行います](https://docs.github.com/copilot/tutorials/automate-workflows/test-and-fix-your-app?utm_source=day-qa-blog-test-fix-app-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)。

その後、[自動化の作成](https://docs.github.com/copilot/how-tos/use-copilot-agents/cloud-agent/create-automations?utm_source=day-qa-blog-automations-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)をお読みください。自動化は、すべての有料GitHub Copilotプランのプライベートおよびインターナルリポジトリで機能します。リポジトリのgithub.com上の**Agents**タブ、GitHub Copilotアプリの**Automations**タブ、またはVS Codeのエージェントウィンドウから作成できます。

### 自動化を共有しつつ、人が介入する状態を維持できますか？

はい。書き込み権限を持つ任意のリポジトリに自動化をコピーするか、リンクで共有します。どちらの方法でも、トリガー、ツール、プロンプトが維持されます。共有リンクはスナップショットであるため、自動化を変更した後は新しいリンクを作成してください。

自動化は、付与されたツールのみを使用して実行され、**Change branch**ツールを追加しない限り独自のブランチで実行されます。アクションに対する人間の管理を維持するには、**Write issue artifacts**または**Write PR artifacts**ツールを使用して結果を成果物として書き込み、何かがリリースされる前にチームメンバーにレビューしてもらいます。[自動化の変更履歴](https://blog.github.com/changelog/2026-12-15-copilot-automations-easier-sharing-and-new-tools/?utm_source=day-qa-blog-automations-changelog-2&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)には、すべての新しいツールが記載されています。

### エージェントを「組織として」実行するとはどういう意味ですか？

これは、エージェントが組織にインストールされたGitHub Appsとして認証されることを意味します。12月3日に一般提供が開始された[サーバー間認証](https://blog.github.com/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/?utm_source=day-qa-blog-server-auth-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)により、[Copilot SDK](https://github.com/microsoft/copilot-sdk?utm_source=day-qa-blog-sdk-repo&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)を使用して構築されたサービスやエージェントは、サインインしたユーザーの認証情報を必要とせず、有効期間の短いGitHub Appインストールトークンを使用して組織のリクエストを行うことができます。

使用量はその組織に帰属して請求され、モデルポリシー、予算、および支出管理が引き続き適用されます。組織のオーナーは、AI使用量CSVレポートでアプリに起因する使用量を確認でき、アプリを一時停止またはアンインストールすることでアクセスを遮断できます。

## クラウドサンドボックス

### クラウドサンドボックス内のエージェントは、プライベートリソースにどのようにアクセスしますか？

クラウドセッションをTailscaleネットワークに接続します（現在[一般提供されています](https://blog.github.com/changelog/2026-12-15-new-ways-to-build-and-test-with-copilot-in-the-cloud/?utm_source=day-qa-blog-tailscale-changelog&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)）。リポジトリ設定で認証キーを`COPILOT_TAILSCALE_AUTH_KEY`という名前のAgentsシークレットとして追加するか、選択したリポジトリの組織レベルで追加します。次に、Tailscaleのアクセス権限（グラント）を使用して、プライベートパッケージレジストリやステージング環境など、エージェントセッションがアクセスできる範囲を制限します。

独自の手順、スキル、カスタムエージェントをすべてのサンドボックスに持ち込むには、ルートに`.copilot`ディレクトリを持つdotfilesリポジトリにそれらを保管します。その他のサンドボックス設定は、[github.com/copilot/customize](https://github.com/copilot/customize?utm_source=day-qa-blog-sandbox-settings&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)で調整できます。

### クラウドサンドボックスはcodespaceと同じですか？

クラウドサンドボックスは、GitHubが1つのGitHub Copilotセッションのために作成する、分離された短命なLinux環境です。GitHub Copilotはそこにリポジトリをクローンし、コマンドやテストを実行し、接続を切断した後も処理を継続するため、マシンのリソースを占有することなく複数のセッションを同時に実行できます。12月15日より、サンドボックス内でターミナルを開き、ファイルを閲覧し、ポートを転送して自分のデバイスから実行中のアプリを試すことができるようになりました。

codespaceは、ユーザーがセットアップして管理する開発環境です。セッションで独自のツールやセットアップが必要な場合は、Linuxマシンまたはcodespaceをカスタム環境として登録し、そこでセッションを実行できます。オプションを比較するには、[クラウドサンドボックスについて](https://docs.github.com/copilot/concepts/security-governance-and-network-settings/about-cloud-sandboxes?utm_source=day-qa-blog-cloud-sandbox-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)をお読みください。

## エンジニアリングリーダー向け

### チーム全体のAI支出を予測可能な状態に保つにはどうすればよいですか？

- [従量課金制の予算](https://docs.github.com/copilot/concepts/billing-and-usage/organizations-and-enterprises/budgets?utm_source=day-qa-blog-set-budget-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)を設定し、チームが上限に達したときの動作を決定します。
- [モデルポリシー](https://docs.github.com/copilot/how-tos/copilot-on-github/set-up-copilot/configure-access-to-ai-models?utm_source=day-qa-blog-model-policy-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)を使用して、ユーザー（およびGitHub Copilot Fusion）が使用できるモデルを選択します。
- コードレビューの最大レビューエフォートを設定します。Adaptiveレビューはその範囲内に収まります。
- [GitHub Copilot使用量メトリック](https://docs.github.com/copilot/concepts/copilot-usage-metrics/copilot-metrics?utm_source=day-qa-blog-metrics-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)で利用状況を追跡します。12月10日以降、コードレビューのアクティビティがクラウドエージェントのカウントに表示されなくなったため、2つの機能を直接比較できるようになりました。
- パブリックプレビュー中の[プログラムによるツール呼び出し](https://docs.github.com/copilot/concepts/prompting-and-context/programmatic-tool-calling?utm_source=day-qa-blog-programmatic-tool-call-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)をお試しください。モデルが1つの短いプログラムでツール呼び出しを連鎖させるため、予測可能なワークフローにおけるラウンドトリップの削減とトークン使用量の抑制につながります。GitHub Copilot CLIでは、`/settings programmaticToolCalling on`で有効にします。

### セキュリティチームの承認を得るにはどうすればよいですか？

コントロールについて説明します：

- [コンテンツ除外](https://docs.github.com/copilot/concepts/context/content-exclusion?utm_source=day-qa-blog-content-exclusion-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)により、指定したファイルがGitHub Copilotのコンテキストに含まれないようにします。
- モデルポリシーにより、組織内のユーザーが使用できるモデルを決定します。
- クラウドサンドボックスは分離された短命なものであり、クラウドで実行されるGitHub Copilotに対してすでに設定したポリシーに従います。
- Tailscaleのアクセス権限により、エージェントセッションがアクセスできる内部リソースが制限されます。
- サーバー間認証によりエージェントの使用量が組織に帰属し、オーナーはいつでもアプリを一時停止できます。
- コードレビューのシークレット保護AIスキャンにより、露出したシークレットがマージされる前にフラグが立てられます。

その後、名前付きオーナー、明確なスコープ、および停止方法を指定して、最初は読み取り専用のワークフローを1つ提案します。

## AIを最適に活用する方法

### AIがより多くの作業を行うようになるにつれて、コーディングの基礎を学ぶ必要はまだありますか？

はい。エージェントがより多くのコードをドラフトするようになりますが、何をリリースするかを決めるのは依然としてあなたです。エージェントが生成したコードを理解し、そのコードが安全であり、意図したとおりに機能するかどうかについて判断を下せる必要があります。これらのスキルを養うために、GitHub Copilotに変更の説明を求め、コードを記述する前にプランモードを使用してアプローチを確認してください。

[GitHub Copilot app for Beginners](https://awesome-copilot.github.com/learning-hub/app-for-beginners/?utm_source=day-qa-blog-awesome-beginner&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)から始め、GitHub Skillsのコースである[Idea to Merge with the Copilot App](https://github.com/skills/idea-to-merge-with-the-copilot-app?utm_source=day-qa-blog-skills-course&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)を受講してください。

## 開発を続けましょう

[GitHub Copilot Dayの録画を見る](https://www.youtube.com/watch?v=BGAVxG5_ybs)、そして自分のリポジトリで[3つのワークフロー](https://docs.github.com/copilot/tutorials/automate-workflows?utm_source=day-qa-blog-automation-tutorial-docs&utm_medium=blog&utm_campaign=github-copilot-day-during-post-event-dec-2026)を試してみましょう。_2026年12月31日まで、有料のGitHub Copilotプランでは、GitHub Copilot Fusionを使用したモデルコストが30%OFFになり、Adaptiveエフォートによる自動コードレビューが30%OFFになります（[適用条件あり](https://gh.io/ccr-holiday-promotion-2026)）。_

> [GitHub CopilotアプリでGitHub Copilot Fusionをお試しください。](<https://gh.io/TryFusion>)
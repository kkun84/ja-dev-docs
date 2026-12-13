---
title: "Copilot Fusion：コーディングエージェントの中で第1位、3分の1のコストで実現"
intro: "Copilot Fusionは、エージェント型コーディングタスクのすべてのターンにおいて、モデル、ワークフロー、および推論の労力を選択します。私たちがどのようにこれを構築し、Artificial Analysis Coding Agent Indexでどのように第1位を獲得したかをご紹介します。"
collection: "blog"
published: "2026-12-07T16:54:29.000Z"
author: "GitHub Staff"
category: "AI & ML"
---
1時間のコーディングタスクには、何百回ものモデル呼び出しが含まれることがあります。そのほとんどは、ファイルの読み込み、テストの実行、インポートの修正といったルーチンワークです。タスクの成功を左右するのは、そのうちのわずか数回です。すべての呼び出しを最も能力の高いモデルに送信すると、ルーチンワークに対して過剰なコストを払うことになります。逆に、すべての呼び出しを効率的なモデルに送信すると、難しいタスクで失敗する可能性があります。エンジニアリング上の課題は、決定にかかるコストが節約分を上回らないようにしながら、ターンごとにそれらを識別することです。

それは、GitHub Copilot Fusionが解決するように構築された問題です。独立したArtificial Analysis Coding Agent Indexにおいて、**Copilot Fusion Maxは、Claude Code（Claude Opus 5.5 (max)使用）と比較して、タスクあたりのコストが約3分の1となり、第1位を獲得しました**。Terminal-Bench 4.1では、Copilot Fusion Maxは71.2%の解決率を達成し、主要な最先端モデルであるOpus 5.5およびFable 5.2を5.4パーセントポイント上回りました。同時に、コストはFable 5.2より88%、Opus 5.5より57%削減されました。

Copilot Fusionは、リサーチプレビューである[Project HydraFusion](https://github.blog/ai-and-ml/github-copilot/project-hydrafusion-frontier-quality-via-multi-model-orchestration/)から発展し、現在ではすべてのCopilotプランで一般提供されています。ユーザーは、Effortレベル（Standard、High、Max）を選択します。Copilot Fusionはターンごとに、どのモデルを使用するか、それらがどのように連携するか、そしてそれぞれのモデルがどれほど深く思考すべきかを決定します。

どのレベルを選択すべきでしょうか？日常的な編集、質問、簡単な修正には、Fusion Standardを使用してください。ほとんどの機能開発やデバッグには、Fusion Highを使用してください。大規模なリファクタリング、移行、困難なターミナルタスクなど、コストよりも正確さが重要な長時間の多段階の作業には、Fusion Maxをとっておきます。どのレベルを選択しても、Copilot Fusionはターンごとに適応するため、簡単なステップは低コストのまま維持されます。

## ターンごとに1つのワークフロー

エージェント型コーディングでは、問題に対する最適な解決策に複数のモデルが関与する場合があります。プロンプトごとに単一のモデルを選択する代わりに、Copilot Fusionはプランを選択します。これには、ワークフローパターン、およびその中の各役割に対するモデルと推論の労力が含まれます。

- **Single（単一）:** 1つのモデルがターンを処理します。ほとんどのターンはこれで終了します。
- **Cascade（カスケード）:**効率的なモデルがタスクを試行し、読み取り専用の判定モデルがその結果を1から5の間でスコア付けします。3以上のスコアであればドラフトが承認されます。それより低い場合は、より強力なモデルに作業が送られて修正されます。
- **Critique（批評）:** 1つのモデルがドラフトを作成し、異なるモデルファミリーから最大3つの批評モデルがドラフトをレビューし、元のモデルが修正を行います。

役割ごとのモデルと推論の労力を数えると、数万通りの可能なプランが存在します。Effortレベルによって、その範囲が扱いやすくなります。各レベルはコストの重み付けと許可されたプランのセットであり、Fusion Standardでは少数の効率的なプランが許可され、Fusion Highは適切な中間地点となり、Fusion Maxでは最高推論労力の最強モデルを含む150以上のプランが開放されます。レベル内で、Copilot Fusionはターンの要件をスコア付けし、順序付けられた決定テーブルをたどってプランを選択します。

![Copilot Fusionにおいて、プロンプトがルーティングからオーケストレーションを経て、Single、Cascade、Critiqueのいずれかに流れる様子を示す図。最終的に結果で終了します。](https://blog.github.com/media/blog/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/diagram.png)

_図1. Copilot Fusionの仕組み：ルーティングによってターンに必要な要素がスコア付けされ、Effortレベルの決定テーブルにより、各役割のワークフロー、モデル、および推論の労力が選択されます。_

## モデルの切り替えには代償が伴う

プロバイダーは各モデルの処理済み会話をキャッシュし、キャッシュされた読み取りの課金は新規価格の約10分の1で行われます。長いセッションを別のモデルに移動させると、その履歴全体が再課金されます。

マルチモデルシステムにおける隠れたコストは、プロンプトキャッシュです。初期のテレメトリーによると、1つのモデルファミリーにおいて同一モデルを使用したターンのうち、フルキャッシュヒットで開始されたのはわずか約10回に1回であり、そのモデルが単独で動作している場合のほぼ10回に9回とは対照的でした。これは、作業が役割の間を移動するにつれて会話のプレフィックスが変化することが原因でした。そのため、キャッシュの安定性が設計上の制約となりました。

- **1つのルートモデルが会話を所有する。**判定モデルや批評モデルは作業を読み取り、フィードバックを返します。メインのコンテキストを引き継ぐことはありません。
- **デフォルトで維持する。**フォローアップのターンでは、Copilot Fusionは現在のルートモデルとワークフローの形状を維持する最も近いプランを優先します。オンライン実験では、デフォルトでルートを維持することにより、ルートモデルの変更がターンの52%から37%に削減されました。
- **コストに見合う場合のみ切り替える。**切り替えのコストは、履歴の長さと現在のモデルのキャッシュの温かさに比例して増加します。Copilot Fusionは、簡単な修正からクロスカッティングなリファクタリングへの移行など、タスクが本質的に変更された場合にのみ再ルーティングを行い、そうでない場合はそのままで留まります。

最後のメッセージだけでなく、会話全体に基づいてルーティングを行うことが違いを生みます。Copilot CLIでのオンラインルーティング実験では、ユーザーの最近のメッセージを使用してセッション中のタスクを再確認することにより、セッションごとに1回ルーティングを行う場合と比較して、7%高いコストでユーザーのチャーンが10.5%削減されました。

Artificial AnalysisインデックスにおけるCopilot Fusion Maxの95%のキャッシュヒット率は、モデル間で作業を移動させるにもかかわらず、トップ5のエージェントの中で最高水準と同等です。

## 本番環境向けに構築

ルーティングポリシーは、実際の作業において、大規模に耐えうるものでなければなりません。いくつかの選択により、Copilot Fusionの信頼性が保たれています。

- **ポリシーはデータである。**各Effortレベルの決定テーブルはバージョン管理されたファイルであり、起動時に既知の機能ディメンション、しきい値、パターン、およびモデルに対して検証されます。コードを変更することなくポリシーの変更をリリースおよびロールバックでき、すべてのルーティング決定にラベルが付けられるため、どのルールが発動したかを確認できます。
- **ヘルスを認識したプラン。**プランが発行される前に、そのプラン内のすべてのモデルについて、ユーザーのアクセス権、エンドポイントの可用性、エラー率や容量などのライブのヘルスシグナルがチェックされます。カスケードプランや批評プラン内のモデルに問題がある場合、リクエストは失敗するのではなく、タスクに必要な要件と各モデルの長所やコストを比較考量するファインチューニングされたランク付け機能によって選択された、正常な単一モデルにフォールバックします。
- **管理者による制御。**管理者はCopilot Fusionが使用できるモデルを決定し、すべてのプランはそのリストを尊重します。
- **観測可能なフォールバック。**スキップされたすべてのモデルとすべてのフォールバックがログに記録され、カウントされるため、ユーザーがそれに気付かない場合でも、パフォーマンスの低下を私たちが確認できるようになっています。

## Copilot Fusionの構築から学んだこと

それぞれの設計上の決定は、測定に基づいたものでした。異なるプランの下でのコーディングタスクにおける数万回のエージェントの実行に基づいて決定を行いました。各実行では、タスクが解決されたかどうかと、そのコストが記録されました。また、大規模なコストを理解するために、実際のCopilotトラフィックの再生も使用しました。どのEffortレベルも、品質とコストの両方において、従来のポリシーを改善する必要がありました。3つの教訓が際立っていました。

- **タスクが長期的かつ検証可能な場合、ワークフローが有利である。**長期の多段階のターミナルタスクにおいて、私たちが測定したコストと品質の最適構成はすべてマルチモデルワークフローでした。複数ターンの会話型タスクでは、最良の単一モデルを上回るワークフローはありませんでした。そのため、Copilot FusionはほとんどのターンをSingleとして実行し、確認によって結果が変わる作業のためにカスケードと批評をとっておきます。
- **ルールが不十分な場所で学習が最も役立つ。**学習済みプランナーは、ルールが弱すぎるモデルに送信したタスクに対して、手動で作成したルールよりも優れた成果を出しました。これにより、ルールを修正すべき場所と、次に学習が成果を上げる場所が明確になりました。
- **ユーザーが体験するものに最適化する。**オフラインでは強力に見えたある学習済みルーターは、その報酬が割り当ての効果を無視していたため、オンラインでのエンゲージメントが低下しました。すべての候補ポリシーは、実際のトラフィックで耐えうるものでなければなりません。

## 独立した数値

[Artificial Analysis](https://artificialanalysis.ai/agents/coding-agents?routers=true)は、各エージェントのパブリッククライアントを使用し、独自インフラストラクチャ上で完全なコーディングエージェント（モデルとハーネス）を評価しています。そのCoding Agent Index v2.1は、Terminal-Bench 4.1、FrontierCode-AA 2.0、およびSWE-Atlas-QnA-AAを均等に重み付けし、スコアの横にタスクあたりのコスト（リストAPI価格、キャッシュを含む）、トークン、および時間を報告しています。これはオーケストレーターにとって重要です。複数のモデルを呼び出すシステムでは、追加の出費によって品質を買うことが容易にできてしまうからです。

Copilot Fusion Maxは、スコア60で17エージェント中第1位にランクインしており、トップ5の中でタスクあたりのコストが最も低くなっています。

| エージェント | インデックス | タスクあたりのコスト | タスクあたりのトークン | タスクあたりの時間 |
| --- | --- | --- | --- | --- |
| GitHub Copilot Fusion Max | 60 | $4.13 | 7.7M | 30分 |
| Antigravity CLI, Gemini 4 Neon (xhigh) | 59 | $6.86 | 13.8M | 31分 |
| Claude Code, Claude Fable 5.2 (xhigh) | 58 | $15.47 | 9.8M | 53分 |
| Devin Fusion, Claude Opus 5.5 (max) + GPT-6 Luna (high) | 58 | $8.75 | 12.4M | 55分 |
| Claude Code, Claude Opus 5.5 (max) | 58 | $12.61 | 15.9M | 66分 |

_表1. Artificial Analysis Coding Agent Index v2.1における上位5つのエージェント。出典：Artificial Analysis、2026年12月4日。_

![Coding Agent Index対タスクあたりコスト。Copilot Fusion Maxは最高スコアのエージェントであり、パレート境界に位置しています。出典：Artificial Analysis、2026年12月4日。](https://blog.github.com/media/blog/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/AA.png)

_図2. Coding Agent Index対タスクあたりコスト。Copilot Fusion Maxは最高スコアのエージェントであり、パレート境界に位置しています。出典：Artificial Analysis、2026年12月4日。_

Claude Code（Claude Opus 5.5 (max)使用）と比較して、Copilot Fusion Maxはタスクあたりのコストが67%削減され、トークン使用量は約半分であり、半分未満の時間で完了します。その強みは、ターミナル作業、つまり設計がターゲットとしている長期的、多段階、かつ検証可能なタスクから生まれています。

公式のTerminal-Bench 4.1リーダーボードでは、総評価コストが$4.7kおよび$16.5kであるのに対し、$2.0kのコストで71.2%を記録し、Claude Code（Claude Opus 5.5 (max)またはClaude Fable 5.2 (max)使用）を5.4ポイント上回って第1位にランクインしています。

![公式のTerminal-Bench 4.1リーダーボード、解決率による上位10エージェント（総トークン数および評価コストを含む）。出典：tbench.ai、2026年12月4日。](https://blog.github.com/media/blog/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/TerminalBench.png)

この効率性は本番環境にも引き継がれます。

> "GitHub Copilot Fusion Standardは、タスクに適したモデルを自動的に選択することでAT&T全体のトークン効率を向上させ、不要な支出を削減しつつ、より価値の高い作業のための容量を確保しています。"
>
> –ハリ・ポクレ（Hari Pokhrel）、プリンシパルソフトウェアエンジニア、AT&T

## Copilot Fusionを試す

[Copilotクライアント](https://docs.github.com/copilot/concepts/models/copilot-fusion#policies-and-availability)をアップデートし、モデルピッカーで**Copilot Fusion**を選択し、Effortレベルを選択します。最も困難なタスクには、**Fusion Max**をお試しください。

Copilot Fusionが使用する各モデルに対して、そのモデルの標準レートに基づいて料金が請求されます。2026年12月31日まで、有料のCopilotプランではこれらのモデルコストが30%オフになります。

管理者はCopilot Fusionが使用できるモデルを制御でき、デフォルトに設定することもできます。詳細は[Copilot Fusionドキュメント](https://docs.github.com/copilot/concepts/models/copilot-fusion)を参照してください。

[GitHub Communityのディスカッション](https://github.com/orgs/community/discussions/211017)でCopilot Fusionに関するあなたの体験を共有してください。

_Artificial Analysisの結果は、2026年12月4日時点のGitHub Copilot CLI上のCopilot Fusion Maxで評価されたCoding Agent Index v2.1を反映しています。Terminal-Bench 4.1の結果は、2026年12月4日時点のtbench.aiリーダーボードを反映しています。コストはリストAPI価格を使用しており、プロモーション割引やサブスクリプションプランは除外されています。オンライン実験の結果は、GitHub Copilotでの制御された実験に基づいています。結果、モデル、および製品の動作は、Copilot Fusionの改善を続けるにつれて変更される可能性があります。_

## 謝辞

独立した評価を行っていただいたArtificial Analysis、オープンなリーダーボードを維持していただいているTerminal-Benchのチーム、そしてCopilot Fusionをリサーチプレビューから一般提供へと導いたGitHubおよびMicrosoft全体のリサーチ担当者、エンジニア、プロダクトマネージャー、デザイナーに感謝いたします。

## チームの紹介

<img src="https://blog.github.com/wp-content/uploads/2026/09/2555061.jpeg" alt="photo of Aashna Garg" width="150" height="150"> [Aashna Garg](https://github.com/aashna)、Code AIプリンシパル応用科学者

<img src="https://blog.github.com/wp-content/uploads/2026/09/23369389.jpeg" alt="photo of Shengyu Fu" width="150" height="150"> [Shengyu Fu](https://github.com/shengyfu)、Code AIパートナー応用科学マネージャー

<img src="https://blog.github.com/wp-content/uploads/2026/09/21318528.jpeg" alt="photo of Carlos Castro" width="150" height="150"> [Carlos Castro](https://github.com/carlosscastro)、GitHub Copilotパートナーアーキテクト

<img src="https://blog.github.com/wp-content/uploads/2026/09/42297087.jpeg" alt="photo of Siddharth Singha Roy" width="150" height="150"> [Siddharth Singha Roy](https://github.com/sid200026)、Code AIリサーチサイエンティストII

<img src="https://blog.github.com/wp-content/uploads/2026/09/4208418.jpeg" alt="photo of Andy Salerno" width="150" height="150"> [Andy Salerno](https://github.com/andysalerno)、GitHub Copilotプリンシパルソフトウェアエンジニア
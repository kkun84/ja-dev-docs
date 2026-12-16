---
title: "GitHub Copilot Fusionがコーディングエージェントのタスクでエネルギーを節約できる仕組み"
intro: "MicrosoftのAI for Good Labと共同で行った新しい分析によると、Copilot FusionはTerminal-Bench 4.1において、次点のモデルと比較して試行あたり推定41%少ないエネルギーを使用しました。"
collection: "blog"
published: "2026-12-15T16:00:00.000Z"
author: "Paull Young, Felipe Oviedo"
category: "AI & ML"
subcategory: "GitHub Copilot"
---
MicrosoftのAI for Good Labと共同で行った新しい分析によると、Copilot FusionはTerminal-Bench 4.1において、次点のモデルと比較して試行あたり推定41%少ないエネルギーを使用しました。今回の調査結果とその測定方法について説明します。

[<u>Artificial AnalysisおよびTerminal-Bench 4.1</u>](https://blog.github.com/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/)で最近公開されたベンチマーク<u> </u>が示すように、GitHub Copilot Fusionはより低コストでフロンティアレベルのコーディング性能を発揮します。[<sup>&#91;1&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref1)[<sup>&#91;5&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref5)新たな分析によると、この同じ効率性により、優れたコーディング性能を維持しながら、作業の完了に必要なエネルギーも削減できることが示唆されています。

この分析では、Terminal 4.1ベンチマークのタスクを完了するために使用されたエネルギーを推計しており、大規模言語モデルのエネルギー需要に関するMicrosoftのAI for Good Labによる以前の査読済み研究を基にしています。[<sup>&#91;3&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref3)その結果、Copilot Fusion Maxは、調査時点での次点であるClaude Codeを使用したOpus 5.5 Maxと比較して、試行あたりの<strong>コストが58%削減</strong>され、推計<strong>エネルギー消費量も41%削減</strong>されることがわかりました。

## Copilot Fusionの仕組み

長いコーディングセッション内のすべてのタスクで同じモデルを選択する代わりに、[<u>Copilot Fusion</u>](https://docs.github.com/en/copilot/concepts/models/copilot-fusion)は呼び出すモデルとそのタイミングを決定し、オーケストレーションします。1つのモデルでタスク全体を処理できる場合もあります。また、2番目のモデルに作業を検証してもらうことが有効な場合もあります。

たとえば、カスケードと呼ばれるパターンでは、効率的なモデルがドラフトの解決策を作成します。2番目のモデルがそのドラフトをチェックし、採用するか、より強力なモデルに再試行を依頼するかを決定します[<sup>&#91;4&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref4)。そのレビューにもエネルギーが必要になります。これらの選択による影響を総合的に確認するため、Copilot Fusion MaxがTerminal-Bench 4.1で使用したすべてのモデルの処理をカウントしました。

## 結果:推定エネルギーの削減と最高のパフォーマンス

Terminal-Bench 4.1では、自動化されたタスク固有のテストを使用して、エージェントがコーディングやその他の計算タスクを正常に完了したかどうかを判定します。各コーディングエージェントの構成は、同じ66のタスクのそれぞれで5回ずつ評価され、合計330回の試行が行われました。報告されているコストと推定エネルギー消費量は、不成功に終わったものも含め、すべての試行の平均値です[<sup>&#91;1&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref1)。

図1に示すように、Copilot Fusion Maxは<strong>235回の試行に成功し（71.2%）</strong>、試行あたり平均6.02ドル、推計471ワット時（Wh）を消費しました。分析時点での次点であるClaude CodeとOpus 5.5 Maxの組み合わせは、<strong>217回の試行に成功し（65.8%）</strong>、14.30ドルを費やしました。また、同等のパフォーマンスを持つオープンソースモデルへの一致に基づく推計では、試行あたり800 Whでした。

開発者はこのメリットを重視しています。[<u>Yale Program on Climate Change Communicationと共同で実施した調査</u>](https://github.blog/news-insights/research/developers-want-more-efficient-software-heres-what-over-1000-github-users-told-us-they-need/)では、1,000名を超えるGitHubユーザーの80%が、コードをよりエネルギー効率の高いものにするツールに関心を示しました[<sup>&#91;2&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref2)。また、企業全体でAIの導入が進むにつれて、コーディングエージェントのエネルギーおよびリソース使用量の最適化はますます重要なトピックになっています[<sup>&#91;10&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref10)。

![Terminal-Bench 4.1での試行あたりのコストと推定エネルギー: Copilot Fusion Maxはコストが6.02ドルで推定471 Whを使用するのに対し、次点は14.30ドル、800 Whです。解決率はそれぞれ71.2%と65.8%です。](https://blog.github.com/media/blog/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/cost-and-energy-per-attempt.png)

*<strong>図1.</strong> Copilot Fusion Maxは成功した試行回数が18回多くなりました。次点を800 Whと仮定した場合、試行あたりのエネルギー削減率は36%から46%と推計されます。エネルギーはテレメトリーから直接測定されたものではなくトークン使用量に基づいて推計されたものであり、エラーバーは代表的なモデルデプロイメント全体の四分位範囲（Q1-Q3）に対応しています。*

これらのエネルギー結果は、個々の開発者のエネルギー使用量をテレメトリで測定したものではなく、ベンチマークタスクをモデル化した推定値です。チームは、トレーニング済みウェイトが公開されているオープンウェイトモデルを選択することがよくあります。そのグループで最も高いスコアを獲得したのは、Claude Code with Kimi K3.1 Proでした。330回の試行中197回に成功し（59.7%）、1回あたり3.29ドル、推定258 Whを消費しました。

Copilot Fusion Maxは<strong>成功した試行回数が38回多く</strong>、11.5パーセンテージポイントの向上となりました。その向上は、試行あたりのコストと推計エネルギー使用量の増加を伴うものでした。図2にそのトレードオフを示します。

![Copilot Fusion Max、次点モデル、および最高のオープンウェイトモデルにおける、試行あたりのコストと推定エネルギーに対する解決率の比較。Fusion Maxは最高値の解決率71.2%を示しており、次点よりもコストと推定エネルギーが低い一方、オープンウェイトモデルよりはコストと推定エネルギーが高くなっています。](https://blog.github.com/media/blog/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/resolution-rate-versus-cost-and-energy.png)

*<strong>図2.</strong>プロットが高いほど、成功した試行の割合が大きいことを意味します。左側にあるプロットほど、パネルAではコストが低いか、パネルBでは推計電力が少なくなっています。スコアの差は四捨五入して12パーセンテージポイントになります。エネルギーはテレメトリーから直接測定されたものではなくトークン使用量に基づいて推計されたものであり、水平方向のエラーバーは代表的なモデルデプロイメント全体の四分位範囲（Q1-Q3）に対応しています。垂直方向のバーは、解決率の95%信頼区間です。*

## エネルギー削減の要因

請求額が低いだけでは、どれだけの電力が使用されたかはわかりません。トークン数だけでも同様です。Copilot Fusion Maxは、すべての呼び出しを通じて、次点（Claude Codeを使用したOpus 5.5 Max）と比較して、試行あたりの<strong>トークン使用量が56%少なくなりました</strong>。それでも、出力トークンの生成数はわずか<strong>3%少ない</strong>だけで、ほぼ同等の量を記述しました。

その差の大部分は、新規およびキャッシュされた入力トークンの両方において、エージェントが読み取ったテキストにありました。エージェントがバグの修正作業を行っている間、コンテキスト内に保持し続けるファイルを考えてみてください。モデルがそのファイルを初めて読み込むとき、サーバーはその入力をゼロから処理します。その後の呼び出しでは、サーバーは保存された作業を再利用できます。それらのキャッシュされたトークンのカウントは依然として行われますが、処理に必要なエネルギーは一般に大幅に少なくなります。

| <strong>試行あたりの平均</strong> | <strong>Copilot Fusion Max</strong> | <strong>次点モデル</strong> | <strong>最高のオープンウェイトモデル</strong> |
| --- | --- | --- | --- |
| 新規入力トークン | 557,075 | 744,202 | 323,587 |
| キャッシュされた入力トークン | 9,852,386 | 23,332,368 | 9,180,807 |
| 出力トークン | 261,396 | 269,135 | 80,956 |
| 合計トークン | 10,670,857 | 24,345,704 | 9,585,350 |

カウントには、試行内のすべての呼び出しが含まれます。

最高のオープンウェイトモデルは試行あたり約81,000トークンを書き込みましたが、これはCopilot Fusion Maxの3分の1未満です。トークンの生成には読み取りよりも多くのエネルギーが必要であるため、出力が短いことは、パフォーマンスの大幅な低下と引き換えにそのモデルのエネルギー使用量を抑えられた理由の説明になります。

次点との比較において、より大きな違いは<strong>どのモデルが作業を行ったか</strong>でした。37,447件のリクエストにわたり、低コストモデルがCopilot Fusion Maxの出力の約3分の2を記述し、エネルギーフットプリントを大幅に削減しました。

すべてのトークンが次点と同じエネルギーコストを消費していた場合、Copilot Fusion Maxはどれだけの電力を使用していたかを検証しました。その比較では、<strong>推計される節減分の約3分の2</strong>は、Copilot Fusionのモデルの組み合わせによるものでした。残りの部分は、エージェントが読み取り、再利用し、記述したトークン数の違いによるものです。計算の詳細については、方法論で解説しています。

同様に、別のArtificial Analysis Coding Agent Indexにおいても、Copilot Fusion MaxはClaude Code with Opus 5.5 Maxの約半分のトークンしか使用せず、タスクあたりの所要時間も約40%短縮されました[<sup>&#91;5&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref5)。

## 自身のタスクでCopilot Fusionを試す

チームが繰り返すタスクで試してください。変更がテストを通過する頻度、必要なレビューの量、および各試行のコストを追跡します。消費電力を減らすことは、排出量の削減にもつながります。カーボンベネフィットは、作業の実行場所とタイミング、および電力の生成方法によって異なります。

> モデルピッカーで[<u>Copilot Fusion</u>](https://docs.github.com/en/copilot/concepts/models/copilot-fusion)を選択します。日常的なコーディングにはFusion <em>Standard</em>、より困難な変更にはFusion <em>High</em>、より深い推論が必要なタスクにはFusion <em>Max</em>をお試しください。管理者はアクセス権とデフォルトを管理できます[<sup>&#91;4&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref4)。

## 手法

大規模言語モデルへの同じリクエストでも、処理に必要な電力量は大きく異なる場合があります。並行処理が高い場合、サーバーを実行するエネルギーコストがより多くのリクエストで共有されます。より速いレスポンスを提供するために、オペレーターは一度に処理するリクエストを減らす場合があります。チップ、ソフトウェア、会話の長さ、および冷却要件も結果に影響します。ML.ENERGY Benchmarkは、サービングの選択がモデルやタスク全体での推論エネルギーにどのように影響するかを文書化しています[<sup>&#91;9&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref9)。

1つのタスクで複数のモデルを呼び出すことができるエージェント向けに、以前に発表した<em>Joule</em>の研究からLLMのエネルギー推定方法を適合させました[<sup>&#91;3&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref3)。一般的なサービング条件のもとで<del> </del>モデルを実行するために使用される電力を推定します。実際のデプロイは異なる場合がありますが、私たちの推定は本番環境のデプロイにおける妥当かつ幅広い変動範囲を捉えています。

### 各試行での作業のカウント

Copilot Fusion Maxについては、コンテキストを要約する呼び出しを含め、モデルごとの使用状況ログを使用しました。その他のエントリについては、Terminal-Bench 4.1の公開されたトータル・トークン数を使用しました。要約呼び出しのカバレッジは、ログによって異なる場合があります[<sup>&#91;1&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref1)。

各モデルmについて、平均的な試行における出力トークン（O）、新規入力トークン（F）、およびキャッシュされた入力トークン（C）をカウントし、次の式に従ってエネルギーを計算しました。

![E_attempt = PUE times the sum over models m of k_m times (O_m + rF_m + r times sC_m).](https://blog.github.com/media/blog/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/energy-equation.png)

出力トークンの重みは1です。新規の入力トークンの重みは<em>r</em>です。キャッシュされた入力トークンは新規入力トークンのエネルギーの割合<em>s</em>を使用するため、その重みは<em>r × s</em>になります。レート<em>k<sub>m</sub></em>は、施設のオーバーヘッドを考慮する前の、そのモデルにおける出力換算トークンあたりの推定Whです。各モデル間で合計し、電力使用効率（PUE）を適用してデータ<u> </u>センターと冷却のオーバーヘッドを考慮します。

### オープンウェイトモデルによるキャリブレーション

NVIDIA Blackwell B300 GPUでのSemiAnalysis InferenceXコーディングエージェントトレース[<sup>&#91;6&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref6)を使用しました。これは、現実的なエージェントワークロードにおけるさまざまなモデルとハードウェアの組み合わせのスループットとトークンあたりのエネルギーを測定します。ユーザーあたり毎秒60 P90デコードトークンに近い実行を選択し、必要に応じて隣接する実行の間で補間を行いました。これは、ターゲットにおいて、各ユーザーに対して少なくとも90%のリクエストが毎秒60トークン以上をストリーミングすることを意味します[<sup>&#91;6&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref6)。これは、エージェントおよび推論ワークロードでよく使用される、比較的低い並行性と高速サービングです。

| <strong>ベンチマークまたはルーティングログのモデル</strong> | <strong>オープンウェイトエネルギーリファレンス</strong> |
| --- | --- |
| Claude Sonnet 5および5.5 | GLM-5.2 |
| Claude Opus 4.8 | DeepSeek V4 Pro |
| Claude Opus 5.5、GPT-6 Sol、およびGPT-6.1 Sol | Kimi K3.1 Pro |
| GPT-6 Astra | Kimi K3.1 Pro（パフォーマンス/サイズ用に外挿） |

### 相対トークンウェイトと施設オーバーヘッド

相対トークンウェイトを推定するために、大規模な本番環境デプロイからの測定値を使用しました。たとえば、私たちのキャリブレーションでは、あるデプロイでは追加の出力トークンのエネルギーを新規入力トークンの約25倍、別のデプロイでは32倍として割り当てています。入力範囲の下限は、分解されたプリフィルや入力トークンのその他の最適化された処理などの最適化を捉えています。ポイント推定では、平均トークンウェイトと中央値PUE（データセンターの総電力÷ IT機器の電力）を使用します。キャッシュされた入力と新規入力の比率（<em>s</em>）は、入力トークンキャッシュに起因する報告されたレイテンシ削減に基づいて推定されており、エネルギー使用量の保守的な上限値とみなしています。

| <strong>パラメータ</strong> | <strong>第5パーセンタイル</strong> | <strong>中央値</strong> | <strong>第95パーセンタイル</strong> | <strong>ポイント値</strong> |
| --- | --- | --- | --- | --- |
| 新規入力/出力（<em>r)</em> | 0.65% | 3.63% | 4.00% | 3.10% |
| キャッシュ/新規入力（<em>s</em>） | 1.00% | 6.47% | 10.00% | 6.09% |
| キャッシュ入力/出力（<em>rs</em>） | 0.016% | 0.183% | 0.380% | 0.189% |
| PUE <u>（業界全体の範囲）</u>[<sup><u>&#91;3&#93;</u></sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref3) | 1.05 | 1.30 | 1.60 | 1.30 |

10,000回のモンテカルロシミュレーションにおいて、パラメータ<em>r</em>および<em>s</em>をスケーリングされたベータ分布から独立して抽出し、キャッシュウェイトを掛け、対数正規分布からPUEをサンプリングしました。各抽出では、モデル間で同じ値を使用しました。Copilot Fusion Maxの四分位範囲は、試行あたり428〜516 Whでした。次点を試行あたり800 Whに固定すると、推定削減範囲は36%から46%になります。この範囲は、相対的なトークンのエネルギー寄与とデータセンターのオーバーヘッドにおける不確実性を反映しています。ハードウェアとモデルの仕様、およびサービングの並行性により、結果がこれらの近似範囲外になる可能性があります。これは本番サービングにおけるエネルギー使用量の推定であり、いかなるモデルプロバイダーやクライアントにおける正確な測定値ではありません。

InferenceXは、測定されたスループットとプロビジョニングされた電力予算を組み合わせます。この測定値、および各モデルについてInferenceXが報告した提供トークン数と電力使用量を使用して、オープンウェイトモデルの<em>k<sub>m</sub></em>を定義します。クローズドモデルについては、ベンチマークパフォーマンス、リリース日、基準スループット、サイズ推計を使用してオープンウェイトの対応モデルを選択し、クローズドモデルのエネルギーフットプリントを補間します。CLEERは関連するマッチングアプローチについて説明しています。Artificial AnalysisとLLM Statsはパブリックな比較を提供しています。[<sup>&#91;7&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref7)[<sup>&#91;8&#93;</sup>](https://blog.github.com/ai-and-ml/github-copilot/how-github-copilot-fusion-can-save-energy-on-coding-agent-tasks/#ref8)レートの算出にはKimi K3.1 Proの独自のベンチマークを使用しました。その他のマッチングはモデリングの前提条件です。上記の表は、エネルギー補間に使用された参照モデルを示しています。

## 参考文献

1. <span id="ref1"></span>Terminal-Bench 4.1。[<u>リーダーボード</u>](https://www.tbench.ai/)、2026年11月19日のスナップショット。Harborは、[<u>Copilot Fusion Max</u>](https://hub.harborframework.com/datasets/terminal-bench/terminal-bench/5/leaderboards/4-1-0/rows/9ab09ca7-525a-4724-8d34-ba3510f13591?group=job,model)、[<u>Claude Code with Opus 5.5 Max</u>](https://hub.harborframework.com/datasets/terminal-bench/terminal-bench/5/leaderboards/4-1-0/rows/24f711aa-b0cc-4f09-8627-b5f70a27b73b?group=job,model)、および[<u>Claude Code with Kimi K3.1 Pro</u>](https://hub.harborframework.com/datasets/terminal-bench/terminal-bench/5/leaderboards/4-1-0/rows/15509703-7b48-4d53-be5d-4974ee61ad14?group=job,model)の個別の実行結果を公開しています。Copilot Fusion Maxのトークン内訳は、GitHubのモデルごとのログから取得されています。

2. <span id="ref2"></span>GitHubおよびYale Program on Climate Change Communication。[<u>エネルギー効率の高いソフトウェアに関する1,039名のGitHubユーザーを対象にした調査</u>](https://github.blog/news-insights/research/developers-want-more-efficient-software-heres-what-over-1000-github-users-told-us-they-need/)。

3. <span id="ref3"></span>Oviedo et al.[<u>Energy use of AI inference, efficiency pathways, and test-time scaling</u>](https://doi.org/10.1016/j.joule.2026.102430)。Joule（2026年）。

4. <span id="ref4"></span>GitHub Docs。[<u>GitHub Copilot Fusionについて</u>](https://docs.github.com/en/copilot/concepts/models/copilot-fusion)。

5. <span id="ref5"></span>Artificial Analysis。[<u>Copilot Fusion in the Coding Agent Index v2.0</u>](https://artificialanalysis.ai/articles/github-copilot-fusion-orchestrates-anthropic-and-openai-models-to-balance-performance-and-cost)。GitHubは、[<u>Copilot Fusionリリース発表</u>](https://github.blog/changelog/2026-10-28-route-and-orchestrate-models-with-github-copilot-fusion/)の中でタイミングの比較を報告しています。

6. <span id="ref6"></span>SemiAnalysis。[<u>InferenceXの</u><u>手法</u>](https://inferencex.semianalysis.com/about)および[<u>P90インタラクティビティの定義</u>](https://inferencex.semianalysis.com/glossary/p90-interactivity)。2026年12月1日時点のB300データ。

7. <span id="ref7"></span>Sustainable AI Group。[<u>CLEERテクニカルレポート</u>](https://reports.sustainableaigroup.com/CLEER-Tech-Report/)、セクション5〜6。

8. <span id="ref8"></span>Artificial Analysis。[<u>モデルパフォーマンス</u>](https://artificialanalysis.ai/leaderboards/models)および[<u>プロバイダースループット</u>](https://artificialanalysis.ai/leaderboards/providers)。LLM Stats。[<u>モデル比較</u>](https://llm-stats.com/models/compare)および[<u>GLM-5.2とKimi K3.1 Pro</u>](https://llm-stats.com/models/compare/glm-5.2-vs-kimi-k3.1-pro)。

9. <span id="ref9"></span>Jae-Won Chung et al.[<u>The </u><u>ML.ENERGY</u><u> Benchmark: Toward Automated Inference Energy Measurement and Optimization</u>](https://proceedings.neurips.cc/paper_files/paper/2025/hash/9dc510e3d7b0b3b2a58ffed7a3ad6b0f-Abstract-Datasets_and_Benchmarks_Track.html)。NeurIPS（2025年）。[<u>ML.ENERGYリーダーボード</u>](https://ml.energy/leaderboard/)。

10. <span id="ref10"></span>Watershed。[<u>Estimating GHG Emissions from AI Use: Framework for Corporate-Level Measurement</u>](https://cdn.sanity.io/files/3ogo9b9g/production/2623a182a6099bf3ddb05cd17f4d23b653111a31.pdf)。2026年10月の更新。
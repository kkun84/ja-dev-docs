---
title: "GitHub Copilotをより効果的に活用するためのEvalの使用方法"
intro: "このステップバイステップガイドは、毎日使用するスキルを作成および改善するのに役立ちます。"
collection: "blog"
published: "2026-12-16T17:31:44.000Z"
author: "Ronnie Geraghty, Kay Venkatrajan"
category: "AI & ML"
subcategory: "GitHub Copilot"
---
GitHub Copilotに定期的なタスクを処理してもらうためにスキルを使用します。しかし、異なる入力や異なるモデルを使用した場合に、スキルが本当に仕事のあらゆる部分を正しくこなしているかどうかを、どうすれば確認できるでしょうか？Eval（評価）はそれをチェックします。タスクを実行し、その結果を期待される結果と比較します。

このチュートリアルでは、自分の作業からタスクを選ぶか、またはサンプルを使用して、良好な結果がどのようなものかを定義します。[GitHub Copilot Evals](https://aka.ms/evals/from-blog)を使用して、それらの期待値をEvalに変換します。次にスキルを作成し、Evalを実行して修正が必要な箇所を確認し、GitHub Copilot Evalsを活用してそれを修正します。また、スキルが異なるモデルでどのようにパフォーマンスを発揮するかを比較し、どのモデルが最適であるかを確認します。

GitHub Copilot Evalsを使用すると、Copilotとチャットすることで、Evalの作成、実行、レビューを行うことができます。GitHub Copilot Evals Canvasは、Evalの下書きと保存、実行、結果の確認といった同じ作業を行うためのもう一つの方法を提供します。

> [!ASIDE]すでに使用しているスキルの評価このガイドを使用して、既存のスキルを評価します。毎日使用している場合でも、スキルが行う作業（または少なくとも自分が行うと考えている作業）、良好な結果がどのようなものか、および成功基準を書き留める価値があります。これらは、そのスキルが実際にそれらのすべてを網羅し、一貫して実行しているかどうかを示すEvalになります。

## 始める前に

- **ツールのインストール:** VS Code拡張機能、VS Code Agents、Visual Studio、GitHub Copilotアプリ、またはCopilot CLI用の[GitHub Copilot Evals入門ガイド](https://aka.ms/evals/getting-started/from-blog)に従ってください。そのページで自分のツールを選択してください。
- **プロジェクトを開く:**ローカルのプロジェクトフォルダを開き、信頼します。スキルとEvalはそこに保存します。
  - 既存のスキルを評価する場合は、そのファイルがあるプロジェクトフォルダを開きます。スキルがCopilotの設定にのみインストールされている場合は、そのフォルダをプロジェクトにコピーできます。
  - GitHub Copilotアプリの場合のみ:単体のチャットではなく、そのフォルダにアタッチされたセッションを開始してください。Canvasからプロジェクトフォルダの選択を求められた場合は、同じフォルダを選択してください。チャットが別のフォルダにアタッチされている場合は、正しいフォルダで新しいセッションを開始してください。
- **コストの把握:** Evalを実行すると、Copilot AIクレジットが消費されます。要約が明確かどうかなど、結果の判定をAIモデルに依頼するグレーダー（採点ツール）も同様です。デフォルトでは、承認なしには何も実行されないため、ツール、権限、コストを事前に確認できます。

## 1. タスクの定義

### 定期的なタスクを選ぶ

週報の作成、会議のメモをアクションアイテムにまとめる、pull requestの説明文のレビューなど、定期的に行っているタスク、特に指示を繰り返したり修正を行ったりするタスクについて考えます。すでに頭の中にあるタスクを使用するか、過去のセッションからタスクを見つけるようCopilotに依頼するか、すでにお使いのスキルで処理されているタスクを選択します。

Copilotに過去のセッションからタスクを見つけてもらいたい場合は、次のように尋ねます。

```text
Look through my recent Copilot sessions. Which tasks do I ask for most
often, and what do I keep repeating or correcting each time? Suggest two or
three and show me the sessions each one is based on.
```

自分で結果を判断できる仕事を1つ選びます。使用したいタスクがCopilotに見つからない場合は、自分で選択するか、以下の会議メモのサンプルを使用してください。

### 仕事内容と成功基準を書き留める

何も作成する前に、その仕事がどのようなもので、良好な結果とはどのようなものかを明確にします。Copilotにこれを下書きしてもらうことができます。

Copilotが作業するための実際の例を与えます。通常使用しているプロンプト、またはスキルの名前を貼り付け、結果を修正しなければならなかった例を含む2つまたは3つの実際の入力を提供します。Copilotが過去のセッションからタスクを見つけた場合は、それらを使用できます。

**Copilotに尋ね、** 1行目にタスクを入力します。

```text
<fill in with your chosen task>

For this task, write a job description based on the examples I've shared or
how I've done it before. Include:

- Job to be done: when I need it, what Copilot should do, and why it
  helps me
- What I'll provide: the inputs, files, or context it needs
- What I want back: the result
- Success criteria: what the result must include, get right, and avoid, and
  what's only nice to have
- Missing or unclear information: what to do instead of guessing

Also pick two or three real inputs from those examples or my past sessions,
including one where I had to correct the result.
```

Copilotが作成した仕事内容の記述を読み、間違っている箇所を修正します。良好な結果がどのようなものであるかはあなたが知っています。結果を見て合格かどうかを判断できる程度に、各基準を具体的にします。たとえば、「5箇条書き以内に収まる」は、「簡潔にする」をチェックするための明確な方法を提供します。既存のスキルの場合は、結果に何が必要かということから始めます。基準がスキルの指示を繰り返しているだけの場合、スキルが省略している見落としが発生する可能性があります。

<details>
<summary><strong>例:会議のメモをアクションアイテムに変換するスキル</strong></summary>

この例をタスクとして使用する場合は、上記のプロンプトの代わりにチャットに貼り付け、最近の1つまたは2つの会議のメモを一緒に渡します。手元にメモがない場合は、短い会議のサンプルメモを2つ作成するようCopilotに依頼できます。

```text
The task I picked: Turn meeting notes into action items. Keep this job
description for the next steps. Don't do the task or build anything yet.

- Job to be done: After a meeting, turn my notes into a list of action items
  so nothing gets dropped.
- What I'll provide: My raw meeting notes.
- What I want back: A bulleted list of action items.
- Success criteria:
  - Lists every task someone agreed to do.
  - Gives each item an owner, and a due date when the notes mention one.
  - Leaves out discussion that isn't a task.
  - Nice to have: groups items by owner.
- Missing or unclear information: If a task has no owner, mark it "Owner
  needed" instead of guessing.

Also suggest two or three test inputs, including notes where one task
has no owner.
```

ここから、Copilotは計画会議のメモや、1つのタスクに担当者が割り当てられていないメモの使用を提案する場合があります。グレーダーは「すべてのアクションアイテムに担当者が記載されているか、担当者が必要である旨が記載されていること」となります。

</details>

## 2. Evalの作成

### CopilotでEvalを作成する

GitHub Copilot EvalsのEvalはスキルをテストするため、指定するスキルが必要です。そのため、名前と簡単な説明のみが含まれる空のスキル（`SKILL.md`）から始めます。次にEvalを作成し、スキルの指示を書く前に、スキルが何を正しく行う必要があるかを把握します。

新しいスキルを始める場合は、**同じチャットでCopilotに次のように尋ねます。**

```text
Create an empty skill with the right name for this task. Don't add any
instructions yet.
```

次に、**同じチャットでCopilotに次のように尋ねます。**

```text
Use GitHub Copilot Evals to create an eval for a skill that handles this
task, based on the job description we wrote.
```

すでにお使いのスキルを選択した場合は、**代わりにCopilotに次のように尋ねます。**

```text
Use GitHub Copilot Evals to create an eval for my skill, based on the job
description we wrote.
```

Copilotは通常、いくつかのテストケースを提案し、Evalでどれをカバーすべきかを尋ねてきます。実際の作業に一致するものを選択します。その後、CopilotがEvalを作成し、プロジェクトに保存します。これは主に2つの部分で構成されています。

- **刺激（Stimuli）:**テストケース。各刺激は、サンプルの入力とリクエストのペアです。
- **グレーダー:**結果が基準を満たしているかどうかを判断するために、各刺激の下にリストされたルール。

### 実行する前にEvalをレビューする

刺激やグレーダーを含め、Copilotが作成したEvalをレビューします。確信が持てない点についてはCopilotに説明を求め、基準に合わない点があれば変更を依頼します。次の点を確認してください。

- テストケースが実際の作業に似ていること。
- 必須の要件が抜けている場合に、グレーダーが不合格になること。
- 言い回しが異なっていたり、入力から余分な詳細が含まれていたりしても、正しい答えが引き続き合格になること。
- グレーダーが、Copilotがあなたのスキルを使用したかどうかを記録していること。通常の作業で行うように、Copilotが自分でそれを選択する必要があるため、テストリクエストからスキルの名前を除外してください。

空のスキルから始めた場合は、**Copilotに次のように尋ねることができます。**

```text
Run the eval now.
```

これにより、Copilotがすでに自分で処理できることと、スキルで何をサポートする必要があるかが示されます。

## 3. Evalに合格するためのスキルの構築

スキルとEvalが用意できました。空のスキルから始める場合は、**Copilotに次のように尋ねます。**

```text
Now write the skill and run the eval.
```

すでにお使いのスキルを選択した場合は、**代わりにCopilotに次のように尋ねます。**

```text
Run the eval on my skill.
```

### 結果の確認

CopilotがEvalを1回実行し、結果を表示します。結果はCanvasで確認できます。開いていない場合は、Canvasを開くようCopilotに依頼してください。チャットで結果の内容を確認してもらうこともできます。

モデルが各テストケースに回答したことを確認し、グレーダーと並行してその回答を読みます。合格したグレーダーでも、不十分な回答を見落とすことがあります。

### 失敗した箇所の修正

グレーダーが不合格になった場合や、Evalを実行できなかった場合は、変更を加える前に理由を突き止めます。失敗は、スキルに手を入れる必要があることを意味する場合があります。また、Evalの修正が必要であることを意味する場合もあります（グレーダーが厳しすぎる、不明確である、または間違っている、テストケースが実際の作業と一致していない、あるいはEval内の何かが原因で実行できなくなっているなど）。**Copilotに尋ねます。**

```text
Review the results with me. For each failure, tell me whether the skill or
the eval needs to change.
```

失敗ごとに、何を変更する必要があるかを決定します。成功基準や実際の作業と一致しない場合にのみ、グレーダーまたはテストケースを変更します。次に、**Copilotに尋ねます。**

```text
Make one focused improvement based on the review, to the skill, or to the
eval if it couldn't run or doesn't match my success criteria. Then run the
eval again.
```

編集内容と新しい結果を確認します。Canvasでは、今回と初回の実行結果を並べて比較し、何が改善されたかを確認できます。役に立つ場合は変更をそのまま維持するか、Copilotに元に戻すよう依頼します。次に、Evalが合格するまで、次の失敗を修正するためのプロンプトを繰り返します。Copilotに自主的に反復作業をさせても構わない場合は、プロンプトに「Evalが合格するまで続けてください（Keep going until the eval passes）」を追加します。

### 一貫して合格することの確認

Evalが合格したら、Copilotがグレーダーを弱めていないか、またはテストケースの詳細をスキルにコピーしていないかを確認します。どちらも、不十分なスキルを優れているように見せかける原因になります。

AIの出力は変動する可能性があるため、1回の合格は限定的な証拠にすぎません。**Copilotに尋ねます。**

```text
Run the eval three more times to check that the skill passes consistently.
```

いずれかの実行が失敗した場合は、**失敗した箇所の修正**に戻ります。

## ボーナス:モデルの比較

お使いのスキルは、あるモデルではうまく機能しても、別のモデルでは要件を満たさない場合があります。Evalを使用すると、使用しているモデルがこのタスクをどのように処理するか、どれくらい時間がかかるか、どれくらいのコストがかかるかを確認できます。

使用できるモデルを3つ選びます。それらはCopilotツールのモデルピッカーで見つかります。**Copilotに尋ね、**その名前を入力します。

```text
Run the eval with each of these models:
<fill in with three models you can use>

Compare how they did. For each model, show which graders passed, whether it
loaded the skill, how long each test case took, how many tokens it used, and
what it cost.
```

モデルのみを比較できるように、テストケース、スキル、グレーダー、およびその他の設定をすべてのモデルで同じに保ちます。

結果を比較する際は、以下の項目を確認します。Evalにはすべての項目が記録されますが、Copilotはその概要にすべてを表示しない場合があります。何かが欠落している場合は、Copilotに表示を依頼してください。

- **正解率:**どのグレーダーが合格したかを確認し、出力を読みます。モデルごとに、スキルがロードされたかどうかを確認します。モデルは、スキルをロードしなくても良い回答を返すことがあります。
- **速度:**各テストケースにかかった時間を確認します。
- **トークン使用量:**トークンとは、モデルが読み書きするテキストの断片のことです。各実行で使用されたトークン数を比較します。同じ品質の結果に対して少ないトークン数である方が優れています。
- **コスト:** AIクレジットの使用量を比較します。モデルによって料金設定が異なるため、トークン数が同じでもコストが異なる場合があります。現在の料金については、[GitHub Copilotのモデルと価格](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing)を参照してください。

モデルごとに1回実行しただけでは、決定を下すのに十分ではありません。特に2つのモデルが拮抗しているように見える場合は、モデルを選択する前に、各モデルでEvalをもう何度か実行してください。

特定のモデルでスキルをより良く機能させたい場合は、_そのモデルの結果_を使用してスキルを改善するようCopilotに依頼してください。その後、スキルを動作させたいすべてのモデルを使用して、再度Evalを実行します。1つのモデルには役立つ変更が別のモデルにはマイナスになる可能性があるため、すべてのモデルで各修正が維持されることを確認してください。

## おめでとうございます！

良好な結果がどのようなものかを定義し、それをEvalに変換し、Eval駆動開発を通じてその結果を使用してスキルを作成または改善しました。また、実際の作業でモデルを比較するために再利用できるEvalも手に入れました。

仕事で新しい状況に直面したときは、新しい刺激やグレーダーとしてそれらをEvalに追加するようCopilotに依頼してください。

---

## オプション:その他の試せること

- **新しくリリースされたモデルを試す。**新しいモデルがリリースされたら、スキルのEvalをそのモデルで実行します。現在使用しているモデルよりも優れているか劣っているか、また、より良く機能するようにスキルを改善できるかどうかを確認します。
- **トークン使用量を20%削減する。**同じグレーダーが合格した状態で、実行あたりの平均の総入力・出力トークン数を少なくとも20%削減してみます。同じテストケース、モデル、設定を使用して、編集前後の繰り返し実行を比較します。
- **どのスキルが実行されるかを確認する。**リリースノート用とpull requestの説明文用など、異なるタスク用の2つのスキルをプロジェクトに配置します。両方をEvalに追加し、各リクエストがどのスキルをロードするかをチェックするようCopilotに依頼します。どちらもロードされないはずの無関係なリクエストを含めます。
- **チームとスキルを共有する。** [GitHubのプラグインマーケットプレイススターター](https://github.com/github/plugin-marketplace-starter)を使用して、チームのスキルのためのマーケットプレイスを作成し、そのEvalを同じリポジトリに保管します。このテンプレートには、サンプルのEvalと、同じリポジトリからのpull requestによってそのスキルが変更されたときにスキルのEvalを実行するように設定できるGitHub Actionsワークフローが含まれています。
- **マージ前に変更を確認する。** Evals Actionは、サポートされているpull requestに対してGitHub ActionsでEvalを実行します。[Evals Actionクイックスタート](https://github.com/github/evals-action#quick-start)では、同一リポジトリのブランチ、ランナー、および課金の要件について説明しています。
- **Evalを実行している仕組みを知る。** GitHub Copilot Evalsは、Evalを実行するためにVallyを使用しています。[Vallyについて読む](https://aka.ms/vally)ことで、それがどのように機能するかを確認できます。

## フィードバックや作成したものの共有

何が役に立ったか、どこで行き詰まったか、GitHub Copilot EvalsやEvalを実行するツールであるVallyのどこを改善すべきか。パブリックなGitHub Issueトラッカーを通じて[フィードバックを共有してください](https://aka.ms/evals/feedback)。投稿にはGitHubアカウントが必要です。

私たちが知りたいのは、あなたが何を作ったかです！[作成したスキルとEvalを共有してください](https://github.com/github/evals/issues/new?template=showcase.yml)。タスク、作成したグレーダー、および学んだこと（まだ失敗するものも含めて）について教えてください。共有の許可を得ている素材のみを含めてください。
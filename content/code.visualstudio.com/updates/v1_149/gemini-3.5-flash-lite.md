---
Order: 159
TOCTitle: "1.149"
PageTitle: "Visual Studio Code 1.149"
MetaDescription: "Visual Studio Code 1.149の新機能を確認する"
MetaSocialImage: 1_149/release-highlights.webp
Date: 2026-12-02
DownloadVersion: 1.149.1
Milestone: 1.149.0
ProductEdition: Stable
---
# Visual Studio Code 1.149

<!-- %IF IN_PRODUCT %
Follow us on [LinkedIn](https://www.linkedin.com/showcase/vs-code), [X](https://go.microsoft.com/fwlink/?LinkID=533687), [Bluesky](https://bsky.app/profile/vscode.dev), [Instagram](https://www.instagram.com/vscode) | [View online](https://code.visualstudio.com/updates)
%ENDIF % -->
<!-- %IF IN_WEB %
<p class="release-metadata"><span>Release date: December 2, 2026</span> <span class="release-channel">Stable</span></p>
%ENDIF % -->
<!-- %IF IN_PRODUCT %
_Release date: December 2, 2026_
%ENDIF % -->

**Update 1.149.1**:このアップデートでは、これらの[セキュリティissue](https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aclosed+milestone%3A1.149.1)に対処しています。

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースハイライト

すべてのワークフローの中心となる、より高速で高性能なエディターです。今週は、スムーズなスクロールと高速で軽量な構文ハイライトのオプトイン、そしてVS Code内でのPDFプレビューが可能になりました。レビューの時期が来たら、エージェントによるセキュリティレビューで隠れたシークレットを検出できます。

* [エディターのパフォーマンス](#editor-performance):スムーズなスクロールのためのGPUアクセラレーションによるレンダリングと、WebAssemblyによる高速な構文ハイライトをお試しください。

* [PDFプレビュー](#preview-pdf-files):テキスト検索、アウトラインナビゲーション、ズーム、ソース管理でのサイドバイサイドの差分表示を備えたPDFドキュメントを、VS Code内で直接開くことができます。

* [モデルルーター](#model-router-configuration-editor-experimental): YAMLを書かずにモデルルーターを作成および管理できます。

* [Dev Containers](#agents-in-dev-containers): Git認証情報の再利用、最初からやり直す必要のないエディターチャットの継続、DockerなしでのWSLコンテナーの試行が可能になりました。

* [変更のレビュー](#change-the-base-branch-for-branch-changes):エージェントの作業を比較するための別のベースブランチを選択します。

* [シークレットの検出](#detect-secrets-with-security-review-preview): `/security-review`を使用して、パスワードなどの非構造化認証情報を検出します。

<!-- Optional video: remove this block when no highlights video is available.
Before publishing, verify the media paths, add the actual duration to the summary,
and provide captions and a descriptive transcript for narrated content. -->
<!-- %IF HIGHLIGHTS_VIDEO %
<details class="release-highlights-video" open>
  <summary>Watch release highlights</summary>
  <video src="images/1_149/release-highlights.mp4" poster="images/1_149/release-highlights.webp" title="Video showing the highlights of VS Code 1.149." controls></video>
</details>
%ENDIF % -->
<!-- RELEASE_HIGHLIGHTS_END -->

<!-- %IF STABLE %
<p class="release-update-guidance">Already installed? Use <strong>Check for Updates</strong> in VS Code. For upcoming features, use the <a href="https://code.visualstudio.com/insiders">Insiders build</a>.</p>
%ENDIF % -->

<!-- %IF IN_PRODUCT %
Happy Coding!

---
%ENDIF % -->

<!-- TOC
<div class="toc-nav-layout">
  <nav id="toc-nav">
    <div>In this update</div>
    <ul>
      <li><a href="#release-highlights">Release highlights</a></li>
      <li><a href="#editor-performance">Editor performance</a></li>
      <li><a href="#agents">Agents</a></li>
      <li><a href="#chat">Chat</a></li>
      <li><a href="#editor-experience">Editor experience</a></li>
      <li><a href="#deprecated-features-and-settings">Deprecated features and settings</a></li>
      <li><a href="#thank-you">Thank you</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## エディターのパフォーマンス

コアエディターは、VS Codeにおけるスムーズで応答性の高いエクスペリエンスの鍵となります。このリリースでは、構文ハイライトとレンダリングのパフォーマンス向上を行いました。

### WebAssemblyによる高速な構文ハイライト（実験的）

**設定**: `setting(editor.textMateWebAssembly)`

大きなファイルでは、ファイル全体がハイライトされるまでに時間がかかることがあります。このリリースでは、TextMate文法でコードをハイライトするライブラリである[vscode-textmate](https://github.com/microsoft/vscode-textmate)の新しいWebAssemblyビルド（新しいRustポートからコンパイルされたもの）にオプトインできます。

新しいエクスペリエンスでは従来と同じ色が生成され、ほとんどの言語で**2〜3倍高速**に実行され、各行の追跡に使用するメモリも**約半分**になります。この向上の一部はRustポートによるものですが、大部分はTextMate文法で使用される正規表現ライブラリであるOnigurumaの変更によるものです。これらの変更により、結果を変えることなく検索が高速化されます。[Rustポートのpull request](https://github.com/microsoft/vscode-textmate/pull/315)には、これらの変更の説明と詳細な測定結果が記載されています。

![vscode-textmateのJavaScriptビルドとWebAssemblyビルドで各言語のファイルをトークン化する時間を比較した棒グラフのスクリーンショット: Rustは3.1倍高速、TypeScript 2.7、シェルスクリプト2.6、JavaScript 2.6（201,040行で9.0秒から3.5秒）、HTML 2.5、PowerShell 2.4、Python 2.2、Markdown 2.1、YAML 1.8、JSON 1.6、C++ 1.5、CSS 1.3。](images/1_149/textmate-webassembly-speed-2026120101.webp)

![vscode-textmateのJavaScriptビルドとWebAssemblyビルドのメモリ使用量を比較した棒グラフのスクリーンショット: 201,040行のJavaScriptファイルのすべての行の状態を保持する場合、130 MBではなく70 MB（46%削減）、58言語の123ファイルをトークン化した後のプロセス全体のメモリ使用量は937 MBではなく446 MB（52%削減）。](images/1_149/textmate-webassembly-memory-2026120101.webp)

試すには、`setting(editor.textMateWebAssembly)`を有効にして**Developer: Reload Window**を実行してください。VS Codeはこの設定をウィンドウの起動時に読み込み、ウィンドウ内のすべての言語に適用されます。

設定を有効にした状態でファイルのハイライト表示が異なる場合は、[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### エディターでのGPUレンダリング（実験的）

**設定**: `setting(editor.experimentalGpuAcceleration)`

このリリースでは、フレームごとのCPU処理を削減し、大規模または高密度なエディターでのスムーズなスクロールを維持する、実験的なGPUアクセラレーションレンダラーをお試しいただけます。Rustで記述されWebAssemblyにコンパイルされており、DOMの代わりにGPUを使用してエディターを描画します。

通常のファイルで違いを感じることは期待しないでください。DOMレンダリングはすでに非常に高速であり、最初のビデオではどちらのレンダラーも1秒あたり120フレームでスクロールします。変わるのは、各フレームにかかる処理の量です。GPUレンダリングでは、通常のファイルのスクロールに必要なCPU時間が27%削減され、行が長くワードラップが無効なファイル（DOMレンダリングでは行ごとに多くの要素が必要になるファイル）では57%削減されました。また、どちらの場合もGPU時間は少なくなりましたが、大きなファイルでスクロールバーをドラッグする場合のように、すべてのフレームに新しい画面のコードが表示される場合は、GPU時間が長くなりました。

<video src="images/1_149/gpu-rendering-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, while scrolling an ordinary file, flinging through a file with long lines, and dragging through a large file. Both scroll at 120 frames per second, and GPU rendering uses 27% to 57% less CPU time per frame. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

エディターの描画量が多いほど、GPUレンダリングの効果が高まります。5Kディスプレイサイズのウィンドウに、10 pxのフォント、白文字のレンダリング、ブラケットペアガイド、インレイヒント、数千個の検索一致箇所を含むコードを埋め込みました。どちらのレンダラーも秒間120フレームでスクロールできましたが、GPUレンダリングのCPU時間は半分でした。しかし、スクロールバーをドラッグする場合のように、すべてのフレームにそのコードの新しい画面が表示される場合、DOMレンダリングは秒間68フレームに低下したのに対し、GPUレンダリングは115フレームを維持しました。また、低速なコンピュータを模してウィンドウのメインスレッドを4倍遅くした状態では、DOMレンダリングのスクロールは秒間43フレーム、GPUレンダリングは114フレームでした。

<video src="images/1_149/gpu-rendering-heavy-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, in a window the size of a 5K display full of code with whitespace, bracket pair guides, inlay hints, and find matches. Both scroll at 120 frames per second. When dragging through the file, DOM rendering drops to 68 frames per second and GPU rendering keeps 115. With the main thread slowed down four times, DOM rendering scrolls at 43 frames per second and GPU rendering at 114. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

_どちらのビデオもMacBook Pro（M5 Pro、120 Hz）で測定されています。_

試すには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定してください。開いているエディターはすぐに新しいレンダラーに切り替わります。ウィンドウでレンダラーが失敗した場合、ウィンドウをリロードするまでDOMレンダリングに戻ります。[issueを作成して](https://github.com/microsoft/vscode/issues)、使用感をフィードバックしてください。

## エージェント

### Dev Containersでのエージェント

**設定**: `setting(chat.agentHost.devContainer.credentialForwarding.enabled)`、`setting(chat.agentHost.devContainer.discovery.enabled)`、`setting(chat.agentHost.devContainer.containerEngine)`

このリリースでは、[Dev Containers](https://code.visualstudio.com/docs/agents/run/dev-containers)でのエージェントセッションの実行に関するいくつかの改善が追加されました。

* **Git認証情報を使用する**（`setting(chat.agentHost.devContainer.credentialForwarding.enabled)`）: Dev Containerセッションには、Gitの設定、認証情報、SSHおよびGPGエージェントが自動的に渡されるため、再サインインすることなく、エージェントがプッシュ、プライベートリポジトリへのアクセス、コミットへの署名を行えるようになります。[ターミナルサンドボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandboxing-in-dev-containers)を使用するセッションには、Gitのユーザー名とメールアドレスのみが渡されます。[Dev ContainersでのGit認証情報](https://code.visualstudio.com/docs/agents/run/dev-containers#_git-configuration-and-credentials)の詳細をご覧ください。

* **Dev Containerエディターウィンドウからチャットを継続する**:チャットビューの**...**メニューから**Open in Agents Window**を選択すると、新しいチャットを開始する代わりに現在のチャットを継続できます。実験的な`setting(chat.agentHost.devContainer.discovery.enabled)`設定を有効にすると、これらのチャットをエージェントウィンドウにリスト表示することもできます。[Dev Containerチャットの継続](https://code.visualstudio.com/docs/agents/run/dev-containers#_continue-chats-from-dev-container-editor-windows)の詳細をご覧ください。

    <video src="images/1_149/dev-container-discovery-2026120201.mp4" title="Video showing a folder reopened in a Dev Container, its chat continuing in the Agents window, and a new session started from the Dev Container in Remote Environments." autoplay loop controls muted></video>

* **WSLコンテナーで実行する（実験的）**（`setting(chat.agentHost.devContainer.containerEngine)`）: Windowsでは、エージェントウィンドウ内のDev ContainersをDockerの代わりに[WSLコンテナー](https://learn.microsoft.com/windows/wsl/wsl-container)（`wslc`、WSL 2.9.3以降）で実行できます。この設定を`wslc`に設定するか、両方が利用可能なときに選択する場合は`ask`に設定します。Dockerがない場合、WSLコンテナーが自動的に使用されます。[コンテナーエンジンの選択](https://code.visualstudio.com/docs/agents/run/dev-containers#_choose-a-container-engine-experimental)の詳細をご覧ください。

### ブランチの変更のベースブランチを変更する

エージェントウィンドウの**Branch Changes**チェンジセットは、セッションの開始時に記録されたベースブランチに対するセッションの作業を比較します。そのベースが必ずしもレビューに適しているとは限りません。

[変更ビュー](https://code.visualstudio.com/docs/agents/run/review-code-edits#_review-changes-in-the-agents-window)でチェンジセットのドロップダウンを開き、**Branch**行にマウスオーバーしてペンアイコンを選択することで、Branch Changesの別のベースブランチを選択できるようになりました。

<video src="images/1_149/update-base-branch.mp4" title="Video showing the base branch being updated for a Branch Changes changeset in the Agents window." autoplay loop controls muted></video>

### キーボードでセッションを配置する

**Setting**: `setting(sessions.splitSizing)`

エージェントウィンドウに複数のセッションを並べて配置している場合、キーボードで配置できるようになりました。これらは、エディターグループですでに使用しているショートカットと同じです。macOSでは、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

* `kbstyle(Ctrl+K)`を押してから矢印キーを押す:セッションを隣のセッションと入れ替えます。
* `kbstyle(Ctrl+K)`を押し、`kbstyle(Shift)`と矢印キーを押す:セッションを別のセッションの隣に移動し、レイアウトを変更します。
* `kbstyle(Ctrl+K)`を押してから`kbstyle(=)`を押す:すべてのセッションを同じサイズにします。これはエディターグループでも機能します。
* `kbstyle(Ctrl+K Ctrl+M)`: 1つのセッションにすべてのスペースを取らせます。もう一度押すと元に戻ります。

セッションのタイトルを別のセッションにドラッグして入れ替えることもできます。

セッションの開閉時にすべてのサイズを同じに保つには、`setting(sessions.splitSizing)`を`distribute`に設定します。

<video src="images/1_149/session-grid-keyboard-2026112701.mp4" title="Video showing sessions side by side in the Agents window being made the same size, swapped, moved, and maximized with keyboard shortcuts, swapped by dragging, kept the same size with a setting, and editor groups made the same size with the same shortcut." autoplay loop controls muted></video>

### エージェントウィンドウからpull requestのコメントを追加する（実験的）

**設定**: `setting(chat.experimental.agentsWindowPRComments)`、`setting(chat.experimental.agentsWindowEditorComments)`

以前は、セッションのpull requestに対してレビューコメントを残すにはGitHubに切り替える必要がありました。`setting(chat.experimental.agentsWindowPRComments)`と`setting(chat.experimental.agentsWindowEditorComments)`を有効にすると、エージェントウィンドウのpull request差分内の行にコメントし、**Add PR Comment**を選択して、エージェントに送信する代わりにpull requestに投稿できます。

![エージェントウィンドウの変更ビューの変更された行にある「New Comment」ウィジェットのスクリーンショット。「Add PR Comment」および「Add Feedback」ボタンが表示されています。](images/1_149/pr-comment-in-agents-window.webp)

### 変更ビューでのテストファイルの分離

**Setting**: `setting(sessions.changes.testFilePatterns)`

エージェントウィンドウでエージェントの変更をレビューする場合、変更ビューやマルチファイル差分エディターでは、テストファイルが実装ファイルとアルファベット順に混ざり合います。テストファイルを分離することで、実装変更のレビューを簡素化できるようになりました。

**Toggle Details**ドロップダウン、**Files View**サブメニュー、または**Changes**ビュータイトルメニューから**Separate Test Files**を選択します。

* 一致するテストファイルは、リストビュー、ツリービュー、フローティング詳細、およびモーダル差分サイドバーで、ファイル数バッジ付きの折りたたみ可能な**Test Files**セクションにグループ化されます。
* 複数リポジトリのセッションでは、テストファイルは各リポジトリ内でグループ化されます。
* 変更マルチファイル差分エディターは、ソースファイルの後にテスト差分を配置するように差分の順序を変更します。

`setting(sessions.changes.testFilePatterns)`のデフォルトパターンは、TypeScript、JavaScript、Python、Go、Rust、C、C++、Ruby、C#、Java、Kotlin、PHP、Swift、および標準的なテストフォルダーにわたる一般的なテスト規則をカバーしています。この設定では`setting(files.exclude)`と同じグロマップ形式が使用されるため、プロジェクト固有のパターンを追加したり、ユーザー設定やワークスペース設定でデフォルトパターンを`false`に設定したりできます。[テストファイルの分離とパターンのカスタマイズ](https://code.visualstudio.com/docs/agents/run/review-code-edits#_separate-test-files)の詳細をご覧ください。

<video src="images/1_149/separate-test-files-2026112901.mp4" title="Video showing Separate Test Files being enabled from the Toggle Details dropdown in the Agents window Changes view, grouping test files into a collapsible Test Files section, reordering diffs in the multi-file diff editor, collapsing the section, and switching to tree view." autoplay loop controls muted></video>

## チャット

### モデルルーター設定エディター（実験的）

**設定**: `setting(chat.copilot.modelRouter.enabled)`

1.147で[モデルルーターを導入して](https://code.visualstudio.com/updates/v1_147#_decision-model-based-model-routers-experimental)以来、見つけやすく、作成しやすく、理解しやすいように改良を行ってきました。[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)を使用すると、どのような種類の作業にどのモデルを使用したいかを記述し、ルーターがそれらのルートからチャット用のモデルを選択します。

ルーターには、モデルピッカーに独自の**Routers**タブが用意されるようになりました。そこでルーターを選択したり、詳細を開いてルートを確認したり、チャットから離れることなく**New Router**を選択してルーターを追加したりできます。モデルピッカーで検索すると、モデルと一緒にルーターも検索されます。新しいチャットを常にルーターで開始するには、`setting(chat.defaultModel)`を`model-router:`、および`.model-router.yaml`を含まないルーターのファイル名（`model-router:daily-driver`など）に設定します。

![Routersタブが表示されたモデルピッカーのスクリーンショット。詳細リンク付きの選択されたDaily Driverルーター、Docs Reviewという2つ目のルーター、およびNew Routerが表示されています。](images/1_149/model-router-picker-2026120101.webp)

また、YAMLファイルとしてルーターを書く必要もなくなりました。コマンドパレットから**Chat: Manage Language Models**を実行し、新しい**Model Routers**タブを選択すると、すべてのルーターとそのルートを確認および検索できます。**Add Router**を選択してフォームで作成します。名前と説明を入力し、ルートごとにモデルを選択し、使用するタイミングを記述し、オプションでエージェントへのガイダンスを追加します。同じリストから**Route switching**を有効にすると、作業内容が明確に変わったときにチャットを別のルートに移動させたり、**Edit with AI**でルーターを洗練させたりすることができます。

![Language Modelsの横にあるModel Routersタブのスクリーンショット。Daily DriverおよびDocs Reviewルーターがそのルート、モデル、各ルートを使用するタイミングとともにリスト表示されており、Add Routerボタンと各ルーターのRoute switchingトグルが表示されています。](images/1_149/model-routers-editor-2026120101.webp)

![名前、説明、ルート設定のフィールドが表示されたNew Model Routerフォームのスクリーンショット。](images/1_149/model-router-form-2026113001.webp)

また、ルーターがなぜそのルートを選択したのか疑問に思ったときに、確認できるようになりました。応答の上のルーティング行には、ルーターが選択したルートとモデルが表示されます。それを選択すると、ルーターの決定内容（提示されたルート、決定モデルがそれぞれに与えたスコア、メッセージと一緒に送信された内容、決定にかかった時間）がチャットの横に開きます。

<video src="images/1_149/model-router-decisions-2026120101.mp4" title="Video showing the routing line Daily Driver picked its quick route on Claude Haiku 5.5 being selected above a chat response, which opens the router's decisions beside the chat with the message, what was sent with it, and the scores of the quick and build routes." autoplay loop controls muted></video>

モデルルーターはまだ実験的であり、皆様からのフィードバックが今後の方向性を決定づけます。[issueを作成して](https://github.com/microsoft/vscode/issues)、どのルートが機能しているか、どのルートで誤った選択がされたかをお知らせください。

### セキュリティレビューによるシークレットの検出（プレビュー）

**設定**: `setting(chat.copilot.securityReview.secretDetection.enabled)`

Copilotハーネスセッションで`/security-review`を使用してエージェントによるセキュリティレビューを実行する場合、GitHubの専用シークレット検出モデルを使用して、パスワードなどの認識可能なトークン形式を持たない認証情報の検出もオプトインできます。この設定は、新規および再開されたセッションに適用され、組織によってプレビュー機能が許可されている必要があります。[シークレットスキャン](https://docs.github.com/code-security/concepts/secret-security/secret-scanning)の詳細をご覧ください。

このスキャンはデフォルトではオフになっており、Secret Protection AIクレジットSKUの下でAIクレジットを消費します。

### リアルタイムチャット応答統計（実験的）

**設定**: `setting(chat.responseStats)`、`setting(chat.responseStatsTokens)`

エージェントが長いタスクに取り組んでいるとき、どれくらいの時間実行されているか、あるいはまだ出力を生成しているのかを把握することは困難です。

応答の実行中、応答の下部にある[進捗インジケーター](https://code.visualstudio.com/docs/chat/chat-overview#_customize-the-chat-display)には、進捗メッセージの後に作業時間と出力トークン（`Bribing the hamster · 47s · 879 tokens`など）が表示されます。作業時間には、確認待ちに費やされた時間は含まれません。

<video src="images/1_149/chat-response-stats-2026120101.mp4" title="Video showing the progress indicator of a running chat response. After the message Bribing the hamster, the working time counts up from 47 to 51 seconds and the output token count goes from 879 to 1.8k tokens." autoplay loop controls muted></video>

統計に表示される内容を変更するには、次の設定を使用します。

* `setting(chat.responseStats)`:進捗メッセージの後（デフォルトの`progressWithMessage`）、進捗メッセージの場所（`progress`）、チャットタイトルの横（`title`）、またはまったく表示しない（`off`）のいずれかで統計を表示します。
* `setting(chat.responseStatsTokens)`:最新のモデル呼び出しの出力速度を1秒あたりのトークン数（Stableのデフォルトである`speed`、`62 tk/s`など）で表示するか、これまでの応答の出力トークン（Insidersのデフォルトである`count`、ビデオのように）で表示します。速度は、エージェントがモデル呼び出しのタイミングを報告する場合にのみ表示されます。

## エディターのエクスペリエンス

### PDFファイルのプレビュー

PDFファイルが、バイナリファイルであるというメッセージではなく、読み取り専用のプレビューで開くようになりました。このプレビューでは[PDF.js](https://mozilla.github.io/pdf.js/)を使用しており、デスクトップおよびWeb版VS Codeで動作します。PDFファイルを開く拡張機能をインストールしている場合は、引き続きその拡張機能で開きます。

* `kbstyle(Ctrl+F)`を使用してドキュメントを検索します。一致する箇所がハイライトされ、数もカウントされます。
* `kbstyle(Ctrl+G)`を使用して番号またはラベルでページに移動するか、`kbstyle(Ctrl+Shift+O)`を使用してドキュメントのアウトラインのセクションに移動します。
* エディターのタイトルやステータスバーから、または`kbstyle(Ctrl)`とマウスホイールを使用してズームします。
* テキストの選択とコピーを行い、ドキュメントのリンクに従います。

macOSでは、`kbstyle(Ctrl+G)`を除き、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

ファイルがディスク上で変更されると、プレビューがリロードされ、位置が保持されます。ソース管理ビューから変更されたPDFを開くと、2つのバージョンが並べて表示されます。

<video src="images/1_149/pdf-preview-2026112701.mp4" title="Video showing a PDF file opening in the PDF preview, going to a section of its outline, finding text, going to a page, zooming in on a photo, and the two versions of a changed PDF side by side in the Source Control diff." autoplay loop controls muted></video>

### 統合ブラウザーのタブを複製する

[統合ブラウザー](https://code.visualstudio.com/docs/debugtest/integrated-browser)のタブを右クリックし、**Duplicate Tab**を選択して、同じページをその隣の新しいタブで開くことができるようになりました。

### Waylandでキーボードレイアウトに一致するキーボードショートカット

**Setting**: `setting(keyboard.waylandKeymap)`

Waylandセッション上のLinuxでは、キーボードレイアウトがUSレイアウトではない場合に、キーボードショートカットが間違ったコマンドを実行することがありました。VS CodeはXWaylandからレイアウトを取得していましたが、XWaylandはUSレイアウトや以前に使用したレイアウトを報告することがよくありました。たとえば、フランス語のAZERTYレイアウトでは、`kbstyle(Ctrl+Z)`は元に戻すのではなくエディターを閉じ、Programmer Dvorakでは**Toggle Terminal**ショートカットが拡大されました。

このリリースでは、VS CodeはWaylandコンポジターからレイアウトを読み取ります。ショートカットは割り当てられたコマンドを実行し、メニューおよびキーボードショートカットエディターにはレイアウトの文字が表示されます。VS Codeの実行中にレイアウトを別のもの（フランス語からドイツ語など）に置き換えても、再起動なしでショートカットが新しいレイアウトに従います。VS Codeによる[キーボードレイアウト](https://code.visualstudio.com/docs/configure/keybindings#_keyboard-layouts)の処理方法の詳細をご覧ください。

これは、キーマップに1つのレイアウトがある場合に適用されます。`us,ru`などの複数のレイアウトを持つキーマップは、従来どおりXWaylandから読み取られます。GNOMEはシステム言語のレイアウトをキーマップに追加するため、GNOMEでは、ドイツ語同士の場合のようにレイアウトがシステム言語と一致するときにこれが適用されます。

XWaylandからレイアウトを再度読み取るには、`setting(keyboard.waylandKeymap)`を`false`に設定してVS Codeを再起動します。VS Codeはこの設定を起動時に読み込むため、ウィンドウのリロードだけでは不十分です。

## 非推奨となった機能と設定

### このリリースにおける新しい非推奨

なし

### 今後の非推奨予定

* [ローカルハーネスは非推奨となり](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)、2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献者:

* [@jimmylewis (Jimmy Lewis)](https://github.com/jimmylewis):拡張機能のマーケットプレイスネイティブの非推奨をサポート[PR #346881](https://github.com/microsoft/vscode/pull/346881)
* [@wasim-builds (MOHAMMED WASIM KHAN)](https://github.com/wasim-builds): fix(terminal):マルチフォルダワークスペースでのターミナル作成時に期限切れのServicesAccessorを回避[PR #350912](https://github.com/microsoft/vscode/pull/350912)
* [@rparth07 (Parth Raiyani)](https://github.com/rparth07): feat:タブ複製機能のサポートを追加[PR #340912](https://github.com/microsoft/vscode/pull/340912)

### Issueトラッキング

issueトラッキングへの貢献者:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

<!-- RELEASE_THANK_YOU_END -->
---

新機能を準備ができ次第すぐに試してくださる皆様に深く感謝いたします。ぜひ頻繁にこちらをチェックして、新機能をご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

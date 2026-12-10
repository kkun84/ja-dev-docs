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

**Update 1.149.1**:このアップデートでは、これらの[セキュリティissue](https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aclosed+milestone%3A1.149.1)が修正されます。

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースハイライト

すべてのワークフローの中心となる、より高速で高性能なエディターです。今週は、スムーズなスクロールと、より高速で軽量な構文ハイライトを有効にし、VS Codeで直接PDFをプレビューできます。レビューの際には、エージェント型セキュリティレビューで隠れたシークレットを検出できます。

* [エディターのパフォーマンス](#editor-performance):よりスムーズなスクロールのためのGPUアクセラレーションによるレンダリングと、WebAssemblyによる高速な構文ハイライトをお試しください。

* [PDFプレビュー](#preview-pdf-files):テキスト検索、アウトラインナビゲーション、ズーム、ソース管理でのサイドバイサイドの差分表示を備えたPDFドキュメントをVS Codeで直接開くことができます。

* [モデルルーター](#model-router-configuration-editor-experimental): YAMLを記述することなくモデルルーターを作成および管理できます。

* [Dev Containers](#agents-in-dev-containers): Git認証情報の再利用、最初からやり直す必要のないエディターチャットの継続、DockerなしのWSLコンテナーの試用が可能になります。

* [変更のレビュー](#change-the-base-branch-for-branch-changes):エージェントの作業を比較するための別のベースブランチを選択できます。

* [シークレットの検出](#detect-secrets-with-security-review-preview): `/security-review`を使用して、パスワードのような非構造化クレデンシャルを検出します。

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

コアエディターは、VS Codeでスムーズで応答性の高いエクスペリエンスを実現するための鍵です。今回のリリースでは、構文ハイライトとレンダリングのパフォーマンス向上を行いました。

### WebAssemblyによる高速な構文ハイライト（実験的機能）

**設定**: `setting(editor.textMateWebAssembly)`

大きなファイルでは、ファイル全体がハイライトされるまでに時間がかかることがあります。今回のリリースでは、新しいRustポートからコンパイルされ、TextMate文法でコードをハイライトするライブラリである[vscode-textmate](https://github.com/microsoft/vscode-textmate)の新しいWebAssemblyビルドをオプトインして使用できます。

新しいエクスペリエンスでは従来と同じ色が生成され、ほとんどの言語で**2〜3倍高速**に実行され、各行の追跡に使用する**メモリは約半分**になります。パフォーマンス向上の一部はRustポートによるものですが、大部分はTextMate文法で使用される正規表現ライブラリであるOnigurumaの変更によるものです。これらの変更により、結果を変えることなく検索が高速化されます。[Rustポートのpull request](https://github.com/microsoft/vscode-textmate/pull/315)には、これらの変更に関する説明とより詳細な測定結果が記載されています。

![各言語のファイルをJavaScriptビルドとvscode-textmateのWebAssemblyビルドでトークン化するのにかかる時間を比較した棒グラフのスクリーンショット: Rustは3.1倍高速、TypeScriptは2.7倍、シェルスクリプトは2.6倍、JavaScriptは2.6倍（201,040行で9.0秒から3.5秒に短縮）、HTMLは2.5倍、PowerShellは2.4倍、Pythonは2.2倍、Markdownは2.1倍、YAMLは1.8倍、JSONは1.6倍、C++は1.5倍、CSSは1.3倍。](images/1_149/textmate-webassembly-speed-2026120101.webp)

![JavaScriptビルドとvscode-textmateのWebAssemblyビルドのメモリ使用量を比較した棒グラフのスクリーンショット: 201,040行のJavaScriptファイルのすべての行の状態を保持するのにかかるメモリが130 MBから70 MB（46%減）に削減され、58言語の123ファイルをトークン化した後のプロセス全体のメモリ使用量が937 MBから446 MB（52%減）に削減されている。](images/1_149/textmate-webassembly-memory-2026120101.webp)

試すには、`setting(editor.textMateWebAssembly)`を有効にして**Developer: Reload Window**を実行します。VS Codeはウィンドウの起動時にこの設定を読み込み、ウィンドウ内のすべての言語に適用されます。

設定をオンにした状態でファイルのハイライトが異なる場合は、[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### エディターでのGPUレンダリング（実験的機能）

**設定**: `setting(editor.experimentalGpuAcceleration)`

今回のリリースでは、フレームごとのCPU負荷を軽減し、大規模または高密度なエディターでのスムーズなスクロールを維持する、実験的なGPUアクセラレーション対応レンダラーをお試しいただけます。Rustで記述されWebAssemblyにコンパイルされており、DOMの代わりにGPUを使用してエディターを描画します。

通常のファイルで違いを感じられるわけではありません。DOMレンダリングもすでに非常に高速であり、最初のビデオではどちらのレンダラーも秒間120フレームでスクロールします。変わるのは、各フレームにかかる処理の量です。GPUレンダリングでは、通常のファイルをスクロールする際のCPU時間が27%削減され、DOMレンダリングでは行ごとに多くの要素が必要になる行が長くワードラップが無効なファイルでは57%削減されました。また、どちらの場合もGPU時間の削減が見られましたが、大きなファイルでスクロールバーをドラッグしたときのように、すべてのフレームに新しい画面のコードが表示される場合は、GPUの使用量が増加します。

<video src="images/1_149/gpu-rendering-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, while scrolling an ordinary file, flinging through a file with long lines, and dragging through a large file. Both scroll at 120 frames per second, and GPU rendering uses 27% to 57% less CPU time per frame. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

エディターの描画内容が増えるほど、GPUレンダリングの効果が高まります。5Kディスプレイサイズのウィンドウに10 pxのフォントでコードを満たし、空白文字の表示、ブラケットペアガイド、インレイヒント、数千個の検索一致を含めました。どちらのレンダラーも秒間120フレームでスクロールできましたが、GPUレンダリングのCPU時間は半分になりました。しかし、スクロールバーをドラッグしたときのようにすべてのフレームにそのコードの新しい画面が表示される場合、DOMレンダリングは秒間68フレームに低下したのに対し、GPUレンダリングは115フレームを維持しました。さらに、低スペックなコンピュータを想定してウィンドウのメインスレッドを4倍に減速させた場合、DOMレンダリングは秒間43フレーム、GPUレンダリングは114フレームでスクロールしました。

<video src="images/1_149/gpu-rendering-heavy-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, in a window the size of a 5K display full of code with whitespace, bracket pair guides, inlay hints, and find matches. Both scroll at 120 frames per second. When dragging through the file, DOM rendering drops to 68 frames per second and GPU rendering keeps 115. With the main thread slowed down four times, DOM rendering scrolls at 43 frames per second and GPU rendering at 114. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

_両方のビデオはMacBook Pro (M5 Pro, 120 Hz)で測定されました。_

試すには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定します。開いているエディターはすぐに新しいレンダラーに切り替えます。ウィンドウでレンダラーが失敗した場合、ウィンドウをリロードするまでエディターはDOMレンダリングに戻ります。[issueを作成して](https://github.com/microsoft/vscode/issues)使用感をお知らせください。

## エージェント

### Dev Containers内のエージェント

**設定**: `setting(chat.agentHost.devContainer.credentialForwarding.enabled)`、`setting(chat.agentHost.devContainer.discovery.enabled)`、`setting(chat.agentHost.devContainer.containerEngine)`

今回のリリースでは、[Dev Containers](https://code.visualstudio.com/docs/agents/run/dev-containers)でエージェントセッションを実行するためのいくつかの機能改善が追加されています。

* **Git認証情報の使用** (`setting(chat.agentHost.devContainer.credentialForwarding.enabled)`): Dev Containerセッションは、Gitの設定、認証情報、SSHおよびGPGエージェントを自動的に受け取るため、エージェントは再度サインインすることなく、プッシュ、プライベートリポジトリへのアクセス、コミットの署名を行うことができます。[ターミナルサンディボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandboxing-in-dev-containers)を使用するセッションでは、Gitのユーザー名とメールアドレスのみが受け取られます。[Dev ContainersでのGit認証情報](https://code.visualstudio.com/docs/agents/run/dev-containers#_git-configuration-and-credentials)の詳細については、こちらをご覧ください。

* **Dev Containerエディターウィンドウからチャットを継続する**:チャットビューの**...**メニューから**Open in Agents Window**を選択すると、新しいチャットを開始する代わりに現在のチャットを継続できます。実験的な`setting(chat.agentHost.devContainer.discovery.enabled)`設定を有効にすると、これらのチャットをエージェントウィンドウにも一覧表示できます。[Dev Containerチャットの継続](https://code.visualstudio.com/docs/agents/run/dev-containers#_continue-chats-from-dev-container-editor-windows)の詳細については、こちらをご覧ください。

    <video src="images/1_149/dev-container-discovery-2026120201.mp4" title="Video showing a folder reopened in a Dev Container, its chat continuing in the Agents window, and a new session started from the Dev Container in Remote Environments." autoplay loop controls muted></video>

* **WSLコンテナーでの実行（実験的機能）** (`setting(chat.agentHost.devContainer.containerEngine)`): Windowsでは、エージェントウィンドウ内のDev ContainersをDockerの代わりに[WSLコンテナー](https://learn.microsoft.com/windows/wsl/wsl-container)（WSL 2.9.3以降の`wslc`）で実行できます。この設定を`wslc`に設定するか、両方が利用可能な場合に選択できるようにするには`ask`に設定します。Dockerがない場合、WSLコンテナーが自動的に使用されます。[コンテナーエンジンの選択](https://code.visualstudio.com/docs/agents/run/dev-containers#_choose-a-container-engine-experimental)の詳細については、こちらをご覧ください。

### ブランチ変更のベースブランチの変更

エージェントウィンドウの**Branch Changes**チェンジセットは、セッションが開始されたときに記録されたベースブランチに対してセッションの作業を比較します。そのベースが必ずしもレビュー対象として適切であるとは限りません。

[変更ビュー](https://code.visualstudio.com/docs/agents/run/review-code-edits#_review-changes-in-the-agents-window)でチェンジセットのドロップダウンを開き、**Branch**行にマウスオーバーしてペンアイコンを選択することで、Branch Changesの別のベースブランチを選択できるようになりました。

<video src="images/1_149/update-base-branch.mp4" title="Video showing the base branch being updated for a Branch Changes changeset in the Agents window." autoplay loop controls muted></video>

### キーボードでセッションを配置する

**Setting**: `setting(sessions.splitSizing)`

エージェントウィンドウに複数のセッションを並べて配置している場合は、キーボードを使用して配置できるようになりました。これらは、エディターグループですでに使用しているショートカットと同じです。macOSでは、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

* `kbstyle(Ctrl+K)`を押してから矢印キーを押す:セッションを隣のセッションと入れ替えます。
* `kbstyle(Ctrl+K)`を押し、次に`kbstyle(Shift)`と矢印キーを押す:セッションを別のセッションの隣に移動し、レイアウトを変更します。
* `kbstyle(Ctrl+K)`を押してから`kbstyle(=)`を押す:すべてのセッションを同じサイズにします。これはエディターグループでも機能します。
* `kbstyle(Ctrl+K Ctrl+M)`: 1つのセッションにすべてのスペースを占有させます。もう一度押すと元に戻ります。

タイトルをドラッグして別のセッションにドロップすることでも、セッションを入れ替えることができます。

セッションを開閉する際に入札を常に同じサイズに維持するには、`setting(sessions.splitSizing)`を`distribute`に設定します。

<video src="images/1_149/session-grid-keyboard-2026112701.mp4" title="Video showing sessions side by side in the Agents window being made the same size, swapped, moved, and maximized with keyboard shortcuts, swapped by dragging, kept the same size with a setting, and editor groups made the same size with the same shortcut." autoplay loop controls muted></video>

### エージェントウィンドウからのpull requestコメントの追加（実験的機能）

**設定**: `setting(chat.experimental.agentsWindowPRComments)`、`setting(chat.experimental.agentsWindowEditorComments)`

以前は、セッションのpull requestにレビューコメントを残すにはGitHubに切り替える必要がありました。`setting(chat.experimental.agentsWindowPRComments)`と`setting(chat.experimental.agentsWindowEditorComments)`を有効にすると、エージェントウィンドウのpull request差分内の行にコメントし、**Add PR Comment**を選択して、エージェントに送信する代わりにpull requestに投稿できます。

![エージェントウィンドウの変更ビュー内の変更された行にある「New Comment」ウィジェット、「Add PR Comment」および「Add Feedback」ボタンを示すスクリーンショット。](images/1_149/pr-comment-in-agents-window.webp)

### 変更ビューでのテストファイルの分離

**設定**: `setting(sessions.changes.testFilePatterns)`

エージェントウィンドウでエージェントの変更をレビューする際、変更ビューやマルチファイル差分エディターでは、テストファイルが実装ファイルとアルファベット順に混在しています。実装変更のレビューを簡素化するために、テストファイルを分離できるようになりました。

**Toggle Details**ドロップダウン、**Files View**サブメニュー、または**変更**ビューのタイトルメニューから**Separate Test Files**を選択します。

* 一致するテストファイルは、リストビュー、ツリービュー、フローティング詳細、およびモーダル差分サイドバーでファイル数バッジが付いた、折りたたみ可能な**Test Files**セクションにグループ化されます。
* 複数リポジトリのセッションでは、テストファイルはリポジトリごとにグループ化されます。
* 変更のマルチファイル差分エディターでは、テストの差分がソースファイルの後に配置されるように、差分の順序が再調整されます。

`setting(sessions.changes.testFilePatterns)`内のデフォルトのパターンは、TypeScript、JavaScript、Python、Go、Rust、C、C++、Ruby、C#、Java、Kotlin、PHP、Swiftの一般的なテスト規約や標準のテストフォルダーをカバーしています。この設定は`setting(files.exclude)`と同じglobマップ形式を使用するため、プロジェクト固有のパターンを追加したり、ユーザー設定やワークスペース設定で任意のデフォルトパターンを`false`に設定したりできます。[テストファイルの分離とパターンのカスタマイズ](https://code.visualstudio.com/docs/agents/run/review-code-edits#_separate-test-files)の詳細については、こちらをご覧ください。

<video src="images/1_149/separate-test-files-2026112901.mp4" title="Video showing Separate Test Files being enabled from the Toggle Details dropdown in the Agents window Changes view, grouping test files into a collapsible Test Files section, reordering diffs in the multi-file diff editor, collapsing the section, and switching to tree view." autoplay loop controls muted></video>

## チャット

### モデルルーター設定エディター（実験的機能）

**設定**: `setting(chat.copilot.modelRouter.enabled)`

1.147で[モデルルーターを導入して](https://code.visualstudio.com/updates/v1_147#_decision-model-based-model-routers-experimental)以来、ルーターの検出、作成、理解が容易になりました。[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)を使用すると、どのような種類の作業にどのモデルを使用したいかを記述し、ルーターがそれらのルートからチャット用のモデルを選択します。

ルーターには、モデルピッカー内に独自の**Routers**タブが用意されるようになりました。そこでルーターを選択したり、詳細を開いてルートを確認したり、**New Router**を選択してチャットから離れることなくルーターを追加したりできます。モデルピッカーで検索すると、モデルとともにルーターも検索されます。すべての新しいチャットをルーターで開始するには、`setting(chat.defaultModel)`を`model-router:`と、`.model-router.yaml`を除いたルーターのファイル名（`model-router:daily-driver`など）に設定します。

![Routersタブが表示されているモデルピッカーのスクリーンショット。Detailsリンク付きの選択されたDaily Driverルーター、Docs Reviewという名前の2つ目のルーター、およびNew Routerが表示されています。](images/1_149/model-router-picker-2026120101.webp)

また、ルーターをYAMLファイルとして記述する必要もなくなりました。コマンドパレットから**Chat: Manage Language Models**を実行し、新しい**Model Routers**タブを選択すると、すべてのルーターとそのルートを表示および検索できます。**Add Router**を選択してフォームで作成します。名前と説明を入力し、ルートごとにモデルを選択し、使用するタイミングを記述し、オプションでエージェントへのガイダンスを追加します。同じリストから**Route switching**を有効にすると、作業内容が明確に変わったときにチャットを別のルートに移動させたり、**Edit with AI**でルーターを洗練させたりできます。

![Language Modelsの隣にあるModel Routersタブのスクリーンショット。Daily DriverとDocs Reviewルーターがそれぞれのルート、モデル、各ルートの使用タイミングとともに一覧表示され、Add Routerボタンと各ルーターのRoute switchingトグルが表示されています。](images/1_149/model-routers-editor-2026120101.webp)

![名前、説明、ルート設定のフィールドがあるNew Model Routerフォームを示すスクリーンショット。](images/1_149/model-router-form-2026113001.webp)

さらに、ルーターがなぜそのルートを選択したのか疑問に思ったときに確認できるようになりました。応答の上のルーティング行には、ルーターが選択したルートとモデルが表示されます。それを選択すると、チャットの横にルーターの決定内容（提示されたルート、決定モデルがそれぞれに付けたスコア、メッセージと一緒に送信された内容、決定にかかった時間）が開きます。

<video src="images/1_149/model-router-decisions-2026120101.mp4" title="Video showing the routing line Daily Driver picked its quick route on Claude Haiku 5.5 being selected above a chat response, which opens the router's decisions beside the chat with the message, what was sent with it, and the scores of the quick and build routes." autoplay loop controls muted></video>

モデルルーターは依然として実験的機能であり、今後の方向性は皆様からのフィードバックによって形作られます。[issueを作成して](https://github.com/microsoft/vscode/issues)、どのルートがうまく機能したか、あるいはルーターが間違ったルートを選択した場所などをお知らせください。

### セキュリティレビューによるシークレットの検出（プレビュー）

**設定**: `setting(chat.copilot.securityReview.secretDetection.enabled)`

Copilotハネスセッションで`/security-review`を使用してエージェント型セキュリティレビューを実行する際に、GitHubの専用シークレット検出モデルを使用して、認識可能なトークン形式を持たないパスワードなどのクレデンシャルも検出するようにオプトインできます。この設定は新規および再開されたセッションに適用され、組織でプレビュー機能が許可されている必要があります。[シークレットスキャン](https://docs.github.com/code-security/concepts/secret-security/secret-scanning)の詳細については、こちらをご覧ください。

このスキャンはデフォルトではオフになっており、Secret Protection AI Credit SKUに基づいてAIクレジットを消費します。

### リアルタイムのチャット応答統計（実験的機能）

**設定**: `setting(chat.responseStats)`、`setting(chat.responseStatsTokens)`

エージェントが長期にわたるタスクに取り組んでいる場合、実行されてからの時間や、まだ出力を生成しているかどうかを判断するのは困難です。

応答の実行中、応答の下部にある[進捗インジケーター](https://code.visualstudio.com/docs/chat/chat-overview#_customize-the-chat-display)には、進捗メッセージの後に作業時間と出力トークン（`Bribing the hamster · 47s · 879 tokens`など）が表示されます。作業時間には、確認を待機している時間は含まれません。

<video src="images/1_149/chat-response-stats-2026120101.mp4" title="Video showing the progress indicator of a running chat response. After the message Bribing the hamster, the working time counts up from 47 to 51 seconds and the output token count goes from 879 to 1.8k tokens." autoplay loop controls muted></video>

統計に表示される内容を変更するには、次の設定を使用します。

* `setting(chat.responseStats)`:進捗メッセージの後に統計を表示する（デフォルトの`progressWithMessage`）、進捗メッセージの代わりに表示する（`progress`）、チャットタイトルの横に表示する（`title`）、または全く表示しない（`off`）。
* `setting(chat.responseStatsTokens)`:最新のモデル呼び出しの出力速度を1秒あたりのトークン数で表示する（Stableのデフォルトである`speed`、`62 tk/s`など）、またはビデオのようにここまでの応答の出力トークン数を表示する（Insidersのデフォルトである`count`）。速度は、エージェントがモデル呼び出しのタイミングを報告する場合にのみ表示されます。

## エディターのエクスペリエンス

### PDFファイルのプレビュー

PDFファイルは、バイナリファイルであるというメッセージが表示されるのではなく、読み取り専用のプレビューで開くようになりました。このプレビューでは[PDF.js](https://mozilla.github.io/pdf.js/)が使用されており、デスクトップおよびWeb版のVS Codeで動作します。PDFファイルを開く拡張機能をインストールしている場合は、引き続きその拡張機能で開きます。

* `kbstyle(Ctrl+F)`でドキュメントを検索します。一致箇所がハイライトされ、カウントされます。
* `kbstyle(Ctrl+G)`を使用して番号やラベルで特定のページに移動するか、`kbstyle(Ctrl+Shift+O)`を使用してドキュメントのアウトラインのセクションに移動します。
* エディターのタイトルやステータスバーからズームするか、`kbstyle(Ctrl)`とマウスホイールを使用してズームします。
* テキストの選択とコピーを行い、ドキュメントのリンクに従います。

macOSでは、`kbstyle(Ctrl+G)`を除き、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

ファイルがディスク上で変更されると、プレビューが再読み込みされ、位置が維持されます。ソース管理ビューから変更されたPDFを開くと、2つのバージョンが並べて表示されます。

<video src="images/1_149/pdf-preview-2026112701.mp4" title="Video showing a PDF file opening in the PDF preview, going to a section of its outline, finding text, going to a page, zooming in on a photo, and the two versions of a changed PDF side by side in the Source Control diff." autoplay loop controls muted></video>

### 統合ブラウザータブの複製

[統合ブラウザー](https://code.visualstudio.com/docs/debugtest/integrated-browser)のタブを右クリックし、**Duplicate Tab**を選択して、同じページをその隣の新しいタブで開くことができるようになりました。

### Waylandでキーボードショートカットがキーボードレイアウトに一致するようになります

**設定**: `setting(keyboard.waylandKeymap)`

WaylandセッションのLinuxでは、キーボードレイアウトがUSレイアウトではない場合、キーボードショートカットが間違ったコマンドを実行することがありました。VS CodeはXWaylandからレイアウトを取得していましたが、XWaylandはUSレイアウトや以前に使用したレイアウトを報告することがよくありました。たとえば、フランス語のAZERTYレイアウトでは、元に戻すのではなく`kbstyle(Ctrl+Z)`がエディターを閉じてしまい、Programmer Dvorakでは**Toggle Terminal**ショートカットがズームインしていました。

今回のリリースでは、VS CodeはWaylandコンポジターからレイアウトを読み込みます。ショートカットは割り当てられたコマンドを実行し、メニューやキーボードショートカットエディターにはレイアウトの文字で表示されます。VS Codeの実行中にフランス語からドイツ語など別のレイアウトに変更した場合、再起動しなくてもショートカットは新しいレイアウトに追従します。VS Codeによる[キーボードレイアウト](https://code.visualstudio.com/docs/configure/keybindings#_keyboard-layouts)の処理方法の詳細については、こちらをご覧ください。

これは、キーマップに1つのレイアウトがある場合に適用されます。`us,ru`のように複数のレイアウトを持つキーマップは、従来どおりXWaylandから読み込まれます。GNOMEはシステム言語のレイアウトをキーマップに追加するため、GNOMEでは、両方がドイツ語である場合など、レイアウトがシステム言語と一致するときにこれが適用されます。

レイアウトを再びXWaylandから読み込むには、`setting(keyboard.waylandKeymap)`を`false`に設定し、VS Codeを再起動します。VS Codeは起動時にこの設定を読み込むため、ウィンドウをリロードするだけでは十分ではありません。

## 非推奨となった機能と設定

### 今回のリリースにおける新規の非推奨事項

なし

### 今後の非推奨事項

* [Local harnessは非推奨となり](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)、2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献者:

* [@jimmylewis (Jimmy Lewis)](https://github.com/jimmylewis):拡張機能のMarketplaceネイティブの非推奨をサポート[PR #346881](https://github.com/microsoft/vscode/pull/346881)
* [@wasim-builds (MOHAMMED WASIM KHAN)](https://github.com/wasim-builds): fix(terminal):マルチフォルダーワークスペースでのターミナル作成時に有効期限切れのServicesAccessorを回避[PR #350912](https://github.com/microsoft/vscode/pull/350912)
* [@rparth07 (Parth Raiyani)](https://github.com/rparth07): feat:タブ複製機能のサポートを追加[PR #340912](https://github.com/microsoft/vscode/pull/340912)

### Issueの追跡

issue追跡への貢献者:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

<!-- RELEASE_THANK_YOU_END -->
---

新機能の準備ができたらすぐにお試しいただき心より感謝いたします。新機能についての情報を確認するために、ぜひ頻繁にこちらをご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

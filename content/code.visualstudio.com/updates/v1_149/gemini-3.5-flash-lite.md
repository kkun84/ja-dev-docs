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

**Update 1.149.1**:このアップデートでは、これらの[セキュリティissue](https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aclosed+milestone%3A1.149.1)が修正されています。

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースノートのハイライト

すべてのワークフローの中心となる、より高速で高性能なエディターです。今週は、よりスムーズなスクロールと、より高速で軽量な構文ハイライトをオプトインで利用できるようになり、VS Code内で直接PDFのプレビューが可能になりました。レビューの時期が来たら、エージェントによるセキュリティレビューで隠れたシークレットを検出します。

* [エディターのパフォーマンス](#editor-performance):スムーズなスクロールのためのGPUアクセラレーテッドレンダリングや、WebAssemblyによる高速な構文ハイライトをお試しください。

* [PDFプレビュー](#preview-pdf-files):テキスト検索、アウトラインナビゲーション、ズーム、ソース管理でのサイドバイサイドの差分表示を備えたPDFドキュメントを、VS Code内で直接開くことができます。

* [モデルルーター](#model-router-configuration-editor-experimental): YAMLを記述することなく、モデルルーターを作成および管理できます。

* [Dev Containers](#agents-in-dev-containers): Git認証情報の再利用、最初からやり直すことなくエディターのチャットを継続、DockerなしのWSLコンテナーの試用が可能になりました。

* [変更のレビュー](#change-the-base-branch-for-branch-changes):エージェントの作業を比較するための異なるベースブランチを選択します。

* [シークレットの検出](#detect-secrets-with-security-review-preview): `/security-review`を使用して、パスワードのような構造化されていない資格情報を検出します。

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

コアエディターは、VS Codeにおいてスムーズで応答性の高い体験を実現するための鍵となります。このリリースでは、構文ハイライトとレンダリングのパフォーマンス向上を行いました。

### WebAssemblyによる高速な構文ハイライト（実験的）

**設定**: `setting(editor.textMateWebAssembly)`

大きなファイルでは、ファイル全体がハイライトされるまでに時間がかかることがあります。このリリースでは、TextMate文法を使用してコードをハイライトするライブラリである[vscode-textmate](https://github.com/microsoft/vscode-textmate)の新しいWebAssemblyビルド（新しいRustポートからコンパイルされたもの）をオプトインで有効にできます。

新しい機能により、以前と同じ色が生成され、ほとんどの言語で**2〜3倍高速**に実行され、各行を追跡するためのメモリ使用量が約**半分**になります。パフォーマンス向上の一部はRustポートによるものですが、大部分はTextMate文法で使用される正規表現ライブラリであるOnigurumaの変更に起因しています。これらの変更により、結果を変えずに検索速度が向上します。[Rustポートのpull request](https://github.com/microsoft/vscode-textmate/pull/315)には、これらの変更についての説明とより詳細な測定結果が記載されています。

![各言語のファイルをJavaScriptおよびWebAssemblyビルドのvscode-textmateでトークン化する時間を比較した棒グラフのスクリーンショット: Rustは3.1倍高速、TypeScriptは2.7倍、シェルスクリプトは2.6倍、JavaScriptは2.6倍（201,040行で9.0秒から3.5秒に短縮）、HTMLは2.5倍、PowerShellは2.4倍、Pythonは2.2倍、Markdownは2.1倍、YAMLは1.8倍、JSONは1.6倍、C++は1.5倍、CSSは1.3倍。](images/1_149/textmate-webassembly-speed-2026120101.webp)

![JavaScriptとWebAssemblyビルドのvscode-textmateのメモリ使用量を比較した棒グラフのスクリーンショット: 201,040行のJavaScriptファイルのすべての行の状態を保持する場合、130 MBではなく70 MB（46%減）になり、58言語の123ファイルをトークン化した後のプロセス全体では、937 MBではなく446 MB（52%減）を使用。](images/1_149/textmate-webassembly-memory-2026120101.webp)

試すには、`setting(editor.textMateWebAssembly)`を有効にして**Developer: Reload Window**を実行してください。VS Codeはウィンドウの起動時にこの設定を読み取り、ウィンドウ内のすべての言語に適用されます。

設定をオンにした状態でファイルのハイライト表示が異なる場合は、[issueを作成して](https://github.com/microsoft/vscode/issues)お知らせください。

### エディターでのGPUレンダリング（実験的）

**設定**: `setting(editor.experimentalGpuAcceleration)`

このリリースでは、フレームごとのCPU処理を削減し、大きかったり密度の高いエディターでのスクロールをスムーズに保つ、実験的なGPUアクセラレーテッドレンダラーをお試しいただけます。Rustで記述されてWebAssemblyにコンパイルされており、DOMの代わりにGPUを使用してエディターを描画します。

通常のファイルで違いを感じることは期待しないでください。DOMレンダリングですでに非常に高速であり、最初のビデオでは両方のレンダラーが120フレーム/秒でスクロールします。変わるのは、各フレームにかかる処理の負荷です。GPUレンダリングでは、通常のファイルをスクロールする際のCPU時間が27%削減され、DOMレンダリングでは行ごとに多くの要素が必要となる、行が長くワードラップがオフのファイルでは57%削減されました。また、どちらの場合もGPU時間は少なくなりましたが、大きなファイルでスクロールバーをドラッグする場合のように、すべてのフレームに新しい画面のコードが表示される場合はより多くのGPU時間を使用しました。

<video src="images/1_149/gpu-rendering-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, while scrolling an ordinary file, flinging through a file with long lines, and dragging through a large file. Both scroll at 120 frames per second, and GPU rendering uses 27% to 57% less CPU time per frame. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

エディターの描画量が多いほど、GPUレンダリングの効果が高まります。5Kディスプレイサイズのウィンドウに10 pxのフォントでコードを満たし、空白文字の描画、ブラケットペアガイド、インライアヒント、何千もの検索一致を含めました。どちらのレンダラーも120フレーム/秒でスクロールしましたが、GPUレンダリングのCPU時間は半分になりました。しかし、スクロールバーをドラッグするときのようにすべてのフレームにそのコードの新しい画面が表示された場合、DOMレンダリングは68フレーム/秒に低下したのに対し、GPUレンダリングは115を維持しました。また、低速なコンピュータを模してウィンドウのメインスレッドの速度を4分の1に落とした場合、DOMレンダリングは43フレーム/秒でスクロールし、GPUレンダリングは114でスクロールしました。

<video src="images/1_149/gpu-rendering-heavy-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, in a window the size of a 5K display full of code with whitespace, bracket pair guides, inlay hints, and find matches. Both scroll at 120 frames per second. When dragging through the file, DOM rendering drops to 68 frames per second and GPU rendering keeps 115. With the main thread slowed down four times, DOM rendering scrolls at 43 frames per second and GPU rendering at 114. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

_両方のビデオはMacBook Pro (M5 Pro、120 Hz)で測定されました。_

試すには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定してください。開いているエディターはすぐに新しいレンダラーに切り替わります。ウィンドウでレンダラーが失敗した場合、ウィンドウをリロードするまでエディターはDOMレンダリングに戻ります。[issueを作成して](https://github.com/microsoft/vscode/issues)使用感をお知らせください。

## エージェント

### Dev Containers内のエージェント

**設定**: `setting(chat.agentHost.devContainer.credentialForwarding.enabled)`、`setting(chat.agentHost.devContainer.discovery.enabled)`、`setting(chat.agentHost.devContainer.containerEngine)`

このリリースでは、[Dev Containers](https://code.visualstudio.com/docs/agents/run/dev-containers)でエージェントセッションを実行するためのいくつかの改善が追加されました。

* **Git認証情報の使用** (`setting(chat.agentHost.devContainer.credentialForwarding.enabled)`): Dev Containerセッションは、Gitの設定、認証情報、SSHおよびGPGエージェントを自動的に受け取るため、エージェントは再度サインインすることなく、プッシュ、プライベートリポジトリへのアクセス、コミットへの署名を行うことができます。[ターミナルサンドボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandboxing-in-dev-containers)を使用するセッションは、Gitのユーザー名とメールアドレスのみを受け取ります。[Dev ContainersでのGit認証情報](https://code.visualstudio.com/docs/agents/run/dev-containers#_git-configuration-and-credentials)の詳細をご覧ください。

* **Dev Containerのエディターウィンドウからチャットを継続**:チャットビューの**...**メニューから**Open in Agents Window**を選択すると、新しいチャットを開始する代わりに現在のチャットを継続できます。実験的な`setting(chat.agentHost.devContainer.discovery.enabled)`設定を有効にすると、これらのチャットをエージェントウィンドウにリスト表示することもできます。[Dev Containerチャットの継続](https://code.visualstudio.com/docs/agents/run/dev-containers#_continue-chats-from-dev-container-editor-windows)の詳細をご覧ください。

    <video src="images/1_149/dev-container-discovery-2026120201.mp4" title="Video showing a folder reopened in a Dev Container, its chat continuing in the Agents window, and a new session started from the Dev Container in Remote Environments." autoplay loop controls muted></video>

* **WSLコンテナーでの実行（実験的）** (`setting(chat.agentHost.devContainer.containerEngine)`): Windowsでは、エージェントウィンドウ内のDev ContainersをDockerの代わりに[WSLコンテナー](https://learn.microsoft.com/windows/wsl/wsl-container) (`wslc`、WSL 2.9.3以降)で実行できます。この設定を`wslc`に設定するか、両方が利用可能な場合に選択する場合は`ask`に設定します。Dockerがない場合は、WSLコンテナーが自動的に使用されます。[コンテナーエンジンの選択](https://code.visualstudio.com/docs/agents/run/dev-containers#_choose-a-container-engine-experimental)の詳細をご覧ください。

### Branch Changesのベースブランチの変更

エージェントウィンドウの**Branch Changes**変更セットは、セッションの開始時に記録されたベースブランチに対してセッションの作業を比較します。そのベースが必ずしもレビュー対象として適切であるとは限りません。

[Changesビュー](https://code.visualstudio.com/docs/agents/run/review-code-edits#_review-changes-in-the-agents-window)で変更セットのドロップダウンを開き、**Branch**行にマウスオーバーしてペンアイコンを選択することで、Branch Changesの別のベースブランチを選択できるようになりました。

<video src="images/1_149/update-base-branch.mp4" title="Video showing the base branch being updated for a Branch Changes changeset in the Agents window." autoplay loop controls muted></video>

### キーボードによるセッションの配置

**Setting**: `setting(sessions.splitSizing)`

エージェントウィンドウに複数のセッションを並べて配置している場合、キーボードを使用してそれらを配置できるようになりました。これらは、エディターグループですでに使用しているショートカットと同じです。macOSでは、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

* `kbstyle(Ctrl+K)`を押してから矢印キーを押す:セッションを隣のものと入れ替えます。
* `kbstyle(Ctrl+K)`を押し、次に`kbstyle(Shift)`と矢印キーを押す:レイアウトを変更し、セッションを別のセッションの隣に移動します。
* `kbstyle(Ctrl+K)`を押してから`kbstyle(=)`を押す:すべてのセッションを同じサイズにします。これはエディターグループでも機能します。
* `kbstyle(Ctrl+K Ctrl+M)`: 1つのセッションにすべてのスペースを取らせます。もう一度押すと元に戻ります。

タイトルをドラッグして別のセッションに重ねることで、セッションを入れ替えることもできます。

セッションを開閉してもすべてのサイズを同じに保つには、`setting(sessions.splitSizing)`を`distribute`に設定します。

<video src="images/1_149/session-grid-keyboard-2026112701.mp4" title="Video showing sessions side by side in the Agents window being made the same size, swapped, moved, and maximized with keyboard shortcuts, swapped by dragging, kept the same size with a setting, and editor groups made the same size with the same shortcut." autoplay loop controls muted></video>

### エージェントウィンドウからのプルリクエストコメントの追加（実験的）

**設定**: `setting(chat.experimental.agentsWindowPRComments)`、`setting(chat.experimental.agentsWindowEditorComments)`

以前は、セッションのプルリクエストにレビューコメントを残すにはGitHubに切り替える必要がありました。`setting(chat.experimental.agentsWindowPRComments)`と`setting(chat.experimental.agentsWindowEditorComments)`が有効な場合、エージェントウィンドウ内のプルリクエストの差分の行にコメントし、**Add PR Comment**を選択して、エージェントに送信する代わりにプルリクエストに投稿できます。

![エージェントウィンドウのChangesビュー内の変更された行に、「Add PR Comment」および「Add Feedback」ボタン付きの「New Comment」ウィジェットが表示されているスクリーンショット。](images/1_149/pr-comment-in-agents-window.webp)

### Changesビューでのテストファイルの分離

**設定**: `setting(sessions.changes.testFilePatterns)`

エージェントウィンドウでエージェントの変更をレビューする際、Changesビューやマルチファイル差分エディターでは、テストファイルが実装ファイルとアルファベット順に混ざり合います。テストファイルを分離することで、実装の変更のレビューを簡素化できるようになりました。

**Toggle Details**ドロップダウン、**Files View**サブメニュー、または**Changes**ビューのタイトルメニューから**Separate Test Files**を選択します。

* 一致するテストファイルは、リストビュー、ツリービュー、フローティング詳細、およびモーダル差分サイドバーで、ファイル数のバッジが付いた折りたたみ可能な**Test Files**セクションにグループ化されます。
* マルチリポジトリのセッションでは、テストファイルは各リポジトリ内でグループ化されます。
* Changesマルチファイル差分エディターは、テストの差分をソースファイルの後に配置するように順序を並べ替えます。

`setting(sessions.changes.testFilePatterns)`内のデフォルトパターンは、TypeScript、JavaScript、Python、Go、Rust、C、C++、Ruby、C#、Java、Kotlin、PHP、Swift、および標準のテストフォルダーにわたる一般的なテスト規約をカバーしています。この設定は`setting(files.exclude)`と同じグロブマップ形式を使用するため、プロジェクト固有のパターンを追加したり、ユーザー設定またはワークスペース設定で任意のデフォルトパターンを`false`に設定したりできます。[テストファイルの分離とパターンのカスタマイズ](https://code.visualstudio.com/docs/agents/run/review-code-edits#_separate-test-files)の詳細をご覧ください。

<video src="images/1_149/separate-test-files-2026112901.mp4" title="Video showing Separate Test Files being enabled from the Toggle Details dropdown in the Agents window Changes view, grouping test files into a collapsible Test Files section, reordering diffs in the multi-file diff editor, collapsing the section, and switching to tree view." autoplay loop controls muted></video>

## チャット

### モデルルーター設定エディター（実験的）

**設定**: `setting(chat.copilot.modelRouter.enabled)`

1.147で[モデルルーターを導入して](https://code.visualstudio.com/updates/v1_147#_decision-model-based-model-routers-experimental)以来、見つけやすく、作成しやすく、理解しやすくするための改善を行ってきました。[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)を使用すると、どのような種類の作業にどのモデルを使用したいかを記述し、ルーターがそれらのルートからチャット用のモデルを選択します。

ルーターには、モデルピッカーに独自の**Routers**タブが用意されるようになりました。そこでルーターを選択したり、詳細を開いてルートを確認したり、チャットから離れることなく**New Router**を選択して追加したりできます。モデルピッカーで検索すると、モデルとともにルーターも検索されます。すべての新しいチャットをルーターで開始するには、`setting(chat.defaultModel)`を`model-router:`と、`.model-router.yaml`を除いたルーターのファイル名（`model-router:daily-driver`など）に設定します。

![Routersタブ上のモデルピッカーのスクリーンショット。Detailsリンク付きで選択されたDaily Driverルーター、Docs Reviewという名前の2つ目のルーター、およびNew Routerが表示されています。](images/1_149/model-router-picker-2026120101.webp)

また、YAMLファイルとしてルーターを記述する必要もなくなりました。コマンドパレットから**Chat: Manage Language Models**を実行し、新しい**Model Routers**タブを選択すると、すべてのルーターとそのルートを表示および検索できます。**Add Router**を選択してフォームで作成します。名前と説明を入力し、ルートごとにモデルを選択し、使用するタイミングを記述し、オプションでエージェントへのガイダンスを追加します。同じリストから**Route switching**を有効にすると、作業内容が明確に変わったときにチャットを別のルートに移動させたり、**Edit with AI**でルーターを洗練させたりすることができます。

![Language Modelsの隣にあるModel Routersタブのスクリーンショット。Daily DriverおよびDocs Reviewルーターとそのルート、モデル、各ルートの使用タイミング、Add Routerボタン、および各ルーターのRoute switchingトグルがリストされています。](images/1_149/model-routers-editor-2026120101.webp)

![名前、説明、およびルート設定のフィールドがあるNew Model Routerフォームを示すスクリーンショット。](images/1_149/model-router-form-2026113001.webp)

また、ルーターがなぜそのルートを選択したのか気になった場合は、確認できるようになりました。応答の上のルーティングラインには、ルーターが選択したルートとモデルが表示されます。それを選択すると、チャットの横にルーターの決定内容（提示されたルート、決定モデルがそれぞれに付けたスコア、メッセージと一緒に送信された内容、決定にかかった時間）が開きます。

<video src="images/1_149/model-router-decisions-2026120101.mp4" title="Video showing the routing line Daily Driver picked its quick route on Claude Haiku 5.5 being selected above a chat response, which opens the router's decisions beside the chat with the message, what was sent with it, and the scores of the quick and build routes." autoplay loop controls muted></video>

モデルルーターはまだ実験的であり、フィードバックをもとに今後の展開が形作られます。[issueを作成して](https://github.com/microsoft/vscode/issues)、どのようなルートが機能するか、またルーターが間違ったルートを選択した場所をお知らせください。

### セキュリティレビューによるシークレットの検出（プレビュー）

**設定**: `setting(chat.copilot.securityReview.secretDetection.enabled)`

Copilotハネスセッションで`/security-review`を使用してエージェントによるセキュリティレビューを実行する場合、GitHubの専用シークレット検出モデルを使用して、パスワードなどの認識可能なトークン形式を持たない資格情報も検出するようにオプトインできます。この設定は、新規および再開されたセッションに適用され、組織によってプレビュー機能が許可されている必要があります。[シークレットスキャン](https://docs.github.com/code-security/concepts/secret-security/secret-scanning)の詳細をご覧ください。

スキャンはデフォルトでオフになっており、Secret Protection AIクレジットSKUの下でAIクレジットを消費します。

### リアルタイムチャット応答統計（実験的）

**設定**: `setting(chat.responseStats)`、`setting(chat.responseStatsTokens)`

エージェントが長期のタスクに取り組んでいるとき、どれくらいの時間実行されているのか、あるいはまだ出力を生成しているのかを把握するのは困難です。

応答の実行中、応答の下部にある[進捗インジケーター](https://code.visualstudio.com/docs/chat/chat-overview#_customize-the-chat-display)には、進捗メッセージの後に作業時間と出力トークン（`Bribing the hamster · 47s · 879 tokens`など）が表示されます。作業時間には、確認を待っている時間は含まれません。

<video src="images/1_149/chat-response-stats-2026120101.mp4" title="Video showing the progress indicator of a running chat response. After the message Bribing the hamster, the working time counts up from 47 to 51 seconds and the output token count goes from 879 to 1.8k tokens." autoplay loop controls muted></video>

統計の表示内容を変更するには、次の設定を使用します。

* `setting(chat.responseStats)`:進捗メッセージの後（デフォルトの`progressWithMessage`）、進捗メッセージの代わりに（`progress`）、チャットタイトルの横に（`title`）、またはまったく表示しない（`off`）のいずれかで統計を表示します。
* `setting(chat.responseStatsTokens)`:最新のモデル呼び出しの出力速度を1秒あたりのトークン数（Stableのデフォルトである`speed`、`62 tk/s`など）で表示するか、これまでの応答の出力トークン（Insidersのデフォルトである`count`、ビデオのように）で表示します。速度は、エージェントがモデル呼び出しのタイミングを報告する場合にのみ表示されます。

## エディターのエクスペリエンス

### PDFファイルのプレビュー

PDFファイルがバイナリファイルであるというメッセージの代わりに、読み取り専用のプレビューで開くようになりました。このプレビューでは[PDF.js](https://mozilla.github.io/pdf.js/)が使用され、デスクトップおよびWeb版のVS Codeで動作します。PDFファイルを開く拡張機能をインストールしている場合は、引き続きその拡張機能で開きます。

* `kbstyle(Ctrl+F)`でドキュメントを検索します。一致する箇所がハイライトされ、カウントされます。
* `kbstyle(Ctrl+G)`で番号またはラベルによってページに移動するか、`kbstyle(Ctrl+Shift+O)`でドキュメントのアウトラインのセクションに移動します。
* エディターのタイトルやステータスバー、または`kbstyle(Ctrl)`とマウスホイールを使用してズームします。
* テキストの選択とコピーを行い、ドキュメントのリンクに従います。

macOSでは、`kbstyle(Ctrl+G)`を除き、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

ファイルがディスク上で変更されると、プレビューが再読み込みされ、位置が保持されます。ソース管理ビューから変更されたPDFを開くと、2つのバージョンが並べて表示されます。

<video src="images/1_149/pdf-preview-2026112701.mp4" title="Video showing a PDF file opening in the PDF preview, going to a section of its outline, finding text, going to a page, zooming in on a photo, and the two versions of a changed PDF side by side in the Source Control diff." autoplay loop controls muted></video>

### 統合ブラウザータブの複製

[統合ブラウザー](https://code.visualstudio.com/docs/debugtest/integrated-browser)のタブを右クリックし、**Duplicate Tab**を選択して、同じページをその隣の新しいタブで開くことができるようになりました。

### Waylandでキーボードレイアウトに一致するキーボードショートカット

**設定**: `setting(keyboard.waylandKeymap)`

WaylandセッションのLinuxでは、キーボードレイアウトがUSレイアウトではない場合に、キーボードショートカットが間違ったコマンドを実行することがありました。VS CodeはXWaylandからレイアウトを取得していましたが、XWaylandはUSレイアウトや以前に使用したレイアウトを報告することがよくありました。たとえば、フランスのAZERTYレイアウトでは、`kbstyle(Ctrl+Z)`は元に戻すのではなくエディターを閉じ、プログラマ向けDvorakでは、**Toggle Terminal**ショートカットでズームインしました。

このリリースでは、VS CodeはWaylandコンポジターからレイアウトを読み取ります。ショートカットは割り当てられたコマンドを実行し、メニューやキーボードショートカットエディターにはレイアウトの文字が表示されます。VS Codeの実行中にレイアウトを別のもの（フランス語からドイツ語など）に変更した場合、ショートカットは再起動なしで新しいレイアウトに従います。VS Codeが[キーボードレイアウト](https://code.visualstudio.com/docs/configure/keybindings#_keyboard-layouts)を処理する方法の詳細をご覧ください。

これは、キーマップに1つのレイアウトがある場合に適用されます。`us,ru`などの複数のレイアウトを持つキーマップは、以前と同様にXWaylandから読み取られます。GNOMEはシステム言語のレイアウトをキーマップに追加するため、GNOMEでは、両方がドイツ語である場合など、レイアウトがシステム言語と一致する場合にこれが適用されます。

XWaylandからレイアウトを再度読み取るには、`setting(keyboard.waylandKeymap)`を`false`に設定してVS Codeを再起動してください。VS Codeは起動時にこの設定を読み取るため、ウィンドウをリロードするだけでは十分ではありません。

## 非推奨となった機能と設定

### このリリースでの新しい非推奨

なし

### 今後の非推奨

* [ローカルハーネスは非推奨となり](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)、2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献者:

* [@jimmylewis (Jimmy Lewis)](https://github.com/jimmylewis):拡張機能のMarketplaceネイティブの非推奨をサポート[PR #346881](https://github.com/microsoft/vscode/pull/346881)
* [@wasim-builds (MOHAMMED WASIM KHAN)](https://github.com/wasim-builds): fix(terminal):マルチフォルダーワークスペースでターミナルを作成する際の期限切れのServicesAccessorを回避[PR #350912](https://github.com/microsoft/vscode/pull/350912)
* [@rparth07 (Parth Raiyani)](https://github.com/rparth07): feat:タブ複製機能のサポートを追加[PR #340912](https://github.com/microsoft/vscode/pull/340912)

### issueトラッキング

issueトラッキングへの貢献者:

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

<!-- RELEASE_THANK_YOU_END -->
---

新機能の準備ができたらすぐに試していただけることを大変ありがたく思っておりますので、ぜひ頻繁にこちらをチェックして新機能をご確認ください。

>以前のVS Codeバージョンのリリースノートを読むには、[code.visualstudio.com](https://code.visualstudio.com)の[更新情報](https://code.visualstudio.com/updates)にアクセスしてください。

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

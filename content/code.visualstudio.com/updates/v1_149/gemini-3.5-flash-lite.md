---
Order: 159
TOCTitle: "1.149"
PageTitle: "Visual Studio Code 1.149"
MetaDescription: "Visual Studio Code 1.149の新機能をご覧ください"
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

**Update 1.149.1**:このアップデートでは、こちらの[セキュリティ上の問題](https://github.com/microsoft/vscode/issues?q=is%3Aissue+is%3Aclosed+milestone%3A1.149.1)に対処しています。

<!-- DOWNLOAD_LINKS_PLACEHOLDER -->

<!-- RELEASE_HIGHLIGHTS_START -->
## リリースハイライト

すべてのワークフローの中心となる、より高速で高機能なエディターです。今週は、スムーズなスクロール、より高速で軽量なシンタックスハイライトがオプトインで利用できるようになり、VS Code内で直接PDFをプレビューできるようになります。レビューの際には、エージェントによるセキュリティレビューで隠されたシークレットを検出し、キャッチします。

* [エディターのパフォーマンス](#editor-performance):よりスムーズなスクロールのためのGPUアクセラレーションによるレンダリングや、WebAssemblyによる高速なシンタックスハイライトをお試しください。

* [PDFプレビュー](#preview-pdf-files):テキスト検索、アウトラインナビゲーション、ズーム、ソース管理でのサイドバイサイドのdiffを備えたPDFドキュメントをVS Code内で直接開くことができます。

* [モデルルーター](#model-router-configuration-editor-experimental): YAMLを書かずにモデルルーターを作成および管理できます。

* [Dev Containers](#agents-in-dev-containers): Git認証情報の再利用、最初からやり直す必要のないエディターチャットの継続、DockerなしでのWSLコンテナーの試用が可能です。

* [変更のレビュー](#change-the-base-branch-for-branch-changes):エージェントの作業を比較するための異なるベースブランチを選択します。

* [シークレット検出](#detect-secrets-with-security-review-preview): `/security-review`を使用して、パスワードなどの非構造化認証情報を検出します。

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

コアエディターは、VS Codeでスムーズで応答性の高いエクスペリエンスを実現するための鍵となります。このリリースでは、シンタックスハイライトとレンダリングのパフォーマンスを改善しました。

### WebAssemblyによる高速なシンタックスハイライト（実験的機能）

**設定**: `setting(editor.textMateWebAssembly)`

大きなファイルでは、ファイル全体がハイライトされるまでに時間がかかることがあります。このリリースでは、TextMate文法を使用してコードをハイライトするライブラリである[vscode-textmate](https://github.com/microsoft/vscode-textmate)の新しいWebAssemblyビルドにオプトインできます。これは新しいRustへの移植版からコンパイルされています。

新しいエクスペリエンスは以前と同じ色を生成し、ほとんどの言語で**2〜3倍高速**に動作し、各行を追跡するために使用するメモリが**約半分**になります。この速度向上の一部はRustへの移植によるものですが、大部分はTextMate文法で使用される正規表現ライブラリであるOnigurumaの変更によるものです。これらの変更により、結果を変えることなく検索が高速化されます。[Rust移植版のpull request](https://github.com/microsoft/vscode-textmate/pull/315)には、これらの変更に関する説明とより詳細な測定値が記載されています。

![vscode-textmateのJavaScript版とWebAssembly版で各言語のファイルをトークン化する時間を比較した棒グラフのスクリーンショット: Rustが3.1倍高速、TypeScriptが2.7倍、シェルスクリプトが2.6倍、JavaScriptが2.6倍（201,040行で9.0秒から3.5秒に短縮）、HTMLが2.5倍、PowerShellが2.4倍、Pythonが2.2倍、Markdownが2.1倍、YAMLが1.8倍、JSONが1.6倍、C++が1.5倍、CSSが1.3倍となっています。](images/1_149/textmate-webassembly-speed-2026120101.webp)

![vscode-textmateのJavaScript版とWebAssembly版のメモリ使用量を比較した棒グラフのスクリーンショット: 201,040行のJavaScriptファイルのすべての行の状態を保持するのにかかるメモリが130 MBから70 MB（46%削減）に減少しています。また、58言語の123ファイルをトークン化した後のプロセス全体のメモリ使用量が937 MBから446 MB（52%削減）に減少しています。](images/1_149/textmate-webassembly-memory-2026120101.webp)

試してみるには、`setting(editor.textMateWebAssembly)`を有効にして**Developer: Reload Window**を実行してください。VS Codeはこの設定をウィンドウの起動時に読み込み、ウィンドウ内のすべての言語に適用されます。

設定をオンにした状態でファイルのハイライト表示が異なる場合は、[issueを登録](https://github.com/microsoft/vscode/issues)してお知らせください。

### エディターでのGPUレンダリング（実験的機能）

**設定**: `setting(editor.experimentalGpuAcceleration)`

このリリースでは、フレームごとのCPU処理を削減し、大規模または高密度のエディターでスムーズなスクロールを維持する、実験的なGPUアクセラレーションレンダラーをお試しいただけます。Rustで記述されWebAssemblyにコンパイルされており、DOMではなくGPUを使用してエディターを描画します。

通常のファイルで違いを感じられるわけではありません。DOMレンダリングはすでに非常に高速であり、最初の動画では両方のレンダラーが120フレーム/秒でスクロールします。変わるのは、各フレームにかかる処理の負荷です。GPUレンダリングでは、通常のファイルのスクロールにおけるCPU時間が27%削減され、長い行があり単語の折り返しが無効なファイル（DOMレンダリングでは行ごとに多くの要素が必要になるファイル）では57%削減されました。また、どちらの場合もGPU時間についても少なくなりましたが、大容量ファイルをスクロールバーでドラッグする場合のように、すべてのフレームに新しい画面のコードが表示される場合は多くなります。

<video src="images/1_149/gpu-rendering-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, while scrolling an ordinary file, flinging through a file with long lines, and dragging through a large file. Both scroll at 120 frames per second, and GPU rendering uses 27% to 57% less CPU time per frame. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

エディターが描画しなければならない量が多いほど、GPUレンダリングが役立ちます。5Kディスプレイサイズのウィンドウに10pxのフォントのコードでいっぱいになるようにし、空白のレンダリング、ブラケットペアガイド、インライアヒント、何千もの検索一致を含めました。両方のレンダラーとも120フレーム/秒でスクロールできましたが、GPUレンダリングは半分のCPU時間で実現しました。しかし、スクロールバーをドラッグする場合のように、そのコードの新しい画面がすべてのフレームに表示されると、DOMレンダリングは68フレーム/秒に低下したのに対し、GPUレンダリングは115を維持しました。さらに、低速なコンピューターを模倣するためにウィンドウのメインスレッドを4分の1に速度低下させた場合、DOMレンダリングは43フレーム/秒、GPUレンダリングは114フレーム/秒でスクロールしました。

<video src="images/1_149/gpu-rendering-heavy-2026120101.mp4" title="Video showing a comparison of DOM rendering, on the left, with GPU rendering, on the right, in a window the size of a 5K display full of code with whitespace, bracket pair guides, inlay hints, and find matches. Both scroll at 120 frames per second. When dragging through the file, DOM rendering drops to 68 frames per second and GPU rendering keeps 115. With the main thread slowed down four times, DOM rendering scrolls at 43 frames per second and GPU rendering at 114. A closing table lists the frame rate, CPU time, and GPU time per frame of each case." autoplay loop controls muted></video>

_両方の動画はMacBook Pro（M5 Pro、120 Hz）で測定されました。_

試してみるには、`setting(editor.experimentalGpuAcceleration)`を`on`に設定します。開いているエディターはすぐに新しいレンダラーに切り替わります。ウィンドウでレンダラーが失敗した場合、ウィンドウを再読み込みするまでエディターはDOMレンダリングに戻ります。[issueを登録](https://github.com/microsoft/vscode/issues)して、使用感をお知らせください。

## エージェント

### Dev Containersでのエージェント

**設定**: `setting(chat.agentHost.devContainer.credentialForwarding.enabled)`, `setting(chat.agentHost.devContainer.discovery.enabled)`, `setting(chat.agentHost.devContainer.containerEngine)`

このリリースでは、[Dev Containers](https://code.visualstudio.com/docs/agents/run/dev-containers)でエージェントセッションを実行するためのいくつかの機能改善が追加されています。

* **Git認証情報の使用**（`setting(chat.agentHost.devContainer.credentialForwarding.enabled)`）：Dev Containerセッションには、Gitの構成、認証情報、SSHおよびGPGエージェントが自動的に渡されるため、エージェントは再度サインインすることなく、プッシュ、プライベートリポジトリへのアクセス、コミットへの署名を行うことができます。[ターミナルサンドボックス](https://code.visualstudio.com/docs/agents/run/agent-sandboxing#_use-sandboxing-in-dev-containers)を使用するセッションには、Gitのユーザー名とメールアドレスのみが渡されます。[Dev ContainersでのGit認証情報](https://code.visualstudio.com/docs/agents/run/dev-containers#_git-configuration-and-credentials)の詳細をご覧ください。

* **Dev Containerのエディターウィンドウからチャットを継続する**：チャットビューの**...**メニューから**Open in Agents Window**を選択すると、新しくチャットを開始する代わりに現在のチャットを継続できます。実験的な`setting(chat.agentHost.devContainer.discovery.enabled)`設定を有効にすると、これらのチャットをエージェントウィンドウにリスト表示することもできます。[Dev Containerのチャットの継続](https://code.visualstudio.com/docs/agents/run/dev-containers#_continue-chats-from-dev-container-editor-windows)の詳細をご覧ください。

    <video src="images/1_149/dev-container-discovery-2026120201.mp4" title="Video showing a folder reopened in a Dev Container, its chat continuing in the Agents window, and a new session started from the Dev Container in Remote Environments." autoplay loop controls muted></video>

* **WSLコンテナーでの実行（実験的機能）**（`setting(chat.agentHost.devContainer.containerEngine)`）：Windowsでは、エージェントウィンドウ内のDev ContainersをDockerの代わりに[WSLコンテナー](https://learn.microsoft.com/windows/wsl/wsl-container)（`wslc`、WSL 2.9.3以降）で実行できます。この設定を`wslc`に設定するか、両方が利用可能な場合に選択する場合は`ask`に設定します。Dockerがない場合は、WSLコンテナーが自動的に使用されます。[コンテナーエンジンの選択](https://code.visualstudio.com/docs/agents/run/dev-containers#_choose-a-container-engine-experimental)の詳細をご覧ください。

### Branch Changesのベースブランチを変更する

エージェントウィンドウの**Branch Changes**チェンジセットは、セッションの開始時に記録されたベースブランチに対してセッションの作業を比較します。そのベースが、必ずしもレビューの対象として適切であるとは限りません。

[変更ビュー](https://code.visualstudio.com/docs/agents/run/review-code-edits#_review-changes-in-the-agents-window)でチェンジセットのドロップダウンを開き、**Branch**の行にマウスオーバーしてペンのアイコンを選択することで、Branch Changesの別のベースブランチを選択できるようになりました。

<video src="images/1_149/update-base-branch.mp4" title="Video showing the base branch being updated for a Branch Changes changeset in the Agents window." autoplay loop controls muted></video>

### キーボードでセッションを配置する

**設定**: `setting(sessions.splitSizing)`

エージェントウィンドウに複数のセッションを並べて配置している場合、キーボードを使用して配置を整理できるようになりました。これらは、エディターグループですでに使用しているショートカットと同じです。macOSでは、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

* `kbstyle(Ctrl+K)`を押してから矢印キーを押します：セッションを隣のセッションと入れ替えます。
* `kbstyle(Ctrl+K)`を押してから`kbstyle(Shift)`と矢印キーを押します：セッションをもう一方のセッションの隣に移動し、レイアウトを変更します。
* `kbstyle(Ctrl+K)`を押してから`kbstyle(=)`を押します：すべてのセッションを同じサイズにします。これはエディターグループでも機能します。
* `kbstyle(Ctrl+K Ctrl+M)`：1つのセッションにすべてのスペースを占有させます。もう一度押すと元に戻ります。

タイトルをドラッグして別のセッションの上にドロップし、セッションを入れ替えることもできます。

セッションを開閉してもすべてのサイズを同じに保つには、`setting(sessions.splitSizing)`を`distribute`に設定します。

<video src="images/1_149/session-grid-keyboard-2026112701.mp4" title="Video showing sessions side by side in the Agents window being made the same size, swapped, moved, and maximized with keyboard shortcuts, swapped by dragging, kept the same size with a setting, and editor groups made the same size with the same shortcut." autoplay loop controls muted></video>

### エージェントウィンドウからプルリクエストのコメントを追加する（実験的機能）

**設定**: `setting(chat.experimental.agentsWindowPRComments)`, `setting(chat.experimental.agentsWindowEditorComments)`

以前は、セッションのプルリクエストに残すレビューコメントを作成するには、GitHubに切り替える必要がありました。`setting(chat.experimental.agentsWindowPRComments)`と`setting(chat.experimental.agentsWindowEditorComments)`を有効にすると、エージェントウィンドウ内のプルリクエストのdiffの行にコメントし、**Add PR Comment**を選択して、エージェントに送信する代わりにプルリクエストに投稿することができます。

![エージェントウィンドウの変更ビューの変更された行にある「New Comment」ウィジェットのスクリーンショット。「Add PR Comment」および「Add Feedback」ボタンが表示されています。](images/1_149/pr-comment-in-agents-window.webp)

### 変更ビューでテストファイルを分離する

**設定**: `setting(sessions.changes.testFilePatterns)`

エージェントウィンドウでエージェントの変更をレビューする際、変更ビューやマルチファイルdiffエディターでは、テストファイルが実装ファイルとアルファベット順に混在します。テストファイルを分離することで、実装の変更のレビューを簡素化できるようになりました。

**Toggle Details**ドロップダウン、**Files View**サブメニュー、または**Changes**ビューのタイトルメニューから**Separate Test Files**を選択します。

* 一致するテストファイルは、リストビュー、ツリービュー、フローティング詳細、モーダルdiffサイドバーで、ファイル数バッジ付きの折りたたみ可能な**Test Files**セクションにグループ化されます。
* マルチリポジトリセッションでは、テストファイルは各リポジトリ内でグループ化されます。
* Changesのマルチファイルdiffエディターは、それに合わせてdiffを並べ替え、ソースファイルの後にテストのdiffを配置します。

`setting(sessions.changes.testFilePatterns)`のデフォルトパターンは、TypeScript、JavaScript、Python、Go、Rust、C、C++、Ruby、C#、Java、Kotlin、PHP、Swift、および標準のテストフォルダー全体における一般的なテストの規約をカバーしています。この設定では`setting(files.exclude)`と同じグロブマップ形式が使用されるため、プロジェクト固有のパターンを追加したり、ユーザー設定やワークスペース設定で任意のデフォルトパターンを`false`に設定したりできます。[テストファイルの分離とパターンのカスタマイズ](https://code.visualstudio.com/docs/agents/run/review-code-edits#_separate-test-files)の詳細をご覧ください。

<video src="images/1_149/separate-test-files-2026112901.mp4" title="Video showing Separate Test Files being enabled from the Toggle Details dropdown in the Agents window Changes view, grouping test files into a collapsible Test Files section, reordering diffs in the multi-file diff editor, collapsing the section, and switching to tree view." autoplay loop controls muted></video>

## チャット

### モデルルーター設定エディター（実験的機能）

**設定**: `setting(chat.copilot.modelRouter.enabled)`

1.147で[モデルルーターを導入して](https://code.visualstudio.com/updates/v1_147#_decision-model-based-model-routers-experimental)以来、ルーターの検索、作成、理解がより簡単になりました。[モデルルーター](https://code.visualstudio.com/docs/agent-customization/automatic-model-selection#_use-model-routers)を使用すると、どのような種類の作業にどのモデルを使用したいかを記述し、ルーターがそれらのルートからチャット用のモデルを選択します。

ルーターには、モデルピッカーに独自の**Routers**タブが用意されるようになりました。そこで選択したり、詳細を開いてルートを確認したり、**New Router**を選択してチャットを離れることなくルーターを追加したりできます。モデルピッカーで検索すると、モデルとともにルーターも検索されます。すべての新しいチャットをルーターで開始するには、`setting(chat.defaultModel)`を`model-router:`と、`.model-router.yaml`を除いたルーターのファイル名（`model-router:daily-driver`など）に設定します。

![「Routers」タブが選択されたモデルピッカーのスクリーンショット。詳細へのリンクがある選択された「Daily Driver」ルーター、「Docs Review」という2つ目のルーター、および「New Router」が表示されています。](images/1_149/model-router-picker-2026120101.webp)

また、ルーターをYAMLファイルとして記述する必要もなくなりました。コマンドパレットから**Chat: Manage Language Models**を実行し、新しい**Model Routers**タブを選択すると、すべてのルーターとそのルートを表示および検索できます。**Add Router**を選択してフォームで作成します。名前と説明を入力し、ルートごとにモデルを選択し、使用するタイミングを記述し、必要に応じてエージェントへのガイダンスを追加します。同じリストから、作業が明確に変更されたときにチャットを別のルートに移動できるようにする**Route switching**を有効にするか、**Edit with AI**でルーターを洗練させることができます。

![Language Modelsの隣にあるModel Routersタブのスクリーンショット。Daily DriverおよびDocs Reviewルーターがそのルート、モデル、各ルートの使用タイミング、Add Routerボタン、および各ルーターのRoute switchingトグルとともにリスト表示されています。](images/1_149/model-routers-editor-2026120101.webp)

![名前、説明、ルート設定のフィールドがある「New Model Router」フォームのスクリーンショット。](images/1_149/model-router-form-2026113001.webp)

また、ルーターが特定のルートを選択した理由が気になる場合は、確認できるようになりました。応答の上にあるルーティング行には、ルーターが選択したルートとモデルが表示されます。それを選択すると、チャットの横にルーターの決定内容が開きます。提示されたルート、決定モデルがそれぞれに付けたスコア、メッセージと一緒に送信された内容、決定にかかった時間が表示されます。

<video src="images/1_149/model-router-decisions-2026120101.mp4" title="Video showing the routing line Daily Driver picked its quick route on Claude Haiku 5.5 being selected above a chat response, which opens the router's decisions beside the chat with the message, what was sent with it, and the scores of the quick and build routes." autoplay loop controls muted></video>

モデルルーターは依然として実験的機能であり、皆様からのフィードバックが今後の方向性を決定づけます。[issueを登録](https://github.com/microsoft/vscode/issues)して、どのルートが機能しているか、ルーターが間違ったルートを選択した場所などをお知らせください。

### セキュリティレビューによるシークレットの検出（プレビュー）

**設定**: `setting(chat.copilot.securityReview.secretDetection.enabled)`

Copilotハーネスセッションで`/security-review`を使用したエージェントによるセキュリティレビューを実行する際に、GitHubの目的に特化したシークレット検出モデルを使用して、パスワードなど認識可能なトークン形式を持たない認証情報も検出するようにオプトインできます。この設定は、新規および再開されたセッションに適用され、組織でプレビュー機能が許可されている必要があります。[シークレットスキャン](https://docs.github.com/code-security/concepts/secret-security/secret-scanning)の詳細をご覧ください。

このスキャンはデフォルトではオフになっており、Secret Protection AIクレジットSKUの下でAIクレジットを消費します。

### リアルタイムのチャット応答統計（実験的機能）

**設定**: `setting(chat.responseStats)`, `setting(chat.responseStatsTokens)`

エージェントが長期にわたるタスクに取り組んでいるとき、実行されてからどれくらい経過したのか、あるいはまだ出力を生成しているのかを判断するのは困難です。

応答の実行中、応答の下部にある[進捗インジケーター](https://code.visualstudio.com/docs/chat/chat-overview#_customize-the-chat-display)には、進捗メッセージの後に稼働時間と出力トークンが表示されます（`Bribing the hamster · 47s · 879 tokens`など）。稼働時間には、確認を待機している時間は含まれません。

<video src="images/1_149/chat-response-stats-2026120101.mp4" title="Video showing the progress indicator of a running chat response. After the message Bribing the hamster, the working time counts up from 47 to 51 seconds and the output token count goes from 879 to 1.8k tokens." autoplay loop controls muted></video>

これらの設定を使用して、統計に表示する内容を変更します。

* `setting(chat.responseStats)`：進捗メッセージの後（`progressWithMessage`、デフォルト）、進捗メッセージの場所（`progress`）、チャットタイトルの横（`title`）、またはまったく表示しない（`off`）のいずれかで統計を表示します。
* `setting(chat.responseStatsTokens)`：最新のモデル呼び出しの出力速度を秒あたりのトークン数で表示します（`speed`、Stableでのデフォルト。`62 tk/s`など）、またはこれまでの応答の出力トークンを表示します（`count`、Insidersでのデフォルト。動画のように表示されます）。速度は、エージェントがモデル呼び出しのタイミングを報告する場合にのみ表示されます。

## エディターのエクスペリエンス

### PDFファイルのプレビュー

PDFファイルが、ファイルがバイナリであるというメッセージではなく、読み取り専用のプレビューで開くようになりました。このプレビューでは[PDF.js](https://mozilla.github.io/pdf.js/)を使用しており、デスクトップおよびWeb版VS Codeで動作します。PDFファイルを開く拡張機能をインストールしている場合は、引き続きその拡張機能で開かれます。

* `kbstyle(Ctrl+F)`を使用してドキュメントを検索します。一致する箇所がハイライトされ、カウントされます。
* `kbstyle(Ctrl+G)`を使用して番号やラベルでページに移動するか、`kbstyle(Ctrl+Shift+O)`を使用してドキュメントのアウトラインのセクションに移動します。
* エディターのタイトルやステータスバーから、または`kbstyle(Ctrl)`とマウスホイールを使用してズームします。
* テキストの選択とコピー、およびドキュメント内のリンクへのアクセスを行います。

macOSでは、`kbstyle(Ctrl+G)`を除き、`kbstyle(Ctrl)`の代わりに`kbstyle(Cmd)`を使用します。

ディスク上でファイルが変更されると、プレビューが再読み込みされ、位置が保持されます。ソース管理ビューから変更されたPDFを開くと、2つのバージョンが並べて表示されます。

<video src="images/1_149/pdf-preview-2026112701.mp4" title="Video showing a PDF file opening in the PDF preview, going to a section of its outline, finding text, going to a page, zooming in on a photo, and the two versions of a changed PDF side by side in the Source Control diff." autoplay loop controls muted></video>

### 統合ブラウザータブを複製する

[統合ブラウザー](https://code.visualstudio.com/docs/debugtest/integrated-browser)タブを右クリックして**Duplicate Tab**を選択し、同じページをその隣の新しいタブで開くことができるようになりました。

### Waylandでキーボードショートカットがキーボードレイアウトに一致するようになる

**設定**: `setting(keyboard.waylandKeymap)`

Waylandセッション上のLinuxでは、キーボードレイアウトがUSレイアウトでない場合、キーボードショートカットが誤ったコマンドを実行することがありました。VS CodeはXWaylandからレイアウトを取得していましたが、XWaylandはUSレイアウトや以前に使用したレイアウトを報告することがよくあります。たとえば、フランス語のAZERTYレイアウトでは、`kbstyle(Ctrl+Z)`は元に戻すのではなくエディターを閉じ、Programmer Dvorakでは**Toggle Terminal**ショートカットでズームインしていました。

このリリースでは、VS CodeはWaylandコンポジターからレイアウトを読み込みます。ショートカットは割り当てられたコマンドを実行し、メニューやキーボードショートカットエディターにはレイアウトの文字が表示されます。VS Codeの実行中にレイアウトを別のもの（フランス語からドイツ語など）に変更した場合も、再起動なしでショートカットが新しいレイアウトに追従します。VS Codeでの[キーボードレイアウト](https://code.visualstudio.com/docs/configure/keybindings#_keyboard-layouts)の処理方法の詳細をご覧ください。

これは、キーマップに1つのレイアウトがある場合に適用されます。`us,ru`などの複数のレイアウトを持つキーマップは、従来どおりXWaylandから読み取られます。GNOMEはシステム言語のレイアウトをキーマップに追加するため、GNOMEでは、両方がドイツ語である場合など、レイアウトがシステム言語と一致する場合にこれが適用されます。

XWaylandからレイアウトを再度読み取るには、`setting(keyboard.waylandKeymap)`を`false`に設定してVS Codeを再起動します。VS Codeはこの設定を起動時に読み込むため、ウィンドウの再読み込みだけでは不十分です。

## 非推奨となった機能と設定

### このリリースでの新しい非推奨

なし

### 今後非推奨になる予定の機能

* [ローカルハーネスは非推奨となり](https://code.visualstudio.com/updates/v1_146#_copilot-harness-and-deprecation-of-the-local-harness)、2027年2月に削除されます。

<!-- RELEASE_THANK_YOU_START -->
## 謝辞

`vscode`への貢献者：

* [@jimmylewis (Jimmy Lewis)](https://github.com/jimmylewis)：拡張機能のマーケットプレイスネイティブな非推奨をサポート[PR #346881](https://github.com/microsoft/vscode/pull/346881)
* [@wasim-builds (MOHAMMED WASIM KHAN)](https://github.com/wasim-builds)：fix(terminal):マルチフォルダーワークスペースでのターミナル作成時の期限切れのServicesAccessorを回避[PR #350912](https://github.com/microsoft/vscode/pull/350912)
* [@rparth07 (Parth Raiyani)](https://github.com/rparth07)：feat:タブ複製機能のサポートを追加[PR #340912](https://github.com/microsoft/vscode/pull/340912)

### Issueの追跡

issueの追跡への貢献者：

* [@gjsjohnmurray (John Murray)](https://github.com/gjsjohnmurray)
* [@RedCMD (RedCMD)](https://github.com/RedCMD)
* [@IllusionMH (Andrii Dieiev)](https://github.com/IllusionMH)
* [@albertosantini (Alberto Santini)](https://github.com/albertosantini)

<!-- RELEASE_THANK_YOU_END -->
---

新機能の準備ができたらすぐにお試しいただくことを大変嬉しく思います。ぜひ頻繁にこちらを確認して、新機能をご確認ください。

>If you'd like to read release notes for previous VS Code versions, go to [Updates](https://code.visualstudio.com/updates) on [code.visualstudio.com](https://code.visualstudio.com).

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

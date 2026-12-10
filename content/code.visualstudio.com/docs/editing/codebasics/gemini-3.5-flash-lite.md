---
ContentId: DE4EAE2F-4542-4363-BB74-BE47D64141E6
DateApproved: 12/9/2026
MetaDescription: "複数カーソル、検索、フォーマット、折りたたみ、自動括弧閉じを使用して、Visual Studio Codeで効率的にコードを編集します。"
MetaSocialImage: images/codebasics/code-basics-social.png
---
# 基本的な編集

Visual Studio Codeは何よりもまずエディターであり、生産性の高いソースコード編集に必要な機能を備えています。このトピックでは、エディターの基本事項を説明し、コード作成をスムーズに進められるようサポートします。

## キーボードショートカット

コードの記述時にキーボードから手を離さずにいられることは、高い生産性を維持するために非常に重要です。VS Codeには豊富なデフォルトのキーボードショートカットが用意されており、カスタマイズすることも可能です。

* [キーボードショートカットのリファレンス](/docs/configure/keybindings.md#keyboard-shortcuts-reference) -リファレンスシートをダウンロードして、最もよく使用される一般的なキーボードショートカットを確認します。
* [キーマップ拡張機能のインストール](/docs/configure/keybindings.md#keymap-extensions) -キーマップ拡張機能をインストールすることで、VS Codeで古いエディター（Sublime Text、Atom、Vimなど）のキーボードショートカットを使用できます。
* [キーボードショートカットのカスタマイズ](/docs/configure/keybindings.md#keyboard-shortcuts-editor) -デフォルトのキーボードショートカットをご自身のスタイルに合わせて変更します。

## 複数選択（マルチカーソル）

VS Codeは、高速で同時に編集するための複数のカーソルをサポートしています。`kbstyle(Alt+Click)`を使用すると、セカンダリカーソル（細く描画されます）を追加できます。各カーソルは、配置されたコンテキストに基づいて独立して動作します。カーソルを追加する一般的な方法として、<span class="dynamic-keybinding" data-command="editor.action.insertCursorBelow" data-osx="⌥⌘↓" data-win="Ctrl+Alt+Down" data-linux="Shift+Alt+Down"><span class="keybinding">⌥⌘↓</span> (Windows <span class="keybinding">Ctrl+Alt+Down</span>, Linux <span class="keybinding">Shift+Alt+Down</span>)</span>または<span class="dynamic-keybinding" data-command="editor.action.insertCursorAbove" data-osx="⌥⌘↑" data-win="Ctrl+Alt+Up" data-linux="Shift+Alt+Up"><span class="keybinding">⌥⌘↑</span> (Windows <span class="keybinding">Ctrl+Alt+Up</span>, Linux <span class="keybinding">Shift+Alt+Up</span>)</span>を使用して、下または上にカーソルを挿入します。

> [!NOTE]
> グラフィックスカードのドライバー（NVIDIAなど）が、これらのデフォルトのショートカットを上書きする場合があります。

<video src="images/codebasics/multicursor.mp4" title="Video showing Multi-cursor." autoplay loop controls muted></video>

<span class="dynamic-keybinding" data-command="editor.action.addSelectionToNextFindMatch" data-osx="⌘D" data-win="Ctrl+D" data-linux="Ctrl+D"><span class="keybinding">⌘D</span> (Windows, Linux <span class="keybinding">Ctrl+D</span>)</span>は、カーソル位置にある単語、または現在の選択範囲の次の出現箇所を選択します。

>[!TIP]
> マルチカーソル検索の実行中に<span class="dynamic-keybinding" data-command="editor.action.moveSelectionToNextFindMatch" data-osx="⌘K ⌘D" data-win="Ctrl+K Ctrl+D" data-linux="Ctrl+K Ctrl+D"><span class="keybinding">⌘K ⌘D</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+D</span>)</span>を実行すると、一致する次の出現箇所をスキップできます。これにより、繰り返されるテキストを編集する際に不要な選択が追加されるのを防ぐことができます。

<video src="images/codebasics/multicursor-word.mp4" title="Video showing Multi-cursor-next-word." autoplay loop controls muted></video>

> [!TIP]
> また、<span class="dynamic-keybinding" data-command="editor.action.selectHighlights" data-osx="⇧⌘L" data-win="Ctrl+Shift+L" data-linux="Ctrl+Shift+L"><span class="keybinding">⇧⌘L</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+L</span>)</span>を使用してカーソルを追加することもできます。これにより、現在選択されているテキストの各出現箇所に選択範囲が追加されます。

### マルチカーソルモディファイア

複数のカーソルを適用するための修飾キーを、macOSでは`kbstyle(Cmd+Click)`、WindowsおよびLinuxでは`kbstyle(Ctrl+Click)`に変更したい場合は、`setting(editor.multiCursorModifier)`[設定](/docs/configure/settings.md)を使用して変更できます。これにより、Sublime TextやAtomなどの他のエディターから移行してきたユーザーが、慣れ親しんだキー修飾子を継続して使用できるようになります。

この設定には次の値を指定できます。

* `ctrlCmd` - Windowsでは`kbstyle(Ctrl)`、macOSでは`kbstyle(Cmd)`に割り当てられます。
* `alt` -既存のデフォルトである`kbstyle(Alt)`です。

また、**[選択(Selection)]** > **[マルチカーソルにCtrl+Clickを使用(Switch to Ctrl+Click for Multi-Cursor)]**または**[選択(Selection)]** > **[マルチカーソルにAlt+Clickを使用(Switch to Alt+Click for Multi-Cursor)]**メニュー項目を使用して、この設定を素早く切り替えることもできます。

**[定義へ移動(Go to Definition)]**および**[リンクを開く(Open Link)]**のジェスチャーもこの設定を尊重し、競合しないように適応します。たとえば、設定が`ctrlCmd`の場合、`kbstyle(Ctrl/Cmd+Click)`で複数カーソルを追加でき、`kbstyle(Alt+Click)`でリンクを開く、または定義へ移動を呼び出すことができます。

### 選択範囲の縮小/拡大

現在の選択範囲を素早く縮小または拡大します。<span class="dynamic-keybinding" data-command="editor.action.smartSelect.shrink" data-osx="⌃⇧⌘←" data-win="Shift+Alt+Left" data-linux="Shift+Alt+Left"><span class="keybinding">⌃⇧⌘←</span> (Windows, Linux <span class="keybinding">Shift+Alt+Left</span>)</span>および<span class="dynamic-keybinding" data-command="editor.action.smartSelect.expand" data-osx="⌃⇧⌘→" data-win="Shift+Alt+Right" data-linux="Shift+Alt+Right"><span class="keybinding">⌃⇧⌘→</span> (Windows, Linux <span class="keybinding">Shift+Alt+Right</span>)</span>でトリガーします。

<span class="dynamic-keybinding" data-command="editor.action.smartSelect.expand" data-osx="⌃⇧⌘→" data-win="Shift+Alt+Right" data-linux="Shift+Alt+Right"><span class="keybinding">⌃⇧⌘→</span> (Windows, Linux <span class="keybinding">Shift+Alt+Right</span>)</span>で選択範囲を拡大する例は次のとおりです。

<video src="images/codebasics/expandselection.mp4" title="Video showing Expand selection." autoplay loop controls muted></video>

## 列（ボックス）選択

1つの角にカーソルを配置し、`kbstyle(Shift+Alt)`を押したまま反対側の角までドラッグします。

<video src="images/codebasics/column-select.mp4" title="Video showing Column text selection." autoplay loop controls muted></video>

> [!NOTE]
> [マルチカーソルモディファイア](#multi-cursor-modifier)として`kbstyle(Ctrl/Cmd)`を使用している場合、これは`kbstyle(Shift+Ctrl/Cmd)`に変更されます。

macOSおよびWindowsには列選択用のデフォルトのキーボードショートカットもありますが、Linuxにはありません。

キー|コマンド|コマンドID
---|-------|----------
<span class="dynamic-keybinding" data-command="cursorColumnSelectDown" data-osx="⇧↓" data-win="Shift+Down" data-linux="Shift+Down"><span class="keybinding">⇧↓</span> (Windows, Linux <span class="keybinding">Shift+Down</span>)</span>|列選択（下）|`cursorColumnSelectDown`
<span class="dynamic-keybinding" data-command="cursorColumnSelectUp" data-osx="⇧↑" data-win="Shift+Up" data-linux="Shift+Up"><span class="keybinding">⇧↑</span> (Windows, Linux <span class="keybinding">Shift+Up</span>)</span>|列選択（上）|`cursorColumnSelectUp`
<span class="dynamic-keybinding" data-command="cursorColumnSelectLeft" data-osx="⇧←" data-win="Shift+Left" data-linux="Shift+Left"><span class="keybinding">⇧←</span> (Windows, Linux <span class="keybinding">Shift+Left</span>)</span>|列選択（左）|`cursorColumnSelectLeft`
<span class="dynamic-keybinding" data-command="cursorColumnSelectRight" data-osx="⇧→" data-win="Shift+Right" data-linux="Shift+Right"><span class="keybinding">⇧→</span> (Windows, Linux <span class="keybinding">Shift+Right</span>)</span>|列選択（右）|`cursorColumnSelectRight`
<span class="dynamic-keybinding" data-command="cursorColumnSelectPageDown" data-osx="⇧PageDown" data-win="Shift+PageDown" data-linux="Shift+PageDown"><span class="keybinding">⇧PageDown</span> (Windows, Linux <span class="keybinding">Shift+PageDown</span>)</span>|列選択（1ページ下）|`cursorColumnSelectPageDown`
<span class="dynamic-keybinding" data-command="cursorColumnSelectPageUp" data-osx="⇧PageUp" data-win="Shift+PageUp" data-linux="Shift+PageUp"><span class="keybinding">⇧PageUp</span> (Windows, Linux <span class="keybinding">Shift+PageUp</span>)</span>|列選択（1ページ上）|`cursorColumnSelectPageUp`

必要に応じて、`keybindings.json`を[編集](/docs/configure/keybindings.md)して、より慣れ親しんだものにバインドできます。

### 列選択の貼り付け

列選択をコピーして単一のカーソルに貼り付ける場合、`setting(editor.multiCursorPaste)`のデフォルトの`spread`値により、コピーした各行が同じ表示列の連続した行に挿入されます。列を保持するために、エディターは必要に応じて、短い宛先の行やコピーした行を通常のスペースでパディングします。

この例では、コピーされた行は`A`、`B`、および`C`であり、`|`はカーソルを表します。

```text
Before          After
abc|            abcA
x               x  B
123456          123C456
```

コピーしたテキストを通常の複数行テキストとして1つの宛先に貼り付けるには、`setting(editor.multiCursorPaste)`を`full`に設定します。

複数のカーソルに貼り付ける場合、コピーされた行数がカーソルの数と一致していれば、ドキュメントの順序に従って行が分散されます。そうでない場合は、コピーされたテキスト全体が各カーソルに貼り付けられます。

### 列選択モード

ユーザー設定の**[エディター:列選択(Editor: Column Selection)]**がこの機能を制御します。このモードに入ると、ステータスバーに示されているように、デフォルトでマウスジェスチャーと矢印キーによって列選択が作成されます。このグローバルな切り替えは、**[選択(Selection)]** > **[列選択モード(Column Selection Mode)]**メニュー項目からもアクセスできます。さらに、ステータスバーから列選択モードを無効にすることもできます。

## 括弧の自動補完

開き括弧を入力すると、VS Codeはアクティブな言語構成に基づいて一致する閉じ括弧を挿入できます。`setting(editor.autoClosingBrackets)`設定はこの動作を制御します。

* `languageDefined`:言語構成を使用して、閉じ括弧を挿入するタイミングを決定します。この値がデフォルトです。
* `beforeWhitespace`:カーソルが空白文字の前にある場合にのみ、閉じ括弧を挿入します。
* `always`:常に閉じ括弧を挿入します。
* `never`:閉じ括弧を挿入しません。

`languageDefined`および`beforeWhitespace`の値の場合、ドキュメントの後半に一致するペアのない閉じ括弧が存在する場合、VS Codeは重複して挿入しません。ペアのない閉じ括弧がすでに存在する場合でも閉じ括弧を挿入するには、`setting(editor.autoClosingBrackets)`を`always`に設定します。

> [!NOTE]
> 括弧のバランス調整は、トークン認識型の括弧情報に依存します。トークン化が完了するまで、または括弧ペアの分析には大きすぎるファイルの場合、エディターは標準の自動補完動作を使用します。複数のカーソルがある場合、いずれかのカーソルがペアのない閉じ括弧とペアにできる場合、エディターはすべてのカーソルでの自動補完を抑制します。

引用符の自動補完は、`setting(editor.autoClosingQuotes)`設定によって個別に制御されます。

## 保存/自動保存

デフォルトでは、VS Codeで変更をディスクに保存するには、明示的なアクション（<span class="dynamic-keybinding" data-command="workbench.action.files.save" data-osx="⌘S" data-win="Ctrl+S" data-linux="Ctrl+S"><span class="keybinding">⌘S</span> (Windows, Linux <span class="keybinding">Ctrl+S</span>)</span>）が必要です。

エディターに保存されていない変更がある場合、エディタータブにドットインジケーターが表示され、エクスプローラービューには未保存のファイルの数を示すバッジが表示されます。これらの変更はまだディスクに保存されていませんが、VS Codeによって自動的にバックアップされるため、アプリケーションが予期せず終了した場合でも復元できます（[ホットエグジット](#hot-exit)を参照してください）。

ただし、`Auto Save`を有効にすると、設定された遅延の後、またはフォーカスがエディターから離れたとき変更を簡単に保存できます。このオプションを有効にすると、ファイルを明示的に保存する必要はありません。`Auto Save`を有効にする最も簡単な方法は、遅延後の保存の有効化と無効化を切り替える**[ファイル(File)]** > **[自動保存(Auto Save)]**トグルを使用することです。

`Auto Save`をより細かく制御するには、ユーザーまたはワークスペースの[設定](/docs/configure/settings.md)を開き、関連する設定を見つけます。

* `setting(files.autoSave)`:次の値をとることができます。
  * `off` -自動保存を無効にします。
  * `afterDelay` -設定された遅延（デフォルトは1000 ms）の後にファイルを保存します。
  * `onFocusChange` -変更されたファイルの編集画面からフォーカスが外れたときにファイルを保存します。
  * `onWindowChange` -フォーカスがVS Codeウィンドウの外に移動したときにファイルを保存します。
* `setting(files.autoSaveDelay)`: `setting(files.autoSave)`が`afterDelay`に設定されている場合の遅延をミリ秒単位で設定します。デフォルトは1000 msです。

特定の言語やファイルタイプに対して`Auto Save`の機能をカスタマイズする場合は、言語固有のルールを`settings.json`ファイルに追加して行うことができます。

たとえば、LaTeXファイルに対して`Auto Save`を無効にするには、次のようにします。

```json
    "[latex]": {
        "files.autoSave": "off",
    },
```

## ホットエグジット

デフォルトでは、VS Codeは終了時にファイルの未保存の変更を記憶します。ホットエグジットは、アプリケーションが**[ファイル(File)]** > **[終了(Exit)]**（macOSでは**[Code]** > **[終了(Quit)]**）から閉じられたとき、または最後のウィンドウが閉じられたときにトリガーされます。

`setting(files.hotExit)`を次のいずれかの値に設定することで、ホットエグジットを設定できます。

* `"off"`:ホットエグジットを無効にします。
* `"onExit"`:アプリケーションが閉じられたとき（つまり、Windows/Linuxで最後のウィンドウが閉じられたとき、または`workbench.action.quit`コマンドがコマンドパレット、キーボードショートカット、またはメニューからトリガーされたとき）にホットエグジットがトリガーされます。フォルダーが開いていないすべてのウィンドウは、次回の起動時に復元されます。
* `"onExitAndWindowClose"`:アプリケーションが閉じられたとき（つまり、Windows/Linuxで最後のウィンドウが閉じられたとき、または`workbench.action.quit`コマンドがコマンドパレット、キーボードショートカット、またはメニューからトリガーされたとき）、および最後のウィンドウであるかどうかに関係なくフォルダーが開いているウィンドウで、ホットエグジットがトリガーされます。フォルダーが開いていないすべてのウィンドウは、次回の起動時に復元されます。シャットダウン前と同じようにフォルダーウィンドウを復元するには、`setting(window.restoreWindows)`を`all`に設定します。

ホットエグジットで問題が発生した場合、すべてのバックアップは標準のインストール場所の次のフォルダーに保存されます。

* **Windows** `%APPDATA%\Code\Backups`
* **macOS** `$HOME/Library/Application Support/Code/Backups`
* **Linux** `$HOME/.config/Code/Backups`

## 検索と置換

VS Codeを使用すると、現在開いているファイル内のテキストをすばやく検索して置換できます。<span class="dynamic-keybinding" data-command="actions.find" data-osx="⌘F" data-win="Ctrl+F" data-linux="Ctrl+F"><span class="keybinding">⌘F</span> (Windows, Linux <span class="keybinding">Ctrl+F</span>)</span>を押してエディターで検索コントロールを開き、検索文字列を入力します。検索結果は、エディター、概要ルーラー、ミニマップで強調表示されます。

VS Codeは、入力時にすぐに検索を開始します。`kbstyle(Enter)`を押したときにのみ検索を開始するには、`setting(editor.find.findOnType)`設定をオフにします。

一致する項目が見つかった後に検索コントロールを自動的に閉じ、エディターにフォーカスを戻すには、`setting(editor.find.closeOnResult)`設定を有効にします。

現在のファイルに複数の一致がある場合は、検索入力ボックスにフォーカスがある状態で<span class="dynamic-keybinding" data-command="editor.action.nextMatchFindAction" data-osx="Enter" data-win="Enter" data-linux="Enter"><span class="keybinding">Enter</span></span>を押して次の結果に移動するか、<span class="dynamic-keybinding" data-command="editor.action.previousMatchFindAction" data-osx="⇧Enter" data-win="Shift+Enter" data-linux="Shift+Enter"><span class="keybinding">⇧Enter</span> (Windows, Linux <span class="keybinding">Shift+Enter</span>)</span>を押して前の結果に移動します。

デフォルトでは、VS Codeはワークスペースの検索と置換のクエリの履歴を保存し、再起動後もそれを復元します。この動作は、`setting(editor.find.history)`および`setting(editor.find.replaceHistory)`設定で構成できます。履歴の保存を無効にするには、値を`never`に設定します。

### 選択範囲からの検索文字列のシード

検索コントロールを開くと、エディターで選択されているテキストが自動的に検索入力ボックスに設定されます。選択範囲が空の場合は、代わりにカーソル下の単語が入力ボックスに挿入されます。

<video src="images/codebasics/seed-search-string-from-selection.mp4" title="Video showing Seed Search String From Selection." autoplay loop controls muted></video>

この機能は、`setting(editor.find.seedSearchStringFromSelection)`を`"never"`に設定することでオフにできます。

### 選択範囲内での検索

デフォルトでは、検索操作はエディター内のファイル全体に対して実行されます。検索をテキスト選択範囲に制限するには、検索コントロールの**[選択範囲内で検索(Find in Selection)]**アイコンを選択するか、<span class="dynamic-keybinding" data-command="toggleFindInSelection" data-osx="⌥⌘L" data-win="Alt+L" data-linux="Alt+L"><span class="keybinding">⌥⌘L</span> (Windows, Linux <span class="keybinding">Alt+L</span>)</span>を押します。

<video src="images/codebasics/find-in-selection.mp4" title="Video showing Find In Selection." autoplay loop controls muted></video>

これを検索コントロールのデフォルトの動作にしたい場合は、`setting(editor.find.autoFindInSelection)`を`always`に設定するか、複数行のコンテンツが選択されている場合にのみ選択したテキストに対して実行する場合は`multiline`に設定します。

### 高度な検索と置換のオプション

より高度なシナリオのために、検索と置換コントロールには次のオプションがあります。

* 検索コントロール:

  * 大文字と小文字の区別(Match Case)
  * 単語単位で一致(Match Whole Word)
  * 正規表現(Regular Expression)

* 置換コントロール:

  * 大文字と小文字の保持(Preserve case)

![高度な検索と置換のオプション](images/codebasics/search-replace-advanced-options.png)

### 複数行のサポートと検索コントロールのサイズ変更

検索入力ボックスと置換入力ボックスにテキストを貼り付けることで、複数行のテキストを検索できます。`kbstyle(Ctrl+Enter)`を押すと、入力ボックスに新しい行が挿入されます。

<video src="images/codebasics/multiple-line-support.mp4" title="Video showing Multiple Line Support." autoplay loop controls muted></video>

長いテキストを検索している間、検索コントロールのデフォルトサイズが小さすぎる場合があります。左側のサッシュをドラッグして検索コントロールを大きくするか、左側のサッシュをダブルクリックして最大化するか、デフォルトサイズに縮小することができます。

<video src="images/codebasics/resize-find-widget.mp4" title="Video showing Resize Find control." autoplay loop controls muted></video>

## ファイル横断検索

VS Codeを使用すると、現在開いているフォルダー内のすべてのファイルをすばやく検索できます。<span class="dynamic-keybinding" data-command="workbench.view.search" data-osx="⇧⌘F" data-win="Ctrl+Shift+F" data-linux="Ctrl+Shift+F"><span class="keybinding">⇧⌘F</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+F</span>)</span>を押して検索語を入力します。検索結果は、検索語を含むファイルごとにグループ化され、各ファイル内のヒット数とその場所が示されます。ファイルを開くと、そのファイル内のすべてのヒットのプレビューが表示されます。次に、ヒットの1つをシングルクリックして、エディターで表示します。

![ファイル全体のシンプルなテキスト検索](images/codebasics/search.png)

> [!TIP]
> VS Codeは、検索ボックスでの正規表現検索もサポートしています。

検索ボックスの右下にある省略記号（**[検索の詳細の切り替え(Toggle Search Details)]**）を選択するか、<span class="dynamic-keybinding" data-command="workbench.action.search.toggleQueryDetails" data-osx="⇧⌘J" data-win="Ctrl+Shift+J" data-linux="Ctrl+Shift+J"><span class="keybinding">⇧⌘J</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+J</span>)</span>を押して、高度な検索オプションを設定できます。これにより、検索を設定するための追加フィールドが表示されます。

> [!TIP]
> クイック検索を使用すると、現在開いているフォルダー内のすべてのファイルからテキストを素早く検索できます。コマンドパレット（<span class="dynamic-keybinding" data-command="workbench.action.showCommands" data-osx="⇧⌘P" data-win="Ctrl+Shift+P" data-linux="Ctrl+Shift+P"><span class="keybinding">⇧⌘P</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+P</span>)</span>）を開き、**[検索:クイック検索(Search: Quick Search)]**コマンドを入力します。

### 高度な検索オプション

![高度な検索オプション](images/codebasics/searchadvanced-v2.png)

検索ボックスの下にある2つの入力ボックスに、検索に含めるパターンまたは除外するパターンを入力できます。`example`と入力すると、ワークスペース内の`example`という名前のすべてのフォルダーとファイルに一致します。`./example`と入力すると、ワークスペースのトップレベルにあるフォルダー`example/`に一致します。複数のパターンを区切るには、`,`を使用します。パスにはスラッシュを使用する必要があります。[グロブパターン](/docs/editor/glob-patterns.md)構文を使用することもできます。例: 

* `*`（パスセグメント内のゼロ個以上の文字に一致）
* `?`（パスセグメント内の1文字に一致）
* `**`（なしを含む任意の数のパスセグメントに一致）
* `{}`（条件をグループ化します。例: `{**/*.html,**/*.txt}`はすべてのHTMLファイルとテキストファイルに一致します）
* `[]`（一致させる文字の範囲を**宣言**します。`example.[0-9]`は`example.0`、`example.1`、…に一致します）
* `[!...]`（一致させる文字の範囲を否定します。`example.[!0-9]`は`example.a`、`example.b`に一致し、`example.0`には一致しません）

**大文字と小文字の区別に関する注意:**グロブパターンは、オペレーティングシステムのファイルシステムルールに従います。WindowsおよびmacOSでは、パターンは大文字と小文字を区別しません（例: `*.CS`は`file.cs`に一致します）。Linuxでは、パターンは大文字と小文字を区別します。これは、検索テキスト自体が大文字と小文字を区別するかどうかを制御する、検索テキストの**[大文字と小文字の区別(Match Case)]**トグルとは別個のものです。[グロブパターン](/docs/editor/glob-patterns.md#case-sensitivity)の詳細をご覧ください。

VS Codeは、興味のない検索結果の数を減らすために、デフォルトで一部のフォルダーを除外します（例: `node_modules`）。[設定](/docs/configure/settings.md)を開き、`setting(files.exclude)`および`setting(search.exclude)`セクションでこれらのルールを変更します。

エクスプローラーに表示せずに除外されたフォルダー内の選択したファイルを検索するには、[settings.json file](/docs/configure/settings.md#settings-json-file)内の`setting(search.exclude)`に`!`例外を追加します。たとえば、この例外はデフォルトの`node_modules`除外にもかかわらず`node_modules/@types`を検索します。

```json
{
  "search.exclude": {
    "!node_modules/@types": true
  }
}
```

検索は`setting(files.exclude)`からパターンを継承し、どちらかの設定の例外がもう一方の除外を上書きできます。例外は、クイックオープンのファイル検索にも適用され、`.gitignore`ルールを上書きします。[除外するファイル]入力ボックスではなく、これらの設定にのみ適用されます。優先順位のルールと制限については、[除外例外](/docs/editor/glob-patterns.md#exclude-exceptions)を参照してください。

検索ビューのグロブパターンは、`setting(files.exclude)`や`setting(search.exclude)`などの設定とは動作が異なることに注意してください。設定では、ワークスペース内のサブフォルダー`folder1/example`にある`example`という名前のフォルダーに一致させるために`**/example`を使用する必要があります。検索ビューでは、`**`プレフィックスが想定されます。これらの設定のグロブパターンは、常にワークスペースフォルダーのパスに対して相対的に評価されます。

また、**files to exclude**ボックスにある**Use Exclude Settings and Ignore Files**トグルボタンにも注意してください。このトグルは、`.gitignore`ファイルで無視されている、または`setting(files.exclude)`および`setting(search.exclude)`設定に一致するファイルを除外するかどうかを決定します。

**files to include**ボックスでは、**Search only in changed files**トグルボタンを使用して、ソース管理の未コミットの変更があるファイルに検索結果を限定できます。リポジトリがない場合や検索対象の変更がない場合、このトグルは無効になります。

> [!NOTE]
> `.gitignore`ファイル内のパターンは、WindowsとmacOSでは大文字と小文字を区別せず、Linuxでは区別してマッチングされます。[グロブパターンの大文字と小文字の区別](/docs/editor/glob-patterns.md#case-sensitivity)について詳細を確認してください。

> [!TIP]
> エクスプローラーから、フォルダーを右クリックして**Find in Folder**を選択すると、特定のフォルダー内のみを検索できます。

### 検索のパフォーマンスと過剰なripgrepプロセスに関するトラブルシューティング

VS Codeは高速なワークスペース検索を実行するために[ripgrep](https://github.com/BurntSushi/ripgrep) (`rg`)ツールを使用します。大規模なコードベースで検索が遅くなった場合や、複数の`rg`プロセスが多くのCPUを消費している場合は、次の設定を確認してください。

1. **Use Exclude Settings and Ignore Filesトグルの確認:**検索ビューで**Toggle Search Details** (省略記号`...`アイコン)を展開し、**files to exclude**ボックス内の**Use Exclude Settings and Ignore Files**トグルボタン(歯車アイコン)が有効になっていることを確認します。このトグルをオフにすると、ignoreファイル、および`files.exclude`と`search.exclude`設定がバイパスされます。これにより、`node_modules`やビルド出力などの大きなディレクトリが含まれるようになり、検索時間とCPU使用率が増加します。**files to include**および**files to exclude**の明示的なパターンは引き続き適用されます。
2. **ignore設定の確認:**検索中に`.gitignore`および`.ignore`ファイルが考慮されるように、設定で`setting(search.useIgnoreFiles)`が`true` (デフォルト)に設定されていることを確認してください。
3. **シンボリックリンクの追従の無効化:**ワークスペースに循環リンクや大規模なシンボリックリンクのディレクトリが含まれている場合、外部または再帰的なリンクを`rg`が走査しないように、設定で`setting(search.followSymlinks)`を`false`に設定してください。
4. **大規模な生成ディレクトリの除外:**プロジェクト固有のビルドフォルダー、パッケージマネージャーの成果物、ワークツリーを`settings.json`内の`setting(search.exclude)`に追加します。

   ```json
   {
     "search.exclude": {
       "**/node_modules/**": true,
       "**/target/**": true,
       "**/.worktrees/**": true
     }
   }
   ```

> [!TIP]
> 検索結果が見つからない場合や、予想よりも時間がかかる場合のその他のトラブルシューティングについては、[Search Issues wiki](https://github.com/microsoft/vscode/wiki/Search-Issues)を参照してください。

### 検索と置換

ファイル全体の検索と置換を行うこともできます。検索ウィジェットを展開して「置換」テキストボックスを表示します。

![search and replace](images/codebasics/global-search-replace.png)

「置換」テキストボックスにテキストを入力すると、保留中の変更の差分が表示されます。「置換」テキストボックスからすべてのファイルを一括置換したり、1つのファイルのすべてを置換したり、単一の変更を置換したりできます。

![search and replace diff view](images/codebasics/search-replace-example.png)

> [!TIP]
> <span class="dynamic-keybinding" data-command="history.showNext" data-osx="↓" data-win="Down" data-linux="Down"><span class="keybinding">↓</span> (Windows, Linux <span class="keybinding">Down</span>)</span>と<span class="dynamic-keybinding" data-command="history.showPrevious" data-osx="↑" data-win="Up" data-linux="Up"><span class="keybinding">↑</span> (Windows, Linux <span class="keybinding">Up</span>)</span>を使用して検索履歴を移動することで、以前の検索用語をすばやく再利用できます。

### 正規表現の置換における大文字と小文字の変更

VS Codeでは、エディター内またはグローバルでの検索と置換の実行時に、正規表現のマッチンググループの大文字と小文字の変更がサポートされています。これを行うには修飾子`\u\U\l\L`を使用します。`\u`と`\l`は1文字目を大文字/小文字にし、`\U`と`\L`はマッチンググループの残りの部分を大文字/小文字にします。

例:

<video src="images/codebasics/case-change-replace.mp4" title="Video showing Changing case while doing find and replace." autoplay loop controls muted></video>

修飾子は重ねて使用することもできます。たとえば、`\u\u\u$1`はグループの最初の3文字を大文字にし、`\l\U$1`は最初の文字を小文字にし、残りを大文字にします。キャプチャグループは置換文字列内の`$n`で参照され、`n`はキャプチャグループの順序です。

## Search Editor

Search Editorを使用すると、ワークスペースの検索結果をフルサイズのエディターで表示できます。構文強調表示や、周囲のコンテキスト行のオプションも利用できます。

以下は、コンテキストとしてマッチの前後2行のテキストを含めて「SearchEditor」という単語を検索した例です。

![Search Editor overview](images/codebasics/search-editor-overview.png)

**Open Search Editor**コマンドは、既存のSearch Editorが存在する場合はそれを開き、存在しない場合は新しく作成します。**New Search Editor**コマンドは常に新しいSearch Editorを作成します。

Search Editorでは、現在のエディターグループでソースの場所を開く<span class="dynamic-keybinding" data-command="editor.action.revealDefinition" data-osx="F12" data-win="F12" data-linux="F12"><span class="keybinding">F12</span></span>や、サイドのエディターで場所を開く<span class="dynamic-keybinding" data-command="editor.action.revealDefinitionAside" data-osx="⌘K F12" data-win="Ctrl+K F12" data-linux="Ctrl+K F12"><span class="keybinding">⌘K F12</span> (Windows, Linux <span class="keybinding">Ctrl+K F12</span>)</span>などの**Go to Definition**アクションを使用して結果に移動できます。さらに、`setting(search.searchEditor.singleClickBehaviour)`および`setting(search.searchEditor.doubleClickBehaviour)`設定を使用して、検索結果のシングルクリックまたはダブルクリックの動作を設定できます。たとえば、定義のピークウィンドウを開く、またはソースの場所を開くように設定できます。

また、検索ビューの上部にある**Open New Search Editor**ボタンを使用したり、結果ツリーの上部にある**Open in editor**リンクや**Search Editor: Open Results in Editor**コマンドを使用して既存の検索ビューの結果をSearch Editorにコピーしたりすることもできます。

![Search Editor Button](images/codebasics/search-editor-button.png)

上記のSearch Editorは、検索ビューの上部にある**Open New Search Editor**ボタン(3番目のボタン)を選択して開いたものです。

### Search Editorのコマンドと引数

* `search.action.openNewEditor` -新しいタブでSearch Editorを開きます。
* `search.action.openInEditor` -現在の検索結果を新しいSearch Editorにコピーします。
* `search.action.openNewEditorToSide` -現在開いているウィンドウの隣の新しいウィンドウでSearch Editorを開きます。

新しいSearch Editorの動作を設定するためのキーボードショートカットを許可するために、Search Editorのコマンド(`search.action.openNewEditor`、`search.action.openNewEditorToSide`)に渡すことができる2つの引数があります。

* `triggerSearch` - Search Editorが開いたときに検索を自動的に実行するかどうか。デフォルトはtrueです。
* `focusResults` -検索結果またはクエリ入力のどちらにフォーカスを置くか。デフォルトはtrueです。

たとえば、次のキーボードショートカットは、Search Editorが開いたときに検索を実行し、検索クエリコントロールにフォーカスを残します。

```json
{
    "key": "ctrl+o",
    "command": "search.action.openNewEditor",
    "args": { "query": "VS Code", "triggerSearch":true, "focusResults": false }
}
```

### Search Editorのコンテキストのデフォルト

`setting(search.searchEditor.defaultNumberOfContextLines)`設定のデフォルト値は1であり、Search Editorの各結果行の前後に1行のコンテキストが表示されることを意味します。

### 最後のSearch Editorの設定の再利用

`setting(search.searchEditor.reusePriorSearchConfiguration)`設定(デフォルトは`false`)を使用すると、新しいSearch Editorを作成するときに、最後にアクティブだったSearch Editorの設定を再利用できます。

## IntelliSense

常に単語補完を提供しますが、JavaScript、JSON、HTML、CSS、SCSS、Less、C#、TypeScriptなどの高度な[言語](/docs/languages/overview.md)については、本格的なIntelliSenseエクスペリエンスを提供します。言語サービスが可能な補完を把握している場合、入力時にIntelliSenseの候補がポップアップ表示されます。<span class="dynamic-keybinding" data-command="editor.action.triggerSuggest" data-osx="⌃Space" data-win="Ctrl+Space" data-linux="Ctrl+Space"><span class="keybinding">⌃Space</span> (Windows, Linux <span class="keybinding">Ctrl+Space</span>)</span>を使用して、いつでも手動でトリガーできます。デフォルトでは、`kbstyle(Tab)`または`kbstyle(Enter)`が受け入れ用のキーボードトリガーですが、[これらのキーボードショートカットをカスタマイズ](/docs/configure/keybindings.md)することもできます。

> [!TIP]
>  候補のフィルタリングはCamelCaseをサポートしているため、メソッド名の大文字を入力して候補を絞り込むことができます。たとえば、「cra」と入力すると、「createApplication」がすぐに表示されます。

> [!TIP]
> IntelliSenseの候補は、`setting(editor.quickSuggestions)`および`setting(editor.suggestOnTriggerCharacters)` [設定](/docs/configure/settings.md)から設定できます。

JavaScriptおよびTypeScriptの開発者は、[npmjs](https://www.npmjs.com)の型宣言(typings)ファイルリポジトリを利用して、一般的なJavaScriptライブラリ(Node.js、React、Angular)のIntelliSenseを取得できます。型宣言ファイルの使用方法についての詳細な説明は、[JavaScript language](/docs/languages/javascript.md#intellisense)のトピックおよび[Node.js](/docs/nodejs/nodejs-tutorial.md)のチュートリアルにあります。

詳細については、[IntelliSense document](/docs/editing/intellisense.md)を参照してください。

## フォーマット

VS Codeはソースコードのフォーマットを強力にサポートしています。エディターには2つの明確なフォーマットアクションがあります。

* **Format Document** (<span class="dynamic-keybinding" data-command="editor.action.formatDocument" data-osx="⇧⌥F" data-win="Shift+Alt+F" data-linux="Ctrl+Shift+I"><span class="keybinding">⇧⌥F</span> (Windows <span class="keybinding">Shift+Alt+F</span>, Linux <span class="keybinding">Ctrl+Shift+I</span>)</span>) -アクティブなファイル全体をフォーマットします。
* **Format Selection** (<span class="dynamic-keybinding" data-command="editor.action.formatSelection" data-osx="⌘K ⌘F" data-win="Ctrl+K Ctrl+F" data-linux="Ctrl+K Ctrl+F"><span class="keybinding">⌘K ⌘F</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+F</span>)</span>) -選択したテキストをフォーマットします。

これらは、**Command Palette** (<span class="dynamic-keybinding" data-command="workbench.action.showCommands" data-osx="⇧⌘P" data-win="Ctrl+Shift+P" data-linux="Ctrl+Shift+P"><span class="keybinding">⇧⌘P</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+P</span>)</span>)またはエディターのコンテキストメニューから実行できます。

VS Codeには、JavaScript、TypeScript、JSON、HTML、CSSのデフォルトフォーマッタが用意されています。各言語には固有のフォーマットオプション(`setting(html.format.indentInnerHtml)`など)があり、ユーザー設定またはワークスペース[設定](/docs/configure/settings.md)でお好みに合わせて調整できます。同じ言語のフォーマットを提供する別の拡張機能がインストールされている場合は、デフォルトの言語フォーマッタを無効にすることもできます。

```json
"html.format.enable": false
```

コードフォーマットを手動で呼び出すだけでなく、入力、保存、貼り付けなどのユーザーの操作に基づいてフォーマットをトリガーすることもできます。これらはデフォルトではオフになっていますが、次の[設定](/docs/configure/settings.md)で有効にできます。

* `setting(editor.formatOnType)` -入力後に行をフォーマットします。
* `setting(editor.formatOnSave)` -保存時にファイルをフォーマットします。
* `setting(editor.formatOnPaste)` -貼り付けられたコンテンツをフォーマットします。

> [!NOTE]
> すべてのフォーマッタが貼り付け時のフォーマットをサポートしているわけではありません。これを行うには、テキストの選択範囲または範囲のフォーマットをサポートしている必要があるためです。

デフォルトのフォーマッタに加えて、他の言語やフォーマットツールをサポートする拡張機能をMarketplaceで見つけることができます。[formatting extensions](https://marketplace.visualstudio.com/search?target=VSCode&category=Formatters&sortBy=Installs)を簡単に見つけて検索できるように、`Formatters`カテゴリが用意されています。**Extensions**ビューの検索ボックスに「formatters」または「category:formatters」と入力すると、VS Code内のフィルタリングされた拡張機能のリストが表示されます。

## 折りたたみ

行番号と行の先頭の間にあるガターの折りたたみアイコンを使用して、ソースコードの領域を折りたたむことができます。ガターにマウスを移動してクリックすると、領域の折りたたみと展開が行われます。折りたたみアイコンで`kbstyle(Shift + Click)`を使用すると、その領域および内部のすべての領域を折りたたむか展開します。

![Folding](images/codebasics/folding.png)

次のアクションを使用することもできます。

* Fold (<span class="dynamic-keybinding" data-command="editor.fold" data-osx="⌥⌘&#91;" data-win="Ctrl+Shift+&#91;" data-linux="Ctrl+Shift+&#91;"><span class="keybinding">⌥⌘&#91;</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+&#91;</span>)</span>)は、カーソル位置にある最も内側の折りたたまれていない領域を折りたたみます。
* Unfold (<span class="dynamic-keybinding" data-command="editor.unfold" data-osx="⌥⌘&#93;" data-win="Ctrl+Shift+&#93;" data-linux="Ctrl+Shift+&#93;"><span class="keybinding">⌥⌘&#93;</span> (Windows, Linux <span class="keybinding">Ctrl+Shift+&#93;</span>)</span>)は、カーソル位置にある折りたたまれた領域を展開します。
* Toggle Fold (<span class="dynamic-keybinding" data-command="editor.toggleFold" data-osx="⌘K ⌘L" data-win="Ctrl+K Ctrl+L" data-linux="Ctrl+K Ctrl+L"><span class="keybinding">⌘K ⌘L</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+L</span>)</span>)は、カーソル位置にある領域を折りたたむか展開します。
* Fold Recursively (<span class="dynamic-keybinding" data-command="editor.foldRecursively" data-osx="⌘K ⌘&#91;" data-win="Ctrl+K Ctrl+&#91;" data-linux="Ctrl+K Ctrl+&#91;"><span class="keybinding">⌘K ⌘&#91;</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+&#91;</span>)</span>)は、カーソル位置にある最も内側の折りたたまれていない領域と、その領域内のすべての領域を折りたたみます。
* Unfold Recursively (<span class="dynamic-keybinding" data-command="editor.unfoldRecursively" data-osx="⌘K ⌘&#93;" data-win="Ctrl+K Ctrl+&#93;" data-linux="Ctrl+K Ctrl+&#93;"><span class="keybinding">⌘K ⌘&#93;</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+&#93;</span>)</span>)は、カーソル位置にある領域と、その領域内のすべての領域を展開します。
* Fold All (<span class="dynamic-keybinding" data-command="editor.foldAll" data-osx="⌘K ⌘0" data-win="Ctrl+K Ctrl+0" data-linux="Ctrl+K Ctrl+0"><span class="keybinding">⌘K ⌘0</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+0</span>)</span>)は、エディター内のすべての領域を折りたたみます。
* Unfold All (<span class="dynamic-keybinding" data-command="editor.unfoldAll" data-osx="⌘K ⌘J" data-win="Ctrl+K Ctrl+J" data-linux="Ctrl+K Ctrl+J"><span class="keybinding">⌘K ⌘J</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+J</span>)</span>)は、エディター内のすべての領域を展開します。
* Fold Level X (レベル2の場合は<span class="dynamic-keybinding" data-command="editor.foldLevel2" data-osx="⌘K ⌘2" data-win="Ctrl+K Ctrl+2" data-linux="Ctrl+K Ctrl+2"><span class="keybinding">⌘K ⌘2</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+2</span>)</span>)は、現在のカーソル位置にある領域を除き、レベルXのすべての領域を折りたたみます。
* Fold All Block Comments (<span class="dynamic-keybinding" data-command="editor.foldAllBlockComments" data-osx="⌘K ⌘/" data-win="Ctrl+K Ctrl+/" data-linux="Ctrl+K Ctrl+/"><span class="keybinding">⌘K ⌘/</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+/</span>)</span>)は、ブロックコメントトークンで始まるすべての領域を折りたたみます。

折りたたみ領域はデフォルトで、行のインデントに基づいて評価されます。折りたたみ領域は、行のインデントが後続の1つ以上の行よりも小さい場合に開始し、同じかより小さいインデントの行がある場合に終了します。

折りたたみ領域は、エディターに設定された言語の構文トークンに基づいて計算することもできます。次の言語では、すでに構文認識による折りたたみが提供されています: Markdown、HTML、CSS、LESS、SCSS、JSON。

上記いずれか(またはすべて)の言語でインデントベースの折りたたみに切り戻す場合は、次を使用します。

```json
  "[html]": {
    "editor.foldingStrategy": "indentation"
  },
```

領域は、各言語によって定義されたマーカーによって定義することもできます。現在、次の言語にマーカーが定義されています。

言語|開始領域|終了領域
--------|------------|----------
Bat|`::#region`または`REM #region`|`::#endregion`または`REM #endregion`
C#|`#region`|`#endregion`
C/C++|`#pragma region`|`#pragma endregion`
CSS/Less/SCSS|`/*#region*/`|`/*#endregion*/`
Coffeescript|`#region`|`#endregion`
F#|`//#region`または`(#region)`|`//#endregion`または`(#endregion)`
Java|`//#region`または`//<editor-fold>`|`//#endregion`または`//</editor-fold>`
Markdown|`<!-- #region -->`|`<!-- #endregion -->`
Perl5|`#region`または`=pod`|`#endregion`または`=cut`
PHP|`#region`|`#endregion`
PowerShell|`#region`|`#endregion`
Python|`#region`または`# region`|`#endregion`または`# endregion`
TypeScript/JavaScript|`//#region` |`//#endregion`
Visual Basic|`#Region`|`#End Region`

マーカーによって定義された領域のみを折りたたんだり展開したりするには、次を使用します。

* Fold Marker Regions (<span class="dynamic-keybinding" data-command="editor.foldAllMarkerRegions" data-osx="⌘K ⌘8" data-win="Ctrl+K Ctrl+8" data-linux="Ctrl+K Ctrl+8"><span class="keybinding">⌘K ⌘8</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+8</span>)</span>)は、すべてのマーカー領域を折りたたみます。
* Unfold Marker Regions (<span class="dynamic-keybinding" data-command="editor.unfoldAllMarkerRegions" data-osx="⌘K ⌘9" data-win="Ctrl+K Ctrl+9" data-linux="Ctrl+K Ctrl+9"><span class="keybinding">⌘K ⌘9</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+9</span>)</span>)は、すべてのマーカー領域を展開します。

### 選択範囲の折りたたみ

**Create Manual Folding Ranges from Selection** (<span class="dynamic-keybinding" data-command="editor.createFoldingRangeFromSelection" data-osx="⌘K ⌘," data-win="Ctrl+K Ctrl+," data-linux="Ctrl+K Ctrl+,"><span class="keybinding">⌘K ⌘,</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+,</span>)</span>)コマンドは、現在選択されている行から折りたたみ範囲を作成し、それを折りたたみます。その範囲は**manual**折りたたみ範囲と呼ばれ、折りたたみプロバイダーによって計算された範囲の上に適用されます。

manual折りたたみ範囲は、**Remove Manual Folding Ranges** (<span class="dynamic-keybinding" data-command="editor.removeManualFoldingRanges" data-osx="⌘K ⌘." data-win="Ctrl+K Ctrl+." data-linux="Ctrl+K Ctrl+."><span class="keybinding">⌘K ⌘.</span> (Windows, Linux <span class="keybinding">Ctrl+K Ctrl+.</span>)</span>)コマンドで削除できます。

manual折りたたみ範囲は、プログラミング言語による折りたたみのサポートがない場合に特に便利です。

## インデント

VS Codeでは、テキストのインデントや、スペースまたはタブストップのどちらを使用するかを制御できます。デフォルトでは、VS Codeはスペースを挿入し、`kbstyle(Tab)`キーあたり4つのスペースを使用します。別のデフォルトを使用する場合は、`setting(editor.insertSpaces)`および`setting(editor.tabSize)` [設定](/docs/configure/settings.md)を変更できます。

```json
    "editor.insertSpaces": true,
    "editor.tabSize": 4,
```

### 自動検出し

VS Codeは開いているファイルを分析し、ドキュメントで使用されているインデントを判断します。自動検出されたインデントは、デフォルトのインデント設定を上書きします。検出された設定はステータスバーの右側に表示されます。

![auto detect indentation](images/codebasics/indentation-detection.png)

ステータスバーのインデント表示をクリックすると、インデントコマンドのドロップダウンが表示され、開いているファイルのデフォルト設定を変更したり、タブストップとスペースを相互に変換したりできます。

![indentation commands](images/codebasics/indentation-commands.png)

> [!NOTE]
> VS Codeの自動検出では、2、4、6、または8スペースのインデントがチェックされます。ファイルで異なる数のスペースを使用している場合、インデントが正しく検出されないことがあります。たとえば、3スペースでインデントする規約がある場合は、`setting(editor.detectIndentation)`をオフにしてタブサイズを明示的に3に設定するとよいでしょう。

```json
    "editor.detectIndentation": false,
    "editor.tabSize": 3,
```

## ファイルエンコーディングのサポート

**User Settings**または**Workspace Settings**で`setting(files.encoding)`設定を使用して、ファイルのエンコードをグローバルまたはワークスペースごとに設定します。

![files.encoding setting](images/codebasics/filesencodingsetting.png)

ステータスバーでファイルのエンコードを確認できます。

![Encoding in status bar](images/codebasics/fileencoding.png)

ステータスバーのエンコードボタンをクリックすると、アクティブなファイルを別のエンコードで再度開いたり保存したりできます。

![Reopen or save with a different encoding](images/codebasics/encodingclicked.png)

次にエンコードを選択します。

![Select an encoding](images/codebasics/encodingselection.png)

## 上書きモード

バージョン1.96より前では、Vim [キーマップ拡張機能](/docs/configure/keybindings.md#keymap-extensions)をインストールしていない限り、VS Codeはカーソル位置に文字が挿入される*挿入*モードのみをサポートしていました。

バージョン1.96以降、VS Codeは*上書き*モードをサポートしており、カーソル位置に文字を挿入する代わりに既存の文字を上書きできます。デフォルトでは、上書きモードはオフになっています。

挿入モードと上書きモードを切り替えるには、コマンドパレットで**Toggle Overtype/Insert Mode**コマンドを実行するか、(<span class="dynamic-keybinding" data-command="editor.action.toggleOvertypeInsertMode" data-osx="⌥⌘O" data-win="Insert" data-linux="Insert"><span class="keybinding">⌥⌘O</span> (Windows, Linux <span class="keybinding">Insert</span>)</span>)を押します。上書きモードの場合、ステータスバーのインジケーターに`OVR`が表示されます。

`setting(editor.overtypeCursorStyle)`設定を構成して、上書きモードのカーソルスタイルを変更できます。

貼り付け時にテキストを上書きするには、`setting(editor.overtypeOnPaste)`設定を使用します。この設定を有効にするには、上書きモードである必要があります。

## ファイルの比較

VS Codeでは、現在開いているファイルや任意の2つのファイルの内容を比較するいくつかの方法がサポートされています。

エディターでアクティブなファイルを開いているときは、次の比較オプションを使用できます。

* **ワークスペースファイルと比較**:コマンドパレットで**File: Compare Active File With...**を選択し、比較する別のファイルを選択します。
* **クリップボードと比較**:コマンドパレットで**File: Compare Active File with Clipboard** (<span class="dynamic-keybinding" data-command="workbench.files.action.compareWithClipboard" data-osx="⌘K C" data-win="Ctrl+K C" data-linux="Ctrl+K C"><span class="keybinding">⌘K C</span> (Windows, Linux <span class="keybinding">Ctrl+K C</span>)</span>)を選択し、現在のファイルとクリップボードの内容を比較します。
* **保存されたファイルと比較**:コマンドパレットで**File: Compare Active File with Saved** (<span class="dynamic-keybinding" data-command="workbench.files.action.compareWithSaved" data-osx="⌘K D" data-win="Ctrl+K D" data-linux="Ctrl+K D"><span class="keybinding">⌘K D</span> (Windows, Linux <span class="keybinding">Ctrl+K D</span>)</span>)を選択し、現在のファイルと最後に保存されたバージョンを比較します。

任意の2つのファイルを比較するには:

* エクスプローラービューでファイルを右クリックし、**Select for Compare**を選択します。次に、2つ目のファイルを右クリックし、**Compare with Selected**を選択します。
* 2つの空のエディターウィンドウ間で比較を開始するには、コマンドパレットから**File: Compare New Untitled Text Files**を選択します。

> [!TIP]
> コマンドラインから`--diff`オプションを指定してVS Codeを起動し、2つのファイルを比較できます。[VS Codeコマンドラインインターフェイス](/docs/configure/command-line.md#core-cli-options)の詳細を確認してください。

## 次のステップ

基本的なユーザーインターフェイスを一通り学習しました。VS Codeには他にも多くの機能があります。次のトピックを読んで詳細を確認してください。

* [入門ビデオ-セットアップと基礎](/docs/introvideos/basics.md) - VS Codeの基礎に関するチュートリアルをご覧ください。
* [ユーザー/ワークスペース設定](/docs/configure/settings.md) -ユーザーおよびワークスペース設定を使用して、好みに合わせてVS Codeを構成する方法を学びます。
* [コードナビゲーション](/docs/editing/editingevolved.md) -定義のピークや移動など。
* [統合ターミナル](/docs/terminal/basics.md) - VS Code内からコマンドラインタスクをすばやく実行するための統合ターミナルについて学びます。
* [IntelliSense](/docs/editing/intellisense.md) - VS Codeはスマートなコード補完機能を提供します。
* [デバッグ](/docs/debugtest/debugging.md) - VS Codeが真価を発揮する機能です。

## よくある質問

### グローバルな検索と置換は可能ですか？

はい、検索ビューのテキストボックスを展開して置換テキストフィールドを表示します。ワークスペース内のすべてのファイルにわたって検索と置換を実行できます。フォルダを開かずにVS Codeを起動した場合、検索は現在開いているファイルに対してのみ実行されることに注意してください。

![global search and replace](images/codebasics/global-search-replace.png)

### ワードラップを有効にするにはどうすればよいですか？

`setting(editor.wordWrap)` [設定](/docs/configure/settings.md)でワードラップを制御できます。デフォルトでは、`setting(editor.wordWrap)`は`off`ですが、`on`に設定すると、テキストはエディターのビューポート幅で折り返されます。

```json
    "editor.wordWrap": "on"
```

VS Codeセッションのワードラップは<span class="dynamic-keybinding" data-command="editor.action.toggleWordWrap" data-osx="⌥Z" data-win="Alt+Z" data-linux="Alt+Z"><span class="keybinding">⌥Z</span> (Windows, Linux <span class="keybinding">Alt+Z</span>)</span>で切り替えることができます。

また、垂直ルーラーを表示したい列の文字位置の配列を受け取る`setting(editor.rulers)`設定を使用して、エディターに垂直カラムルーラーを追加することもできます。

他のエディターと同様に、**Cut**や**Copy**などのコマンドは、折り返された行全体に適用されます。トリプルクリックすると、折り返された行全体が選択されます。`kbstyle(Home)`を2回押すと、カーソルが非常に行の先頭に移動します。`kbstyle(End)`を2回押すと、カーソルが行の最後に移動します。

### ワードラップされた行に余分なカーソルが配置されるのを避けるにはどうすればよいですか？

現在の選択範囲の上または下に追加するときに行の折り返しを無視する場合は、キーボードショートカットの`args`に`{ "logicalLine": true }`を次のように渡すことができます。

```json
{
  "key": "shift+alt+down",
  "command": "editor.action.insertCursorBelow",
  "when": "textInputFocus",
  "args": { "logicalLine": true },
},
{
  "key": "shift+alt+up",
  "command": "editor.action.insertCursorAbove",
  "when": "textInputFocus",
  "args": { "logicalLine": true },
},
```

### 検索が遅い、または過剰なCPUを消費するのはなぜですか？

VS Codeでの検索はripgrep (`rg`)によって駆動されています。複数の`rg`プロセスが実行されている場合や検索が遅い場合は、検索ビューの詳細で**Use Exclude Settings and Ignore Files**トグルボタンがオンになっていることを確認し、`setting(search.useIgnoreFiles)`が有効であることを確認し、`node_modules`やビルドキャッシュなどの重いディレクトリを`setting(search.exclude)`で除外してください。手順については、[検索パフォーマンスのトラブルシューティング](#troubleshoot-search-performance-and-excessive-ripgrep-processes)を参照してください。

---
Order: 161
TOCTitle: Insiders
PageTitle: "Visual Studio Code 1.151 (Insiders)"
MetaDescription: "Visual Studio Code 1.151 (Insiders)の新機能をご覧ください"
MetaSocialImage: 1_151/release-highlights.webp
Date: 2026-12-15
DownloadVersion: 1.151.0
Milestone: 1.151.0
ProductEdition: Insiders
---
# Visual Studio Code 1.151 <!-- %IF INSIDERS % (Insiders) %ENDIF % -->

[LinkedIn](https://www.linkedin.com/showcase/vs-code)、[X](https://go.microsoft.com/fwlink/?LinkID=533687)、[Bluesky](https://bsky.app/profile/vscode.dev)、[Instagram](https://www.instagram.com/vscode)をフォローしてください。<!-- %IF INSIDERS % | Follow Insiders Changelog on [X](https://x.com/VSCodeChangelog) or [Bluesky](https://bsky.app/profile/vscodechangelog.bsky.social) %ENDIF % --> <!-- %IF IN_PRODUCT % | [View online](https://code.visualstudio.com/updates)%ENDIF % -->

---

_最終更新日: 2026年12月10日_

Visual Studio Code 1.151 <!-- %IF INSIDERS % Insiders %ENDIF % -->リリースへようこそ。

<!-- %IF INSIDERS %
These release notes cover the Insiders build of VS Code and continue to evolve as new features are added.

You can still track our progress in the [Commit log](https://github.com/Microsoft/vscode/commits/main) and our list of [Closed issues](https://github.com/Microsoft/vscode/issues?q=is%3Aissue%20is%3Aclosed%20milestone%3A1.151.0).
%ENDIF % -->

ハッピーコーディング！

---

<!-- %IF STABLE %
To try new features as soon as possible, [**download the nightly Insiders build**](https://code.visualstudio.com/insiders), which includes the latest updates as soon as they are available.

---
%ENDIF % -->

<!-- TOC
<div class="toc-nav-layout">
  <nav id="toc-nav">
    <div>In this update</div>
    <ul>
      <li><a href="#december-9-2026">December 9, 2026</a></li>
      <li><a href="#december-8-2026">December 8, 2026</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## 2026年12月9日

* チャットまたはマークダウンエディターでリンクを中クリックして、エディターレイアウトを変更せずにモーダルエディターで開くオプションを追加しました。_[#351652: Add setting workbench.editor.openLinksInModalOnMiddleClick to open links in a modal editor](https://github.com/microsoft/vscode/issues/351652)_
* WindowsおよびLinuxのカスタムダイアログで、Altキーとボタンのアクセスキーを使用してアクティブ化します。_[#352067: A11y: support access keys (mnemonics) in custom dialogs](https://github.com/microsoft/vscode/issues/352067)_
* テスト結果をエディターウィンドウ内のローカルAgent Hostセッションに添付するか、**Fix Test Failure**を使用してエージェントに調査を依頼します。_[#352585: Improve Editor-window Testing integration for local Agent Host sessions](https://github.com/microsoft/vscode/issues/352585)_
* インラインではなく差分エディターでチャットの編集内容を確認するオプションを追加し、好みの並び替えまたはインラインの差分レイアウトを使用できるようにします。_[#295212: Setting to make side by side diff view the default for changes made by copilot](https://github.com/microsoft/vscode/issues/295212)_

## 2026年12月8日

* ノートブックのアクセシブルビューで現在のセルの位置がアナウンスされ、ビューを離れることなくテキスト出力を持つセル間を移動できるようになりました。_[#188535: Allow navigation between output cells in notebooks in the accessible view](https://github.com/microsoft/vscode/issues/188535), [#189362: [Accessibility] Display cell index number in Accessible View for Jupyter Notebook output](https://github.com/microsoft/vscode/issues/189362)_
* Agentsウィンドウの実験的なワークスペースエディターは、別のワークスペースが同じフォルダーを使用している場合に警告を発し、わかりにくい重複を避けるのに役立ちます。_[#352480: New Workspace... doesn't warn when a workspace with the same folders already exists](https://github.com/microsoft/vscode/issues/352480)_
* 保存されていない変更がある実験的なワークスペースまたはグループエディターを閉じると、**Save**、**Don't Save**、または**Cancel**を選択するプロンプトが表示されます。エディター自体の**Cancel**ボタンやVS Codeを閉じた場合と同様に、確認なしで破棄されます。_[#352435: agents window workspaces: no confirmation when exiting the workspace dialog](https://github.com/microsoft/vscode/issues/352435)_
* ModernおよびModern Colorファイルアイコンテーマは、より一貫性のあるJavaScript、TypeScript、およびTSConfigアイコンを使用し、フォルダーアイコンは前景色に適応します。_[#351821: Modern Color Icons: initial feedback](https://github.com/microsoft/vscode/issues/351821)_

---

新機能の準備ができ次第すぐにお試しいただけることを大変感謝しております。ここを頻繁にチェックして、新機能をご確認ください。

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

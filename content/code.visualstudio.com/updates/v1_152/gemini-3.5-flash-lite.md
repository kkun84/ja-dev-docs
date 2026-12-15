---
Order: 162
TOCTitle: Insiders
PageTitle: "Visual Studio Code 1.152 (Insiders)"
MetaDescription: "Visual Studio Code 1.152 (Insiders)の新機能を確認する"
MetaSocialImage: 1_152/release-highlights.webp
Date: 2027-01-06
DownloadVersion: 1.152.0
Milestone: 1.152.0
ProductEdition: Insiders
---
# Visual Studio Code 1.152 <!-- %IF INSIDERS % (Insiders) %ENDIF % -->

[LinkedIn](https://www.linkedin.com/showcase/vs-code)、[X](https://go.microsoft.com/fwlink/?LinkID=533687)、[Bluesky](https://bsky.app/profile/vscode.dev)、[Instagram](https://www.instagram.com/vscode)のフォローもお願いします。<!-- %IF INSIDERS % | Follow Insiders Changelog on [X](https://x.com/VSCodeChangelog) or [Bluesky](https://bsky.app/profile/vscodechangelog.bsky.social) %ENDIF % --> <!-- %IF IN_PRODUCT % | [View online](https://code.visualstudio.com/updates)%ENDIF % -->

---

_最終更新日: 2026年12月15日_

Visual Studio Code 1.152 <!-- %IF INSIDERS % Insiders %ENDIF % -->リリースへようこそ。

<!-- %IF INSIDERS %
These release notes cover the Insiders build of VS Code and continue to evolve as new features are added.

You can still track our progress in the [Commit log](https://github.com/Microsoft/vscode/commits/main) and our list of [Closed issues](https://github.com/Microsoft/vscode/issues?q=is%3Aissue%20is%3Aclosed%20milestone%3A1.152.0).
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
      <li><a href="#december-15-2026">December 15, 2026</a></li>
      <li><a href="#december-14-2026">December 14, 2026</a></li>
      <li><a href="#december-11-2026">December 11, 2026</a></li>
    </ul>
  </nav>
  <div class="notes-main">
Navigation End -->

## 2026年12月15日

* デフォルトのDev Containerのアイドルタイムアウトを15分に延長し、アイドル状態で停止したコンテナを停止中として表示し、操作時に再起動します。_[#353277: Dev Container idle timeout feels aggressive and the disconnected UX looks like a failure](https://github.com/microsoft/vscode/issues/353277)_

## 2026年12月14日

* オプトインの`icon.tint`コントリビューションプロパティを使用して、現在のテーマのアイコンの前景色でモノクロSVG拡張機能アイコンの色調を調整するサポートを追加します。_[#111985: SVG icons look different than codicons](https://github.com/microsoft/vscode/issues/111985)_
* サイドバーのテキストとは独立してパネルのテキストをカスタマイズするための`panel.foreground`テーマカラーを追加します。_[#350460: New Color Customization Option panel.foreground](https://github.com/microsoft/vscode/issues/350460)_

## 2026年12月11日

* ログメッセージを削除せずに条件とヒットカウント式をクリアする、ソースブレークポイント用の**条件のクリア**アクションを追加します。_[#111670: Consider adding a clear condition option](https://github.com/microsoft/vscode/issues/111670)_
* `launch.json`内の無効な`serverReadyAction.pattern`正規表現を報告し、起動の継続を防ぎます。_[#71145: Debug: Server ready action pattern should have validation](https://github.com/microsoft/vscode/issues/71145)_

---

新機能の準備が整い次第すぐに試してくださる皆様に深く感謝いたします。ここを頻繁にチェックして新機能を確認してください。

<a id="scroll-to-top" role="button" title="Scroll to top" aria-label="scroll to top" href="#"><span class="icon"></span></a>
<link rel="stylesheet" type="text/css" href="css/inproduct_releasenotes.css"/>

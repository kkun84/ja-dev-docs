---
title: "GitHub Security Bug Bountyプログラムの12周年"
intro: "2026年は、バグ報奨金プログラムにとって変革の年でした。史上最高の報奨金から、最も頻繁に協力しているリサーチ担当者を中心に据えて再構築されたプログラムに至るまで、私たちが共に成し遂げた成果を振り返ります。"
collection: "blog"
published: "2026-12-09T17:01:50.000Z"
author: "Shilpa Kumari"
category: "Security"
---
毎年、GitHub Security Bug Bountyプログラムでは、印象的な脆弱性の発見、それを発見したリサーチ担当者、報酬、コミュニティイベントなどを取り上げて[お祝い](https://github.blog/tag/bug-bounty/)しています。今年は**GitHub Security Bug Bountyプログラムの12周年**を迎える記念すべき年であり、これまででも特にイベントが盛りだくさんの1年でした。

2014年の[プログラム開始](https://github.blog/2014-01-30-github-security-bug-bounty/)以来、その理念は変わっていません。セキュリティリサーチ担当者が協調的な脆弱性の公開プロセスを通じて脆弱性を発見して報告し、私たちはそのバグの解明に注力された多大な努力に対して報酬を支払います。しかし、周囲を取り巻く環境は*変わりました*。これまで以上に多くのリサーチ担当者がGitHubで脆弱性を探索し、AIがリサーチの進め方を大きく変え、投稿数は増加し続けています。2026年には、リサーチ担当者の時間に見合うプログラムであり続けるために重要な決定をいくつか行いました。その成果を共有できることを嬉しく思います。

## 2026年のハイライト

2026年（1月1日～11月30日）のハイライトをご紹介します。

- バグ報奨金として合計**$967,280**を授与し、2025年の合計額$756,278をすでに上回りました。
- 2016年以降、HackerOneを通じた総報奨金が**$720万**を突破しました。
- パブリックプログラムおよびVIPプログラム全体で**4,100**件を超える投稿を受信しました。AIを活用したリサーチの普及も一因となり、2025年通年の合計の2倍以上（119%増）となりました。
- プログラム史上[最高額となる単一の報酬（$100,000）](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#our-highest-bounty-ever)を支払いました。
- レポートの品質と責任の共有に関する[基準を引き上げました](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#raising-the-bar-research-in-the-ai-era)。
- VIPへの注力を刷新し、新しい報酬テーブルを導入して[プログラムを再構築しました](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#the-next-chapter-a-restructured-program)。
- 新機能および今後リリースされる機能に関する[VIPバグ報奨金エンゲージメント](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#vip-bounty-engagements)を継続しました。
- [bounty.github.com](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#a-clearer-scope)の対象範囲内（スコープ内）と対象範囲外（スコープ外）の分類をより明確にしました。
- ニューヨークでDEF CONにおける[初のリサーチ担当者感謝イベントを開催し、Glass Firewall 2026を支援しました](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#community-events)。
- 2人のリサーチ担当者を取り上げ、[サイバーセキュリティ月間（Cybersecurity Awareness Month）](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#cybersecurity-awareness-month)を祝いました。
- [バグ報奨金グッズストア](https://blog.github.com/security/2026-12-10-12-years-of-the-github-security-bug-bounty-program/#a-refreshed-swag-store)を刷新しました。

## 史上最高の報奨金

2023年には、$75,000の報奨金でプログラムの記録を樹立しました。今年は、新たな記録を樹立しました。

2026年3月4日、[Wiz](https://www.wiz.io/blog/github-rce-vulnerability-cve-2026-3854)のリサーチ担当者が、git push操作を処理するパイプラインにおいて深刻なリモートコード実行（RCE）脆弱性を報告しました。これはgithub.com、GitHub Enterprise Cloud、およびGitHub Enterprise Serverに影響を与えるものでした。2時間足らずでこの発見を検証し、github.comへの修正をデプロイし、フォレンジック調査を開始して、悪用がなかったことを確認しました。詳細については、「[Securing the git push pipeline: Responding to a critical remote code execution vulnerability](https://github.blog/security/securing-the-git-push-pipeline-responding-to-a-critical-remote-code-execution-vulnerability/)」にまとめており、このissueには[CVE-2026-3854](https://www.cve.org/cverecord?id=CVE-2026-3854)が割り当てられました。

Wizのチームに、プログラムの歴史上最高額となる単一の報酬である**$100,000**を授与しました。これは、私たちのプログラムが存在する理由である、高度で影響力の大きいリサーチの好例です。脆弱性の公開プロセス全体にわたるご協力に対し、Wizチームに感謝いたします。

## 基準の引き上げ：AI時代のリサーチ

AIはセキュリティリサーチの進め方を変えました。正しく使用すれば、リサーチ担当者がより迅速に行動し、より大きなコードベースを調査し、複雑な機能を深く掘り下げるのに役立ちます。しかしその一方で、検証されていない、理論上の、あるいは基盤となる問題の本当の理解なしに生成された投稿が急増していることも確認しました。このような投稿はそれぞれ、本当に重要なレポートから時間を奪うことになります。

5月に、[Raising the bar: Quality, shared responsibility, and the future of GitHub's bug bounty program](https://github.blog/security/raising-the-bar-quality-shared-responsibility-and-the-future-of-githubs-bug-bounty-program/)を公開しました。ここでは、優れたレポートの条件、責任共有の境界線、低リスクの脆弱性に対する報酬の支払い方法について明確にしました。リサーチ担当者へのメッセージはシンプルです。最高の仕事をするのに役立つツールは何でも使用してください。ただし、その発見を検証し、実際のセキュリティ上の影響を実証してください。実証されたセキュリティへの影響を持つ、明確で再現性のあるレポートは、常に際立った存在となります。

## 次の章：再構築されたプログラム

7月に、[Next chapter: Restructuring GitHub's bug bounty program](https://github.blog/security/next-chapter-restructuring-githubs-bug-bounty-program/)を発表しました。プログラムについての数ヶ月間の振り返り、業界全体のトレンドの調査、およびリサーチ担当者からのフィードバックへの傾聴を経て、プログラムの仕組みに意味のある変更を加えました。

最大の変更点は、VIPプログラムへの再注力です。これには、思慮深くインパクトのあるリサーチを継続的に提供するリサーチ担当者に対してより高い報酬を支払う新しい報酬テーブルが含まれます。私たちの目標は、報酬テーブルだけでなく、より迅速な対応時間、より明確な深刻度の理由付け、そしてチームとのより直接的なエンゲージメントに基づいた、強固な協力関係を築くことができるプログラムを作ることです。

参加に関心がありますか？[バグ報奨金に関するよくある質問（FAQ）](https://bounty.github.com/faq#faq-7)でVIP招待を獲得する方法をご確認ください。

## VIPバグ報奨金エンゲージメント

今年、私たちは引き続きVIPリサーチ担当者を新機能のリリース前のプライベートなエンゲージメントに招待しました。

**GitHubにとって**、これらのエンゲージメントにより、経験豊富なリサーチ担当者が、機能が広く一般に公開される前の早い段階で新たな攻撃対象領域にアクセスできるようになります。それらの機能を構築するエンジニアは、リサーチ担当者がどのように考え、何を探しているのかについての直接的な洞察を得ることができ、問題はより多くのユーザーに届く前に修正されます。

**リサーチ担当者にとって**、これらのエンゲージメントは、新機能への早期アクセス、競合の少ない絞り込まれたスコープ、チームや各機能の背後にいるエンジニアとの直接的な連絡、そして発見に対する強化された報酬を提供します。

今後も、VIPリサーチ担当者コミュニティに向けて、さらに多くのエンゲージメントを提供していきたいと考えています。

## より明確なスコープ

明確なスコープは、プログラムがリサーチ担当者に提供できる最も価値のあるものの1つです。今年、[bounty.github.com](https://bounty.github.com/)を更新し、スコープ内とスコープ外の分類をより明確にしました。これにより、リサーチ担当者は重要な場所に集中して時間を使うことができます。

## コミュニティイベント

私たちは常に、優れたバグ報奨金プログラムは人間関係の上に築かれていると考えており、コミュニティのメンバーと直接会うことに勝るものはありません。

**DEF CON：**今年、バグ報奨金チームはラスベガスのDEF CONに参加し、Meow WolfでGitHubのリサーチ担当者向け初のアパレシエーション（感謝）イベントを開催しました。約40人のリサーチ担当者やHubber（GitHub社員）が参加し、アート、会話、グッズを楽しむ夕べとなりました。ハンドルネームの背後にある顔を見せ合い、コミュニティの声直接聞く絶好の機会となりました。

また、私たちのチームメンバーである[@plutonianfern](https://github.com/plutonianfern)は、DEF CON 34 Bug Bounty Villageで業界全体のプログラムマネージャーと共に、パネルディスカッション[The Future of Bug Bounty: Program Manager Perspective](https://www.youtube.com/watch?v=gWNif2IaMDU)に参加しました。このパネルでは、増加する投稿やLLM生成のレポート、スコープに現れる新しいAIアセットから、業界の今後の動向に至るまで、AIがバグ報奨金をどのように変えているのかを探求しました。

**Glass Firewall：**また、ニューヨークで開催された、サイバーセキュリティを学ぶ女性や周辺化されたジェンダーの人々のための実践的な学習とコミュニティの1日である[Glass Firewall 2026](https://glassfirewallconference.com/)において、業界の友人たちと提携しました。私たちのチームは、AIを活用したハッキングセッションの運営や、ハンダ付け、Raspberry Pi、ハードウェアCTFを使った実践的なハードウェアワークショップの開催を通じてイベントの成功を支援し、より多くの人々がセキュリティリサーチの世界に入ることを歓迎しました。

## サイバーセキュリティ月間（Cybersecurity Awareness Month）

毎年10月には、サイバーセキュリティ月間（Cybersecurity Awareness Month）を記念して、私たちのプログラムに参加している才能あるリサーチ担当者のいくつかにスポットライトを当てています。今年は、VIPリサーチ担当者の2人にインタビューを行い、彼らの歩み、方法論、そしてリサーチにおけるAIの活用方法について話を伺いました。

- [@vaib25vicky](https://hackerone.com/vaib25vicky)が出演する[How one bug bounty researcher chooses the features they investigate](https://github.blog/security/how-one-bug-bounty-researcher-chooses-the-features-they-investigate/)
- [@r31n](https://hackerone.com/r31n)が出演する[How bug bounty sharpens one researcher's security skills](https://github.blog/security/how-bug-bounty-sharpens-one-researchers-security-skills/)

ストーリーをコミュニティと共有してくださった両リサーチ担当者に感謝いたします！

## 刷新されたグッズストア

今年、[バグ報奨金グッズストア](https://bugbounty.printengine.com/)に新しいアイテムを追加して刷新しました。ぜひチェックしてください！

## 今後の展望

私たちは、リサーチ担当者のエクスペリエンス、VIPコミュニティ、そしてコミュニティが集まる場所への参加に引き続き焦点を当てながら、今年の変更を基盤にして構築を続けます。

## ありがとうございます！

ハッカーコミュニティの才能と創造性には、常に驚かされています。バグ報奨金プログラムへのすべての投稿は、GitHub、私たちの製品、そしてより広範な開発者コミュニティをより安全にするための機会です。

あらゆる経験レベルのリサーチ担当者がバグ報奨金プログラムにレポートを投稿することを歓迎します。プログラムのスコープ、ルール、および報酬の詳細については、[ウェブサイトをご覧ください](https://bounty.github.com/)。

過去12年間にわたり私たちのプログラムに参加してくださったすべてのリサーチ担当者に感謝いたします。

ハッキングを楽しんでください！

> **ハッキングを開始する準備はできましたか？** [GitHub Security Bug Bountyのサイト](https://bounty.github.com/)でスコープ、ルール、報酬を確認してください。
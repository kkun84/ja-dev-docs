---
title: "GitHub Enterprise Importerの新しいIP範囲"
intro: "GitHub Enterprise Cloudへの移行用に許可リストを設定している場合は、インフラストラクチャ移行の一環として、6つの新しい外向きIP範囲を追加する必要があります。"
collection: "changelog"
published: "2026-12-16T16:11:41.000Z"
changeType: "Improvement"
labels: "Enterprise Management Tools"
---
- `9.234.106.48/28`
- `9.234.98.160/28`
- `9.234.98.176/28`
- `9.234.105.0/28`
- `172.170.1.32/28`
- `40.78.161.32/28`

移行元または移行先の組織、あるいは移行に使用されるBlobストレージへのアクセスを制限している場合、古くなった許可リストによって移行がブロックされることがあります。GitHub Enterprise Importerは、移行の開始時に許可リストをチェックします。これらの範囲は、2027年1月15日以降に必要になります。

次の移行を行う前に、以下を実施します。

- 新しい範囲を該当する許可リストに追加します。現在の範囲の完全なリストは、[Meta REST API response](https://docs.github.com/rest/meta/meta#get-github-meta-information)の`github_enterprise_importer`フィールドで確認できます。
- 移行期間中は、既存の移行範囲を維持してください。GitHubでは、2027年1月15日以降に古い範囲を廃止する予定です。

セットアップの手順については、[configuring IP allowlists for migrations](https://docs.github.com/migrations/using-github-enterprise-importer/migrating-between-github-products/managing-access-for-a-migration-between-github-products#configuring-ip-allow-lists-for-migrations)を参照してください。
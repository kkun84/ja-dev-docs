---
title: "npm、2FAバイパスGATによる直接パブリッシングを終了へ"
intro: "npmは、二要素認証（2FA）をバイパスするgranular access tokens（GATs）を使用した直接パブリッシングを終了する目標日を2027年2月28日に設定しています。変更が有効になると、npmは直接パブリッシング権限を持つ2FAバイパスGATの有効期限をすべて自動的に切ります。"
collection: "changelog"
published: "2026-12-14T20:10:38.000Z"
changeType: "Retired"
labels: "Supply Chain Security"
---
npmは、二要素認証（2FA）をバイパスするgranular access tokens（GATs）を使用した直接パブリッシングを終了する目標日を**2027年2月28日**に設定しています。変更が有効になると、npmは直接パブリッシング権限を持つ2FAバイパスGATの有効期限をすべて自動的に切ります。

ワークフローでこれらのトークンのいずれかを使用している場合は、CIからの直接パブリッシングを維持するために[trusted publishing](https://docs.npmjs.com/trusted-publishers)に切り替えます。または、メンテナが2FAで各リリースを承認する[staged publishing](https://docs.npmjs.com/staged-publishing)向けに、新しい2FAバイパスGATをワークフローで使用することもできます。2FAを使用した直接パブリッシングは引き続き利用できます。

段階的および信頼できるパブリッシングに関する計画された改善については[npm migration roadmap in GitHub Community](https://github.com/orgs/community/discussions/215216)を参照し、移行の障害となっている問題を共有してください。
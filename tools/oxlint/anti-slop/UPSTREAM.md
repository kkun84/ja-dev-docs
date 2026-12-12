# anti-slopの写し

oxlintのJSプラグイン[anti-slop](https://github.com/dmmulroy/anti-slop)の規則を写したものです。anti-slopはnpmで配られておらず、規則のソースをリポジトリに写して使う作りです。

- 写し元: <https://github.com/dmmulroy/anti-slop>、コミット`63dbb09f73438e550a6991dc6d778f979ffbf183`。2026-11-20のコミット
- 写したもの: `skills/install-anti-slop/assets/anti-slop/`。写し元の`src/`から`*.test.ts`を除いたものと同じです。`LICENSE`は写し元のリポジトリの根にあるものです。
- 書き換えたもの: ありません。

この中のファイルは手で直さず、写し元を新しいコミットに上げるときは、ディレクトリごと写し直してこのファイルのコミットを書き換えます。`@oxlint/plugins`の版は、`oxlint`の版と揃えます。

規則の設定は[.oxlintrc.json](../../../.oxlintrc.json)に、外した規則とその理由は[docs/lint-history.md](../../../docs/lint-history.md)にあります。このディレクトリは、oxlint、oxfmt、rumdl、fallow、自作lint、hkの対象から外してあります。

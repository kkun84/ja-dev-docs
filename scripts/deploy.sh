#!/usr/bin/env bash
# ビルド済みのサイト(dist/)とWorkerを、cfのCLIでCloudflare Workersに出す。
# D1のデータベースが無ければ作り、マイグレーションを当て、シークレットと一緒にデプロイする。
# 先にpnpm buildでサイトをビルドしておく。
# ゾーンkeke.worksのWAFのルール、TLSとHSTSの設定、メールのDNSレコードも、ここで合わせる。
# 必要な環境変数: CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID
# 任意: TURNSTILE_SITE_KEY、TURNSTILE_SECRET、DISPATCH_TOKEN
set -euo pipefail

DATABASE=ja-dev-docs
export CF_QUIET=1 NO_COLOR=1

cf() { pnpm exec cf "$@"; }

bash scripts/d1-migrate.sh "$DATABASE"

# 新しい版を出す前に、日本以外とデータセンターとボットを止めるルールを置き、ゾーンの設定を合わせる。
node src/entrypoints/node/zone.ts

# TurnstileのサイトキーはWorkerの設定に入るので、ここでWorkerをまとめ直す。
node scripts/build-worker.ts

# シークレットは、値があるものだけをファイルに書いてデプロイと一緒に送る。ファイルは終わったら消す。
secrets_file=$(mktemp)
trap 'rm -f "$secrets_file"' EXIT
chmod 600 "$secrets_file"
node -e '
  const secrets = {};
  if (process.env.TURNSTILE_SECRET) secrets.TURNSTILE_SECRET = process.env.TURNSTILE_SECRET;
  if (process.env.DISPATCH_TOKEN) secrets.GITHUB_DISPATCH_TOKEN = process.env.DISPATCH_TOKEN;
  process.stdout.write(JSON.stringify(secrets));
' >"$secrets_file"

# CIでは確認を出せないので、ダッシュボードで変えた設定があっても、このリポジトリの設定で上書きする。
cf deploy --prebuilt --force --secrets-file "$secrets_file"

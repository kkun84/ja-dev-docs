#!/usr/bin/env bash
# ビルド済みのサイト(dist/)とWorkerを、ブランチのプレビュー(Worker Previews)として出す。
# 本番と同じWorkerの下に、ブランチごとのURLで出る。設定はcloudflare.config.tsのisPreviewの側を使う。
# 先にpnpm buildでサイトをビルドしておく。
# 使い方: bash scripts/deploy-preview.sh <プレビューの名前(ブランチ名)>
# 必要な環境変数: CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID
# GITHUB_OUTPUTがあれば、プレビューのURLをurlとして書く。
set -euo pipefail

NAME=$1
# プレビューは、どのブランチも同じデータベースを使う。ブランチが足したマイグレーションも、ここに当たる。
DATABASE=ja-dev-docs-preview
# Cloudflareが用意している、必ず通るテスト用の秘密鍵。公開の値。
TURNSTILE_ALWAYS_PASSES=1x0000000000000000000000000000000AA
export CF_QUIET=1 NO_COLOR=1

bash scripts/d1-migrate.sh "$DATABASE"

node scripts/build-worker.ts --preview

secrets_file=$(mktemp)
trap 'rm -f "$secrets_file"' EXIT
printf '{"TURNSTILE_SECRET":"%s"}' "$TURNSTILE_ALWAYS_PASSES" >"$secrets_file"

# 結果はJSONでstdoutに出る。preview_urlsの先頭が、このブランチの最新を指すURL。
result=$(pnpm exec cf previews deploy --prebuilt --preview-name "$NAME" --secrets-file "$secrets_file")
url=$(node -e '
  const urls = JSON.parse(process.argv[1]).preview_urls ?? [];
  if (urls.length === 0) {
    console.error("プレビューのURLがありません。本番をデプロイして、cloudflare.config.tsのpreviewUrlsを反映してください。");
    process.exit(1);
  }
  const url = String(urls[0]);
  process.stdout.write(url.startsWith("http") ? url : "https://" + url);
' "$result")

echo "プレビュー: $url"
if [ -n "${GITHUB_OUTPUT:-}" ]; then
  echo "url=$url" >>"$GITHUB_OUTPUT"
fi

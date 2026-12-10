#!/usr/bin/env bash
# D1のデータベースが無ければ作り、マイグレーションを当てる。
# 使い方: bash scripts/d1-migrate.sh <データベースの名前>
# 必要な環境変数: CLOUDFLARE_API_TOKEN、CLOUDFLARE_ACCOUNT_ID
set -euo pipefail

DATABASE=$1
export CF_QUIET=1 NO_COLOR=1

cf() { pnpm exec cf "$@"; }

# 名前が完全に一致するデータベースのIDを出す。無ければ空。
database_id() {
  cf d1 list --name "$DATABASE" --fields uuid,name |
    node -e '
      let input = "";
      process.stdin.on("data", (chunk) => (input += chunk)).on("end", () => {
        const parsed = JSON.parse(input);
        const list = Array.isArray(parsed) ? parsed : (parsed.result ?? [parsed]);
        const found = list.find((database) => database.name === process.argv[1]);
        process.stdout.write(found?.uuid ?? "");
      });
    ' "$DATABASE"
}

id=$(database_id)
if [ -z "$id" ]; then
  cf d1 create --name "$DATABASE" >/dev/null
  id=$(database_id)
fi
cf d1 migrations apply "$id" --dir migrations

#!/usr/bin/env bash
# TanStack Oraclesのgap checkを動かす。オラクルのテストを全部動かし、ownsに書いた本番のコードに変異を入れて、
# どのオラクルにも気づかれない変異(gap)が残っていないかを確かめる。gap checkはgapが残っても0で終わるので、
# 最後の行を読んで、gapが1つでもあれば失敗にする。
set -euo pipefail

# オラクルがownsに書いた本番のファイル。カンマ区切り。
sources=src/layers/d1/queue.ts,src/core/request-page.ts,src/core/check.ts,src/core/links.ts,src/core/page.ts,src/core/skeleton.ts
log=$(mktemp "${TMPDIR:-/tmp}/oracle-gaps.XXXXXX")
trap 'rm -f "$log"' EXIT

pnpm exec oracle-gaps --package . --source "$sources" --seed 20261210 | tee "$log"
grep -q '^oracle-gaps: done completed, 0 gaps' "$log"

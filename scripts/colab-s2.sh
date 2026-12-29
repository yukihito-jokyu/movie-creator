#!/usr/bin/env bash
# Colab の S2 を、GPU を借りられるまで起動し直す。借りられない間は units が減らない。
#   colab-s2.sh        起動できたら終了コード 0。待っても直らない理由（ログイン、units など）なら 1
# 空き待ちには回数の上限がない。接続の失敗と時間切れは、続けて3回で止める（借りてから失敗すると units が減るため）。
set -uo pipefail

TOOLS="$(cd "$(dirname "$0")/../skills/local-tts/tools" && pwd)"
WAIT="${MOVIE_COLAB_WAIT:-60}" # 次に試すまでの秒数
tries=0 broken=0

while :; do
  tries=$((tries + 1))
  if out="$(uv run --project "$TOOLS" local-tts server start --engine s2 2>&1)"; then
    echo "$out"; echo "起動した（${tries}回目）"; exit 0
  fi
  case "$out" in
    *"Colab gave no "*) broken=0; why="GPU に空きがない" ;;
    *"did not become ready in time"* | *"the SSH tunnel to the Colab VM failed"*)
      broken=$((broken + 1)); why="接続の失敗か時間切れ（続けて${broken}回）" ;;
    *) broken=3; why="待っても直らない" ;;
  esac
  echo "$(date +%H:%M:%S) ${tries}回目：$why"
  if [ "$broken" -ge 3 ]; then echo "$out" >&2; exit 1; fi
  sleep "$WAIT"
done

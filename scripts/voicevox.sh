#!/usr/bin/env bash
# VOICEVOX ENGINE を Docker で動かす。止めるのは、ここで起動したものだけ。
#   voicevox.sh start      起動して応答を待つ。初回はイメージを取得する。動いていれば何もしない
#   voicevox.sh speakers   声の番号とキャラクター名を1行ずつ出す（番号<TAB>名前<TAB>スタイル）
#   voicevox.sh stop       start で起動したものを止める
set -euo pipefail

URL="http://127.0.0.1:50021"
IMAGE="voicevox/voicevox_engine:cpu-latest"
STARTED="${XDG_CACHE_HOME:-$HOME/.cache}/movie/voicevox-started" # 起動したものを1行ずつ

ready() { curl -s -f -m 2 "$URL/version" >/dev/null; }

case "${1:-}" in
  start)
    ready && { echo "動いている"; exit 0; }
    command -v docker >/dev/null || { echo "✗ docker がない（brew install colima docker）" >&2; exit 1; }
    mkdir -p "$(dirname "$STARTED")"
    if ! docker info >/dev/null 2>&1; then
      command -v colima >/dev/null || { echo "✗ Docker が動いていない（起動するか brew install colima）" >&2; exit 1; }
      colima start
      echo colima >>"$STARTED"
    fi
    docker start voicevox >/dev/null 2>&1 ||
      docker run -d --name voicevox -p 127.0.0.1:50021:50021 "$IMAGE" >/dev/null
    echo engine >>"$STARTED"
    for _ in $(seq 1 60); do ready && { echo "起動した"; exit 0; }; sleep 1; done
    echo "✗ 60秒待っても応答しない（docker logs voicevox）" >&2; exit 1 ;;
  speakers)
    ready || { echo "✗ 動いていない（先に start）" >&2; exit 1; }
    curl -s -f -m 10 "$URL/speakers" | node -e '
      const all = JSON.parse(require("fs").readFileSync(0, "utf8"));
      for (const s of all) for (const t of s.styles) if (!/^(sing|frame_decode)/.test(t.type ?? ""))  console.log([t.id, s.name, t.name].join("\t"));' ;;
  stop)
    [ -f "$STARTED" ] || { echo "ここで起動したものはない"; exit 0; }
    if grep -q engine "$STARTED"; then docker stop voicevox >/dev/null 2>&1 || true; fi
    if grep -q colima "$STARTED"; then colima stop; fi
    rm -f "$STARTED"; echo "止めた" ;;
  *) echo "使い方: voicevox.sh start | speakers | stop" >&2; exit 1 ;;
esac

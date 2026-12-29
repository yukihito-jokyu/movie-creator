#!/bin/bash
# 台本（deck/script.json）の事実を Codex に確かめさせ、factcheck.json と factcheck.md を書く。
#   scripts/factcheck.sh <動画のフォルダ> [回数]
# 終了コード: 0 = 指摘なし / 3 = 不正確・言い回しの指摘だけ / 2 = 誤りあり / 1 = 確認そのものが失敗
set -euo pipefail

DIR="$(cd "${1:?動画のフォルダを指定してください}" && pwd)"
ROUND="${2:-1}"
SCRIPT="$DIR/deck/script.json"
[ -f "$SCRIPT" ] || { echo "台本がありません: $SCRIPT" >&2; exit 1; }

# 使うモデル。inherit なら Codex の既定
MODEL="$(node "$(dirname "$0")/setup.mjs" get factcheck_model)"
MODEL_ARGS=()
[ "$MODEL" = inherit ] || MODEL_ARGS=(-m "${MODEL% *}" -c "model_reasoning_effort=\"${MODEL##* }\"")

SCHEMA="$(mktemp -t factcheck-schema)"
trap 'rm -f "$SCHEMA"' EXIT
cat > "$SCHEMA" <<'JSON'
{
  "type": "object",
  "additionalProperties": false,
  "required": ["verdict", "summary", "issues"],
  "properties": {
    "verdict": { "type": "string", "enum": ["ok", "ng"] },
    "summary": { "type": "string" },
    "issues": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["severity", "scene", "line", "claim", "problem", "fix", "sources"],
        "properties": {
          "severity": { "type": "string", "enum": ["error", "inaccurate", "wording"] },
          "scene": { "type": "string" },
          "line": { "type": "integer" },
          "claim": { "type": "string" },
          "problem": { "type": "string" },
          "fix": { "type": "string" },
          "sources": { "type": "array", "items": { "type": "string" } }
        }
      }
    }
  }
}
JSON

PROMPT="あなたは技術系YouTube動画の事実確認の担当です。ファイルは読むだけで、書き換えないでください。

確かめる台本: $SCRIPT （scenes[].lines[] がナレーション。文は文字列か {text, say} のオブジェクト。line は 1 から数える）
企画メモ: $DIR/plan.md （確かめた一次情報のURLがある）

やること:
1. 台本の中の事実の主張（バージョン、日付、数字、製品名、誰が何をしたか、脆弱性の番号や影響範囲、機能の有無）を全部挙げる。
2. それぞれをWeb検索で、公式の発表・ドキュメント・一次情報で確かめる。X の投稿だけを根拠にしない。
3. 誤り・古い情報・根拠が見つからない断定・誤解を招く言い方を issues に入れる。fix には台本にそのまま入れられる直し方を書く。sources には確かめたURLを書く。
4. 意見や感想、たとえ話は対象外。
5. 指摘ごとに severity を付ける。
   - error: 事実の誤り。数字・バージョン・日付・名前・影響範囲が一次情報と違う、一次情報で裏が取れない断定。
   - inaccurate: 事実としては正しいが、条件や範囲が抜けていて誤解を招く。
   - wording: 言い回しの改善。意味は正しく伝わる。
   迷ったら軽い方にする。error は一次情報と食い違う根拠を sources に必ず書く。
6. severity が error の指摘が1件でもあれば verdict は ng、なければ ok。summary は日本語で2〜3文。"

OUT="$DIR/factcheck.json"
codex --search exec -s read-only -C "$DIR" --skip-git-repo-check \
  ${MODEL_ARGS[@]+"${MODEL_ARGS[@]}"} --output-schema "$SCHEMA" -o "$OUT" "$PROMPT" < /dev/null > "$DIR/factcheck.log" 2>&1 || {
  echo "Codex の実行に失敗しました（$DIR/factcheck.log）" >&2
  exit 1
}

node - "$OUT" "$DIR/factcheck.md" "$ROUND" <<'JS'
const fs = require('fs');
const [out, md, round] = process.argv.slice(2);
const r = JSON.parse(fs.readFileSync(out, 'utf8'));
const LABEL = { error: '誤り', inaccurate: '不正確', wording: '言い回し' };
const count = (k) => r.issues.filter((x) => x.severity === k).length;
const errors = count('error');
const head = errors ? '誤りあり' : r.issues.length ? '誤りなし（直すとよい点あり）' : '指摘なし';
const lines = [`# 事実確認（${round}回目）: ${head}`, '', `誤り ${errors}件 / 不正確 ${count('inaccurate')}件 / 言い回し ${count('wording')}件`, '', r.summary, ''];
r.issues.forEach((x, i) => {
  lines.push(`## ${i + 1}. [${LABEL[x.severity]}] ${x.scene} の ${x.line}文目`, '', `- 主張: ${x.claim}`, `- 問題: ${x.problem}`, `- 直し方: ${x.fix}`);
  x.sources.forEach((s) => lines.push(`- 出典: ${s}`));
  lines.push('');
});
fs.writeFileSync(md, lines.join('\n'));
// 回ごとの記録も残す（時刻つきで、前の回を上書きしない）
const stamp = new Date().toTimeString().slice(0, 8).replace(/:/g, '');
fs.copyFileSync(out, out.replace(/\.json$/, `-${stamp}.json`));
console.log(`${md}: ${head}（誤り${errors}件・全${r.issues.length}件）`);
process.exit(errors ? 2 : r.issues.length ? 3 : 0);
JS

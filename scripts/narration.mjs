#!/usr/bin/env node
// ナレーションの文を、推敲のために書き出し・書き戻す（polish で使う）。
//
//   node scripts/narration.mjs export <デッキのフォルダ> <書き出すファイル.md>
//   node scripts/narration.mjs apply  <デッキのフォルダ> <直したファイル.md>
//   node scripts/narration.mjs check  <デッキのフォルダ>   70文字を超える文を知らせる（あれば終了コード 1）
//
// 書き出しの形：シーンごとに「## <シーンのid>」の見出し、その下に1文ずつ空行で区切って並べる。
// 書き戻しでは、シーンの並びと、シーンごとの文の数が元と同じでなければ止める
// （画面の動きは「何番目の文か」に結び付いているため、文を足したり分けたりしない）。
// 文を変えた行に読み（say）があれば、古い読みになるので消して知らせる。
import fs from 'node:fs';
import path from 'node:path';

const [cmd, deck, file] = process.argv.slice(2);
if (!['export', 'apply', 'check'].includes(cmd) || !deck || (cmd !== 'check' && !file)) {
  console.error('使い方: node scripts/narration.mjs export|apply <デッキのフォルダ> <ファイル.md> | check <デッキのフォルダ>');
  process.exit(1);
}
const scriptPath = path.join(deck, 'script.json');
const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
const textOf = (line) => (typeof line === 'string' ? line : line.text);

if (cmd === 'check') {
  const MAX = 70; // 字幕の2行に収まる長さ
  const all = script.scenes.flatMap((sc) => sc.lines.map((l, i) => ({ id: sc.id, i, n: [...textOf(l)].length })));
  const long = all.filter((x) => x.n > MAX);
  const total = all.reduce((a, x) => a + x.n, 0);
  console.log(`${script.scenes.length} シーン・${all.length} 文・${total} 文字（約${(total / 420).toFixed(1)}分）`);
  for (const x of long) console.error(`✗ ${x.id} の文${x.i}: ${x.n}文字（${MAX}文字まで）`);
  process.exit(long.length ? 1 : 0);
}

if (cmd === 'export') {
  const out = [];
  for (const sc of script.scenes) {
    out.push(`## ${sc.id}`, '');
    for (const line of sc.lines) out.push(textOf(line), '');
  }
  fs.writeFileSync(file, out.join('\n'));
  const n = script.scenes.reduce((a, s) => a + s.lines.length, 0);
  console.log(`${file} に ${script.scenes.length} シーン・${n} 文を書き出しました`);
  process.exit(0);
}

// apply：見出しと文を読み直す（空行と HTML コメントは飛ばす）
const parsed = [];
for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
  const s = raw.trim();
  if (!s || s.startsWith('<!--')) continue;
  const m = s.match(/^##\s+(\S+)/);
  if (m) parsed.push({ id: m[1], lines: [] });
  else if (parsed.length) parsed[parsed.length - 1].lines.push(s);
  else { console.error(`見出しより前に文があります: ${s}`); process.exit(1); }
}
const errors = [];
if (parsed.map((p) => p.id).join() !== script.scenes.map((s) => s.id).join()) {
  errors.push(`シーンの並びが違います（元: ${script.scenes.map((s) => s.id).join(', ')}）`);
} else {
  script.scenes.forEach((sc, i) => {
    if (sc.lines.length !== parsed[i].lines.length) {
      errors.push(`${sc.id}: 文の数が ${sc.lines.length} から ${parsed[i].lines.length} に変わっています`);
    }
  });
}
if (errors.length) {
  console.error('書き戻しを止めました（台本は変えていません）:\n- ' + errors.join('\n- '));
  process.exit(1);
}
let changed = 0;
const sayDropped = [];
script.scenes.forEach((sc, i) => {
  sc.lines = sc.lines.map((line, j) => {
    const next = parsed[i].lines[j];
    if (textOf(line) === next) return line;
    changed++;
    if (typeof line === 'string') return next;
    const copy = { ...line, text: next };
    if (copy.say) { delete copy.say; sayDropped.push(`${sc.id} 文${j}`); }
    return copy;
  });
});
fs.writeFileSync(scriptPath, JSON.stringify(script, null, 2) + '\n');
console.log(`${scriptPath} の ${changed} 文を書き換えました`);
if (sayDropped.length) console.log(`読み（say）を消した文（必要なら付け直す）: ${sayDropped.join(', ')}`);

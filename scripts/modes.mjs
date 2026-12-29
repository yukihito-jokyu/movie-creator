#!/usr/bin/env node
// 動画のモード（skills/create/modes/<名前>.md）の一覧と検査。ファイルを置くだけで一覧に入る。
//   modes.mjs list    名前<TAB>題名<TAB>選ぶとき
//   modes.mjs check   形が正しいかを調べる。誤りがあれば終了コード1

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = process.env.MOVIE_MODES || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/create/modes');
const SECTIONS = ['見積もり', '調べる', '構成', '画面', '終わり'];
const MAX_LINES = 50;

function read(file) {
  const text = fs.readFileSync(path.join(DIR, file), 'utf8');
  const head = text.match(/^---\n([\s\S]*?)\n---\n/)?.[1] ?? '';
  const field = (key) => head.match(new RegExp(`^${key}:[ \\t]*(.+)$`, 'm'))?.[1].trim() ?? '';
  const sections = Object.fromEntries(text.split(/^## /m).slice(1).map((s) => [s.split('\n')[0].trim(), s.split('\n').slice(1).join('\n').trim()]));
  return { name: file.replace(/\.md$/, ''), title: field('title'), when: field('when'), sections, lines: text.trimEnd().split('\n').length };
}

const modes = fs.readdirSync(DIR).filter((f) => f.endsWith('.md')).sort().map(read);
const command = process.argv[2];
if (command === 'list') {
  for (const m of modes) console.log([m.name, m.title, m.when].join('\t'));
} else if (command === 'check') {
  const errors = [];
  const titles = new Map();
  for (const m of modes) {
    const bad = (message) => errors.push(`${m.name}: ${message}`);
    if (!/^[a-z][a-z0-9-]*$/.test(m.name)) bad('ファイル名は英小文字・数字・- にする');
    if (!m.title) bad('title がない');
    if (!m.when) bad('when がない');
    if (titles.has(m.title)) bad(`title が ${titles.get(m.title)} と同じ`);
    titles.set(m.title, m.name);
    for (const s of SECTIONS) if (!m.sections[s]) bad(`「## ${s}」がないか、空`);
    for (const s of Object.keys(m.sections)) if (!SECTIONS.includes(s)) bad(`「## ${s}」は使えない（${SECTIONS.join('・')}）`);
    if (m.lines > MAX_LINES) bad(`${m.lines}行ある（${MAX_LINES}行まで）`);
  }
  for (const e of errors) console.error(`✗ ${e}`);
  if (errors.length) process.exitCode = 1;
  else console.log(`✅ モード ${modes.length}件：${modes.map((m) => m.title).join('、')}`);
} else {
  console.error('使い方: modes.mjs list | check');
  process.exitCode = 1;
}

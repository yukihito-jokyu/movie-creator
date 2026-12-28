#!/usr/bin/env node
// シーンごとのファイル（deck/scenes/<id>.html と、あれば <id>.js）を扱う。
//
//   node scripts/scenes.mjs join    <デッキ>        全シーンを index.html と scenes.js にまとめる
//   node scripts/scenes.mjs preview <デッキ> <id>   そのシーンだけの確認用デッキを build/preview/<id>/ に作る
import fs from 'node:fs';
import path from 'node:path';

const [cmd, deckArg, only] = process.argv.slice(2);
if (!deckArg || !(cmd === 'join' || (cmd === 'preview' && only))) {
  console.error('使い方: node scripts/scenes.mjs join <デッキ> | preview <デッキ> <シーンのid>');
  process.exit(1);
}
const deck = path.resolve(deckArg);
const at = (...p) => path.join(deck, ...p);
const script = JSON.parse(fs.readFileSync(at('script.json'), 'utf8'));
const scenes = cmd === 'preview' ? script.scenes.filter((s) => s.id === only) : script.scenes;

const errors = scenes.length ? [] : [`シーン「${only}」は script.json にありません`];
const html = [], js = [];
for (const { id } of scenes) {
  const file = at('scenes', `${id}.html`);
  if (!fs.existsSync(file)) { errors.push(`${id}: scenes/${id}.html がありません`); continue; }
  const src = fs.readFileSync(file, 'utf8').trim();
  const ids = [...src.replace(/<!--[\s\S]*?-->/g, '').matchAll(/<section\b[^>]*\sdata-scene="([^"]+)"/g)].map((m) => m[1]);
  if (ids.join() !== id) errors.push(`${id}: <section data-scene="${id}"> を1つだけ書いてください（今は ${ids.join(', ') || 'なし'}）`);
  html.push(src);
  if (fs.existsSync(at('scenes', `${id}.js`))) js.push(fs.readFileSync(at('scenes', `${id}.js`), 'utf8').trim());
}
const page = fs.readFileSync(at('index.html'), 'utf8');
const main = /(<main\b[^>]*\bid="composition"[^>]*>)[\s\S]*(<\/main>)/;
if (!main.test(page)) errors.push('index.html に <main id="composition"> がありません');
if (errors.length) { console.error(errors.map((e) => `✗ ${e}`).join('\n')); process.exit(1); }

const out = cmd === 'preview' ? at('build', 'preview', only) : deck;
const write = (name, text) => {
  fs.writeFileSync(path.join(out, `${name}.tmp`), text);
  fs.renameSync(path.join(out, `${name}.tmp`), path.join(out, name));
};
if (cmd === 'preview') {
  fs.mkdirSync(out, { recursive: true });
  for (const f of fs.readdirSync(deck)) {
    if (['build', 'narration', 'out', 'scenes', 'index.html', 'scenes.js', 'script.json', 'timeline.js'].includes(f)) continue;
    fs.rmSync(path.join(out, f), { recursive: true, force: true });
    fs.symlinkSync(at(f), path.join(out, f));
  }
  write('script.json', JSON.stringify({ ...script, scenes }, null, 2) + '\n');
}
write('index.html', page.replace(main, (_, open, close) => `${open}\n${html.join('\n\n')}\n${close}`));
write('scenes.js', js.join('\n\n') + '\n');
console.log(`${path.join(out, 'index.html')}: ${scenes.length}シーン`);

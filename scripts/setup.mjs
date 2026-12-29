#!/usr/bin/env node
// movie の設定と診断。設定は ~/.config/movie/settings.json だけに置き、各工程はここから読む。
//   setup.mjs show                 今の設定（書いていない項目は既定値）を JSON で出す
//   setup.mjs get <項目>           1つの値だけを出す
//   setup.mjs set <項目>=<値> …    確かめてから書く。値を空にすると既定に戻る
//   setup.mjs doctor               今の設定で動画を作るのに要るものを調べる。終了コード 0 = そろっている / 2 = 足りない

import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome, which } from '../skills/motion-deck/scripts/browser.mjs';

const TTS = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../skills/local-tts/tools');
const VOICEVOX = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'voicevox.sh');
const FILE = path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'movie', 'settings.json');

const oneOf = (...values) => ({ hint: values.join(' / '), ok: (v) => values.includes(v) });
const MODEL = { hint: 'inherit か「<モデル> <推論レベル>」（例：opus high）', ok: (v) => /^(inherit|[\w.-]+ (low|medium|high|xhigh|max))$/.test(v) };
const FIELDS = {
  engine: { default: 'qwen3-tts', ...oneOf('qwen3-tts', 's2', 'voicevox', 'omnivoice', 'voxcpm2') },
  voice: { default: '', hint: '声の名前（voicevox は番号）。空なら local-tts の既定の声', ok: (v) => /^[\w-]*$/.test(v) },
  reading_check: { default: 'on', ...oneOf('on', 'off') },
  plan_model: { default: 'inherit', ...MODEL },
  visuals_model: { default: 'inherit', ...MODEL },
  factcheck_model: { default: 'inherit', ...MODEL },
};

class UserError extends Error {}

function check(key, value) {
  const field = Object.hasOwn(FIELDS, key) && FIELDS[key];
  if (!field) throw new UserError(`設定にない項目です: ${key}（${Object.keys(FIELDS).join('、')}）`);
  if (typeof value !== 'string' || !field.ok(value)) throw new UserError(`${key} に使えない値です: ${value}（${field.hint}）`);
}

function saved() {
  if (!fs.existsSync(FILE)) return {};
  let data;
  try { data = JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { throw new UserError(`${FILE} を読めません: ${e.message}`); }
  for (const [k, v] of Object.entries(data)) check(k, v);
  return data;
}

const settings = () => ({ ...Object.fromEntries(Object.entries(FIELDS).map(([k, f]) => [k, f.default])), ...saved() });

function set(pairs) {
  const data = saved();
  for (const pair of pairs) {
    const at = pair.indexOf('=');
    if (at < 1) throw new UserError(`<項目>=<値> の形で書いてください: ${pair}`);
    const [key, value] = [pair.slice(0, at), pair.slice(at + 1).trim()];
    if (value === '' && Object.hasOwn(FIELDS, key)) delete data[key];
    else { check(key, value); data[key] = value; }
  }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const temporary = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(temporary, FILE);
}

// ───────────────────────── 診断 ─────────────────────────

const run = (cmd, args) => new Promise((resolve) => {
  const child = execFile(cmd, args, { timeout: 90_000, maxBuffer: 64 * 1024 * 1024 }, (error, stdout, stderr) => resolve({ ok: !error, out: stdout, err: stderr || String(error || '') }));
  child.stdin.end();
});

const TTS_STATE = `
import json, tomllib
from local_tts import checker, colab, engines, voices
config = tomllib.loads(voices.CONFIG.read_text(encoding="utf-8-sig")) if voices.CONFIG.is_file() else {}
ready = {n: engines.installed(n) and engines.model_ready(n) for n in ("qwen3-tts", "omnivoice", "voxcpm2")}
remote = colab.enabled(config)
try:
    ready["s2"] = colab.EXECUTABLE.is_file() if remote else bool(voices.engine())
except Exception:
    ready["s2"] = False
print(json.dumps({"ready": ready, "colab": colab.gpu(config) if remote else None, "voice": config.get("voice", ""),
    "voices": [p["name"] for p in voices.profiles()],
    "s2_voices": [p["name"] for p in voices.profiles() if p["s2"]], "checker": checker.python().is_file() and checker.model_ready()}))
`;

async function ttsState() {
  if (!which('uv')) return { error: 'uv がないので調べられない' };
  const r = await run('uv', ['run', '--quiet', '--project', TTS, 'python', '-c', TTS_STATE]);
  return r.ok ? JSON.parse(r.out) : { error: r.err.trim().split('\n').at(-1) };
}

async function codexState(model) {
  if (!which('codex')) return { error: 'なし', fix: 'brew install --cask codex のあと、人が codex login' };
  const [login, models] = await Promise.all([run('codex', ['login', 'status']), run('codex', ['debug', 'models'])]);
  if (!login.ok) return { error: 'ログインしていない', fix: '人が codex login' };
  if (model === 'inherit') return { state: 'Codex の既定のモデル' };
  const [slug, level] = model.split(' ');
  const found = models.ok && JSON.parse(models.out).models.find((m) => m.slug === slug);
  if (!found?.supported_reasoning_levels.some((l) => l.effort === level)) return { error: `${model} は使えない`, fix: 'factcheck_model を選び直す' };
  return { state: model };
}

async function colabState() {
  if (!which('colab')) return { error: 'なし', fix: 'uv tool install google-colab-cli のあと、人が colab sessions でログイン' };
  const r = await run('colab', ['usage']);
  return r.ok ? { state: r.out.match(/balance: .*/)?.[0] ?? 'ログイン済み' } : { error: 'ログインしていないか、つながらない', fix: '人が colab sessions でログイン' };
}

// 動いていれば声の番号まで、止まっていれば起動に要るものだけを調べる
async function voicevoxState(voice) {
  const start = `bash "${VOICEVOX}" start`;
  const choose = { error: voice ? `${voice} は VOICEVOX の番号ではない` : '選ばれていない', fix: `voice を番号で選ぶ（${start.replace(/start$/, 'speakers')}）` };
  const speakers = await run('bash', [VOICEVOX, 'speakers']);
  if (speakers.ok) {
    const found = speakers.out.split('\n').map((l) => l.split('\t')).find(([id]) => id === voice);
    return { engine: { state: 'この Mac（動いている）' }, voice: found ? { state: found.join(' ') } : choose };
  }
  const number = /^\d+$/.test(voice) ? { state: `${voice}（名前は起動すると分かる）` } : choose;
  if (!which('docker')) return { engine: { error: 'docker がない', fix: `brew install colima docker のあと ${start}（初回はイメージを取得する）` }, voice: number };
  if ((await run('docker', ['info'])).ok) {
    const image = await run('docker', ['image', 'inspect', 'voicevox/voicevox_engine:cpu-latest']);
    return { engine: image.ok ? { state: 'この Mac の Docker（使うときに起動する）' } : { error: 'イメージがない', fix: start }, voice: number };
  }
  if (!which('colima')) return { engine: { error: 'Docker が動いていない', fix: 'Docker を起動するか brew install colima' }, voice: number };
  return { engine: { state: 'この Mac の Docker（止まっているので、イメージの有無は起動すると分かる）' }, voice: number };
}

async function doctor() {
  const s = settings();
  const onVoicevox = s.engine === 'voicevox';
  const [tts, codex, voicevox] = await Promise.all([ttsState(), codexState(s.factcheck_model), onVoicevox && voicevoxState(s.voice)]);
  const rows = [];
  const add = (name, use, { state, error, fix }) => rows.push({ ok: !error, name, use, state: error || state, fix: error ? fix : undefined });
  const command = (name, use, fix) => add(name, use, which(name) ? { state: which(name) } : { error: 'なし', fix });

  add('Node.js 22以上', '全工程', Number(process.versions.node.split('.')[0]) >= 22 ? { state: process.versions.node } : { error: process.versions.node, fix: 'brew install node' });
  command('ffmpeg', '音声・書き出し', 'brew install ffmpeg');
  command('ffprobe', '動画の確認', 'brew install ffmpeg');
  command('uv', '音声・推敲', 'brew install uv');
  command('python3', '推敲', 'brew install python');
  add('ブラウザ', '画面・書き出し', findChrome() ? { state: findChrome() } : { error: 'なし', fix: 'brew install --cask google-chrome（別の場所なら CHROME_PATH）' });
  add('Codex', '事実確認', codex);

  if (tts.error) add('local-tts', '音声', { error: tts.error, fix: '上の不足を直して、もう一度 doctor' });
  else if (onVoicevox) {
    add('音声モデル voicevox', '音声', voicevox.engine);
    add('声', '音声', voicevox.voice);
  } else {
    const onColab = s.engine === 's2' && tts.colab;
    const place = onColab ? `Colab ${tts.colab}` : 'この Mac';
    const install = onColab ? 'local-tts engine build-colab（約30分、units を使う）'
      : s.engine === 's2' ? 'local-tts の references/setup.md（手元の S2、約4GB）' : `local-tts engine install ${s.engine}（4〜7GB）`;
    add(`音声モデル ${s.engine}`, '音声', tts.ready[s.engine] ? { state: place } : { error: `${place} で使う準備がない`, fix: install });
    if (onColab) add('Colab', '音声', await colabState());
    const voice = s.voice || tts.voice;
    add('声', '音声', tts.voices.includes(voice) ? { state: voice } : { error: voice ? `${voice} は登録されていない` : '選ばれていない', fix: tts.voices.length ? `voice を選ぶ（${tts.voices.join('、')}）` : '声を登録する' });
    if (s.engine === 's2' && tts.voices.includes(voice) && !tts.s2_voices.includes(voice)) add('S2 用の声', '音声', { error: `${voice} のものがない`, fix: 'local-tts voice build <声> --engine s2（手元の S2 が要る）' });
  }
  if (!tts.error && s.reading_check === 'on') add('読みの確認', '音声', tts.checker ? { state: 'Kana Whisper' } : { error: 'なし', fix: '最初の local-tts check で入る（約4GB）' });

  for (const r of rows) console.log(`${r.ok ? '✅' : '❌'} ${r.name}（${r.use}）: ${r.state}${r.fix ? ` → ${r.fix}` : ''}`);
  const missing = rows.filter((r) => !r.ok).length;
  console.log(missing ? `足りないもの ${missing}件` : 'すべてそろっている');
  process.exitCode = missing ? 2 : 0;
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === 'show') console.log(JSON.stringify(settings(), null, 2));
  else if (command === 'get') { check(args[0], FIELDS[args[0]]?.default); console.log(settings()[args[0]]); }
  else if (command === 'set' && args.length) { set(args); console.log(JSON.stringify(settings(), null, 2)); }
  else if (command === 'doctor') await doctor();
  else throw new UserError('使い方: setup.mjs show | get <項目> | set <項目>=<値> … | doctor');
} catch (e) {
  if (!(e instanceof UserError)) throw e;
  console.error(`✗ ${e.message}`);
  process.exitCode = 1;
}

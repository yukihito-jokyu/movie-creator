---
name: motion-deck
description: ナレーションの文に合わせて動くHTMLのデッキを検査し、MP4に書き出す道具。
disable-model-invocation: true
license: MIT
compatibility: Node.js 22以上（npmの依存なし）、FFmpeg、Chrome/Chromium/Edge。音声は隣の local-tts。
---

# motion-deck

デッキは、`script.json`（原稿）と `index.html`（1シーン＝1つの `<section data-scene>`）でできたフォルダ。

```console
node "<motion-deck>/scripts/motion.mjs" <コマンド> <デッキ> [オプション]
```

| コマンド | すること |
|---|---|
| `init --template youtube --title "題名"` | 雛形を作る |
| `ssml` | 原稿の読みを検査し、読み上げ用の `build/ssml/` を作る |
| `synth --voice 名前 --engine 名前` | 音声を作る。変わったシーンだけ作り直す。`--scenes id,…` で限定、`--dry-run` で対象を見る |
| `timeline` | 音声の時刻から尺を決める。音声がないシーンは「仮の尺」（文字数から見積もる） |
| `check [--scene id,…]` | 原稿・HTML・はみ出し・重なりを検査する。エラー0件まで直す |
| `still --cues [--scene id,…]` | 文ごとの静止画と、一覧の `out/stills/contact.png` を作る |
| `render --out x.mp4` | MP4 に書き出す。`--concurrency`（既定4）、`--from` `--to`（フレーム） |
| `runtime` | デッキの `motion/` を今の版にそろえる |

## 守ること

- 見た目は [見た目の決まり](template/youtube/style.md) に従う。
- `index.html` が読み込むのは `<script src="motion/boot.js"></script>` の1行だけ。`motion/` は編集しない。
- `timeline.js`・`narration/`・`build/`・`out/` は生成物。手で直さない。

## 読むもの

| ファイル | 読むとき |
|---|---|
| [シーンの書き方](references/authoring.md) | 画面を書く・直す |
| [原稿とナレーション](references/narration.md) | 原稿を書く、音声の不調を直す |
| [プレイヤーと書き出し](references/player.md) | ブラウザで見る、書き出しのオプション、道具を改修する |

人が画面を直したいときは、`open "<デッキ>/index.html"` で開き、左右の「修正の列」に指示を書いて「全部コピー」した文を貼ってもらう。文は `## 番号` ごとに、要素・原稿の文・シーンのどれかを指す。番号ごとに直し、どう直したかを返す。

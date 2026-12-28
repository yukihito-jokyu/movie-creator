---
name: voice
description: ナレーションを合成し、読み間違いを直す。
disable-model-invocation: true
---

# voice

書くもの：`deck/narration/` `deck/build/ssml/` `reading.json` `reading.md`

守る原則：[重い処理を重ねる](../principle-overlap-heavy-work/SKILL.md)、[変えた所だけ作り直す](../principle-rebuild-only-what-changed/SKILL.md)

`<tts>` は `uv run --project "<plugin>/skills/local-tts/tools" local-tts`。エンジンの導入や不調は [local-tts](../local-tts/SKILL.md)。

## 先に起動する

`<tts> engine list` で `*` の付いた既定のエンジンを調べ、`<tts> server start --engine <名前>` を裏で動かす。読み込みに1分以上かかるので、見積もりの間に済ませる。すでに動いていれば使い、最後に止めない。

## 声の候補

`<tts> voice list` の `*` を先頭に「おすすめ」として、`<使うエンジン>` のプロファイルがある声を並べる。
`engine list` の `s2` が `Colab` なら、おすすめの声を「Colab の S2」でも出す。速く、Mac を使わないが、**非商用のみ**（収益化する動画には使えない）と選択肢に書く。
選ばれた声のエンジンが違えば、起動したものを止めて替える。

VOICEVOX は、頼まれたときだけ使う。`colima start` と `docker start voicevox` で起動し、自分が起動したものだけを最後に止める。`voice.json` に `"credit": "VOICEVOX:<キャラクター名>"` を書く。

### Colab の S2

- 選ばれてから `<tts> server start --engine s2` を裏で動かす（約3分）。借りている間は units が減る。
- Mac の GPU を使わないので、読みの確認や画面の検査と重ねてよい。
- 読みを直し終えたら、書き出しを待たずに `<tts> server stop --engine s2` で返す。
- 始められない、または途中で切れたら、同じ声の `qwen3-tts` で全シーンを作り直し、理由を最後に伝える。

## 合成する

```console
node "<plugin>/skills/motion-deck/scripts/motion.mjs" synth "<動画>/deck" --voice <声> --engine <エンジン>
```

- 裏で動かす。同じコマンドをもう一度動かすと、文が変わったシーンだけを作り直す。
- 目安の表示は当てにしない。ログの1シーン目にかかった秒数と文字数から、残りを見積もる。
- 合成どうしは重ねない。エンジンは1件ずつしか作れない。
- 1本の中で声とエンジンを混ぜない。

## 読みを確かめる

合成が終わり、事実確認の直しも反映してから行う。初回は約4GBのダウンロードがあるので、環境がなければ人に了承を得る。

1. シーンごとに `<tts> check --output "<動画>/deck/narration/scenes/<id>.wav"` を動かす。
2. 文ごとに分ける。直すのは誤読だけ。
   - **誤読**：語の読みが違う。カナ1文字でも、別の語になるもの。
   - **揺れ**：どちらの読みも使われる（`3階` のサンカイ）。
   - **認識の誤り**：長音、助詞の `ワ` と `ハ`、`ズ` と `ヅ` など、書き方だけの違い。
3. 誤読の文だけを作り直し、`check --segments <番号>` で確かめる。

   ```console
   <tts> redo "<動画>/deck/build/ssml/<id>.ssml" --output "<動画>/deck/narration/scenes/<id>.wav" --segments <番号> --engine <エンジン> --voice <声>
   ```

4. 3回で直らなければ、`script.json` のその文に `say`（かなや言い換え）を足し、`synth --scenes <id>` で作り直す。文の数と `text` は変えない。それでも直らなければ残す。
5. `reading.json` を書く。`reading.md` には、誤読と直し方、残した揺れ、残った誤読を書く。

```json
{ "segments": 48, "misread": 3, "fixed": 2, "kept": 4,
  "remaining": [{ "scene": "s3", "segment": 2, "text": "原稿の文", "heard": "聞き取った読み" }] }
```

終わり：全シーンの音声が今の台本と合い、`reading.json` がある。読みの確認ではアクセントは分からないので、聞いて確かめたとは言わない。

---
name: voice
description: ナレーションを合成し、読み間違いを直す。
disable-model-invocation: true
license: MIT
---

# voice

書くもの：`deck/narration/` `deck/build/ssml/` `reading.json` `reading.md`

守る原則：[重い処理を重ねる](../principle-overlap-heavy-work/SKILL.md)、[変えた所だけ作り直す](../principle-rebuild-only-what-changed/SKILL.md)

`<tts>` は `uv run --project "<plugin>/skills/local-tts/tools" local-tts`。エンジンの導入や不調は [local-tts](../local-tts/SKILL.md)。

## 先に起動する

設定の `engine` を `<tts> server start --engine <名前>` で、裏で動かす。`s2` が Colab なら、units が減るので声が選ばれてから、下の「Colab の S2」で起動する。`voicevox` は下の「VOICEVOX」で起動する。読み込みに1分以上かかるので、見積もりの間に済ませる。すでに動いていれば使い、最後に止めない。

## 声の候補

設定の `voice`（空なら `<tts> voice list` の `*`）と `engine` の組を先頭に「おすすめ」として、そのエンジンのプロファイルがある声を並べる。
おすすめの声は、もう一方のエンジンでも出す（`qwen3-tts` なら、`engine list` の `s2` が `Colab` のときに S2。`s2` なら `qwen3-tts`）。S2 は速く、Mac を使わないが、**非商用のみ**（収益化する動画には使えない）と選択肢に書く。
選ばれた声のエンジンが違えば、起動したものを止めて替える。

### VOICEVOX

設定の `engine` か依頼で選ばれたときだけ使う。`<voicevox>` は `bash "<plugin>/scripts/voicevox.sh"`。

- `<voicevox> start` で起動し、`<voicevox> stop` で止める。止まるのは、ここで起動したものだけ。
- `<声>` はキャラクターの番号（`<voicevox> speakers`）。候補は、設定の声と、雰囲気の違うものを3つまで。登録した声は使えない。
- `voice.json` に `"credit": "VOICEVOX:<キャラクター名>"` を書く。

### Colab の S2

- `bash "<plugin>/scripts/colab-s2.sh"` を裏で動かして起動する。GPU に空きがなければ、借りられるまで1分おきに試し続ける。借りてから約3分かかり、借りている間だけ units が減る。
- 空きを待つ間に、画面と事実確認を進める。ほかの工程が終わっても借りられなければ、待っていると伝えて待ち続ける。
- Mac の GPU を使わないので、読みの確認や画面の検査と重ねてよい。
- 読みを直し終えたら、書き出しを待たずに `<tts> server stop --engine s2` で返す。
- 途中で切れたら、もう一度借りて同じ `synth` を動かす。できたシーンは残る。
- **勝手に別のエンジンへ替えない。** 替えるのは、人がそう言ったときだけ。スクリプトが終了コード1で止まったら（ログイン切れ、units 不足など）、理由と直し方を伝えて聞く。
- 途中でやめるときは、待っているスクリプトを止めてから `server stop` する。

## 合成する

```console
node "<plugin>/skills/motion-deck/scripts/motion.mjs" synth "<動画>/deck" --voice <声> --engine <エンジン>
```

- 裏で動かす。同じコマンドをもう一度動かすと、文が変わったシーンだけを作り直す。
- 目安の表示は当てにしない。ログの1シーン目にかかった秒数と文字数から、残りを見積もる。
- 合成どうしは重ねない。エンジンは1件ずつしか作れない。
- 1本の中で声とエンジンを混ぜない。

## 読みを確かめる

設定の `reading_check` が `off` なら行わず、`reading.json` も書かない。`on` なら、合成が終わり、事実確認の直しも反映してから行う。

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

終わり：全シーンの音声が今の台本と合い、`reading_check` が `on` なら `reading.json` がある。読みの確認ではアクセントは分からないので、聞いて確かめたとは言わない。

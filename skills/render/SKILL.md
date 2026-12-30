---
name: render
description: 音声の長さに画面を合わせ、video.mp4 に書き出す。
disable-model-invocation: true
license: MIT
---

# render

書くもの：`deck/timeline.js` `deck/index.html` `deck/scenes.js` `video.mp4`

`<motion>` は `node "<plugin>/skills/motion-deck/scripts/motion.mjs"`。

1. 画面をまとめる：`node "<plugin>/scripts/scenes.mjs" join "<動画>/deck"`
2. 本当の尺にする：`<motion> timeline "<動画>/deck"`。「仮の尺」や「音声が古い」シーンが出たら、`synth` に戻る。
3. 検査する：`<motion> check "<動画>/deck"`。尺が変わって出たエラーは、`scenes/<id>.html` を直して1からやり直す。
4. 絵を見る：`<motion> still "<動画>/deck" --cues` の `out/stills/contact.png`。全シーンを通して見て、[1シーンに1枚の絵](../principle-picture-in-every-scene/SKILL.md) の「確かめ方」に合わないシーンは、書き出す前に作り直す。
5. 書き出す（裏で）：`<motion> render "<動画>/deck" --out "<動画>/video.mp4"`

書き出しは中で4つに分けて並列に動く。音声の合成や、ほかの書き出しと重ねない（[重い処理を重ねる](../principle-overlap-heavy-work/SKILL.md)）。

書き出したら、[動画そのもので確かめる](../principle-prove-on-the-video/SKILL.md) に従って確かめる。

終わり：検査のエラーが0件で、`ffprobe` で映像と音声があり、長さが `timeline` と合う。目安の1.2倍を超えたら伝える。

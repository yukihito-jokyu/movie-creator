---
name: visuals
description: 台本の文に合わせて動く画面を、シーンごとに作る。
disable-model-invocation: true
license: MIT
---

# visuals

書くもの：担当シーンの `deck/scenes/<id>.html`、要るときだけ `deck/scenes/<id>.js`

## 分ける

分担する前に、頼む側が [1つのファイルに書き手は1人](../principle-one-writer-per-file/SKILL.md) に従って決め、全員に伝える。

- **割り当て**：同じ図を続けて使うシーン、同じ章のシーンは1人にまとめる。短い動画なら1人でよい。
- **絵の割り振り**：`plan.md` の「絵」と「実物」の列を渡す。分担すると前後のシーンが見えないので、変えたくなったら前後の絵とかぶらないものにする。
- **そろえるもの**：全体の軸、同じものを表す色とキャラクター、章の変わり目の切り替え。

## 1シーンを作る

1. 読む：[見た目の決まり](../motion-deck/template/youtube/style.md)、[シーンの書き方](../motion-deck/references/authoring.md)、`plan.md`、`script.json`。雛形の `deck/index.html` は部品の書き方の例で、構図はまねない。
2. [1シーンに1枚の絵](../principle-picture-in-every-scene/SKILL.md) に従い、「シーンの型」と「イメージと俯瞰の構図」から、`plan.md` の「絵」と「実物」を見比べられる構図を選ぶ。合うものがなければ、部品と SVG で描く。構図の見本は `template/youtube/index.html` にあり、大きいので使う構図だけを検索して読む。
3. `<section data-scene="<id>">` を1つだけ書く。何を見せ、どう動かすかは [画面で見せる](../principle-show-not-caption/SKILL.md) に従う。新しい単語が出る文では、絵のその部分に名前を付ける（[新しい単語は目線を合わせる](../principle-agree-on-new-words/SKILL.md)）。独自の動きは [同じフレームは同じ絵](../principle-same-frame-same-picture/SKILL.md) に従い、`<id>.js` に `Motion.scene("<id>", …)` で書く。
4. 自分のシーンだけの確認用デッキで検査し、絵を見る。

   ```console
   node "<plugin>/scripts/scenes.mjs" preview "<動画>/deck" <id>
   node "<plugin>/skills/motion-deck/scripts/motion.mjs" check "<動画>/deck/build/preview/<id>"
   node "<plugin>/skills/motion-deck/scripts/motion.mjs" still "<動画>/deck/build/preview/<id>" --cues
   ```

   `out/stills/contact.png` を Read で見て、構図・余白・色の意味・文と画面の対応と、「1シーンに1枚の絵」の「確かめ方」を確かめる。作り直すのは、合わないシーンだけ（[変えた所だけ作り直す](../principle-rebuild-only-what-changed/SKILL.md)）。

終わり：担当の全シーンで検査のエラーが0件で、絵を見て確かめた。

## まとめる

全員が終わったら、頼んだ側が1回だけ行う。

```console
node "<plugin>/scripts/scenes.mjs" join "<動画>/deck"
```

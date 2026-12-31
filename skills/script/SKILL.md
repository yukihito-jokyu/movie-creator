---
name: script
description: 構成から、ナレーションの台本（deck/script.json）を書く。
disable-model-invocation: true
license: MIT
---

# script

書くもの：`deck/`（雛形、`script.json`、`lexicon.json`）

1. 雛形を作る。

   ```console
   node "<plugin>/skills/motion-deck/scripts/motion.mjs" init "<動画>/deck" --template youtube --title "<title>"
   ```

2. `plan.md` の構成を、[音だけで分かる](../principle-clear-by-ear/SKILL.md) に従って `script.json` に書く。書式は [原稿とナレーション](../motion-deck/references/narration.md)、口調は [narration](../narration/SKILL.md)。
   - 1シーン＝1つの主張。2〜7文、20〜60秒。
   - 1文＝画面の変化1つ。後から参照する文には `name` を付ける（[音声が時間軸](../principle-audio-is-the-clock/SKILL.md)）。
   - 事実は `plan.md` のURLで裏が取れたものだけを書く（[一次情報だけを言う](../principle-primary-sources/SKILL.md)）。
   - 文とシーンの並べ方、芯の話し方は、[つなげて、大事な所を丁寧に](../principle-connect-and-dwell/SKILL.md) に従う。
   - 新しい単語を出す文は、[新しい単語は目線を合わせる](../principle-agree-on-new-words/SKILL.md) に従う。
   - 絵で話したら、実物がある話では「この荷物が、コードのこの行です」のように、実物のどこに当たるかを言う文を続ける。
   - 締めの質問と答えは [見た人が答えられる](../principle-viewer-can-answer/SKILL.md) に従う。
   - 全体の量は、1分あたり約420文字。
3. 英字と記号に読みを付ける。何度も出る語は `lexicon.json`、その文だけなら `say`。
4. 検査する。

   ```console
   node "<plugin>/skills/motion-deck/scripts/motion.mjs" ssml "<動画>/deck"
   node "<plugin>/scripts/narration.mjs" check "<動画>/deck"
   ```

終わり：2つの検査が通り、`plan.md` に写したモードの「終わり」を満たし、量が `length_minutes` に合っている。

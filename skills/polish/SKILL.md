---
name: polish
description: 台本のナレーションを、文の数と意味を変えずに推敲する。
disable-model-invocation: true
license: MIT
---

# polish

書くもの：`narration.md` `narration.polished.md` `polish.md`、`deck/script.json` `deck/lexicon.json`

1. 文を書き出す：`node "<plugin>/scripts/narration.mjs" export "<動画>/deck" "<動画>/narration.md"`
2. [natural-japanese](../natural-japanese/SKILL.md) のクイックモードで、AIっぽい言い回し、直訳調、聞き手が止まる所を直す。
3. [yomiyasu](../yomiyasu/SKILL.md) で推敲し、`narration.polished.md` に保存する。種類は `script`、読み手は informed。意味が変わっていないかを確かめる。

   ```console
   python3 "<plugin>/skills/yomiyasu/scripts/yomiyasu_check.py" run --source "<動画>/narration.md" --final "<動画>/narration.polished.md" --doc-type script
   ```

4. [音だけで分かる](../principle-clear-by-ear/SKILL.md) に従い、頭から通して、画面を見ずに聞くつもりで読み、主語と「何の」の抜けを足す。2と3は文を1つずつ見るので、シーンをまたぐ抜けが残りやすい。同じ通し読みで、[つなげて、大事な所を丁寧に](../principle-connect-and-dwell/SKILL.md) と [新しい単語は目線を合わせる](../principle-agree-on-new-words/SKILL.md) の「確かめ方」も確かめる。
5. 書き戻す：`node "<plugin>/scripts/narration.mjs" apply "<動画>/deck" "<動画>/narration.polished.md"`。止まったら、文の数を元に戻す（[音声が時間軸](../principle-audio-is-the-clock/SKILL.md)）。
6. 読みを付け直し、[script](../script/SKILL.md) の4の検査を通す。
7. `polish.md` に、直した文（前 → 後と理由）と、残した所の理由を書く。

- [narration](../narration/SKILL.md) の話し言葉は、このチャンネルの声なので残す。書き言葉や説明調に寄せない。
- 元にない事実を足さない。数字・バージョン・日付・固有名詞は変えない。
- 2と3の指摘は手がかりで、直す合図ではない。聞いて自然なら残す。

終わり：検査が通り、文の数が元と同じ。

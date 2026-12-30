---
name: factcheck
description: 台本の事実を一次情報で確かめ、誤りを直す。
disable-model-invocation: true
license: MIT
---

# factcheck

書くもの：`factcheck.json` `factcheck.md`。直すときだけ `deck/script.json` `deck/lexicon.json` `plan.json` `plan.md`

## 確かめる

```console
bash "<plugin>/scripts/factcheck.sh" "<動画>" <回数>
```

Codex が台本を読むだけで確かめる。数分かかるので裏で動かす。

| 終了コード | 意味 | 次 |
|---|---|---|
| 0 | 指摘なし | 終わり |
| 3 | 不正確・言い回しだけ | 1回だけ直す |
| 2 | 誤りあり | 1回だけ直す |
| 1 | 確認できなかった | `factcheck.log` を見て原因を伝える |

## 直す

`script.json` を書くのは、このとき1人だけ。

1. 指摘を1件ずつ読む。「誤り」は必ず直す。「不正確」「言い回し」も直すが、長くなりすぎるなら意味を保って短く言い換える。
2. `fix` を基本に、[一次情報だけを言う](../principle-primary-sources/SKILL.md) に従って文を直す。`say` も直す。口調は [narration](../narration/SKILL.md) に合わせ、文の数は変えない。
3. タイトルや説明に関わるなら `plan.json` も直す。`plan.md` の最後の「## 修正」に、何をどう直したかを書く。
4. [script](../script/SKILL.md) の4の検査を通す。
5. 直したシーンの id を返す。画面と音声をやり直すのは、そのシーンだけ（[変えた所だけ作り直す](../principle-rebuild-only-what-changed/SKILL.md)）。画面に同じ主張があれば、それも伝える。

直したら、もう1回だけ確かめる。

終わり：誤りが0件。2回目も誤りが残ったら、書き出さずに止める。

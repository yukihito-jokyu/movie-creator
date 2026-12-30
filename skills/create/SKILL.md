---
name: create
description: 依頼から解説動画（video.mp4）を作る。完成した動画の修正もここから頼む。
disable-model-invocation: true
license: MIT
argument-hint: <動画にしたいこと、または直したいこと>
---

# /movie:create

依頼：$ARGUMENTS

依頼を汲み取り、計画と声を決めてもらい、`video.mp4` まで作る。人に聞くのは、計画と声の1回だけ。

- `<plugin>` は `${CLAUDE_PLUGIN_ROOT}`。`<動画>` は、今のフォルダの `videos/<タイトル>/` の絶対パス。
- 工程と原則のスキルは Skill ツールでは呼べない。`<plugin>/skills/<名前>/SKILL.md` を Read で読む。手順に原則へのリンクがあれば、その手順を行う前に原則の全文を読む。
- 始める前に `node "<plugin>/scripts/setup.mjs" show` で設定を読む。`doctor` に ❌ があれば、作らずに `/movie:setup` を案内する。

## モード

モードは、何をどう伝えるかの型。1本に1つだけ使う。

1. `node "<plugin>/scripts/modes.mjs" list` の「選ぶとき」から、依頼に合うものを選ぶ。依頼にモードの名前があれば、それにする。
2. いくつか当てはまるなら、見た人に何と言えるようになってほしいかで決める。どれも合わなければ、モードなしで作り、最後に `/movie:add-mode` を案内する。
3. `modes/<名前>.md` を読む。尺と要点の決め方・構成は、工程のスキルよりモードに従う。依頼に書かれたことと原則は、モードより強い。

## 1. 見積もる

1. 依頼が空なら、何の動画にするかを聞く。既存の動画を直す依頼なら「直す」へ。
2. [重い処理を重ねる](../principle-overlap-heavy-work/SKILL.md) に従い、声のエンジンを裏で起動する：[voice](../voice/SKILL.md) の「先に起動する」。
3. 待つ間にモードを選び、[plan](../plan/SKILL.md) の「見積もる」を行う。書く前に `<動画>` を作る。タイトルの `/ \ : * ? " ' < > | # % $` とバッククォートは除き、空白は `-` にする。同じ名前があれば上書きせず、末尾に `-2`、`-3` を付ける。
4. `plan.md` の内容を会話に見せ、パスを伝える。
5. AskUserQuestion で、次の2つを**1回で**聞く。
   - 計画：質問の文に、どんな動画かの1文、モード、長さの幅を書く。選択肢は「作る」「直す」「詳しく聞く」「やめる」。
   - 声：[voice](../voice/SKILL.md) の「声の候補」。
6. 答えに合わせる。計画を聞き直すときは、声は聞かない。
   - 「直す」：`plan.md` を書き直して聞き直す。モードを変えることもできる。タイトルが変われば `<動画>` の名前も変える。
   - 「詳しく聞く」：知りたい所を説明してから聞き直す。
   - 「やめる」：起動したエンジンを止めて終わる。`plan.md` は残し、場所を伝える。
   - はっきり「作る」と選ばれるまで作らない。

## 2. 用意する

`<動画>` に書く。

- `request.md`：依頼の本文と、やり取りで決まったこと
- `estimate.json`：`mode`（なければ空）、`title`、`length_minutes`、`points`、`sources`、`notes`（向ける相手、深さ、入れてほしいこと）
- `voice.json`：`voice`、`engine`、あれば `credit`

## 3. 作る

| 工程 | 要るもの | できるもの | 使う資源 | やり直す単位 |
|---|---|---|---|---|
| [plan](../plan/SKILL.md) 企画 | 人が決めた `plan.md`、`request.md` `estimate.json` | `plan.md` の「作業用」、`plan.json` | AI・通信 | 全体 |
| [script](../script/SKILL.md) 台本 | 企画 | `deck/script.json` | AI | シーン |
| [polish](../polish/SKILL.md) 推敲 | 台本 | `polish.md`、直した台本 | AI | 全体 |
| [factcheck](../factcheck/SKILL.md) 事実確認 | 推敲した台本 | `factcheck.json` `factcheck.md` | 通信 | 全体 |
| [visuals](../visuals/SKILL.md) 画面 | 推敲した台本 | `deck/scenes/<id>.html` | AI、検査のときだけ CPU | シーン |
| [voice](../voice/SKILL.md) 音声 | 推敲した台本 | `deck/narration/` `reading.json` | GPU | 文 |
| [render](../render/SKILL.md) 書き出し | 事実確認・画面・音声のすべて | `video.mp4` | CPU | 全体 |

動かす前に、[重い処理を重ねる](../principle-overlap-heavy-work/SKILL.md) と [1つのファイルに書き手は1人](../principle-one-writer-per-file/SKILL.md) に従い、次の4つを TODO に書いて組み方を決める。当てはまらないものは `なし：理由` と書く。

- **先に終えること**：後ろの全部が待つもの
- **同時に進めること**：要るものがそろい、使う資源が違うもの
- **取り合うもの**：同じファイル、GPU、CPU
- **分け方**：サブエージェントを何人にするか。1人がよければその理由

迷ったら次の形で始め、台本の長さと Mac の混み具合（`uptime`）で変える。

```text
企画 → 台本 → 推敲 ─┬─ 事実確認 ───────────┬─ 直したシーンだけ画面と音声をやり直す → 書き出し
                    ├─ 画面（シーンを分担）─┤
                    └─ 音声（裏で合成）─────┘
```

- 音声と画面は、事実確認を待たずに始める。文が直っても、作り直すのはそのシーンだけで済む。
- 長いコマンドは `run_in_background` で動かし、終わった知らせを待つ。様子を見に行かない。
- サブエージェントは `general-purpose` を裏で動かす。モデルは設定の `plan_model`（plan）と `visuals_model`（visuals）で、`opus high` なら `model: opus`、`effort: high`。`inherit` とほかの工程は指定しない。指示は次の形にし、`<…>` は絶対パスに直して渡す。

```text
<plugin>/skills/create/worker.md を読んでから作業してください。
目的：<この動画で視聴者が何を答えられるようになるか>
工程：<plugin>/skills/<工程>/SKILL.md
動画：<動画>
担当：<全体、またはシーンの id>
```

誤りが残る、検査のエラーが消えないなど、先へ進めないときは書き出さずに止め、理由と残ったものを伝える。

## 4. 渡す

[動画そのもので確かめる](../principle-prove-on-the-video/SKILL.md) に従って確かめてから、次を伝える。

- `video.mp4` のパス、長さ（目安との差）、声とエンジン
- 一次情報の件数、事実確認の残り（不正確・言い回し）と直した回数、残った誤読（読みの確認がオフなら、確かめていないこと）
- 試聴してほしい所（英字・数字・固有名詞）を、シーンと文で
- `voice.json` に `credit` があれば、公開するときに要る表記

起動したエンジンを止める。

## 直す

[変えた所だけ作り直す](../principle-rebuild-only-what-changed/SKILL.md) に従い、直す所から後ろだけをやり直す。

| 直したいもの | やり直す工程 |
|---|---|
| モード | 見積もりから全部。別の `<動画>` に作る |
| 言い回し、事実 | 台本のその文 → 事実確認（事実を変えたとき） → そのシーンの画面と音声 → 書き出し |
| 画面 | そのシーンの画面 → 書き出し |
| 読み | その文の音声 → 書き出し |
| 声 | 全シーンの音声 → 書き出し |

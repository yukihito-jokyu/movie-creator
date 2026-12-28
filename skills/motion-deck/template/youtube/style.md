# 見た目の決まり（youtube テンプレート）

手本は、このユーザーが Remotion で作った解説動画（goroutine 入門、TTS 3モデル比較）。そこに、YouTube 用に決めたこと（章バーを出さない・解説役の B・顔つきの吹き出しの字幕・表紙と終わり・イメージと俯瞰の構図）を足している。
箇条書きを並べた一般的なスライドの見た目にはしない。

## 目次

1. 画面の骨格
2. 色と文字
3. 部品の一覧（kit.css / kit.js）
4. シーンの型（手本の動画から）
5. 動きの決まり
6. やらないこと

## 1. 画面の骨格

```
┌──────────────────────────────────────────────┐
│                                                │ ← 上には何も置かない（章バーは出さない）
│ 見出し（左上・68px・太字・色付きの語）         │ ← top 72px, 左右 100px
│ 小見出し（色付き 34px）                        │
│                                                │
│   図・コード・カード（大きく、左寄せ）         │
│                                                │
│ ┌──┐ ┌───────────────────────┐            │
│ │B │◁│ 今読んでいる文（字幕・2行まで）│            │ ← 下 210px は字幕
│ └──┘ └───────────────────────┘            │
└──────────────────────────────────────────────┘
```

- 背景は紙の色（`--paper` #F4EFE4）。全シーン共通。
- 章バーは出さない。`#composition` の `data-chapter-bar` は検査が求めるので残し、kit.css で見た目だけ消している。
- 字幕は、左下の解説役（B）の顔の丸から出る白い吹き出し（実行系が出し、見た目は kit.css）。顔は動かず、吹き出しが文の長さで右と上に伸びる。**1つの字幕は2行まで**にし、長い文は原稿の段階で分ける。内容は下 210px（`--safe-bottom`）に入れない。
- 見出しは**左上**。中央寄せにするのは表紙と「つまずきやすい落とし穴を2つ」のような章扉（`.statement`）だけ。
- 内容は見出しの下に左寄せで大きく置く。右側に補足のカード（`.card.yellow`）を置く構図が多い。
- 余白は残してよい。1画面に詰め込まない。
- 1シーンの中で内容を差し替える（`data-until` と `data-at` の重ね）。シーンを細かく分けるより、同じ見出しの下で図が変わっていくほうが手本に近い。

## 2. 色と文字

| 変数 | 色 | 意味 |
|---|---|---|
| `--ink` | #1C2530 | 文字、枠線、影 |
| `--muted` | #59626F | 補足の文字、目盛り |
| `--cyan` / `--cyan-deep` / `--cyan-soft` | 青 | 主役、強調語（見出しの色付きの語は `-deep`） |
| `--coral` / `--coral-soft` | 赤 | 問題、注意、対比のもう一方 |
| `--yellow` / `--yellow-soft` | 黄 | 補足のカード、コードの語の下地 |
| `--green` / `--green-soft` | 緑 | 解決、良い点 |
| `--panel` / `--term` | 濃紺 | コード、ターミナル、まとめのキー |

- 文字: 日本語も英数・コードも PlemolJP（同梱。太字 700〜800 を多用）。
- 大きさ: 見出し 68px（色帯つき 62px）、小見出し 34px、カードの本文 40〜52px、ラベル 28〜34px、注記 28px。**28px 未満は使わない。**
- 箱: 枠 4px の `--ink`、角丸 22px、**ずらした影 8px 8px 0（ぼかしなし）**。コードとターミナルは影 10px。
- 色付きの語: 見出しの中の大事な語を `.c-cyan` / `.c-coral` で色付け。コードの語は `.kw`（黄の下地）。

## 3. 部品の一覧

CSS の部品（kit.css）:

| クラス | 手本での使われ方 | 例 |
|---|---|---|
| `.h` / `.sub` / `.sub.muted` | 見出しと小見出し | `<h2 class="h">チャネル ＝ <span class="c-cyan">通り道</span></h2>` |
| `.title-bar.cyan` + `.kicker` | 色帯つきの見出し（TTS比較） | `<div class="title-bar green"><div><div class="kicker">仕組み</div><div class="h">…</div></div></div>` |
| `.card`（`.cyan` `.yellow` `.coral` `.green` `.dark`、`.big` `.bold`） | 説明・結論・補足 | `<div class="card yellow bold">一つが終わるまで、次は始まらない</div>` |
| `.tile`（`.label` `.value` `.sub-text`） | 数字を大きく | `<div class="tile"><div class="label">学習データ</div><div class="value">58万<small>時間</small></div></div>` |
| `.bubble` / `.chip` | 図の中のラベル、タグ | `<span class="bubble coral">新しい goroutine</span>` |
| `.kw` | 文中のコードの語 | `<span class="kw">sync.WaitGroup</span>` |
| `.point.good` `.bad` `.note` | ✓ / ! / i 付きの一行 | `<div class="point bad">商用は別契約</div>` |
| `.num` / `.toc` | 番号、今日の目次 | 雛形の roadmap シーン |
| `.summary`（`.row` `.key` `.val`） | まとめの表 | 雛形の summary シーン |
| `.table`（列に `.cyan` など） | 比較表 | `<table class="table">…</table>` |
| `.quote` / `.quote-en` | 標語・引用 | 「メモリを共有することで通信するのではなく…」 |
| `.statement` | 章扉の大きな一文 | `<div class="statement">つまずきやすい<span class="c-coral">落とし穴</span>を2つ</div>` |
| `.counter` | 黒い箱の黄色い数字 | データ競合の count |
| `.next-link` | 「次は…▶」 | |
| `.bg-cyan` `.bg-cyan-soft` … / `.hatch` | 帯や棒の色・斜線（待ち時間） | |
| `.host` / `.host-say` | 解説役（B）の全身と、そのひと言の吹き出し。表紙で題名の左に立たせる | `<div class="host" style="left:120px;top:170px;width:525px"></div>` |

動く部品（kit.js。属性で設定し、時間に合わせて動く）:

| 部品 | 属性 | 手本 |
|---|---|---|
| `.runner` | `data-color`（cyan/coral/yellow/green）`data-size` `data-hat`（コック帽）`data-sleepy`（寝ている）`data-still`（止まる）`data-seed` | goroutine を表すキャラクター。上下に揺れて足が動く。位置は `Motion.scene` で動かす |
| `pre.code` | `data-title`（main.go など）`data-lang`（go js ts py sh rs html text）`data-size` `data-width` `data-reveal="文:行; 文:行"` `data-focus="文:行; 文:行"` | 文ごとに強調する行が移り、他の行が薄くなる |
| `.terminal` | `data-command` `data-at`（打ち始める文）`data-show`（枠を出す文。省略で最初から）、子の行に `data-at`、色は `.ok` `.warn` `.err` `.dim` | `$ go run main.go` を打ち、結果の行が出る |
| `.gantt` | `data-max` `data-ticks` `data-unit` `data-width` `data-label-width` `data-row-height`、行 `data-label`、棒 `.bar` に `data-start` `data-end` `data-color` `data-hatch` | 時間の帯（夕ごはんの例、ダウンロード）。棒は `data-anim="wipe"` で伸ばす |
| `.hbars` | `data-max` `data-width` `data-label-width`、行に `data-label` `data-value` `data-color` `data-hatch` `data-at` `data-delay`、行の中身が値の文字 | 横棒グラフ。文の開始で伸びる |
| `.gauge` | `data-label` `data-value` `data-max` `data-unit` `data-color` `data-at` `data-width` | メモリ使用量 |
| `.wave` | `data-bars` `data-color` `data-height` `data-width` `data-level` `data-seed` `data-still` | 声を表す揺れる波形 |
| `.tiles` | `data-count` `data-cols` `data-color` `data-fill`（埋め始める文）`data-fill-to` `data-width` | トークンの升目が埋まっていく |
| `.camera` | `data-shots="文:寄る先のセレクタ:倍率; 文:reset"` | 中の要素に寄る・引く（コードの1行、図の一部）。約0.8秒のばね |

## 4. シーンの型（手本の動画から）

| 型 | 構成 | 動き |
|---|---|---|
| 表紙（解説役） | `data-chrome="none"`、左に `.host`（右を指さす）、右に小見出し＋大きな題名か問いかけ。ひと言は `.host-say` | B を `scale`、題名を `up`、ひと言を `pop`（雛形の title、見本帳の c-cover） |
| 今日の目次 | 見出し「今日の目次」、`.toc` に項目を1行ずつ（番号は `.num`、3〜6行）。行の色は章の役割で選ぶ：`.yellow` 前置き・背景、`.cyan` 本題、`.coral` 注意・問題、`.green` 解決・持ち帰り（付けなければ白）。ナレーションは「今日は、こんな感じです。」の一言だけ。本題が1つの回では入れない | 一言のあいだに `data-stagger` で上から順に出す |
| 時間の比較 | `.gantt`（順番にやる／同時にやる）、右下に結論のカード | 棒を `wipe` で伸ばす、待ち時間は `data-hatch` |
| 擬人化 | `.runner` を並べ、`.bubble` で名前。料理人の例は `data-hat` | 走者が移動・分岐。寝ている＝`data-sleepy` |
| 対比 | 左右に `.card.cyan` と `.card.coral`、中に走者や図 | 左を文1、右を文2で |
| コードの解説 | 左に `pre.code`、右に `.card.yellow` の注釈か `.terminal` | 行の強調が文ごとに移る。注釈は `data-until` で差し替え |
| 数字 | `.title-bar` ＋ `.tile` の格子、`.hbars`、`.gauge` | `count`、棒が伸びる |
| 標語 | 中央に `.quote`、下に `.quote-en` | `pop` |
| 章扉 | `.statement`（色付きの語） | `fade` か `scale` |
| 落とし穴 | 見出しに `.c-coral`、手順の `.chip` と矢印、`.counter` | 手順を順に、数字が変わる |
| まとめ（一言で締める） | `.kicker`「今日の話を一言でいうと」、持ち帰る一文を大きく（96px）、使った道具は `.chip.mono` で下に添える。キーと値の表だけで終わらない | 一文を `pop`、タグを `data-stagger` |
| 次の一歩（どれを使う？） | 見出し＋困りごとごとの `.card` を3つ（困りごと・道具（mono）・なぜ）、`.next-link` | 文ごとに1枚 |
| 終わり：自分に関係ある？ | 見出し「あなたはどうする？」、使い方ごとの `.card` を3つ（誰が・何をする・なぜ） | 文ごとに1枚（雛形の summary） |
| 終わり：ほかの締め方 | まとめ3行＋次回、まとめ＋登録の呼びかけ（右に YouTube の終了画面の場所を空ける）、一言で締める、前と後、動画の振り返り | 見本帳の「表紙と終わり」 |

### イメージと俯瞰の構図（見本帳）

文字だけで伝わりにくいときの見せ方を、見本帳（`template/youtube/index.html`）に64の構図で並べてある。題材に近いものを選び、雰囲気と構図をまねる。色・文字の大きさ・箱はこのファイルの決まりに従う。

| 章 | 構図 |
|---|---|
| イメージ：画面のどこを見せるか | 寄る（ズーム）、そこだけ明るく、番号の吹き出し、文に印 |
| イメージ：変化と手順 | 前後のスライダー、手順、日付の流れ、長いページを流す |
| イメージ：入れ物（枠） | 出典の URL ごと、スマホ、ターミナル、公式と手元を重ねる |
| イメージ：抜き出す・まとめる・隠す | 一文を抜き出す、数字を大きく、並べる、ぼかす |
| イメージ：目を引く強調 | 虫めがね、手書きの印、吹き出しで意味、クイズ |
| イメージ：比べる | 違う所に丸、コードの差分、表、チェックリスト |
| イメージ：流れと場所 | 画面の流れ、メニューの道しるべ、動画の場面、データの流れを重ねる |
| イメージ：再現する | ダイアログ、AI とのやり取り、グラフを描き直す、束で量を見せる |
| イメージ：操作と時間 | カーソルとクリック、キーの組み合わせ、並べて走らせる、ストップウォッチ |
| イメージ：数と割合 | 人の絵、円グラフ、箱の大きさ、積み上げた棒 |
| イメージ：構造 | 層、ファイルの木、つながり、段の積み重ね |
| イメージ：語り口 | 誤解と本当、Q&A、たとえ、表彰台 |
| 俯瞰：地図で全体を見せる | 島の地図、マインドマップ、今どこ、引いて見る |
| 俯瞰：位置づけ | 2軸の位置、4つの象限、円の大きさ、道具の段 |
| 俯瞰：範囲と関係 | 影響の輪、重なり（ベン図）、登場人物、面積で割合 |
| 俯瞰：流れと理屈の全体 | 工程の中の位置、歴史の線、理由の木、天秤 |

## 5. 動きの決まり（Remotion の動きの考え方）

**原則**
1. **動きは物理で。** 出現はばね（`spring`）。等速の動きは、線を描く・帯が伸びる・文字を打つなど「進み具合」を表すときだけにする。
2. **きっかけは文。** 動きは秒ではなく、話している文に結び付ける。読んでいないものを先に出さない。文の内容と画面の変化を1対1にする。
3. **順番に、少しずつ。** 並ぶものは`data-stagger`（6〜10フレーム）でずらして出す。同時に全部を出さない。
4. **入りと出は対に。** 消すときも`data-until`＋`data-out`で動かして消す。突然消さない。
5. **場面は重ねて切り替える。** シーンの切り替えは前の絵を残したまま重ねる（`data-transition`）。白紙を挟まない。
6. **視線を導く。** 今の話題に寄る（`.camera`）、今の行を強調する（`data-focus`・`data-active`）、それ以外を薄くする。
7. **画面は生きている。** キャラクターや波形は待機中もゆっくり動かす（`data-loop`、`.runner`）。ただし動き続けるのは1画面に1〜2個まで。
8. **同じ時刻なら同じ絵。** 乱数は`Motion.random(seed)`、揺らぎは`Motion.noise`。どこで止めても、何度書き出しても同じになる。

**動きの語彙**

| 表したいこと | 書き方 |
|---|---|
| 出てくる（標準） | `data-anim="up"`（既定） |
| 横から説明が来る | `left` / `right` |
| 決め所・結論 | `pop`（1画面に1つ） |
| 図・アイコンが現れる | `scale` |
| 全面の絵・写真 | `zoom` |
| 線を描く・矢印を引く | `draw`（SVG） |
| 帯・棒が伸びる | `wipe` / `grow` / `grow-y`、`.hbars`、`.gantt` |
| 数字が増える | `count`、`.gauge`、`.tiles` |
| 打ち込む | `type`、`.terminal` |
| 一文を語ごとに | `words` |
| 語に印を付ける・打ち消す | `highlight` / `strike` |
| 何かが移動する・流れる | `data-anim="follow"` ＋ `data-follow`（線に沿って） |
| 一部に寄る | `.camera` の `data-shots` |
| 今の行・項目を強調 | `data-focus`（コード）、`data-active` |
| 内容を差し替える | 前に `data-until`＋`data-out`、次に `data-at` |
| 待機中も動く | `data-loop="float"` など、`.runner`、`.wave` |
| 場面転換 | `data-transition`（同じ章は fade、章の変わり目は slide） |

## 6. やらないこと

- 箇条書きだけのスライド、中央寄せのタイトル＋本文の定型、角丸の影がぼやけたカード、グラデーション、写真の背景。
- 絵文字のアイコン（✓ ! i は `.point` の丸、番号は `.num`）。
- 見出しを中央に置く（表紙・章扉以外）。
- 章バーを出す、画面の上に帯やナビを置く。
- 1つの字幕を3行以上にする。
- 原稿の文をそのまま画面に貼る（字幕と二重になる）。画面には図・キーワード・数字・コードを置く。
- 新しい色を足す。必要なら theme.css で変数を上書きして、意味（青＝主役、赤＝問題…）を保つ。

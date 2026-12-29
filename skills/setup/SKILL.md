---
name: setup
description: 動画作成の準備。診断して足りないものを入れ、使うモデル・声・読みの確認を決める。
disable-model-invocation: true
license: MIT
---

# /movie:setup

依頼：$ARGUMENTS

動画を作れる状態にし、短い音声で確かめる。何度動かしてもよい。依頼に変えたい項目が書かれていれば、その項目だけを行う。

- `<plugin>` はこのファイルの2つ上のフォルダ。`<setup>` は `node "<plugin>/scripts/setup.mjs"`。
- `<tts>` は `uv run --project "<plugin>/skills/local-tts/tools" local-tts`。
- `<voicevox>` は `bash "<plugin>/scripts/voicevox.sh"`。
- 設定は `<setup> set` だけで変える。`local-tts` の `config.toml` はほかのプラグインも使うので、変えるのは下に書いた所だけ。
- 導入は Mac 向け。ほかの OS では診断の結果を伝えて止まる。

## 1. 診断する

`<setup> show` と `<setup> doctor` を動かす。`node` がなければ、承認を得て `brew install node` を先に行う。`brew` もなければ、入れ方を伝えて止まる。
uv があれば、選択肢のために `<tts> engine list` と `<tts> voice list` も動かす。

## 2. 決める

AskUserQuestion で2回に分けて聞く。環境と声は、音声モデルで選べるものが変わるので2回目にする。今の値を先頭に置き「今の設定」と書く。導入が要るものには容量を書く。

1回目：

| 聞くこと | 選択肢 | 項目 |
|---|---|---|
| 音声モデル | `qwen3-tts`、`s2`、`voicevox`、ほかのモデル（`omnivoice`・`voxcpm2`） | `engine` |
| 工程のモデル | 既定のまま、軽くする、工程ごとに選ぶ | `plan_model` `visuals_model` `factcheck_model` |
| 読みの確認 | オン：誤読を探して直す。オフ：速いが誤読が残りうる | `reading_check` |

2回目（選ばれた音声モデルに合わせる）：

| 音声モデル | 実行環境 | 声（`voice`） |
|---|---|---|
| `qwen3-tts` `omnivoice` `voxcpm2` | この Mac だけ | 登録済みの声から選ぶ、新しく登録する |
| `s2` | この Mac、Colab の L4、Colab の T4 | 同上。S2 用の声があるもの |
| `voicevox` | この Mac の Docker だけ | キャラクターの番号から選ぶ。登録はない |

- **実行環境**：1つしかなければ聞かず、どこで動くかを質問の文に書く。
- **音声モデル**：環境は選択肢に書かない。`s2` は**非商用のみ**（収益化する動画には使えない）と選択肢に書き、選ばれたらライセンスへの同意とみなす。`voicevox` は、公開するときにクレジットの表記が要ると書く。「ほかのモデル」なら、どちらにするかを2回目で聞く。
- **VOICEVOX の声**：番号の一覧は、動いているときだけ取れる。`<voicevox> start` で起動してから（初回はイメージの取得に承認を得る）`<voicevox> speakers` を見て、雰囲気の違うものを4つまで並べる。ほかは名前か番号を入力してもらう。声の利用規約はキャラクターごとに違うと伝える。
- **工程のモデル**：画面づくりと調べものをサブエージェントに分けるとき、事実確認をするときだけに効く。ほかの工程は、いま話しているモデルが行う。
  - 値は `inherit`（既定）か `<モデル> <推論レベル>`。`plan` と `visuals` は Agent ツールの `model` と `effort` にある値、`factcheck` は `codex debug models` で `visibility` が `list` の値。
  - `inherit` は、`plan` と `visuals` では親と同じ、`factcheck` では Codex の既定。
  - 「軽くする」は、どのモデルにするかを選択肢に書いておく。「工程ごとに選ぶ」なら、3つをもう1回で聞く。

答えを `<setup> set engine=… reading_check=…` のように書く。
`s2` の環境が今と違うときは、`config.toml` の `[engines.s2]` を直す。この Mac なら `remote = "local"`、Colab なら `remote = "colab"` と `gpu = "<GPU>"`。`config.toml` がなければ、その3行だけで作る（見本は写さない）。ほかのプラグインの S2 にも効くと伝える。

## 3. 足りないものを入れる

1. `<setup> doctor` をもう一度動かす。選んだ設定に要るものだけが調べられる。
2. ❌ の行を、入れるもの・容量・人の手が要るかの一覧で見せ、**まとめて1回で**承認を得る。0件なら聞かない。
3. 承認されたものだけを入れる。大きなダウンロードは裏で動かし、その間にログインを済ませ、声の録音を受け取る。`brew` どうしは重ねない。
   - ログイン（`codex login`、`colab sessions`）は、`! <コマンド>` と打ってもらう。
   - 読みの確認は、4の `check` で入る。
4. 断られたものは、どの工程ができなくなるかを伝える。

### 声を登録する

1. 録音ファイルと、そこで話している内容を送ってもらう。5〜30秒、BGM とほかの人の声がないもの。**本人の声か、本人の許可を得た声だけ**を登録するので、だれの声かを確かめる。
2. 名前（英数字・`-`・`_`）を決め、`<tts> voice list` に同じ名前がないことを確かめて登録する。確認用の音声も作るので、**音声モデルを入れた後**に、一時フォルダで行う（今いるフォルダに `outputs/` ができるため）。

   ```console
   <tts> voice add <名前> "<録音>" --text "<話している内容>" --engine <engine> --no-preview
   ```

3. `<setup> set voice=<名前>`

`s2` で使う声の登録には、Colab で動かすときも手元の S2 が要る。なければ `--engine qwen3-tts` で登録し、S2 では使えないと伝える。

長い録音の切り出しと、うまくいかないときは [local-tts](../local-tts/SKILL.md) の「声を登録する」。

## 4. 短い音声で確かめる

`<setup> doctor` の ❌ が0件か、「読みの確認」だけになってから行う。最後にもう一度 `doctor` を動かし、終了コード0を確かめる。`<一時>` は一時フォルダ、`<声>` は doctor の「声」の行。Colab なら約3分と少しの units がかかると伝える。

```console
echo '<speak xmlns="http://www.w3.org/2001/10/synthesis" version="1.1" xml:lang="ja-JP"><s>これから、動画の声を確かめます。</s><s>準備ができたので、最初の動画を作りましょう。</s></speak>' > "<一時>/test.ssml"
<tts> speak "<一時>/test.ssml" --engine <engine> --voice <声> --output "<一時>/test.wav" --force --play
<tts> check --output "<一時>/test.wav"
<tts> server stop --engine <engine>
```

- `check` は、読みの確認がオンのときだけ。
- `voicevox` は、先に `<voicevox> start`、終わりは `server stop` の代わりに `<voicevox> stop`。
- 始める前からエンジンが動いていたら止めない。Colab は、終わったら必ず返す。
- 聞こえたか、選んだ声だったかを人に聞く。聞こえなければ、出力先とミュートを確かめてもらう。

## 5. 伝える

決めた設定、入れたものと容量、音声の結果、残った ❌ とできない工程。次は `/movie:create <作りたい動画>`。

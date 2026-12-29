# movie-creator

依頼から解説動画（`video.mp4`）を作る、Claude Code 用のプラグイン `movie`。

## セットアップ

Mac 向け。[Claude Code](https://code.claude.com/docs) と [Homebrew](https://brew.sh/ja/) を先に入れておく。

1. Claude Code でプラグインを入れる。

   ```text
   /plugin marketplace add yukihito-jokyu/movie-creator
   /plugin install movie@movie-creator
   /reload-plugins
   ```

2. 準備をする。

   ```text
   /movie:setup
   ```

   足りないものを調べ、音声モデル・声・読みの確認などを聞く。導入は、一覧を見せて承認を得てから行う。最後に短い音声を流して確かめる。

### 要るもの

`/movie:setup` が調べて、足りないものだけを入れる。

| もの | 使う所 |
|---|---|
| Node.js 22以上、Chrome | 画面、書き出し |
| FFmpeg | 音声、書き出し |
| uv、Python 3 | 音声、推敲 |
| Codex CLI（ログインが要る） | 事実確認 |
| 音声モデル | 音声。種類により数GB |

### 音声モデル

| モデル | 動く場所 | 注意 |
|---|---|---|
| Qwen3-TTS（既定）、OmniVoice、VoxCPM2 | この Mac | 自分の声を登録して使う |
| Fish Audio S2 Pro | この Mac、Google Colab | **非商用のみ**。Colab は units を使う |
| VOICEVOX | この Mac の Docker | 公開するときはクレジットの表記が要る。規約はキャラクターごとに違う |

登録してよいのは、本人の声か、本人の許可を得た声だけ。

設定は `~/.config/movie/settings.json` に入る。変えるときは、もう一度 `/movie:setup` を使う。

## 使い方

| コマンド | すること |
|---|---|
| `/movie:create <作りたい動画>` | 計画を図で見せ、「作る」と答えると、今のフォルダの `videos/` に動画を作る。直すのもここから |
| `/movie:setup` | 診断、導入、設定の変更 |
| `/movie:add-mode <ほしい型>` | 動画の作り方の型（広く浅く、深く、比べて選ぶ など）を足す |

どのスキルも、人が呼んだときだけ動く。

## 開発

手元のフォルダから入れると、直したものが `/reload-plugins` だけで反映される。

```text
/plugin marketplace add <このリポジトリのパス>
/plugin install movie@movie-creator
```

GitHub から入れてあるときは、先に `/plugin marketplace remove movie-creator` で外す。

## ライセンス

[MIT](LICENSE)。次のものは、それぞれの著作権者のライセンスに従う。

| もの | ライセンス |
|---|---|
| `skills/local-tts` | [MIT](skills/local-tts/tools/LICENSE)（nogikun） |
| `skills/natural-japanese` | [MIT](skills/natural-japanese/LICENSE)（coji） |
| `skills/yomiyasu` | [MIT](skills/yomiyasu/LICENSE)、同梱の Unicode のデータは [Unicode License](skills/yomiyasu/UNICODE-LICENSE.txt) |
| `skills/motion-deck/template/*/motion/fonts` のフォント | SIL Open Font License（各フォルダの `*OFL.txt`） |

音声モデルと VOICEVOX の声は同梱していない。それぞれの規約に従う。

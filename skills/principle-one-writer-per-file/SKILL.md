---
name: principle-one-writer-per-file
description: 同時に作業するときは、書くファイルを人ごとに分ける。
disable-model-invocation: true
license: MIT
---

# 1つのファイルに書き手は1人

同時に動く担当には、別々のファイルかフォルダを渡し、読むときにまとめる。同じファイルを「気をつけて」書き合わない。

- 画面はシーンごとのファイルに書き、`scenes.mjs join` でまとめる。まとめるのは1人が1回。
- 検査は、シーンごとの確認用デッキで行う。同じデッキで `check` を同時に動かすと、`timeline.js` を書き合う。
- `script.json` を書く工程（台本、推敲、事実確認の直し、読みの `say`）は重ねない。

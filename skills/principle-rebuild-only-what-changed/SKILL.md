---
name: principle-rebuild-only-what-changed
description: やり直すのは変えた所だけ。途中で止まっても同じ結果に着く。
disable-model-invocation: true
license: MIT
---

# 変えた所だけ作り直す

今あるファイルを見て、足りないものと古いものだけを作る。前回どこまで進めたつもりかには頼らない。

- 音声は文と声のハッシュで新しいかを判定する。`synth` をもう一度動かせば、変わったシーンだけが作られる。`--force` は使わない。
- 誤読は文、画面はシーン、事実の直しは文が、やり直す単位。
- `timeline.js`・`narration/`・`build/`・`out/`・まとめた `index.html` は生成物。手で直さず、元を直して作り直す。
- 中断したら、`<動画>` にあるファイルから残りを決めて続ける。

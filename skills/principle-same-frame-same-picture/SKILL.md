---
name: principle-same-frame-same-picture
description: 見た目は今のフレームだけから決める。
disable-model-invocation: true
license: MIT
---

# 同じフレームは同じ絵

見た目は「今のフレーム」だけから決める。どこで止めても、何度書き出しても、分けて並列に書き出しても同じ絵になる。

- CSS の `transition`・`@keyframes`、`setTimeout`、`Date.now()`、`Math.random()` で動かさない。
- 乱数は `Motion.random(seed)`、揺らぎは `Motion.noise`。
- 前のフレームの状態を溜めない。ほかのシーンの要素に触らない。
- 素材はデッキのフォルダに置く。外部のCDNやWebフォントに頼らない。

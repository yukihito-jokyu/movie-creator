---
name: plan
description: 見積もりと企画。一次情報を確かめ、尺・要点・構成を決める。
disable-model-invocation: true
license: MIT
---

# plan

守る原則：[一次情報だけを言う](../principle-primary-sources/SKILL.md)、[見た人が答えられる](../principle-viewer-can-answer/SKILL.md)、[1シーンに1枚の絵](../principle-picture-in-every-scene/SKILL.md)

## 見積もる

1. 依頼から、何について・誰に向けて・何を伝えたいかを汲み取る。会話から分かることは聞き直さない。
2. 一次情報を WebSearch・WebFetch で確かめる。裏が取れない話題は、作らずにそう伝える。
3. 尺を **4〜30分** で決める。モードがあれば、その「見積もり」と「調べる」に従う。一次情報の量と、要る説明（前提・原因・影響範囲・対策）の多さで決め、理由を1文で言う。依頼に尺の指定があれば従う。
4. 仮のタイトル、尺、要点、尺の理由、確かめたURLをまとめる。

依頼が複数なら、依頼ごとにサブエージェントを同時に動かし、4だけを返してもらう。

## 企画する

書くもの：`plan.md` `plan.json`

1. `estimate.json` の `mode` があれば `<plugin>/skills/create/modes/<mode>.md` を読み、「調べる」「構成」「画面」に従う。
2. `plan.md` の前半は、人が見て決めた計画。内容を変えずに深め、「まだ決めていないこと」はここで決める。足りない一次情報を確かめる。
3. [composition](../composition/SKILL.md) で構成を作る。モードと違う所はモードに従う。人に質問しない。依頼で入れてほしいと言われたことは必ず入れる。
4. `plan.md` の最後に「## 作業用」を足し、決めたこと、モードの「終わり」、`notes`、事実ごとのURL、構成表を書く。前半と同じことは書かない。構成表には「絵」の列を足し、何がどうなる絵かをシーンごとに1文で書く。列を上から通して読み、同じ形が続く所を変える。
5. `plan.json` を書く。

```json
{ "title": "60文字以内", "description": "2〜3文と、一次情報のURL", "tags": ["生成AI"], "length_minutes": 6 }
```

終わり：構成表の全シーンに役割・要点・絵があり、事実ごとに `plan.md` のURLがある。

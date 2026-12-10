# TEAMAG에 CanAG 붙이기 — TEAMAG 쪽 Claude에게 넘기는 글

> 이 글은 TEAMAG 저장소에서 일하는 Claude가 읽는다. CanAG는 따로 돌아가는 공개 저장소(https://github.com/shingum08/CanAG)이고, TEAMAG는 아래 함수만 불러 쓴다.
> 작성: 2026-12-10, CanAG 0.5.0 기준.

## 1. CanAG가 주는 것

| 무엇 | 개수 | 어디 |
|---|---|---|
| 뼈대 카드(구조: 구역 순서·단 수·글자 비율·여백·색 비율·사진 처리) | 308장 (홈 276·블로그 22·문서 6·앱 4) | `library/skeletons/` |
| 분위기 카드(색·글꼴 3종·사진 처리·표현 효과·모서리) | 872장, 10개 카테고리 | `library/moods/` |

분위기 카테고리: 클래식·빈티지(548), 네온, 사이버펑크, 힙합·스트릿, 그래피티, Y2K, 브루탈리즘, 애시드 그래픽, 베이퍼웨이브, 레트로 게임·픽셀(각 36).
모든 카드는 운영자가 고르기 화면에서 보고 승인한 것이다(12/10).

## 2. 가져오는 방법

TEAMAG의 `package.json`에 커밋을 고정해서 넣는다(CanAG가 바뀌어도 TEAMAG가 갑자기 바뀌지 않게).

```
npm install github:shingum08/CanAG#<커밋 해시>
```

- 불러오는 파일(`src/skeleton.mjs`, `src/mood.mjs`, `src/credits.mjs`)은 다른 패키지를 쓰지 않는다. 다만 CanAG의 의존성(playwright-core·pngjs·jpeg-js, 브라우저는 내려받지 않음)이 함께 설치된다. 싫으면 `git submodule`로 `vendor/canag`에 넣고 경로로 불러와도 된다.
- CanAG를 고칠 일은 CanAG 저장소에서 한다. TEAMAG 안에 카드 JSON을 복사해 넣지 않는다.

## 3-0. 가장 간단한 방법 (0.7.0부터)

```js
import { starterPrompt } from 'canag/src/starter.mjs';
// kind: 웹페이지면 'home'|'blog'|'docs'|'app', 한 장짜리면 'poster'|'sns'|'flyer'|'banner'
const { text, credits } = starterPrompt({ brief, kind, n: 3, seed });
// text를 컨셉 카드 단계 입력에 그대로 넣는다. credits는 결과물 바닥글·README에.
```
의뢰 글의 형용사(따뜻한·차분한·세련된·강렬한…)로 어울리는 분위기만 고르고, 카드를 "출발점 후보"로 넘긴다. 1차 실험(`docs/실험-캔바비교-1차.md`)에서 카드를 무작위로, 지시처럼 줬을 때 결과가 가장 나빴기 때문이다.

## 3. 붙일 곳 — 디자인 스튜디오의 컨셉 카드 단계

전달 문서(v1.5) 기준: `server/orchestrator.mjs`의 `runDesignMaker`, 컨셉 카드 3장을 만드는 단계(`cardText`). 지금 있는 시드(`server/designSeed.mjs`의 `conceptSeedNote`) 옆에 넣는다. **실제 파일 모양은 TEAMAG 쪽에서 확인할 것 — 이 글을 쓴 쪽은 TEAMAG 코드를 보지 못했다.**

```js
import { pickSkeletons, skeletonToPrompt } from 'canag/src/skeleton.mjs';
import { pickMoods, moodToPrompt } from 'canag/src/mood.mjs';
import { creditLines } from 'canag/src/credits.mjs';

// seed: 요청 번호 등. 같은 시드면 같은 카드가 나온다(재현·비교 실험용).
// kind: 'home' | 'blog' | 'docs' | 'app' (앱 카드는 4장뿐이라 모자라면 전체에서 채움)
const skeletons = pickSkeletons({ kind, n: 3, seed });
// brief: 의뢰 글. "힙합", "네온", "게임", "카페" 같은 낱말로 카테고리를 고른다. 맞는 낱말이 없으면 카테고리를 섞는다.
const moods = pickMoods({ n: 3, seed, brief });
const starters = skeletons.map((s, i) => `${skeletonToPrompt(s, 'ABC'[i])}\n\n${moodToPrompt(moods[i], 'ABC'[i])}`);
// starters[0..2]를 컨셉 카드 A·B·C에 하나씩 쥐여 준다.
// 결과물을 내보낼 때: creditLines({ skeletons, moods }) 를 바닥글이나 함께 주는 README에 넣는다.
```

- 카테고리를 직접 정하려면 `pickMoods({ category: 'cyberpunk' })` 또는 `category: '사이버펑크'`. 목록은 `MOOD_CATEGORIES`.
- 컨셉 카드에 함께 넣을 말(권장): "뼈대의 배치·비율에서 출발하고, 분위기 카드의 색·글꼴·효과를 입힌다. 원본 템플릿의 글·그림·로고는 쓰지 않는다. 흔한 글꼴(Poppins·Inter 등) 대신 카드의 글꼴을 쓴다."

## 4. 지켜야 할 것

- **출처 표기**: 뼈대가 CC BY(HTML5 UP·html.design·FreeHTML5·Untree)이면 표기가 의무다. `creditLines()`가 필요한 줄을 만들어 준다. 표기 없이 내보내지 않는다.
- **글꼴**: 모두 Google Fonts(OFL·Apache). 웹에서는 Google Fonts에서 불러오면 된다.
- **사용량**: CanAG는 모델을 부르지 않는다(AI 0). 컨셉 카드 3장의 입력 글이 합쳐서 약 4,100자 늘어난다(한 쌍 약 1,200~1,600자, 12/10 측정). 운영자가 시험 중이면 비교 실험을 돌리지 않는다.
- 공개 저장소(TEAMAG)에 받은 템플릿 원본·캡처를 넣지 않는다(CanAG 쪽에도 없음, 숫자 카드만 있음).

## 5. 붙인 뒤 확인할 것 (기획서 금요일 일)

같은 브리프로 v1.5 / CanAG 붙인 것 / `/혼자`를 비교한다.
- 다양성: 시안 5개의 측정값 거리. CanAG의 `src/measure.mjs`의 `measureUrl`(HTML 주소 → 측정값)과 `featureVector`로 잴 수 있다.
- 운영자 블라인드 선택, 사용량(%p, Pro 기준) 표.

## 6. 문의처

CanAG 쪽 변경 기록은 `CHANGELOG.md`, 규칙은 `CLAUDE.md`. 함수 모양이 바뀌면 CHANGELOG에 적혀 있다.

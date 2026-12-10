# CanAG

Team AG 디자이너를 위한 **디자인 뼈대 창고**.
자유 라이선스 템플릿(HTML5 UP·Start Bootstrap·html.design)을 열어서 **겉모습이 아니라 구조만 숫자로** 잰다.
구역 순서, 단 수, 큰 그림 위치, 글자 크기 비율, 여백, 색 비율, 밀도를 재고, 그중 서로 다른 100개를 골라 "뼈대 카드"로 저장한다.
디자인을 시작할 때 이 카드 3장을 무작위로 쥐여 주면, 평균적인 AI 디자인으로 쏠리지 않고 서로 다른 데서 출발할 수 있다.

- 기획: [`docs/기획서.md`](docs/기획서.md)
- 규칙(Claude용): [`CLAUDE.md`](CLAUDE.md)
- 진행 기록: [`CHANGELOG.md`](CHANGELOG.md)

## 순서

```
npm install
npm run collect     # 1. 후보 목록 (data/candidates.json)
npm run measure     # 2. 재기: PC 1440·모바일 390 (data/measurements/, 캡처는 workspace/captures/)
npm run dedupe      # 3. 너무 비슷한 것 묶기 (data/dedupe.json)
npm run sheet       # 4. 고르기 화면 (workspace/selection/index.html) → selection.json 저장
node scripts/make-cards.mjs selection.json   # 5. 뼈대 카드 (library/skeletons/)
```

AI는 쓰지 않는다(0회). 크롬이나 엣지가 깔려 있으면 따로 받을 것이 없다. 못 찾으면 `CHROME_PATH`에 실행 파일 위치를 넣는다.

## 다른 프로그램에서 쓰기

```js
import { pickSkeletons, skeletonToPrompt } from './src/skeleton.mjs';
const cards = pickSkeletons({ kind: 'home', n: 3, seed: '요청번호' }); // 시드를 주면 같은 결과
const text = cards.map((c, i) => skeletonToPrompt(c, 'ABC'[i])).join('\n\n');
```

`text`를 디자인 컨셉 단계에 넣으면 된다. 카드에는 원본의 글·그림·색 값·로고가 없고, 출처와 라이선스만 있다.

## 저장소에 넣지 않는 것
받은 템플릿 원본과 캡처는 `workspace/`에만 둔다(git 제외). 커밋하는 것은 코드·출처 목록·숫자 JSON뿐이다.

## 출처 표기
뼈대는 아래 템플릿들의 구조를 참고했다. 카드마다 원본 주소와 라이선스가 적혀 있다.
- HTML5 UP (https://html5up.net) — CC BY 3.0
- Start Bootstrap (https://startbootstrap.com) — MIT, Copyright Start Bootstrap LLC
- html.design (https://html.design) — CC BY 3.0

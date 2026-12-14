# CanAG (CanvaAG)

**캔바처럼 포스터·SNS 카드 시안을 만들어 주는 디자인 도구**를 직접 만드는 프로젝트다. 목표는 캔바 품질의 80%.
주제(예: "크리스마스 마켓")를 주면, 그 주제를 무엇으로 표현할지 먼저 정한다. 그다음 글자 디자인·색·구도가 서로 다른 시안을 여러 장 만들고, 기계 검수를 거친다. 마지막으로 사람이 투표해서 좋은 방향을 남긴다.

> 처음(12/10)에는 웹 템플릿의 구조를 숫자로 재는 "뼈대 카드" 창고로 시작했다. 지금은 그것을 재료 중 하나로 쓰고, 중심은 **시안 생성 → 자동 검수 → 투표 → 다음 판에 반영**하는 반복이다. 자세한 흐름은 [`CHANGELOG.md`](CHANGELOG.md).

## 지금 있는 것

| 부분 | 하는 일 | 위치 |
|---|---|---|
| 마스터 디자인 | 한 장씩 따로 디자인한 포스터 틀 10종. 3D 입체 한글(three.js), 글자 윤곽을 선으로 쓰는 레터링(opentype.js), 사진 속 인물 뒤로 지나가는 거대 글자(사람 오려내기) | `scripts/masters/` |
| 재질 글자 | 눈·얼음·털·뜨개·풍선·크롬처럼 사진 같은 재질로 만든 한글 제목. 학교 PC의 그래픽카드와 ComfyUI로 만든다(돈 드는 API 없음) | `tools/comfy/`, [`docs/ComfyUI-재질글자.md`](docs/ComfyUI-재질글자.md) |
| 템플릿 생성(채널 A·B) | 레퍼런스 틀을 주제에 맞게 변형(A), 틀 없이 구성법으로 조립(B) | `scripts/templates/`, `scripts/channelB/` |
| 주제 100가지 | 주제마다 핵심어, 색, 금지 색, 모티프 (컨셉 먼저) | `data/templates/themes100.json`, `concepts100.json` |
| 자동 검수 | 글자 잘림·겹침·대비, 단어 중간 줄바꿈, 어두운·빨강·파랑 바탕 위 검정 글자, 일장기처럼 보이는 빨간 동그라미 | `scripts/qa/`, [`docs/자동검수.md`](docs/자동검수.md) |
| 투표 기록 | 회차별 생성 결과와 운영자 투표 | `data/templates/generated-*.json`, `picks-*.json` |
| 캔바 비교 실험 | 캔바와 짝지어 블라인드 비교(1~3차) | `data/bench/`, `docs/실험-캔바비교-*.md` |
| 뼈대·분위기 카드 | 자유 라이선스 웹 템플릿 구조(뼈대 카드 308장) × 색·글꼴 분위기 | `library/`, `src/skeleton.mjs`, `src/mood.mjs` |
| 디자인 공부 기록 | 운영자 원칙, 레퍼런스·핀 분석 | [`docs/디자인-원칙.md`](docs/디자인-원칙.md), [`docs/왜-예뻐-보이는가.md`](docs/왜-예뻐-보이는가.md), [`docs/핀-뜯어보기.md`](docs/핀-뜯어보기.md) |

## 디자인 원칙 (운영자)
- **무엇을 표현할지가 먼저다.** 불은 노랑·빨강, 꽃은 원래 색, 밤 파티는 보라. 빵에 보라는 쓰지 않는다.
- **글꼴이 디자인의 90%다.** 읽기 어려운 장식 글꼴은 쓰지 않는다. 단어 중간에서 줄을 바꾸지 않는다(AFTE/RGL/OW 금지).
- **색칠놀이 금지.** 같은 틀에 색과 글자만 바꾸지 않고, 구도와 글자 만드는 법 자체를 바꾼다.
- 음식은 사진으로 쓴다. 여백이 많은 구성은 정적인 주제에만 쓴다.

## 실행
Node 20 이상. 크롬이나 엣지가 깔려 있으면 브라우저를 따로 받지 않는다. 못 찾으면 `CHROME_PATH`에 위치를 지정한다. 브라우저 조작은 playwright-core로 한다.

```
npm install
node scripts/fonts/get.mjs                         # 글꼴 받기(OFL)
node scripts/masters/run.mjs --per 3 --out workspace/masters   # 마스터 디자인 그리기 + 검수
node tools/comfy/run.mjs --check                   # (학교 PC) ComfyUI 연결 확인
```

뼈대 카드 만들기(처음 단계): `npm run collect` → `npm run measure` → `npm run dedupe` → `npm run sheet` → `node scripts/make-cards.mjs selection.json`

## 저작권과 라이선스
- 받은 템플릿 원본, 캡처, 핀 그림, 생성 이미지는 `workspace/`에만 둔다(git 제외). 저장소에는 코드, 숫자 JSON, 출처만 올린다.
- 캔바 템플릿과 콘텐츠는 밖으로 빼지 않는다.
- 쓰는 글꼴·사진·도구·모델의 라이선스는 원문을 읽고 [`sources/sources.json`](sources/sources.json)에 날짜와 주소를 남긴다. 확인하지 못한 것은 "확인 필요"로 표시한다.
- 뼈대 출처: HTML5 UP (CC BY 3.0), Start Bootstrap (MIT, Copyright Start Bootstrap LLC), html.design (CC BY 3.0). 카드마다 원본 주소와 라이선스가 있다.

규칙(Claude용): [`CLAUDE.md`](CLAUDE.md) · 기획: [`docs/기획서.md`](docs/기획서.md)

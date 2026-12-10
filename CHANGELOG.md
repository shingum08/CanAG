# CHANGELOG

## 0.1.0 — 2026-12-10 (준비 단계, 일정보다 먼저 시작)

**TEAMAG와 따로 돌아가는 독립 저장소로 시작.** TEAMAG에는 나중에 `src/skeleton.mjs`로 붙인다.

- 출처 3곳의 라이선스 원문 확인 → `sources/sources.json`
  - HTML5 UP: CC BY 3.0 (https://html5up.net/license)
  - Start Bootstrap: MIT (무료 테마 저장소 30개의 LICENSE 첫 줄 확인)
  - html.design: CC BY 3.0 (https://html.design/license/, 많이 고쳤으면 README 표기로 충분, 원본 재판매·로고 사용 금지)
- 측정기 `src/measure.mjs` (AI 0, TEAMAG의 visualCheck에 기대지 않음): PC 1440·모바일 390 캡처, 구역 순서와 역할(메뉴·첫 화면·카드 격자·그림 모음·2단·행동 유도·입력 폼·글·띠·바닥글), 단 수, 큰 그림 위치, 글자 크기 분포·제목/본문 비율, 여백, 색 비율(그림 영역 빼고), 밀도, 모바일 메뉴 방식, 가로 넘침. 거리 계산용 18칸 벡터.
- 수집 `scripts/collect.mjs`: 후보 271개 (HTML5 UP 44, Start Bootstrap 30, html.design 197)
- 전체 재기 `scripts/measure-all.mjs`, 중복 묶기 `scripts/dedupe.mjs`, 고르기 화면 `scripts/contact-sheet.mjs`, 카드 만들기 `scripts/make-cards.mjs`
- 다른 프로그램용 입구 `src/skeleton.mjs`: `pickSkeletons({kind,n,seed})`, `skeletonToPrompt(card)`. 카드에 원본 색 값(hex)·글·그림은 넣지 않음.

### 알려진 한계
- 구역 역할은 규칙으로 추정한 것이라 틀릴 수 있다 (예: 메뉴가 화면 위에 떠 있는 템플릿에서 메뉴를 '띠'로 읽음).
- 강조색 비율은 사진 영역을 빼고 센다. 사진 위에 색을 덮은 디자인은 강조색 0%로 나온다.
- html.design이 후보의 73%다. 한 출처에 몰리지 않도록 중복 묶기에서 적은 출처를 먼저 대표로 남긴다.
- 포스터·SNS·발표 자료 뼈대는 아직 없다 (출처가 모두 웹페이지).

# CHANGELOG

## 0.6.0 — 2026-12-10 캔바 비교 실험 1차 (진행 중)

- 실험 설계: 의뢰 3개(힙합 공연 포스터 / 빵집 인스타 게시물 / 갤러리 홈페이지 첫 화면) × 세 쪽(캔바 AI · Claude 혼자 · Claude+CanAG)
- **캔바 무료 계정의 디자인 생성은 3회에서 한도 초과**(`quota_exceeded`, 12/10). 캔바 시안은 의뢰마다 1장씩만 받음 → 캔바의 다양성(같은 의뢰 안)은 잴 수 없음
- `scripts/bench-render.mjs`(HTML 시안 → PNG), `scripts/bench-metrics.mjs`(AI 0 지표: 같은 의뢰 안 다양성(색·구성), 의뢰 사이 색 거리, 색감, 쓴 색 수, 최대 채도, 여백, 윤곽 밀도, 캔바와의 거리)
- 블라인드 평가 화면(정답표는 평가가 끝난 뒤 공개)
- 분위기 카테고리 낱말 보강: 클래식에 빵집·베이커리·따뜻·정감·미술관·전시·차분·세련 등 (빵집 의뢰가 네온 등으로 섞여 뽑히던 문제)

## 0.5.1 — 2026-12-10 TEAMAG 연결 준비

- `docs/TEAMAG-연결.md`: TEAMAG 쪽 Claude에게 넘기는 연결 안내 (가져오는 법, 붙일 곳, 출처 표기, 사용량)
- `src/credits.mjs`의 `creditLines({skeletons, moods})`: 결과물 바닥글·README용 출처 표기 줄
- 측정: 뼈대+분위기 한 쌍의 입력 글 1,158~1,563자, 세 쌍 합 4,128자

## 0.5.0 — 2026-12-10 분위기 카테고리 10개 (현대 스타일 9개 추가)

운영자: "기존 분위기 카드는 다 좋지만 흙색·빛바랜 느낌이 많고, 네온·사이버펑크·힙합·그래피티 같은 현대 디자인과 거리가 멀다. 하나의 카테고리로만 쓰자."

- 기존 548장 → 카테고리 **클래식·빈티지**(`category: "classic"`)
- 새 카테고리 9개 × 36장 = 324장: **네온, 사이버펑크, 힙합·스트릿, 그래피티, Y2K, 브루탈리즘, 애시드 그래픽, 베이퍼웨이브, 레트로 게임·픽셀** (전체 872장)
  - 규칙 파일 `data/moods/styles.json`: 카테고리마다 색 범위(색상·채도·명도), 글꼴 목록, 표현 효과, 사진 처리, 모서리·구분선, 의뢰 글 낱말
  - 색은 규칙으로 계산(특정 작품을 베끼지 않음). 글자 대비: 클래식 7:1 이상, 현대 스타일 4.5:1 이상(원색 바탕의 힙합·브루탈리즘·그래피티 일부가 4.5~7)
  - 글꼴 88종 추가 확인(Google Fonts 라이선스 파일, `data/moods/fonts-modern.json`). 그래피티용 Rubik Spray Paint·Sedgwick Ave, 네온용 Monoton·Tilt Neon, 픽셀용 Press Start 2P·Silkscreen 등
  - **표현 효과** 25가지 새로 정의: 글자 발광, 글리치, 스캔라인, HUD, 크롬 글자, 하프톤, 스티커, 스프레이, 흘러내림, 그레인, 단색 오프셋 그림자, 굵은 테두리, 원근 격자 등. 카드마다 2~3개
  - 사진 처리 꼬리표 6개 추가: 발광 테두리, 듀오톤, 하프톤, 글리치, 누끼 스티커, 그레인
- `pickMoods`에 `category`(id·이름), `brief`(의뢰 글 낱말로 카테고리 고르기) 추가. 아무것도 안 주면 카테고리를 섞어서 뽑음. `categoriesForBrief`, `MOOD_CATEGORIES` 내보냄
- `moodToPrompt`에 카테고리 설명·표현 효과 줄 추가
- 분위기 고르기 화면: 카테고리 거르기, 효과를 견본에 CSS로 그려 보여 줌(현대 카드의 사진 자리는 미술관 작품 사진을 빌려 처리 방식만 보여 줌)

## 0.4.0 — 2026-12-10 분위기 카드 + 창고 308장

운영자: "대부분 디자인이 획일적. 다채로운 분위기가 있으면 좋겠다." → 운영자가 "분위기 카드 따로" 방식 선택.

- **창고(뼈대 카드) 308장**: 운영자가 고르기 화면에서 고른 308개 전부 (`data/selection.json`, `library/skeletons/`). 운영자 결정: 100개로 줄이지 않고 308개 그대로.
- **획일성 측정**: 고른 308개 중 Poppins 114개(37%), 밝은 바탕 80%, 세리프 본문 8개, 강조색 비율 중앙값 0.8%.
- **분위기 카드 548장** (`library/moods/`, `src/mood.mjs`): 구조는 뼈대 카드에서, 겉모습은 분위기 카드에서 가져와 섞는다.
  - 색: 시카고 미술관 퍼블릭 도메인 작품 320점(CC0)에서 대표색 계산 + 와다 산조 1933년 배색 228가지
  - 글꼴: Google Fonts 제목용 139종·본문용 68종·한글 33종. 흔한 글꼴 32종(Poppins·Inter·Playfair Display 등)과 읽을 수 없는 글꼴(바코드 등)은 제외, 글꼴마다 라이선스 파일 확인
  - 사진 처리: 측정에서 드문 것일수록 자주 나오게 1~2개 (10%는 사진 없이 글자·색면만)
  - 모서리·구분선 방식
  - 글자 대비 7:1 이상(AAA)을 모든 카드에서 보장 (모자라면 글자·바탕을 보정)
- 다른 프로그램용 입구 추가: `pickMoods({n, seed, tone, chosenOnly})`, `moodToPrompt(mood)` (src/mood.mjs)
- 분위기 고르기 화면: 카드마다 그 색과 글꼴로 그린 작은 포스터 견본. 고른 것은 db `moods`에 저장
- 스크립트: `scripts/moods/fonts.mjs`, `palettes.mjs`, `palettes-wada.mjs`, `make-moods.mjs`, `mood-gallery.mjs`

## 0.3.0 — 2026-12-10 사진 처리 측정

운영자 지적: "사진을 '큰 사진 하나, 작은 사진 3개'로만 보는데, 중요한 건 사진 자체의 디자인."
→ 사진 하나하나를 **어떻게 다뤘는지** 잰다 (PC 화면, 120×90px 이상인 그림만, AI 0).

- 모양: 직각 / 둥근 모서리 / 원형(CSS로 자른 것 + 그림 파일 자체가 원형인 것) / 도형으로 자름(clip-path·mask)
- 겹침·기울기: 사진끼리 겹친 곳 수, 기울인 사진, 사진 위에 놓인 글자 수
- 색 처리: 색 덮기(덮개 상자·::before/::after·그라데이션·혼합 모드·필터), 흑백, 한 색조, 흐리게(투명도)
- 종류: 사진/일러스트(픽셀의 색 가짓수와 단조로움, svg), 누끼·배경 없는 그림(가장자리 안팎 색이 같음)
- 틀: 그림자, 액자(테두리·사진보다 조금 큰 배경 상자), 화면 끝까지 꽉 찬 사진
- 비율과 크기 대비: 세로/정사각/가로 비율, 가장 큰 사진 ÷ 보통 사진 넓이
- 판정 기준은 `classifyItem`·`deriveImageDesign`(src/measure.mjs)으로 분리. 사진별 원시 숫자를 저장하므로 기준을 바꾸면 `node scripts/retag.mjs`로 다시 판정(페이지 다시 열 필요 없음)
- 꼬리표 16가지(`src/labels.mjs`). 거리 벡터에 사진 처리 12칸 추가(18 → 30칸) → 배치가 같아도 사진 처리가 다르면 중복으로 묶이지 않음
- 뼈대 카드·글(`skeletonToPrompt`)에 "사진 처리" 줄 추가. **카드 모양이 바뀜**: `skeleton.pc.imageDesign` 추가
- 고르기 화면: 카드마다 사진 처리 꼬리표, 사진 처리로 거르기, "사진 처리 드문 순"(꼬리표마다 -log(비율)의 합 — 흔하지 않은 정도이지 예쁜 정도가 아님), "사진 많은 순"

### 한계
- '한 색조'와 '누끼'는 픽셀로 추정해서 틀릴 수 있다 (예: 주황 일러스트를 한 색조 사진으로 읽음).
- 캡처 범위(PC 위쪽 14000px) 밖의 사진은 세지 않는다.

## 0.2.0 — 2026-12-10 (오후) 최대한 많이 모으기

- 출처를 8곳으로 늘림. 후보 1,071개 → 측정 1,067개(접속 실패 4) → 쓸 수 있는 것 1,007개 → 중복 묶은 대표 779개.
  - html.design 560 (전체 목록 36쪽, 포토샵 전용은 제외), Hugo 테마 225, FreeHTML5 무료판 119, HTML5 UP 44, Start Bootstrap 38, Untree 38, GitHub 28, Bootstrap 공식 예제 19
  - Hugo·GitHub는 테마/저장소마다 라이선스를 열어 허용 목록(MIT·Apache-2.0·BSD·ISC·CC BY·CC0·Unlicense·MPL-2.0)만 받음
- 뺀 곳과 이유를 `sources/sources.json`의 `제외`에 기록 (TEMPLATED 도메인 변경, Colorlib 유료화, ThemeWagon 생성기 사용 금지, W3layouts·UIdeck·BootstrapMade 자체 약관)
- `scripts/collect-more.mjs`: bootstrap·untree·freehtml5·hugo·github 수집기
- `scripts/validate.mjs`, `validate-rules.mjs`: 봇 확인 화면·없는 페이지·서버 오류 페이지를 경고로 표시(경고 붙은 것은 고르기·중복 묶기에서 제외). **봇 확인은 우회하지 않는다** → Untree 데모 32개는 봇 확인 화면이라 제외됨
- 고르기 화면(온라인): `scripts/thumbs.py`(작은 캡처 480px) → `scripts/gallery.mjs` + `scripts/gallery.html`. 작은 캡처를 40장씩 묶음 파일로 넣어 스크롤할 때 받음. 고른 것은 페이지 밖 저장소(db의 `picks`)에 저장되어 Claude가 읽을 수 있다.
- `measure-all.mjs`에 `--ids` 추가, 측정할 때 제목으로 경고를 붙임

### 알려진 한계 (추가)
- 종류: 홈 676, 블로그 69, 앱 19, 문서 16 (대표 기준). 포스터·SNS·발표 자료는 여전히 0.
- html.design이 대표의 56%.
- Hugo 테마는 데모가 없는 53개, 라이선스가 GPL이거나 적혀 있지 않은 23개를 뺐다. "Apache"처럼 짧게 적힌 2개도 규칙에 안 맞아 빠졌다(다음에 보정).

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

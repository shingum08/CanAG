# 내용 파일(JSON) 쓰는 법

통째로 된 보기: `data/engine/briefs/pt-pet.json`. 글은 짧게 — 발표 화면이지 문서가 아니다.

```json
{
 "brief": "의뢰 문장 그대로",
 "design": { "feel": ["믿음", "깔끔"], "use": ["제안"], "color": "#e08a4a", "photos": ["사진1.jpg"], "photoCredit": "Photo: 이름 (CC BY 2.0)" },
 "brand": "몽글살롱", "brandEn": "MONGLE SALON", "doc": "창업 제안", "kicker": "BUSINESS PROPOSAL",
 "org": "준비팀", "date": "2027.04", "url": "mongle.example",
 "contacts": [["메일","…"],["전화","…"],["주소","…"],["담당","…"]],
 "cover":   { "t1": "기다림 없는", "t2": "동네 반려견 미용실", "title": "한 줄 제목", "lead": "한 문장 설명" },
 "contentsLead": "목차 설명 한 문장",
 "pages": [ … ],
 "closing": { "t1": "함께 열어 갈", "t2": "동네 단골집", "title": "한 줄 제목", "lead": "한 문장" }
}
```
- `feel`에 쓸 말: 차분 깔끔 귀여움 재미 따뜻 강렬 세련 고급 믿음 부드러움 단정 맑음 젊음 사랑스러움 힘 또렷 가벼움 묵직
- `use`에 쓸 말: 교육 신입 온보딩 안내 제안 사업 투자 보고 성과 계획 소개 회사 포트폴리오 모집 채용 마케팅 기획 어린이 모임 브리핑 분기 운영 서비스 과제 앱 주문
- `kicker` · `brandEn` · `en`은 영문. `doc`은 자료 이름(8자 안).

## 쪽(pages)
```json
{ "role": "points", "section": "하는 일", "short": "세 가지 일", "en": "What We Do",
  "title": "오월꽃집이 하는 세 가지", "lead": "한 문장", "note": "한 문장 더",
  "items": [ { "h": "계절 꽃다발", "b": "그날 가장 예쁜 꽃으로 묶어요", "icon": "heart", "en": "Bouquet",
               "x": { "b2": "하루 스무 다발", "points": ["제철 꽃", "손편지"] } } ] }
```
- `h`(9자 안) · `b`(20자 안)는 꼭 화면에 나온다. `x` 안의 것은 **덤**: 세트가 글을 더 원할 때만 쓰이고, 안 쓰여도 되는 내용만 넣는다.
- 항목은 **3개나 4개**. 제목은 16자 안.
- `icon`: star heart people clock flag up chart box bulb leaf wave shoe

| role | 언제 | 더 필요한 것 |
|---|---|---|
| message | 한 가지 말을 크게 | items 없음, lead · note |
| points | 나란한 내용 3~4개 | |
| process | 순서 3~4단계 | `x.when`("1주") 있으면 좋음 |
| compare | 둘 비교 | `cols`:["예전","지금"], `colHeads`:["말로 전하기","표로 함께 보기"], 항목마다 `b`(왼쪽) · `b2`(오른쪽, x 밖에) |
| stats | 숫자 3~4개 | 항목마다 `v`(숫자) · `unit`("%") |
| issues | 문제 3개 | |
| facts · schedule · relation · voices · chart · history · team · swot | 아직 잘 안 채워짐. 위 여섯 가지로 바꿔 쓰는 게 낫다 | |

# CanAG 스킬 모음

CanAG에서 쓰는 Claude 스킬을 모은다. 여기서 쓰고 고치며, 스킬마다 개별 저장소에 내용만 사본으로 올린다(포트폴리오).

| 스킬 | 하는 일 | 개별 저장소 |
|---|---|---|
| `canvaag` | Claude · GPT가 AG를 불러 한국어 PPT를 만드는 사용 설명서(`scripts/ag.mjs`) | 아직 없음 |
| `pin-study` | 핀(참고 디자인)을 분석해 새 내용에 쓰는 템플릿 재료를 뽑고 원본에 없는 내용으로 검증 (FLUX 제목 3단계, 핀1·핀2 사례집) | https://github.com/shingum08/PinStudy |

## 개별 저장소로 복사하기
스킬을 고친 뒤:
```bash
git clone --depth 1 https://github.com/shingum08/PinStudy /tmp/PinStudy
rm -rf /tmp/PinStudy/pin-study && cp -r skills/pin-study /tmp/PinStudy/pin-study
cd /tmp/PinStudy && git add -A && git commit -m "스킬 갱신" && git push
```
- 개별 저장소에는 스킬 내용(SKILL.md, references)만 둔다. 도구(스크립트)는 CanAG에 있다.
- 원본 그림·잰 좌표는 어느 저장소에도 올리지 않는다.

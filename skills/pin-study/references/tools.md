# 도구 (저장소 shingum08/CanAG)

## 클라우드 작업 공간 (Node 20+, Python + OpenCV, scikit-image, rembg, vtracer)
| 하는 일 | 명령 |
|---|---|
| 포스터 전체 비교(색 계열 면적, 빨강 덩어리 수, 12칸 나란히) | `python3 scripts/street/postercmp.py 원본.jpg 내것.png --out workspace/.../cmp --grid 3x4 [--box x0,y0,x1,y1]` |
| 마른 붓 자국·물감 튄 점·바코드·낡은 긁힘 층 | `python3 scripts/street/brushfx.py spec.json outdir` (spec: `{size, layers:{이름:[{pts,w,color,dry,seed,taper,sharp,kind}]}}`, kind는 stroke/flecks/barcode/crackle. crackle·flecks는 rect로 영역 제한. stroke 옵션: solid, outline, ow, odx/ody, hl, bristles) |
| 붓 글자 제목(새 디자인용, 손으로 정의한 획) | `python3 scripts/street/brushtitle.py --text ... --width ... [--weight --gap --jitter --sy --shapes --labels --glyph --innerline --ring --depth --outer --hilite --flat]` |
| 새 단어 제목 밑그림(FLUX 글자 모양 → 글자 떼기 → 핀 규칙 칠) | `python3 scripts/street/shapetitle.py FLUX그림.png "VERY GOOD" workspace/.../verygood [--map --styles cream,orange --gap .22 --bg]` → `-under.png`(1344×640, 학교 PC `workspace\comfy\letters\`로 보내 덧칠), `-debug.png`(나눈 결과). 칠 색은 `workspace/street/gz-style.json` |
| 원본 글자 맵핑(따라 그리기용) | `python3 scripts/street/mappedtitle.py --masks workspace/.../masks.npz --spec spec.json --out title.png --report angles.json` (spec 열쇠는 letter-checklist.md 맵핑 절) |
| 글자별 비교 | `python3 scripts/street/lettercmp.py ...` |
| 사진 → 크레파스 그림(디테일은 사진 결 유지) | `python3 scripts/street/crayon.py ... --real .45` |
| 사진 → 잡지 표지 그림(면 납작·지역 대비·S곡선·어두운 윤곽선) | `python3 scripts/street/editorial.py in.png out.png [--clarity --paint --ink --sat]` |
| CC0 붓 자국·종이 겹치기(지킬 곳은 약하게) | `python3 scripts/street/texturize.py in.png out.png [--protect mask.png --paper --stamps --seed]` |
| 덧그린 그림에서 제목·얼굴·손은 원래 그림으로 | `python3 scripts/street/protect_blend.py ...` |
| 블라인드 테스트 판(섞어서 A~D, 정답은 workspace key.json) | `python3 scripts/street/blindsheet.py ...` |
| 따라 그리기 렌더 | 핀1 `node scripts/street/replica.mjs`, 핀2 `node scripts/street/replica2.mjs`(맵핑 제목 → 인물·배경·붓 층·질감까지 한 번에, 약 35초) |
| 새 디자인 렌더 | `node scripts/street/concepts.mjs`(핀1 규칙 새 주제 5장 예시) |
| QA | `node scripts/qa/check.mjs` |
| 시안 창고 | `data/drafts/drafts.json` → `node scripts/drafts/site.mjs` → artifact publish(slug 9854fca1-e838-4b57-a253-c04547af940e) |
| 재료 | `workspace/assets/grunge_brushes`(OpenGameArt CC0 붓 자국 스캔), `workspace/assets/paper`(ambientCG Paper005, CC0) |
| 사진 | Pixabay/Pexels. 열쇠는 `keys.json`(git 제외, 권한 600). 절대 커밋하거나 출력하지 않는다. 출처는 `data/street/credits.json`, 로고·글자는 지운다 |

### 확인 요령
- 원본과 내 것은 같은 자리를 잘라 2~3배로 나란히 놓는다. 위나 왼쪽이 원본이다.
- 운영자가 보낸 작은 캡처가 어디인지 모르면, 보낸 그림 위에서 크기를 바꿔 가며 찾는다(`cv2.matchTemplate`, 크기 0.5~2배).
- 글자 조각이 어느 글자 것인지는 원본 흑백 위에 조각마다 색을 겹쳐 본다.

## 학교 PC (Windows, RTX 4070 12GB, D:\ComfyUI 포터블판, 포트 8188)
- 켜기: 바탕화면 "CanAG ComfyUI 켜기"
- 처음 설치: `powershell -ExecutionPolicy Bypass -File tools\comfy\setup-d.ps1`
- 핀 학습 도구 한 번에: `cd C:\Users\shing\Documents\CanAG; git pull; powershell -ExecutionPolicy Bypass -File tools\comfy\setup-tools.ps1`
  - SAM2 노드(kijai, Apache-2.0): 원본 요소 자동 나누기
  - IP-Adapter 노드(cubiq, GPL-3.0) + 모델(h94, Apache-2.0): 참고 질감 반영(따라 그리기 학습에서만)
  - 이미 있음: SDXL base, xinsir ControlNet union promax
- 글 → 그림: `node tools/comfy/txt2img.mjs --tag <data/comfy/prompts.json 키> [--cn 윤곽선.png --cntype --cnw 0.7 --cnend 0.85] [--ref 참고.png --ipw --iptype] --seeds 1,2,3,4`
  - 구도는 글만으로 안 따라온다. 원본 인물 윤곽선(제목·글씨 지움)을 `--cn`으로 넣는다(학습용).
- 제목 글자 모양(FLUX.1 schnell, 장당 약 6초): `node tools/comfy/letters.mjs --flux --shapes [--prompt shapes2] --word "VERY GOOD,KNOCK OUT" --seeds 1,2,3,4,5,6,7,8` → `out\letters\<단어>-shape-s<시드>.png`
- 제목 덧칠: `node tools/comfy/letters.mjs --flux --img workspace/comfy/letters/<단어>-under.png --word "VERY GOOD" --prompt paint --denoise 0.7 --seeds 1,2 --name <단어>-d7`
- 주문 글(프롬프트)은 `data/comfy/letters.json`의 flux.shapes·shapes2·paint. 원본 분석 결과는 여기에 넣는다.
- 덧그리기: `node tools/comfy/refine.mjs --in 그림.png --denoise 0.25,0.35,0.45 [--tile 0.8 --style 참고.png --ipw 0.8] --tag ...`(ControlNet tile)
- 이미지로 풀기는 반드시 조각(VAEDecodeTiled)으로 한다. 통째로 풀면 12GB에서 10분 넘게 멈춘다.
- 결과는 `workspace\comfy\gen`(또는 out)에 생긴다 → 클라우드로 옮겨 합성한다. 파일을 PC로 보낼 때는 `workspace\comfy` 폴더(쓰기 가능)를 쓴다.
- 라이선스는 모두 `sources/sources.json` tools에 있다.

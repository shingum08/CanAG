# 도구 (저장소 shingum08/CanAG)

## 클라우드 작업 공간 (Node 20+, Python + OpenCV)
| 하는 일 | 명령 |
|---|---|
| 포스터 전체 비교(색 계열 면적, 빨강 덩어리 수, 12칸 나란히) | `python3 scripts/street/postercmp.py 원본.jpg 내것.png --out workspace/.../cmp --grid 3x4 [--box x0,y0,x1,y1]` |
| 마른 붓 자국·물감 튄 점·바코드·낡은 긁힘 층 | `python3 scripts/street/brushfx.py spec.json outdir` (spec: `{size, layers:{이름:[{pts,w,color,dry,seed,taper,sharp,kind}]}}`, kind는 stroke/flecks/barcode/crackle, crackle·flecks는 rect로 영역 제한) |
| 붓 글자 제목 | `python3 scripts/street/brushtitle.py --text ... --width ... [--weight --gap --jitter --sy --shapes --labels]` |
| 글자별 비교 | `python3 scripts/street/lettercmp.py ...` |
| 사진 → 크레파스 그림(디테일은 사진 결 유지) | `python3 scripts/street/crayon.py ... --real .45` |
| 따라 그리기 렌더(예시) | `node scripts/street/replica.mjs` (build3 안에서 붓 자국 spec → brushfx 층) |
| QA | `scripts/qa/check.mjs` |
| 시안 창고 | `data/drafts/drafts.json` → `node scripts/drafts/site.mjs` → artifact publish |
| 재료 | `workspace/assets/grunge_brushes`(CC0 붓 자국 스캔), `workspace/assets/paper`(ambientCG Paper005, CC0), `pip install vtracer`(MIT) |

## 학교 PC (Windows, RTX 4070, D:\ComfyUI 포터블판)
- 켜기: 바탕화면 "CanAG ComfyUI 켜기"
- 처음 설치: `powershell -ExecutionPolicy Bypass -File tools\comfy\setup-d.ps1`
- 핀 학습 도구 한 번에: `cd C:\Users\shing\Documents\CanAG; git pull; powershell -ExecutionPolicy Bypass -File tools\comfy\setup-tools.ps1`
  - SAM2 노드(kijai, Apache-2.0): 원본 요소 자동 나누기
  - IP-Adapter 노드(cubiq, GPL-3.0) + 모델(h94, Apache-2.0): 참고 질감 반영(따라 그리기 학습에서만)
  - 이미 있음: SDXL base, xinsir ControlNet union promax(tile 모드로 코드 포스터의 질감 통일)
- 생성: `node tools/comfy/run.mjs ...` (결과는 workspace\comfy\out → 클라우드로 옮겨 합성)
- 라이선스는 모두 `sources/sources.json` tools에 있다.

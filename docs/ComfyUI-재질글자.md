# ComfyUI 재질 글자 (학교 PC)

눈·얼음·털·뜨개·풍선·크롬처럼 **사진 같은 재질로 만든 한글 제목**을 학교 PC 그래픽카드(RTX 4070 12GB)로 만든다.
돈 드는 API는 쓰지 않는다. ComfyUI가 내 PC에서만 돈다.

## 어떻게 만드나
1. `tools/comfy/masks.mjs`: 주제의 한글 제목을 글꼴 윤곽으로 그려 **검은 바탕 흰 글자** 그림(마스크)을 만든다. 단어는 자르지 않는다.
   - 부푼 재질(눈·털·풍선 등)은 가장자리를 흐린 마스크를 쓴다. ControlNet의 depth(깊이) 방식이라 글자가 볼록하게 솟는다.
   - 네온 유리관은 날카로운 마스크를 쓴다. canny(선) 방식이다.
2. `tools/comfy/workflow.mjs`: SDXL base 1.0과 xinsir ControlNet union promax로 그림을 만든다. 글자 모양은 마스크가 잡고, 재질과 빛은 프롬프트가 정한다.
3. `tools/comfy/run.mjs`: ComfyUI(127.0.0.1:8188)에 주문하고, 결과를 `workspace/comfy/out/`에 받는다. 이 폴더는 git에 올리지 않는다.
4. 주제에 맞는 재질은 `data/comfy/materials.json`의 `themes`에 정해 둔다(컨셉 먼저). 예: 크리스마스는 눈·뜨개, 반려동물은 털, 와인은 벨벳.

## D 드라이브 설치 (12/14 운영자 요청)
C 드라이브 대신 D 드라이브에 포터블판을 둔다. CanAG 폴더의 PowerShell에서 실행한다.
```
git pull
powershell -ExecutionPolicy Bypass -File tools\comfy\setup-d.ps1
```
- `D:\ComfyUI\ComfyUI_windows_portable`에 설치한다.
- 데스크톱 앱 폴더에 있던 모델 두 개를 D로 옮긴다.
- ComfyUI-Manager를 켠다.
- 글자 지우기 도구(inpaint 노드 + LaMa)를 설치한다.
- 바탕화면에 "CanAG ComfyUI 켜기" 바로가기를 만든다.
- 여러 번 돌려도 된다. 이미 된 단계는 건너뛴다.

## 처음 한 번 (데스크톱 앱, 예전 방식)
1. ComfyUI를 설치한다(데스크톱 앱 권장).
2. 받은 모델 두 개를 옮긴다.
   - `sd_xl_base_1.0.safetensors` → `ComfyUI\models\checkpoints\`
   - `diffusion_pytorch_model_promax.safetensors` → 이름을 `xinsir-union-promax.safetensors`로 바꿔서 `ComfyUI\models\controlnet\`
   - 이름을 바꾸지 않았다면 실행 전에 `set COMFY_CN=diffusion_pytorch_model_promax.safetensors`
3. ComfyUI를 켠 채로, CanAG 폴더에서 다음을 실행한다.
   ```
   git pull
   npm install
   node tools/comfy/run.mjs --check
   ```
   연결 상태, 그래픽카드, 모델 두 개 확인 결과가 나온다.

## 돌리기
```
node tools/comfy/run.mjs --themes christmas,pets,wine --seeds 2
```
- 재질 하나에 시드(같은 조건으로 다른 결과를 뽑는 번호) 2개씩 만든다. 4070에서 한 장에 몇 초 걸리는지는 첫 실행에서 잰다(확인 필요).
- `--themes`를 빼면 `materials.json`에 적힌 주제를 전부 만든다(약 70장 × 시드 수).

## 포스터로 만들기
```
node tools/comfy/poster.mjs
```
재질 글자 그림을 판 전체에 깔고, 영문 이름·소제목·날짜·장소를 얹어 1080×1350 포스터로 만든다. 글자 색은 그 자리 그림의 밝기를 재서 고른다. 밝은 파랑·빨강 위나 어중간한 밝기 위에서는 흰 글자에 어두운 띠를 깐다. 자동 검수까지 돌린다. 결과는 `workspace/comfy/posters/`.

## 1차 결과 (12/14, RTX 4070)
- 크리스마스(눈·뜨개), 반려동물(털), 와인(벨벳) 8장. **한글 8장 모두 읽힘**. 털·뜨개·눈은 재질이 잘 나왔다.
- 와인 벨벳은 나무껍질·돌처럼 나왔다. 획이 가는 명조(송명)를 썼고, 색을 지정하지 않아서다. 그래서 굵은 둥근 글꼴(주아)로 바꾸고, 주제 색(버건디)을 프롬프트에 넣었다(`colors`).
- 두 줄 제목에서 짧은 줄이 너무 작았다. 짧은 줄은 최대 1.25배까지 키운다.

## 라이선스 (sources/sources.json → tools)
- SDXL base 1.0: CreativeML Open RAIL++-M. 만든 결과물에 대해 모델 쪽은 권리를 주장하지 않는다. 결과물 책임은 쓰는 사람에게 있다. 첨부 A의 사용 제한은 지켜야 한다(2026-12-14 원문 확인).
- xinsir/controlnet-union-sdxl-1.0: Apache-2.0. 공개 모델이고 받기 전 승인 절차가 없다(2026-12-14 확인).
- ComfyUI: GPL-3.0. 설치해서 로컬 API로 부르기만 하고, 코드를 저장소에 넣지 않는다.

## 아직 확인 못 한 것
- 워크플로가 실제로 도는지: 클라우드 작업 공간에는 그래픽카드가 없어서 학교 PC 첫 실행에서 확인한다. 노드 이름과 입력 이름은 ComfyUI 원본 코드(2026-12-13 커밋)로 맞췄다.
- 글자가 또렷하게 읽히는 ControlNet 세기(strength 0.9, end 0.85는 처음 값): 첫 결과를 보고 조절한다.

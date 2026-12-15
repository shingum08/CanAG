# CanAG: 핀 학습에 필요한 도구를 한 번에 설치 (D 드라이브 ComfyUI 포터블판에)
# 실행(PowerShell, CanAG 폴더에서):
#   git pull; powershell -ExecutionPolicy Bypass -File tools\comfy\setup-tools.ps1
# 여러 번 돌려도 된다. 이미 된 단계는 건너뛴다. 먼저 setup-d.ps1 로 ComfyUI 포터블판이 깔려 있어야 한다.
#
# 설치하는 것 (라이선스는 sources/sources.json tools)
#  1. ComfyUI-segment-anything-2 (kijai, Apache-2.0): 원본 요소(글자·붓 자국·인물) 자동 나누기. SAM2 모델은 처음 쓸 때 자동으로 받음(models\sam2)
#  2. ComfyUI_IPAdapter_plus (cubiq, GPL-3.0) + IP-Adapter SDXL 모델(h94, Apache-2.0) + CLIP 이미지 인코더: 참고 그림의 질감 반영(따라 그리기 학습에서만)
#  3. CC0 붓 자국·물감 튄 자국 스캔(OpenGameArt Dino0040): workspace\assets\grunge_brushes
#  4. CC0 종이 질감(ambientCG Paper005 2K): workspace\assets\paper
# 합계 약 3.5GB 내려받음(대부분 CLIP 인코더 2.5GB)

param([string]$Root = 'D:\ComfyUI')
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
function Step($m) { Write-Host "`n== $m" -ForegroundColor Cyan }
function Ok($m) { Write-Host "  ✓ $m" -ForegroundColor Green }
function Warn($m) { Write-Host "  ! $m" -ForegroundColor Yellow }
function Get-File($url, $out, $label) {
  if (Test-Path $out) { Ok "이미 있음: $label"; return }
  Write-Host "  받는 중: $label ..."
  $tmp = "$out.part"
  try {
    if (Get-Command curl.exe -ErrorAction SilentlyContinue) { & curl.exe -L --fail -s -o $tmp $url; if ($LASTEXITCODE -ne 0) { throw "curl $LASTEXITCODE" } }
    else { Invoke-WebRequest $url -OutFile $tmp }
    Move-Item $tmp $out -Force; Ok "받음: $label ($([math]::Round((Get-Item $out).Length/1MB))MB)"
  } catch { if (Test-Path $tmp) { Remove-Item $tmp -Force }; Warn "못 받았습니다: $label  주소: $url  ($_)" }
}

$Portable = Join-Path $Root 'ComfyUI_windows_portable'
$Comfy = Join-Path $Portable 'ComfyUI'
$Py = Join-Path $Portable 'python_embeded\python.exe'
$Repo = Resolve-Path (Join-Path $PSScriptRoot '..\..')
if (-not (Test-Path $Py)) { Warn "ComfyUI 포터블판이 없습니다($Portable). 먼저: powershell -ExecutionPolicy Bypass -File tools\comfy\setup-d.ps1"; exit 1 }
if (-not (Get-Command git -ErrorAction SilentlyContinue)) { Warn 'git이 없습니다. https://git-scm.com 에서 설치한 뒤 다시 실행해 주세요.'; exit 1 }

Step '1. SAM2 노드 (원본 요소 자동 나누기)'
$n1 = Join-Path $Comfy 'custom_nodes\ComfyUI-segment-anything-2'
if (Test-Path $n1) { Ok '이미 있음'; git -C $n1 pull -q } else { git clone -q https://github.com/kijai/ComfyUI-segment-anything-2.git $n1; Ok '설치됨' }
New-Item -ItemType Directory -Force (Join-Path $Comfy 'models\sam2') | Out-Null
Ok 'SAM2 모델은 처음 쓸 때 자동으로 models\sam2 에 받아집니다'

Step '2. IP-Adapter 노드 + 모델 (참고 질감 반영)'
$n2 = Join-Path $Comfy 'custom_nodes\ComfyUI_IPAdapter_plus'
if (Test-Path $n2) { Ok '이미 있음'; git -C $n2 pull -q } else { git clone -q https://github.com/cubiq/ComfyUI_IPAdapter_plus.git $n2; Ok '설치됨' }
$ipa = Join-Path $Comfy 'models\ipadapter'; New-Item -ItemType Directory -Force $ipa | Out-Null
$cv = Join-Path $Comfy 'models\clip_vision'; New-Item -ItemType Directory -Force $cv | Out-Null
Get-File 'https://huggingface.co/h94/IP-Adapter/resolve/main/sdxl_models/ip-adapter-plus_sdxl_vit-h.safetensors' (Join-Path $ipa 'ip-adapter-plus_sdxl_vit-h.safetensors') 'ip-adapter-plus_sdxl_vit-h (약 850MB)'
Get-File 'https://huggingface.co/h94/IP-Adapter/resolve/main/models/image_encoder/model.safetensors' (Join-Path $cv 'CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors') 'CLIP-ViT-H-14 이미지 인코더 (약 2.5GB)'

Step '3. CC0 붓 자국·물감 튄 자국 스캔'
$assets = Join-Path $Repo 'workspace\assets'; New-Item -ItemType Directory -Force $assets | Out-Null
$gz = Join-Path $assets 'grunge_brushes.zip'
Get-File 'https://opengameart.org/sites/default/files/grunge_brushes.zip' $gz 'grunge_brushes.zip (약 35MB)'
if ((Test-Path $gz) -and -not (Test-Path (Join-Path $assets 'grunge_brushes'))) { Expand-Archive $gz -DestinationPath $assets -Force; Ok '풀었음: workspace\assets\grunge_brushes' }

Step '4. CC0 종이 질감 (ambientCG Paper005)'
$pz = Join-Path $assets 'Paper005_2K-JPG.zip'
Get-File 'https://ambientcg.com/get?file=Paper005_2K-JPG.zip' $pz 'Paper005 2K'
if ((Test-Path $pz) -and -not (Test-Path (Join-Path $assets 'paper'))) { Expand-Archive $pz -DestinationPath (Join-Path $assets 'paper') -Force; Ok '풀었음: workspace\assets\paper' }

Step '확인'
foreach ($f in @('custom_nodes\ComfyUI-segment-anything-2', 'custom_nodes\ComfyUI_IPAdapter_plus', 'models\ipadapter\ip-adapter-plus_sdxl_vit-h.safetensors', 'models\clip_vision\CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors')) {
  if (Test-Path (Join-Path $Comfy $f)) { Ok $f } else { Warn "없음: $f" }
}
Write-Host "`n끝. 켜져 있던 ComfyUI는 껐다가 바탕화면 'CanAG ComfyUI 켜기'로 다시 켜 주세요(새 노드는 다시 켜야 보입니다)." -ForegroundColor Cyan

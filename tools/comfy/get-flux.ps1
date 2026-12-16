# CanAG: FLUX.1 [schnell] FP8(ComfyUI용 한 파일, 약 17.2GB)을 D 드라이브 ComfyUI에 받기
# 실행(PowerShell, CanAG 폴더에서):
#   git pull; powershell -ExecutionPolicy Bypass -File tools\comfy\get-flux.ps1
# - 받는 곳: D:\ComfyUI\ComfyUI_windows_portable\ComfyUI\models\checkpoints\flux1-schnell-fp8.safetensors
# - 끊겨도 다시 실행하면 이어 받는다(.part 파일). 다 받으면 ComfyUI를 껐다 켜야 목록에 보인다.
# - 라이선스: Apache-2.0 (상업 사용 가능). sources/sources.json tools 의 flux1-schnell. FLUX.1 [dev]는 비상업이라 받지 않는다.
param([string]$Root = 'D:\ComfyUI')
$ErrorActionPreference = 'Stop'
$url = 'https://huggingface.co/Comfy-Org/flux1-schnell/resolve/main/flux1-schnell-fp8.safetensors'
$dir = Join-Path $Root 'ComfyUI_windows_portable\ComfyUI\models\checkpoints'
if (-not (Test-Path $dir)) { Write-Host "✗ $dir 폴더가 없습니다. ComfyUI 포터블판 위치를 확인해 주세요." -ForegroundColor Red; exit 1 }
$out = Join-Path $dir 'flux1-schnell-fp8.safetensors'; $tmp = "$out.part"
if (Test-Path $out) { Write-Host "✓ 이미 있습니다: $out ($([math]::Round((Get-Item $out).Length/1GB,1))GB)" -ForegroundColor Green; exit 0 }
$drive = (Get-Item $dir).PSDrive; $freeGB = [math]::Round($drive.Free / 1GB, 1); $have = if (Test-Path $tmp) { (Get-Item $tmp).Length / 1GB } else { 0 }
Write-Host "D 드라이브 남은 공간: ${freeGB}GB (필요: 약 $([math]::Round(17.5 - $have,1))GB)"
if ($drive.Free / 1GB -lt (18 - $have)) { Write-Host '✗ 공간이 모자랍니다. 18GB 이상 비운 뒤 다시 실행해 주세요.' -ForegroundColor Red; exit 1 }
$need = 17000000000  # 17.2GB(10진수, 1GB=10억 바이트). PowerShell의 1GB는 1024^3이라 16.0GB로 보인다(12/16 이 차이로 '덜 받음'이라고 잘못 멈춤)
if ((Test-Path $tmp) -and (Get-Item $tmp).Length -ge $need) { Move-Item $tmp $out -Force; Write-Host "✓ 이미 다 받아져 있었습니다: $out ($([math]::Round((Get-Item $out).Length/1e9,1))GB). ComfyUI를 껐다 다시 켜 주세요." -ForegroundColor Green; exit 0 }
Write-Host '받는 중... (약 17.2GB, 인터넷 속도에 따라 10분~1시간. 끊기면 다시 실행하면 이어 받음)' -ForegroundColor Cyan
& curl.exe -L --fail -C - --retry 5 --retry-delay 5 -# -o $tmp $url
if ($LASTEXITCODE -ne 0) { Write-Host "✗ 받기가 멈췄습니다(curl $LASTEXITCODE). 같은 명령을 다시 실행하면 이어 받습니다." -ForegroundColor Yellow; exit 1 }
$len = (Get-Item $tmp).Length; $gb = $len / 1e9
if ($len -lt $need) { Write-Host "✗ 파일이 덜 받아졌습니다($([math]::Round($gb,1))GB). 다시 실행해 주세요." -ForegroundColor Yellow; exit 1 }
Move-Item $tmp $out -Force
Write-Host "✓ 받음: $out ($([math]::Round($gb,1))GB). ComfyUI를 껐다 다시 켜 주세요." -ForegroundColor Green

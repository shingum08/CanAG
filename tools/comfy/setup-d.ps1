# CanAG: D 드라이브에 ComfyUI(포터블판)를 설치하고, 모델·추가 기능을 준비한다.
# 실행(PowerShell):  powershell -ExecutionPolicy Bypass -File tools\comfy\setup-d.ps1
# 여러 번 돌려도 된다. 이미 된 단계는 건너뛴다.
#
# 하는 일
#  1. D:\ComfyUI\ComfyUI_windows_portable 이 없으면 NVIDIA 포터블판을 받아 푼다
#  2. 데스크톱 앱 폴더(AppData\Local\Comfy-Desktop\ComfyUI-Shared\models)의 모델을 D:로 옮긴다
#  3. ComfyUI-Manager(추가 기능 관리, GPL-3.0)를 켠다
#  4. comfyui-inpaint-nodes(Acly, GPL-3.0) + LaMa 모델(big-lama.pt, LaMa는 Apache-2.0): 원본 글자 지우기
#  5. 바탕화면에 "CanAG ComfyUI 켜기" 바로가기를 만든다(D:\ComfyUI\run_canag.bat)

param([string]$Root = 'D:\ComfyUI')
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # 내려받기 속도 (진행 막대가 느리게 만든다)
function Step($m) { Write-Host "`n== $m" -ForegroundColor Cyan }
function Ok($m) { Write-Host "  ✓ $m" -ForegroundColor Green }
function Warn($m) { Write-Host "  ! $m" -ForegroundColor Yellow }

$Portable = Join-Path $Root 'ComfyUI_windows_portable'
$Comfy = Join-Path $Portable 'ComfyUI'
$Py = Join-Path $Portable 'python_embeded\python.exe'
New-Item -ItemType Directory -Force $Root | Out-Null

# 1) 포터블판 받기·풀기
Step '1. ComfyUI 포터블판 (D 드라이브)'
if (Test-Path $Py) { Ok "이미 있음: $Portable" } else {
  $z = Join-Path $Root 'ComfyUI_windows_portable_nvidia.7z'
  if (-not (Test-Path $z)) {
    Write-Host '  내려받는 중(수 GB, 몇 분 걸림)...'
    Invoke-WebRequest 'https://github.com/Comfy-Org/ComfyUI/releases/latest/download/ComfyUI_windows_portable_nvidia.7z' -OutFile $z
  }
  $sz = @("$env:ProgramFiles\7-Zip\7z.exe", "${env:ProgramFiles(x86)}\7-Zip\7z.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
  Write-Host '  압축 푸는 중...'
  if ($sz) { & $sz x $z "-o$Root" -y | Out-Null } else { tar -xf $z -C $Root }
  if (-not (Test-Path $Py)) {
    Warn "자동으로 풀지 못했습니다. 탐색기에서 $z 를 오른쪽 클릭 → '모두 압축 풀기'로 $Root 에 푼 뒤 이 스크립트를 다시 실행해 주세요."
    exit 1
  }
  Ok "설치됨: $Portable"
}

# 2) 모델 옮기기 (데스크톱 앱 폴더 → D:)
Step '2. 모델 옮기기'
$Old = Join-Path $env:LOCALAPPDATA 'Comfy-Desktop\ComfyUI-Shared\models'
foreach ($sub in 'checkpoints', 'controlnet') {
  $dst = Join-Path $Comfy "models\$sub"; New-Item -ItemType Directory -Force $dst | Out-Null
  $src = Join-Path $Old $sub
  if (Test-Path $src) {
    Get-ChildItem $src -Filter *.safetensors | ForEach-Object {
      $to = Join-Path $dst $_.Name
      if (Test-Path $to) { Ok "이미 있음: $to" } else { Write-Host "  옮기는 중: $($_.Name) ($([math]::Round($_.Length/1GB,1))GB)"; Move-Item $_.FullName $to; Ok "옮김: $to" }
    }
  }
}
foreach ($f in @(@('checkpoints', 'sd_xl_base_1.0.safetensors'), @('controlnet', 'xinsir-union-promax.safetensors'))) {
  if (Test-Path (Join-Path $Comfy "models\$($f[0])\$($f[1])")) { Ok "$($f[1])" } else { Warn "$($f[1]) 이 $Comfy\models\$($f[0]) 에 없습니다" }
}

# 3) ComfyUI-Manager 켜기
Step '3. ComfyUI-Manager'
& $Py -s -m pip install -q -r (Join-Path $Comfy 'manager_requirements.txt')
Ok 'Manager 설치됨(켜기는 run_canag.bat의 --enable-manager)'

# 4) 원본 글자 지우기: inpaint 노드 + LaMa
Step '4. 글자 지우기 도구 (inpaint 노드 + LaMa)'
$nodes = Join-Path $Comfy 'custom_nodes\comfyui-inpaint-nodes'
if (Test-Path $nodes) { Ok '이미 있음: comfyui-inpaint-nodes' } else { git clone -q https://github.com/Acly/comfyui-inpaint-nodes.git $nodes; Ok '설치됨: comfyui-inpaint-nodes' }
& $Py -s -m pip install -q opencv-python
$inp = Join-Path $Comfy 'models\inpaint'; New-Item -ItemType Directory -Force $inp | Out-Null
$lama = Join-Path $inp 'big-lama.pt'
if (Test-Path $lama) { Ok '이미 있음: big-lama.pt' } else { Write-Host '  LaMa 모델 받는 중(약 200MB)...'; Invoke-WebRequest 'https://github.com/Sanster/models/releases/download/add_big_lama/big-lama.pt' -OutFile $lama; Ok '받음: big-lama.pt' }

# 5) 켜기 파일 + 바탕화면 바로가기
Step '5. 켜기 파일'
$bat = Join-Path $Root 'run_canag.bat'
@"
@echo off
cd /d "$Portable"
.\python_embeded\python.exe -s ComfyUI\main.py --windows-standalone-build --enable-manager
pause
"@ | Set-Content -Encoding ascii $bat
$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'CanAG ComfyUI 켜기.lnk'
$sh = (New-Object -ComObject WScript.Shell).CreateShortcut($lnk); $sh.TargetPath = $bat; $sh.WorkingDirectory = $Portable; $sh.Save()
Ok "켜기: 바탕화면 'CanAG ComfyUI 켜기' (또는 $bat)"

Write-Host "`n끝. 데스크톱 앱 ComfyUI는 꺼 주세요(두 개가 같이 켜지면 헷갈립니다)." -ForegroundColor Cyan
Write-Host "바탕화면 'CanAG ComfyUI 켜기'로 켠 뒤:  node tools/comfy/run.mjs --check" -ForegroundColor Cyan

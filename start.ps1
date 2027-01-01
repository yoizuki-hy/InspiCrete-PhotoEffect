# InspiCrete PhotoEffect — one-click launcher (Windows PowerShell)
param(
  [int]$Port = 8787,
  [switch]$NoBrowser
)
$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

$baseUrl = "http://127.0.0.1:$Port"

function Test-PhotoEffect {
  try {
    $health = Invoke-RestMethod -Uri "$baseUrl/api/health" -TimeoutSec 2 -ErrorAction Stop
    return [bool]($health.ok -and $health.software -like "InspiCrete PhotoEffect*")
  } catch {
    return $false
  }
}

# Clicking the shortcut again while the studio is already running simply opens it.
if (Test-PhotoEffect) {
  Write-Host "InspiCrete PhotoEffect 已在 $baseUrl 运行。" -ForegroundColor Green
  if (-not $NoBrowser) { Start-Process -FilePath $baseUrl }
  exit 0
}

$projectVenv = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
$parentVenv = Join-Path (Split-Path -Parent $PSScriptRoot) ".venv\Scripts\python.exe"
$venvPython = $null

if ($env:INSPICRETE_PYTHON -and (Test-Path -LiteralPath $env:INSPICRETE_PYTHON)) {
  # Use a pre-provisioned Python environment (useful for offline or managed setups).
  $venvPython = $env:INSPICRETE_PYTHON
}
elseif (Test-Path -LiteralPath $projectVenv) {
  $venvPython = $projectVenv
}
elseif (Test-Path -LiteralPath $parentVenv) {
  # Reuse a virtualenv already provisioned in the parent workspace, if present.
  $venvPython = $parentVenv
}
else {
  Write-Host "首次启动：创建虚拟环境..." -ForegroundColor Cyan
  $pyLauncher = Get-Command "py" -ErrorAction SilentlyContinue
  $python = Get-Command "python" -ErrorAction SilentlyContinue
  if ($pyLauncher) { & py -3 -m venv .venv }
  elseif ($python) { & python -m venv .venv }
  else {
    Write-Host "未找到 Python 3.10+。请先安装 Python，再重新运行本脚本。" -ForegroundColor Red
    exit 1
  }
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path -LiteralPath $projectVenv)) {
    Write-Host "创建虚拟环境失败。请确认 Python 版本不低于 3.10。" -ForegroundColor Red
    exit 1
  }
  $venvPython = $projectVenv
  & $venvPython -m pip install --upgrade pip -q
  & $venvPython -m pip install -r requirements.txt -q
  if ($LASTEXITCODE -ne 0) { Write-Host "依赖安装失败。" -ForegroundColor Red; exit 1 }
}

if (-not (Test-Path (Join-Path $PSScriptRoot "models\u2net_human_seg.onnx")) -or
    -not (Test-Path (Join-Path $PSScriptRoot "models\u2netp.onnx"))) {
  Write-Host "首次启动：下载 AI 蒙版模型（约 172MB，请保持网络畅通）..." -ForegroundColor Cyan
  & $venvPython download_models.py
}

$argsList = @("server.py", "--port", "$Port")
if ($NoBrowser) { $argsList += "--no-browser" }
Write-Host "正在启动 InspiCrete PhotoEffect v27.0101 -Alvin ..." -ForegroundColor Cyan
& $venvPython @argsList

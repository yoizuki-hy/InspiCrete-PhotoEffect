# Create (or refresh) the "InspiCrete PhotoEffect" shortcut on the current
# user's Desktop. Re-run it any time the project folder is moved.
param(
  [string]$Name = "InspiCrete PhotoEffect"
)
$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$desktop = [Environment]::GetFolderPath("Desktop")
if (-not $desktop -or -not (Test-Path -LiteralPath $desktop)) {
  Write-Host "未找到当前用户的桌面目录。" -ForegroundColor Red
  exit 1
}

$target = Join-Path $projectRoot "start.bat"
$icon = Join-Path $projectRoot "static\icon.ico"
if (-not (Test-Path -LiteralPath $target)) {
  Write-Host "找不到启动脚本：$target" -ForegroundColor Red
  exit 1
}

$lnkPath = Join-Path $desktop "$Name.lnk"
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($lnkPath)
$shortcut.TargetPath = $target
$shortcut.WorkingDirectory = $projectRoot
$shortcut.Arguments = ""
$shortcut.WindowStyle = 7  # minimized console; the browser opens automatically
$shortcut.Description = "InspiCrete PhotoEffect v27.0101 -Alvin 一键启动"
if (Test-Path -LiteralPath $icon) {
  $shortcut.IconLocation = "$icon,0"
}
$shortcut.Save()

Write-Host "已创建桌面快捷方式：" -NoNewline
Write-Host $lnkPath -ForegroundColor Green
Write-Host "目标：$target"
Write-Host "提示：若服务已在运行，再次点击快捷方式只会打开浏览器。"

# Create Desktop Shortcuts for ModelFlow
$desktop = [Environment]::GetFolderPath("Desktop")
$projectDir = (Get-Item -Path "$PSScriptRoot\..").FullName
$startBat = Join-Path $projectDir "start.bat"
$stopBat = Join-Path $projectDir "stop.bat"

$wshell = New-Object -ComObject WScript.Shell

# 1. Start Shortcut
$shortcut = $wshell.CreateShortcut("$desktop\ModelFlow.lnk")
$shortcut.TargetPath = "$env:SystemRoot\System32\cmd.exe"
$shortcut.Arguments = "/c `"`"$startBat`"`""
$shortcut.WorkingDirectory = $projectDir
$shortcut.Description = "Launch ModelFlow AI Model Routing Platform"
$shortcut.IconLocation = "$env:SystemRoot\System32\shell32.dll,220" # Blue globe icon
$shortcut.Save()

# 2. Stop Shortcut
$stopShortcut = $wshell.CreateShortcut("$desktop\Stop ModelFlow.lnk")
$stopShortcut.TargetPath = "$env:SystemRoot\System32\cmd.exe"
$stopShortcut.Arguments = "/c `"`"$stopBat`"`""
$stopShortcut.WorkingDirectory = $projectDir
$stopShortcut.Description = "Stop ModelFlow Containers and Services"
$stopShortcut.IconLocation = "$env:SystemRoot\System32\shell32.dll,27" # Red stop icon
$stopShortcut.Save()

Write-Host "[+] ModelFlow shortcuts successfully created on your Desktop:" -ForegroundColor Green
Write-Host "    - Start: $desktop\ModelFlow.lnk" -ForegroundColor Cyan
Write-Host "    - Stop:  $desktop\Stop ModelFlow.lnk" -ForegroundColor Cyan

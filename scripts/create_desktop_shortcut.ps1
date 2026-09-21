# Create Desktop Shortcut for ModelFlow
$desktop = [Environment]::GetFolderPath("Desktop")
$projectDir = (Get-Item -Path "$PSScriptRoot\..").FullName
$targetBat = Join-Path $projectDir "start.bat"

$wshell = New-Object -ComObject WScript.Shell
$shortcut = $wshell.CreateShortcut("$desktop\ModelFlow.lnk")
$shortcut.TargetPath = $targetBat
$shortcut.WorkingDirectory = $projectDir
$shortcut.Description = "Launch ModelFlow AI Model Routing Platform"
$shortcut.IconLocation = "$env:SystemRoot\System32\shell32.dll,220"
$shortcut.Save()

Write-Host "[+] ModelFlow shortcut successfully created on your Desktop:" -ForegroundColor Green
Write-Host "    $desktop\ModelFlow.lnk" -ForegroundColor Cyan

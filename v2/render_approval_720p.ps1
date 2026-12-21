# v2.1 approval clips at 720p (before any 4K): cold open ch00, ch01, ch19 (satellite close-up), ch27 (rural dash mount).
# Run from the folder that holds proj\ :  powershell -ExecutionPolicy Bypass -File v2\render_approval_720p.ps1
$ErrorActionPreference = "Stop"
$PROJ = Join-Path (Split-Path $PSScriptRoot) "proj"
$KIT  = Join-Path $env:USERPROFILE "GUStudio\kit\render.mjs"
$OUT  = "D:\ShellOff3D\ShellOff-GPS-film\v2-approval-720p"
New-Item -ItemType Directory -Force $OUT | Out-Null
Set-Location $PROJ
foreach ($n in @("00","01","19","27","25","31")) {
  $f = Join-Path $OUT "ch$n-720p-v2.2.mp4"; if (Test-Path $f) { continue }
  Write-Host "ch$n 720p start $(Get-Date -Format HH:mm)"
  node $KIT . render --q "ch=ch$n&day&lo" --audio "audio\ch$n.wav" --out $f --workers 1 --samples 4
  if ($LASTEXITCODE -ne 0) { Write-Host "ch$n FAILED"; exit 1 } }

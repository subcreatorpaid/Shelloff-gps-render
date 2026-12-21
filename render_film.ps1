# How GPS Finds Your Location - 4K chapter render, one chapter at a time (daylight look).
# Run from the unpacked folder:  powershell -ExecutionPolicy Bypass -File render_film.ps1
$ErrorActionPreference = "Stop"
$PROJ = Join-Path $PSScriptRoot "proj"
$KIT  = Join-Path $env:USERPROFILE "GUStudio\kit\render.mjs"
$OUT  = if ($env:GPS_FILM) { $env:GPS_FILM } else { "D:\ShellOff3D\ShellOff-GPS-film\v2" }
New-Item -ItemType Directory -Force $OUT | Out-Null
Set-Location $PROJ
foreach ($i in 0..32) {
  $n = "{0:D2}" -f $i; $f = Join-Path $OUT "ch$n-4K.mp4"
  if (Test-Path $f) { Write-Host "skip ch$n (done)"; continue }
  $tmp = Join-Path $OUT "ch$n-4K.part.mp4"
  Write-Host "ch$n start $(Get-Date -Format HH:mm)"
  node $KIT . render --q "ch=ch$n&day" --audio "audio\ch$n.wav" --out $tmp --workers 1 --samples 8
  if ($LASTEXITCODE -ne 0) { Write-Host "ch$n FAILED"; exit 1 }
  Move-Item -Force $tmp $f
  Add-Content (Join-Path $OUT "progress.txt") "ch$n done $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
}
Add-Content (Join-Path $OUT "progress.txt") "ALL CHAPTERS DONE"

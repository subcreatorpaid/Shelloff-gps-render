# GPS film v2.6 (25 Dec 2026): new cold open, Drone film grass everywhere, two picture fixes. Renders only the 20 changed chapters.
# 1) powershell -ExecutionPolicy Bypass -File v2\apply_v2.ps1 <unpacked proj>   2) this file   3) $env:GPS_FILM="D:\ShellOff3D\ShellOff-GPS-film\v2.6"; python join_gps.py
# The finished v2 film and its chapters are never touched. Re-runs skip finished chapters.
$ErrorActionPreference = "Stop"
$V2  = "D:\ShellOff3D\ShellOff-GPS-film\v2"; $OUT = "D:\ShellOff3D\ShellOff-GPS-film\v2.6"
$new = 0,3,4,6,8,11,12,13,16,18,19,22,23,24,25,26,27,28,30,31
New-Item -ItemType Directory -Force $OUT | Out-Null
foreach ($i in 0..32) { if ($new -contains $i) { continue }
  $f = "ch{0:D2}-4K.mp4" -f $i; if (-not (Test-Path "$OUT\$f")) { Copy-Item "$V2\$f" "$OUT\$f" } }
$env:GPS_FILM = $OUT
& (Join-Path $PSScriptRoot "render_film.ps1")

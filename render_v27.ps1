# GPS film v2.7 (25 Dec 2026): new cold open with voice, Drone film grass, new roads and cars, fixed shadows. Renders the 30 changed parts; ch07, 09, 14 are copied.
# 1) powershell -ExecutionPolicy Bypass -File v2\apply_v2.ps1 <unpacked proj>   2) this file   3) $env:GPS_FILM="D:\ShellOff3D\ShellOff-GPS-film\v2.7"; python join_gps.py
# The finished v2 film and its chapters are never touched. Re-runs skip finished chapters.
$ErrorActionPreference = "Stop"
$V2  = "D:\ShellOff3D\ShellOff-GPS-film\v2"; $OUT = "D:\ShellOff3D\ShellOff-GPS-film\v2.7"
$new = @(0..32 | Where-Object { $_ -notin 7,9,14 })
New-Item -ItemType Directory -Force $OUT | Out-Null
foreach ($i in 0..32) { if ($new -contains $i) { continue }
  $f = "ch{0:D2}-4K.mp4" -f $i; if (-not (Test-Path "$OUT\$f")) { Copy-Item "$V2\$f" "$OUT\$f" } }
$env:GPS_FILM = $OUT
& (Join-Path $PSScriptRoot "render_film.ps1")

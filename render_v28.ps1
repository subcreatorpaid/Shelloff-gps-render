# GPS film v2.8 (25 Dec 2026): scenes rebuilt to the car film standard. Renders ALL 33 parts (tone and shadows changed everywhere).
# 1) powershell -ExecutionPolicy Bypass -File v2\apply_v2.ps1 <unpacked proj>   2) this file   3) $env:GPS_FILM="D:\ShellOff3D\ShellOff-GPS-film\v2.8"; python join_gps.py
# The finished v2 film and its chapters are never touched. Re-runs skip finished chapters.
$ErrorActionPreference = "Stop"
$OUT = "D:\ShellOff3D\ShellOff-GPS-film\v2.8"
New-Item -ItemType Directory -Force $OUT | Out-Null
$env:GPS_FILM = $OUT
& (Join-Path $PSScriptRoot "render_film.ps1")

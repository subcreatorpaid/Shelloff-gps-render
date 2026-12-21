# Director's Playbook v2.1: copy the new scene/engine files over the unpacked project (keeps a .v1 backup of each file it replaces).
# Run:  powershell -ExecutionPolicy Bypass -File v2\apply_v2.ps1 <path to the unpacked proj folder>
param([Parameter(Mandatory=$true)][string]$Proj)
$src = Join-Path $PSScriptRoot "proj"
Get-ChildItem $src -Recurse -File | ForEach-Object {
  $rel = $_.FullName.Substring($src.Length + 1); $dst = Join-Path $Proj $rel
  New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null
  if ((Test-Path $dst) -and -not (Test-Path "$dst.v1")) { Copy-Item $dst "$dst.v1" }
  Copy-Item -Force $_.FullName $dst; Write-Host "v2.1 -> $rel" }

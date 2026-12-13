# Run from D:\Projects\aura:  powershell -ExecutionPolicy Bypass -File scripts\copy-assets.ps1
# Copies assets from D:\AURA-ASSETS into public\media. Never overwrites, never touches the sources.
$src = "D:\AURA-ASSETS"
$pub = Join-Path (Get-Location) "public\media"
$map = [ordered]@{
  "aura-one-hero.png"            = "images"
  "aura-one-studio.png"          = "images"
  "aura-one-design.png"          = "images"
  "aura-gt-coupe.png"            = "images"
  "aura-ev-chassis.png"          = "images"
  "aura-wordmark-white.png"      = "brand"
  "aura-one-hero-reveal.mp4"     = "video"
  "aura-ev-chassis-orbit.mp4"    = "video"
}
foreach ($name in $map.Keys) {
  $dir = Join-Path $pub $map[$name]
  New-Item -ItemType Directory -Force $dir | Out-Null
  $dest = Join-Path $dir $name
  if (Test-Path -LiteralPath $dest) { "SKIP (exists):  $name"; continue }
  $hit = Get-ChildItem -LiteralPath $src -Recurse -File -Filter $name -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($hit) { Copy-Item -LiteralPath $hit.FullName -Destination $dest; "COPIED:         $name" } else { "MISSING:        $name" }
}

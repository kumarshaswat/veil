# Windows: copy an installed Tesseract (UB-Mannheim build) into packaging\vendor\tesseract.
# Install first: choco install tesseract -y
$ErrorActionPreference = "Stop"
$src = if ($env:TESSERACT_DIR) { $env:TESSERACT_DIR } else { "C:\Program Files\Tesseract-OCR" }
$out = Join-Path $PSScriptRoot "..\vendor\tesseract"
if (Test-Path $out) { Remove-Item -Recurse -Force $out }
New-Item -ItemType Directory -Force (Join-Path $out "tessdata") | Out-Null
Copy-Item (Join-Path $src "tesseract.exe"), (Join-Path $src "*.dll") $out
Copy-Item (Join-Path $src "tessdata\eng.traineddata") (Join-Path $out "tessdata")
Copy-Item -Recurse (Join-Path $src "tessdata\configs") (Join-Path $out "tessdata")  # the "tsv" output config
& (Join-Path $out "tesseract.exe") --version

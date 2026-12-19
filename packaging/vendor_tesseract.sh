#!/usr/bin/env bash
# macOS: copy Homebrew's Tesseract and the libraries it needs into packaging/vendor/tesseract,
# rewritten to load from there, so the packaged app runs without Homebrew.
# Needs: brew install tesseract dylibbundler
set -euo pipefail
cd "$(dirname "$0")"
OUT=vendor/tesseract
rm -rf "$OUT" && mkdir -p "$OUT/tessdata" "$OUT/libs"
cp -L "$(command -v tesseract)" "$OUT/tesseract"
chmod u+w "$OUT/tesseract"
dylibbundler -of -b -x "$OUT/tesseract" -d "$OUT/libs" -p @executable_path/libs/ >/dev/null 2>&1
cp "$(brew --prefix)/share/tessdata/eng.traineddata" "$OUT/tessdata/"
cp -R "$(brew --prefix)/share/tessdata/configs" "$OUT/tessdata/"  # the "tsv" output config
codesign --force -s - "$OUT"/libs/*.dylib "$OUT/tesseract" 2>/dev/null  # Apple Silicon only runs signed code (ad-hoc is enough)
if otool -L "$OUT/tesseract" "$OUT"/libs/*.dylib | grep -q "$(brew --prefix)"; then
  echo "error: a library still points into Homebrew" >&2; exit 1
fi
"$OUT/tesseract" --version | head -1

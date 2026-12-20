#!/usr/bin/env bash
# macOS: dist/Veil.app -> dist/Veil-<version>-macos-arm64.dmg, a window with a branded background
# and an Applications shortcut to drag onto (packaging/dmg/). Needs: pip install dmgbuild
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(python3 -c 'import sys; sys.path.insert(0, "app"); from version import __version__; print(__version__)')
APP=${1:-dist/Veil.app}
OUT="dist/Veil-$VERSION-macos-arm64.dmg"
mkdir -p dist && rm -f "$OUT"
dmgbuild -s packaging/dmg/settings.py -D app="$APP" -D settings_dir="packaging/dmg/settings.py" "Veil $VERSION" "$OUT" >/dev/null
echo "$OUT"

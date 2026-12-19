#!/usr/bin/env bash
# macOS: dist/Veil.app -> dist/Veil-<version>-macos-arm64.dmg (with an Applications shortcut to drag onto).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(python3 -c 'import sys; sys.path.insert(0, "app"); from version import __version__; print(__version__)')
STAGE=$(mktemp -d)
cp -R dist/Veil.app "$STAGE/"
ln -s /Applications "$STAGE/Applications"
OUT="dist/Veil-$VERSION-macos-arm64.dmg"
rm -f "$OUT"
hdiutil create -volname "Veil $VERSION" -srcfolder "$STAGE" -fs HFS+ -format UDZO -ov "$OUT" >/dev/null
rm -rf "$STAGE"
echo "$OUT"

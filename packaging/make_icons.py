"""Regenerate app/assets/Veil.icns (macOS) and Veil.ico (Windows) from the logo drawn in app.py.

    python packaging/make_icons.py      # run on macOS (uses the built-in iconutil)
"""
import os
import subprocess
import sys
import tempfile
from pathlib import Path

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")
APP = Path(__file__).resolve().parent.parent / "app"
sys.path.insert(0, str(APP))

from PIL import Image  # noqa: E402
from PySide6.QtCore import Qt  # noqa: E402
from PySide6.QtGui import QPainter, QPixmap  # noqa: E402
from PySide6.QtWidgets import QApplication  # noqa: E402

from app import draw_mark  # noqa: E402

qt = QApplication([])


def icon(size: int, margin: float) -> QPixmap:
    """The mark centered on a transparent canvas (macOS icons leave ~10% margin)."""
    pm = QPixmap(size, size)
    pm.fill(Qt.GlobalColor.transparent)
    inner = round(size * (1 - 2 * margin))
    p = QPainter(pm)
    p.drawPixmap((size - inner) // 2, (size - inner) // 2, draw_mark(inner))
    p.end()
    return pm


out = APP / "assets"
with tempfile.TemporaryDirectory() as tmp:
    iconset = Path(tmp) / "Veil.iconset"
    iconset.mkdir()
    for s in (16, 32, 128, 256, 512):
        icon(s, 0.09).save(str(iconset / f"icon_{s}x{s}.png"))
        icon(s * 2, 0.09).save(str(iconset / f"icon_{s}x{s}@2x.png"))
    subprocess.run(["iconutil", "-c", "icns", str(iconset), "-o", str(out / "Veil.icns")], check=True)
    big = Path(tmp) / "big.png"
    icon(256, 0.0).save(str(big))
    Image.open(big).save(out / "Veil.ico", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print("wrote", out / "Veil.icns", out / "Veil.ico")

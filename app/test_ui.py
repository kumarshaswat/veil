"""Run: python test_ui.py   (macOS/Windows) Loads every QML screen and fails on any QML error. Runs in release builds."""
import os
import sys
import tempfile

os.environ["QT_QPA_PLATFORM"] = "offscreen"
os.environ["QT_QUICK_BACKEND"] = "software"
os.environ["VEIL_PREFS"] = os.path.join(tempfile.mkdtemp(), "prefs.ini")

from PySide6.QtCore import qInstallMessageHandler
from PySide6.QtWidgets import QApplication

import app

msgs = []
qInstallMessageHandler(lambda mode, ctx, msg: msgs.append(msg))
qt = QApplication([])
g = app.Guard()
for name in ("Onboarding", "Settings", "Popover"):
    assert g.ui._view(name).rootObject() is not None, name
qt.processEvents()
g.shutdown()
bad = [m for m in msgs if ".qml" in m]
assert not bad, "\n".join(bad)
print("ok")
sys.exit(0)

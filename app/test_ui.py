"""Run: python test_ui.py   (macOS/Windows) Loads every QML screen and fails on any QML error. Runs in release builds."""
import os
import sys
import tempfile

import kinds

os.environ["QT_QPA_PLATFORM"] = "offscreen"
os.environ["QT_QUICK_BACKEND"] = "software"
os.environ["VEIL_PREFS"] = os.path.join(tempfile.mkdtemp(), "prefs.ini")

from PySide6.QtCore import qInstallMessageHandler
from PySide6.QtWidgets import QApplication

import app
import shortcuts as sc

msgs = []
qInstallMessageHandler(lambda mode, ctx, msg: msgs.append(msg))
qt = QApplication([])
g = app.Guard()
for name in ("Onboarding", "Settings", "Popover"):
    assert g.ui._view(name).rootObject() is not None, name
qt.processEvents()

# recording catches a shortcut through the system-wide listener (e.g. ⇧⌘S that a screenshot app grabs)
class FakeKeys:
    recorder = None
    def start(self): pass
    def working(self): return True
    def stop(self): pass
g.hotkeys = FakeKeys()
b = g.ui.backend
b.startRecording()
assert g.hotkeys.recorder, "recorder not attached"
key = 1 if sys.platform == "darwin" else 0x53  # S
g.hotkeys.recorder(["cmd", "shift"], key)
qt.processEvents()
label = sc.label(["cmd", "shift"], key)
assert label in b.shortcutLabels, b.shortcutLabels
assert not b.recording and g.hotkeys.recorder is None

# a relaunch for a permission resumes onboarding on that page, once
g.prefs.set("resumeStep", 1)
assert b.takeResumeStep() == 1 and b.takeResumeStep() == 0

# what to hide: switching a group off and one kind back on is saved and filters findings
b.setKinds(["address", "location"], False)
b.setKinds(["location"], True)
assert b.kindsOff == ["address"], b.kindsOff
assert [f["category"] for f in kinds.keep([{"category": "address"}, {"category": "email"}], set(b.kindsOff))] == ["email"]
g.shutdown()
bad = [m for m in msgs if ".qml" in m]
assert not bad, "\n".join(bad)
print("ok")
sys.exit(0)

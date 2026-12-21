"""Qt Quick windows: first-launch onboarding, the tray popover and settings.

Python owns state and system access (the Backend object, exposed to QML as `veil`); the look and motion live
in app/ui/*.qml. On macOS the windows sit on a native NSVisualEffectView (frosted glass) with a transparent
title bar; on Windows they use a solid themed background with a dark/light native title bar.
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

from PySide6.QtCore import QEvent, QObject, QPoint, QSettings, QSize, Qt, QTimer, QUrl, Property, Signal, Slot
from PySide6.QtGui import QColor, QGuiApplication
from PySide6.QtQuick import QQuickView, QQuickWindow

import kinds
import shortcuts as sc
from version import __version__

HERE = Path(getattr(sys, "_MEIPASS", Path(__file__).resolve().parent))
QML_DIR = HERE / "ui"
MAC, WIN = sys.platform == "darwin", sys.platform == "win32"
SAVE_DIR = Path.home() / "Pictures" / "Veil"
REPO = "https://github.com/kumarshaswat/veil"


# ---------------------------------------------------------------- preferences (UserDefaults on macOS, registry on Windows)
class Prefs:
    def __init__(self):
        path = os.environ.get("VEIL_PREFS")  # tests and previews use a throwaway file
        self.s = (QSettings(path, QSettings.Format.IniFormat) if path else
                  QSettings(QSettings.Format.NativeFormat, QSettings.Scope.UserScope, "Veil", "Veil"))

    def get(self, key, default):
        v = self.s.value(key)
        if v is None:
            return default
        if isinstance(default, bool):
            return v in (True, "true", "1", 1)
        if isinstance(default, int):
            return int(v)
        return v

    def set(self, key, value):
        self.s.setValue(key, value)
        self.s.sync()

    def shortcuts(self) -> list[dict]:
        try:
            value = json.loads(self.s.value("shortcuts") or "null")
            return value if isinstance(value, list) else sc.defaults()
        except (TypeError, ValueError):
            return sc.defaults()

    def set_shortcuts(self, value: list[dict]):
        self.set("shortcuts", json.dumps(value))

    def kinds_off(self) -> list[str]:  # categories the user chose not to hide
        try:
            value = json.loads(self.s.value("kindsOff") or "[]")
            return value if isinstance(value, list) else []
        except (TypeError, ValueError):
            return []


# ---------------------------------------------------------------- system state
def reduce_motion() -> bool:
    try:
        if MAC:
            from AppKit import NSWorkspace
            return bool(NSWorkspace.sharedWorkspace().accessibilityDisplayShouldReduceMotion())
        if WIN:
            import ctypes
            on = ctypes.c_int(1)
            ctypes.windll.user32.SystemParametersInfoW(0x1042, 0, ctypes.byref(on), 0)  # SPI_GETCLIENTAREAANIMATION
            return not on.value
    except Exception:
        pass
    return False


def input_monitoring() -> bool:
    if not MAC:
        return True
    import Quartz
    return bool(Quartz.CGPreflightListenEventAccess())


def screenshots_to_clipboard() -> bool:
    if not MAC:
        return True
    from Foundation import NSUserDefaults
    prefs = NSUserDefaults.standardUserDefaults().persistentDomainForName_("com.apple.screencapture") or {}
    return prefs.get("target") == "clipboard"


def open_url(url: str):
    if MAC:
        subprocess.Popen(["open", url])
    elif WIN:
        os.startfile(url)  # noqa: S606 (a URL or folder we built, not user input)


def set_dock_icon(visible: bool):
    """Show Veil in the Dock and app switcher while a real window is open (macOS menu bar apps hide it)."""
    if MAC:
        from AppKit import NSApp
        NSApp.setActivationPolicy_(0 if visible else 1)
        if visible:
            NSApp.activateIgnoringOtherApps_(True)


def launch_at_login_available() -> bool:
    return WIN or (MAC and getattr(sys, "frozen", False))  # macOS can only register an installed .app


def launch_at_login() -> bool:
    try:
        if MAC and getattr(sys, "frozen", False):
            from ServiceManagement import SMAppService
            return SMAppService.mainAppService().status() == 1  # enabled
        if WIN:
            import winreg
            with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run") as k:
                winreg.QueryValueEx(k, "Veil")
                return True
    except Exception:
        pass
    return False


def set_launch_at_login(on: bool):
    if MAC and getattr(sys, "frozen", False):
        from ServiceManagement import SMAppService
        service = SMAppService.mainAppService()
        (service.registerAndReturnError_ if on else service.unregisterAndReturnError_)(None)
    elif WIN:
        import winreg
        target = f'"{sys.executable}"' if getattr(sys, "frozen", False) else f'"{sys.executable}" "{Path(__file__).with_name("app.py")}"'
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run", 0,
                            winreg.KEY_SET_VALUE) as k:
            if on:
                winreg.SetValueEx(k, "Veil", 0, winreg.REG_SZ, target)
            else:
                try:
                    winreg.DeleteValue(k, "Veil")
                except FileNotFoundError:
                    pass


def ago(t: float) -> str:
    s = int(time.time() - t)
    if s < 60:
        return "just now"
    if s < 3600:
        return f"{s // 60} min ago"
    if s < 86400:
        return f"{s // 3600} h ago"
    return f"{s // 86400} d ago"


# ---------------------------------------------------------------- native window material
def _has_class(name: str) -> bool:
    import objc
    try:
        objc.lookUpClass(name)
        return True
    except objc.nosuchclass_error:
        return False


def apply_material(view: QQuickView, kind: str) -> bool:
    """Frosted glass behind the QML scene. kind: "window" (hidden title bar) or "popover". True if applied."""
    if not MAC:
        if WIN:
            try:  # dark or light native title bar to match the system theme
                import ctypes
                dark = ctypes.c_int(int(QGuiApplication.styleHints().colorScheme() == Qt.ColorScheme.Dark))
                ctypes.windll.dwmapi.DwmSetWindowAttribute(int(view.winId()), 20, ctypes.byref(dark), 4)
            except Exception:
                pass
        return False  # ponytail: no Mica yet; needs testing on a real Windows 11 machine first
    if QGuiApplication.platformName() != "cocoa":  # offscreen/tests: winId is not an NSView
        return False
    try:
        import objc
        from AppKit import NSColor, NSVisualEffectView, NSWindowBelow
        content = objc.objc_object(c_void_p=int(view.winId()))
        window = content.window()
        glass = objc.lookUpClass("NSGlassEffectView") if kind == "popover" and _has_class("NSGlassEffectView") else None
        if glass:  # macOS 26: the system's Liquid Glass, like native menu bar extras
            fx = glass.alloc().initWithFrame_(content.frame())
            fx.setCornerRadius_(18)
        else:
            fx = NSVisualEffectView.alloc().initWithFrame_(content.frame())
            fx.setMaterial_(21 if kind == "window" else 6)  # underWindowBackground / popover
            fx.setBlendingMode_(0)  # behind window: blur the desktop
            fx.setState_(1)  # always active, even when the window isn't focused
        fx.setAutoresizingMask_(18)  # width + height sizable
        if kind == "window":
            window.setStyleMask_(window.styleMask() | (1 << 15))  # full-size content view
            window.setTitlebarAppearsTransparent_(True)
            window.setTitleVisibility_(1)  # hidden
            window.setMovableByWindowBackground_(True)
        elif not glass:
            fx.setWantsLayer_(True)
            fx.layer().setCornerRadius_(18)
            fx.layer().setMasksToBounds_(True)
        fx.setFrame_(content.superview().bounds())  # after the style change, so it also covers the title bar strip
        window.setOpaque_(False)
        window.setBackgroundColor_(NSColor.clearColor())
        window.setHasShadow_(True)
        content.superview().addSubview_positioned_relativeTo_(fx, NSWindowBelow, content)
        return True
    except Exception as e:
        print(f"[ui] frosted glass unavailable: {e}")
        return False


# ---------------------------------------------------------------- the object QML talks to
class Backend(QObject):
    darkChanged = Signal()
    motionChanged = Signal()
    permissionsChanged = Signal()
    shortcutsChanged = Signal()
    recordingChanged = Signal()
    practiceChanged = Signal()
    statsChanged = Signal()
    pausedChanged = Signal()
    generalChanged = Signal()
    kindsChanged = Signal()
    popoverOpened = Signal()
    recorded = Signal(str)  # label of a newly recorded shortcut
    tapKey = Signal("QVariantList", int)  # from the system-wide listener (any thread) while recording

    def __init__(self, guard, prefs: Prefs):
        super().__init__()
        self.guard, self.prefs = guard, prefs
        self._reduce = reduce_motion()
        self._input, self._clipboard = self._input_now(), screenshots_to_clipboard()
        self.tapKey.connect(self._record)
        self._recording, self._practice_armed, self._practice = False, False, 0
        self.material = False
        hints = QGuiApplication.styleHints()
        hints.colorSchemeChanged.connect(lambda *_: self.darkChanged.emit())
        self.poll = QTimer(self, interval=1000, timeout=self.refresh)  # runs while a window is open

    # ---- appearance
    def _dark(self):
        return QGuiApplication.styleHints().colorScheme() != Qt.ColorScheme.Light

    dark = Property(bool, _dark, notify=darkChanged)
    reduceMotion = Property(bool, lambda self: self._reduce, notify=motionChanged)
    glass = Property(bool, lambda self: self.material, constant=True)
    platform = Property(str, lambda self: "mac" if MAC else "win", constant=True)
    autoplay = Property(int, lambda self: int(os.environ.get("VEIL_AUTOPLAY", "0")), constant=True)  # ms per step, renders only
    version = Property(str, lambda self: __version__, constant=True)

    def _input_now(self):
        # macOS can report "off" for a build whose old grant no longer matches; key events arriving prove it's on
        return input_monitoring() or self.guard.listening()

    @Slot()
    def refresh(self):
        self.guard.restart_hotkeys()  # no-op once the listener exists; picks up a grant made while open
        reduce, inp, clip = reduce_motion(), self._input_now(), screenshots_to_clipboard()
        if reduce != self._reduce:
            self._reduce = reduce
            self.motionChanged.emit()
        if (inp, clip) != (self._input, self._clipboard):
            self._input, self._clipboard = inp, clip
            self.permissionsChanged.emit()
        self.statsChanged.emit()  # keeps "2 min ago" fresh

    # ---- permissions
    inputMonitoring = Property(bool, lambda self: self._input, notify=permissionsChanged)
    toClipboard = Property(bool, lambda self: self._clipboard, notify=permissionsChanged)
    listening = Property(bool, lambda self: self.guard.listening(), notify=permissionsChanged)

    @Slot()
    def requestInputMonitoring(self):
        if MAC:
            import Quartz
            if not Quartz.CGRequestListenEventAccess():  # first time: macOS shows its own prompt
                open_url("x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent")

    @Slot()
    def openScreenshotApp(self):
        if MAC:
            subprocess.Popen(["open", "-b", "com.apple.screenshot.launcher"])

    @Slot(int)
    def relaunch(self, step=0):
        if step:
            self.prefs.set("resumeStep", step)  # onboarding picks up where it left off
        args = [sys.executable] if getattr(sys, "frozen", False) else [sys.executable, str(Path(__file__).with_name("app.py"))]
        subprocess.Popen(args)
        QGuiApplication.quit()

    # ---- shortcuts
    presets = Property("QVariantList", lambda self: sc.PRESETS, constant=True)
    shortcuts = Property("QVariantList", lambda self: self.prefs.shortcuts(), notify=shortcutsChanged)

    def _labels(self):
        return [s["label"] for s in self.prefs.shortcuts()]

    shortcutLabels = Property("QVariantList", _labels, notify=shortcutsChanged)
    customShortcuts = Property("QVariantList", lambda self: [s for s in self.prefs.shortcuts()
                                                             if s["label"] not in {p["label"] for p in sc.PRESETS}],
                               notify=shortcutsChanged)

    def _set_shortcuts(self, value):
        self.prefs.set_shortcuts(value)
        self.guard.set_shortcuts(value)
        self.shortcutsChanged.emit()

    @Slot(str)
    def toggleShortcut(self, label):
        current = self.prefs.shortcuts()
        if label in self._labels():
            self._set_shortcuts([s for s in current if s["label"] != label])
        else:
            preset = next((p for p in sc.PRESETS if p["label"] == label), None)
            if preset:
                self._set_shortcuts(current + [dict(preset)])

    recording = Property(bool, lambda self: self._recording, notify=recordingChanged)

    @Slot()
    def startRecording(self):
        if not self._recording:
            self._recording = True
            QGuiApplication.instance().installEventFilter(self)  # keys typed into Veil's window
            if self.guard.hotkeys:  # system-wide, so a shortcut another app grabs (e.g. ⇧⌘S) still records
                self.guard.hotkeys.recorder = lambda mods, key: self.tapKey.emit(mods, key)
            self.recordingChanged.emit()

    @Slot()
    def stopRecording(self):
        if self._recording:
            self._recording = False
            QGuiApplication.instance().removeEventFilter(self)
            if self.guard.hotkeys:
                self.guard.hotkeys.recorder = None
            self.recordingChanged.emit()

    @Slot("QVariantList", int)
    def _record(self, mods, key):
        if not self._recording:
            return
        shot = sc.make(list(mods), key, "Your shortcut")
        if shot["label"] not in self._labels():
            self._set_shortcuts(self.prefs.shortcuts() + [shot])
        self.stopRecording()
        self.recorded.emit(shot["label"])

    def eventFilter(self, obj, event):
        """While recording, the next key press with a non-modifier key becomes a shortcut. Esc cancels."""
        if event.type() != QEvent.Type.KeyPress or not self._recording:
            return False
        if event.key() in (Qt.Key.Key_Shift, Qt.Key.Key_Control, Qt.Key.Key_Meta, Qt.Key.Key_Alt, Qt.Key.Key_CapsLock):
            return True
        if event.key() == Qt.Key.Key_Escape and not event.modifiers():
            self.stopRecording()
            return True
        m = event.modifiers()
        M = Qt.KeyboardModifier
        # Qt swaps names on macOS: ControlModifier is ⌘ and MetaModifier is ⌃
        cmd, ctrl = (M.ControlModifier, M.MetaModifier) if MAC else (M.MetaModifier, M.ControlModifier)
        mods = [name for name, flag in (("cmd", cmd), ("ctrl", ctrl), ("shift", M.ShiftModifier), ("alt", M.AltModifier))
                if m & flag]
        key = event.nativeVirtualKey()
        if not key or (MAC and key in sc.MAC_MODIFIER_KEYS):
            return True
        self._record(mods, key)
        return True

    @Slot(str)
    def removeShortcut(self, label):
        self._set_shortcuts([s for s in self.prefs.shortcuts() if s["label"] != label])

    # ---- the "try it" step
    practiceCount = Property(int, lambda self: self._practice, notify=practiceChanged)

    def _set_armed(self, on):
        self._practice_armed = on

    practiceArmed = Property(bool, lambda self: self._practice_armed, _set_armed)

    def on_checked(self, found: int):
        self.prefs.set("checks", self.prefs.get("checks", 0) + 1)
        self.prefs.set("caught", self.prefs.get("caught", 0) + found)
        self.prefs.set("lastCheck", time.time())
        self.prefs.set("lastFound", found)
        if self._practice_armed and found:
            self._practice = found
            self.practiceChanged.emit()
        self.statsChanged.emit()

    @Slot()
    def simulatePractice(self):  # previews only
        self._practice = 3
        self.practiceChanged.emit()

    # ---- popover
    checks = Property(int, lambda self: self.prefs.get("checks", 0), notify=statsChanged)
    caught = Property(int, lambda self: self.prefs.get("caught", 0), notify=statsChanged)

    def _last(self):
        t = float(self.prefs.get("lastCheck", 0.0) or 0)
        if not t:
            return "No screenshots checked yet"
        n = self.prefs.get("lastFound", 0)
        what = f"Hid {n} item{'s' if n != 1 else ''}" if n else "Nothing sensitive"
        return f"{what} · {ago(t)}"

    lastCheck = Property(str, _last, notify=statsChanged)
    paused = Property(bool, lambda self: self.guard.paused, notify=pausedChanged)

    @Slot(bool)
    def setPaused(self, on):
        self.guard.set_paused(on)

    @Slot()
    def checkClipboard(self):
        self.guard.ui.hide_popover()
        self.guard.check(asked=True)

    @Slot()
    def openSavedFolder(self):
        SAVE_DIR.mkdir(parents=True, exist_ok=True)
        open_url(str(SAVE_DIR))

    @Slot()
    def openSettings(self):
        self.guard.ui.show_settings()

    @Slot()
    def replayTour(self):
        self.guard.ui.show_onboarding()

    @Slot()
    def openRepo(self):
        open_url(REPO)

    @Slot()
    def quit(self):
        QGuiApplication.quit()

    # ---- general settings
    loginAvailable = Property(bool, lambda self: launch_at_login_available(), constant=True)
    launchAtLogin = Property(bool, lambda self: launch_at_login(), notify=generalChanged)

    @Slot(bool)
    def setLaunchAtLogin(self, on):
        try:
            set_launch_at_login(on)
        except Exception as e:
            print(f"[ui] start at login failed: {e}")
        self.generalChanged.emit()

    saveCopies = Property(bool, lambda self: self.prefs.get("saveCopies", True), notify=generalChanged)

    @Slot(bool)
    def setSaveCopies(self, on):
        self.prefs.set("saveCopies", on)
        self.generalChanged.emit()

    # ---- what to hide
    kindGroups = Property("QVariantList", lambda self: kinds.as_qml(), constant=True)
    kindsOff = Property("QVariantList", lambda self: self.prefs.kinds_off(), notify=kindsChanged)

    @Slot("QVariantList", bool)
    def setKinds(self, ids, on):
        off = set(self.prefs.kinds_off())
        off = off - set(ids) if on else off | set(ids)
        self.prefs.set("kindsOff", json.dumps(sorted(off)))
        self.kindsChanged.emit()

    # ---- onboarding
    @Slot(result=int)
    def takeResumeStep(self):
        step = self.prefs.get("resumeStep", 0)
        if step:
            self.prefs.set("resumeStep", 0)
        return step

    @Slot()
    def finishOnboarding(self):
        self.prefs.set("hasCompletedOnboarding", True)
        self.guard.ui.close("Onboarding")

    @Slot(str)
    def closeWindow(self, name):
        self.guard.ui.close(name)


# ---------------------------------------------------------------- windows
class UI:
    SIZES = {"Onboarding": (920, 640), "Settings": (560, 640), "Popover": (320, 470)}

    def __init__(self, guard, prefs: Prefs):
        QQuickWindow.setDefaultAlphaBuffer(True)
        theme = os.environ.get("VEIL_THEME")  # dev: preview "light" or "dark" without changing the system
        if theme in ("light", "dark"):
            QGuiApplication.styleHints().setColorScheme(Qt.ColorScheme.Light if theme == "light" else Qt.ColorScheme.Dark)
        self.guard, self.views = guard, {}
        self.backend = Backend(guard, prefs)

    def _view(self, name: str) -> QQuickView:
        if name in self.views:
            return self.views[name]
        view = QQuickView()
        popover = name == "Popover"
        if popover:
            view.setFlags(Qt.WindowType.Tool | Qt.WindowType.FramelessWindowHint | Qt.WindowType.WindowStaysOnTopHint)
        else:
            view.setFlags(Qt.WindowType.Window | Qt.WindowType.WindowTitleHint | Qt.WindowType.WindowCloseButtonHint
                          | Qt.WindowType.WindowMinimizeButtonHint | Qt.WindowType.CustomizeWindowHint)
            view.setTitle("Welcome to Veil" if name == "Onboarding" else "Veil Settings")
        w, h = self.SIZES[name]
        if not popover:
            view.setMinimumSize(QSize(w, h))
            view.setMaximumSize(QSize(w, h))
        view.resize(w, h)
        view.setColor(QColor(0, 0, 0, 0))
        view.create()  # native window first, so the frosted glass can be attached before the scene loads
        self.backend.material = apply_material(view, "popover" if popover else "window")
        view.rootContext().setContextProperty("veil", self.backend)
        view.setResizeMode(QQuickView.ResizeMode.SizeViewToRootObject if popover
                           else QQuickView.ResizeMode.SizeRootObjectToView)  # the popover grows with its content
        view.setSource(QUrl.fromLocalFile(str(QML_DIR / f"{name}.qml")))
        if view.status() == QQuickView.Status.Error:
            raise RuntimeError("; ".join(e.toString() for e in view.errors()))
        if popover:
            if not self.backend.autoplay:  # renders keep it open for the screenshot
                view.activeChanged.connect(lambda: view.isVisible() and not view.isActive() and view.hide())
        else:
            view.visibleChanged.connect(lambda shown: self._window_closed(name) if not shown else None)
        self.views[name] = view
        return view

    def _window_closed(self, name):
        if QGuiApplication.closingDown():
            return
        if name == "Onboarding":
            self.backend.practiceArmed = False
            self.guard.analyzer.jobs.put("warm")  # finish loading models now the animations are over
        try:
            still_open = any(v.isVisible() for n, v in self.views.items() if n != "Popover")
        except RuntimeError:  # windows already destroyed: the app is quitting
            return
        if not still_open:
            self.backend.poll.stop()
            set_dock_icon(False)

    def _show_window(self, name):
        view = self._view(name)
        set_dock_icon(True)
        self.backend.refresh()
        self.backend.poll.start()
        screen = QGuiApplication.primaryScreen().availableGeometry()
        view.setPosition(screen.center() - QPoint(view.width() // 2, view.height() // 2))
        view.show()
        view.raise_()
        view.requestActivate()
        if self.backend.autoplay:  # renders: keep it in front and tell the recorder where it is
            view.setFlag(Qt.WindowType.WindowStaysOnTopHint, True)
            view.show()
            g = view.geometry()
            print(f"[ui] {name} window at {g.x()},{g.y()},{g.width()},{g.height()}", flush=True)
        return view

    def show_onboarding(self):
        self.hide_popover()
        self.backend._practice = 0
        self.backend.practiceChanged.emit()
        view = self._show_window("Onboarding")
        view.rootObject().restart()

    def show_settings(self):
        self.hide_popover()
        self._show_window("Settings")

    def close(self, name):
        if name in self.views:
            self.views[name].close()

    def hide_popover(self):
        if "Popover" in self.views:
            self.views["Popover"].hide()

    def toggle_popover(self, anchor):
        """anchor: the tray icon's rect (QRect) in screen coordinates; may be empty on some systems."""
        view = self._view("Popover")
        if view.isVisible():
            return view.hide()
        screen = QGuiApplication.screenAt(anchor.center()) if anchor.isValid() else None
        area = (screen or QGuiApplication.primaryScreen()).availableGeometry()
        x = anchor.center().x() - view.width() // 2 if anchor.isValid() else area.right() - view.width() - 12
        if anchor.isValid() and anchor.center().y() > area.center().y():  # taskbar at the bottom (Windows)
            y = anchor.top() - view.height() - 8
        else:
            y = (anchor.bottom() if anchor.isValid() else area.top()) + 6
        x = max(area.left() + 8, min(x, area.right() - view.width() - 8))
        y = max(area.top() + 4, min(y, area.bottom() - view.height() - 4))
        view.setPosition(x, y)
        self.backend.refresh()
        if MAC:
            from AppKit import NSApp
            NSApp.activateIgnoringOtherApps_(True)
        view.show()
        view.raise_()
        view.requestActivate()
        self.backend.popoverOpened.emit()
        if self.backend.autoplay:
            print(f"[ui] Popover window at {x},{y},{view.width()},{view.height()}", flush=True)

"""Render the .dmg window background (Veil's glass glow, an arrow, and frosted plates the icons sit on).

Run once on a Mac and commit the output: python packaging/make_dmg_background.py
Writes packaging/dmg/background.png (640x400) and background@2x.png; make_dmg.sh places the icons to match.
The plates are mid-tone on purpose: Finder draws icon labels black in light mode and white in dark mode.
"""
import sys
from pathlib import Path

from PySide6.QtCore import QTimer, QUrl, Qt
from PySide6.QtGui import QColor, QFontDatabase
from PySide6.QtQuick import QQuickView
from PySide6.QtWidgets import QApplication

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "packaging" / "dmg"
W, H = 640, 400
APP_AT, APPS_AT = (170, 180), (470, 180)  # icon centres; keep in step with make_dmg.sh

QML = f"""
import QtQuick
Item {{
    width: {W}; height: {H}
    Rectangle {{ anchors.fill: parent; color: "#202129" }}
    ShaderEffect {{
        anchors.fill: parent
        property real time: 31; property real dark: 1; property real dpr: Screen.devicePixelRatio
        property vector2d res: Qt.vector2d(width * dpr, height * dpr)
        property real strips: 6; property real glow: 1
        property vector2d center: Qt.vector2d(0.94, 0.02)
        fragmentShader: "{(ROOT / 'app' / 'ui' / 'glass.frag.qsb').as_uri()}"
    }}
    Repeater {{
        model: [[{APP_AT[0]}, {APP_AT[1]}], [{APPS_AT[0]}, {APPS_AT[1]}]]
        Rectangle {{
            required property var modelData
            x: modelData[0] - 88; y: modelData[1] - 84; width: 176; height: 186; radius: 30
            color: Qt.rgba(0.62, 0.62, 0.80, 0.42)
            border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.22)
        }}
    }}
    Canvas {{  // arrow from the app to Applications
        x: {APP_AT[0] + 104}; y: {APP_AT[1] - 20}; width: {APPS_AT[0] - APP_AT[0] - 208}; height: 40
        onPaint: {{
            var c = getContext("2d"); c.reset()
            c.strokeStyle = "rgba(236, 234, 247, 0.85)"; c.lineWidth = 2.5; c.lineCap = "round"; c.lineJoin = "round"
            c.setLineDash([2, 7]); c.beginPath(); c.moveTo(4, 20); c.lineTo(width - 12, 20); c.stroke()
            c.setLineDash([]); c.beginPath(); c.moveTo(width - 20, 11); c.lineTo(width - 6, 20); c.lineTo(width - 20, 29); c.stroke()
        }}
    }}
    Text {{
        anchors.horizontalCenter: parent.horizontalCenter; y: 330
        text: "Drag Veil into Applications"
        font.family: "Geist"; font.pixelSize: 17; font.weight: Font.DemiBold; color: "#eceaf7"
    }}
    Text {{
        anchors.horizontalCenter: parent.horizontalCenter; y: 356
        text: "Then open it from Launchpad or Spotlight."
        font.family: "Geist"; font.pixelSize: 12; color: Qt.rgba(0.93, 0.92, 0.97, 0.6)
    }}
}}
"""


def main():
    app = QApplication(sys.argv)
    for f in (ROOT / "app" / "assets" / "fonts").glob("*.ttf"):
        QFontDatabase.addApplicationFont(str(f))
    qml = OUT / "_background.qml"
    qml.write_text(QML)
    view = QQuickView()
    view.setFlags(Qt.WindowType.FramelessWindowHint | Qt.WindowType.WindowStaysOnTopHint)
    view.setColor(QColor("#202129"))
    view.setSource(QUrl.fromLocalFile(str(qml)))
    if view.status() == QQuickView.Status.Error:
        sys.exit("; ".join(e.toString() for e in view.errors()))
    view.show()

    def grab():
        img = view.grabWindow()
        if img.devicePixelRatio() < 2:
            sys.exit("Run this on a Retina screen so the @2x image is sharp.")
        img.setDevicePixelRatio(1)
        img.save(str(OUT / "background@2x.png"))
        img.scaled(W, H, Qt.AspectRatioMode.IgnoreAspectRatio, Qt.TransformationMode.SmoothTransformation).save(
            str(OUT / "background.png"))
        qml.unlink()
        print(OUT / "background.png")
        app.quit()

    QTimer.singleShot(1200, grab)
    app.exec()


if __name__ == "__main__":
    main()

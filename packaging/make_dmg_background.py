"""Render the .dmg window background: a light window with Veil's glass glow in one corner,
the install line on top and chevrons between the two icons.

Run once on a Mac and commit the output: python packaging/make_dmg_background.py
Writes packaging/dmg/background.png and background@2x.png; packaging/dmg/settings.py places the icons to match.
Light on purpose: Finder draws icon labels black over a background picture, even in dark mode.
The text sits at the top, so the bars Finder draws over the bottom edge never cover it.
"""
import sys
from pathlib import Path

from PySide6.QtCore import QTimer, QUrl, Qt
from PySide6.QtGui import QColor, QFontDatabase
from PySide6.QtQuick import QQuickView
from PySide6.QtWidgets import QApplication

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "packaging" / "dmg"
W, H = 680, 440
ICON_Y = 200  # icon centres are (170, ICON_Y) and (510, ICON_Y); keep in step with dmg/settings.py

QML = f"""
import QtQuick
Item {{
    width: {W}; height: {H}
    Rectangle {{ anchors.fill: parent; color: "#f7f6fb" }}
    ShaderEffect {{
        anchors.fill: parent
        property real time: 31; property real dark: 0; property real dpr: Screen.devicePixelRatio
        property vector2d res: Qt.vector2d(width * dpr, height * dpr)
        property real strips: 6; property real glow: 0.7
        property vector2d center: Qt.vector2d(1.02, -0.08)
        fragmentShader: "{(ROOT / 'app' / 'ui' / 'glass.frag.qsb').as_uri()}"
    }}
    Text {{
        anchors.horizontalCenter: parent.horizontalCenter; y: 44
        textFormat: Text.StyledText
        text: "To install, drag <font color='#202129'><b>Veil</b></font> to <font color='#202129'><b>Applications</b></font>"
        font.family: "Geist"; font.pixelSize: 21; color: "#6b6d8a"
    }}
    Canvas {{  // three chevrons, fading in towards Applications
        x: {W // 2 - 36}; y: {ICON_Y - 18}; width: 72; height: 36
        onPaint: {{
            var c = getContext("2d"); c.reset()
            c.lineWidth = 4; c.lineCap = "round"; c.lineJoin = "round"
            var shades = ["rgba(32,33,41,0.22)", "rgba(32,33,41,0.5)", "rgba(32,33,41,0.9)"]
            for (var i = 0; i < 3; i++) {{
                var x = 10 + i * 22
                c.strokeStyle = shades[i]; c.beginPath()
                c.moveTo(x, 6); c.lineTo(x + 12, 18); c.lineTo(x, 30); c.stroke()
            }}
        }}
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
    view.setColor(QColor("#f7f6fb"))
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

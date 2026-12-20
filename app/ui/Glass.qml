import QtQuick

// GPU background: Veil's reeded-glass glow (glass.frag). Paused, as a still frame, under Reduce Motion.
ShaderEffect {
    id: g
    property real time: 12
    property real dark: veil.dark ? 1 : 0
    property real dpr: Screen.devicePixelRatio
    property vector2d res: Qt.vector2d(width * dpr, height * dpr)
    property real strips: Math.max(5, width / 105)
    property real glow: 1
    property vector2d center: Qt.vector2d(0.5, 0.42)
    fragmentShader: "glass.frag.qsb"
    blending: true
    NumberAnimation on time {
        from: 12; to: 100012; duration: 100000000; loops: Animation.Infinite
        running: !veil.reduceMotion && g.visible && g.opacity > 0
    }
    Behavior on glow { NumberAnimation { duration: 900; easing.type: Easing.OutCubic } }
}

import QtQuick
import QtQuick.Effects

// The Veil mark (brand/logo-mark.svg): three redaction bars on a soft tile, with a one-time specular sweep.
Item {
    id: logo
    property real size: 96
    property bool sheen: false       // set true to run the sweep (after the reveal)
    property int sheenDelay: 600
    property bool glow: true
    width: size; height: size

    Item {
        id: tileHolder
        anchors.fill: parent
        layer.enabled: logo.glow
        layer.effect: MultiEffect {
            shadowEnabled: true; shadowColor: "#5359bb"; shadowBlur: 1.0
            shadowOpacity: veil.dark ? 0.55 : 0.35; shadowVerticalOffset: logo.size * 0.06; shadowHorizontalOffset: 0
        }
        Item {
            anchors.fill: parent
            layer.enabled: true
            layer.effect: MultiEffect { maskEnabled: true; maskSource: mask; maskThresholdMin: 0.5; maskSpreadAtMin: 1.0 }
            Rectangle {
                anchors.fill: parent
                gradient: Gradient {
                    GradientStop { position: 0; color: "#f7f6fc" }
                    GradientStop { position: 1; color: "#dcdaee" }
                }
            }
            Rectangle { x: logo.size * 6 / 32; y: logo.size * 9 / 32; width: logo.size * 20 / 32; height: logo.size * 3 / 32; radius: logo.size / 32; color: "#202129"; opacity: 0.45 }
            Rectangle { x: logo.size * 6 / 32; y: logo.size * 14.5 / 32; width: logo.size * 20 / 32; height: logo.size * 5 / 32; radius: logo.size / 32; color: "#5359bb" }
            Rectangle { x: logo.size * 6 / 32; y: logo.size * 22 / 32; width: logo.size * 12 / 32; height: logo.size * 3 / 32; radius: logo.size / 32; color: "#202129"; opacity: 0.45 }
            Rectangle {
                id: shine
                width: logo.size * 0.42; height: logo.size * 2
                y: -logo.size * 0.5; x: -logo.size
                rotation: 24
                gradient: Gradient {
                    orientation: Gradient.Horizontal
                    GradientStop { position: 0.0; color: "transparent" }
                    GradientStop { position: 0.5; color: Qt.rgba(1, 1, 1, 0.85) }
                    GradientStop { position: 1.0; color: "transparent" }
                }
            }
        }
    }
    Item {
        id: mask
        anchors.fill: parent
        layer.enabled: true
        visible: false
        Rectangle { anchors.fill: parent; radius: logo.size * 0.225; color: "black" }
    }

    SequentialAnimation {
        id: sweep
        PauseAnimation { duration: logo.sheenDelay }
        NumberAnimation { target: shine; property: "x"; from: -logo.size; to: logo.size * 1.5; duration: 1100; easing.type: Easing.InOutCubic }
    }
    onSheenChanged: if (sheen && !veil.reduceMotion) sweep.restart(); else if (!sheen) { sweep.stop(); shine.x = -logo.size }
}

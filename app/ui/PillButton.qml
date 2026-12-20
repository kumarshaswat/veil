import QtQuick
import QtQuick.Effects

// kind: "hero" (white pill on dark, like the reference), "primary" (periwinkle) or "ghost".
Item {
    id: b
    property string text
    property string hint: ""
    property string kind: "primary"
    property bool small: false
    signal clicked
    Theme { id: t }
    implicitWidth: row.implicitWidth + (small ? 26 : 38)
    implicitHeight: small ? 30 : 40
    activeFocusOnTab: true
    opacity: enabled ? 1 : 0.4
    Accessible.role: Accessible.Button
    Accessible.name: text
    Accessible.onPressAction: b.clicked()
    Keys.onSpacePressed: b.clicked()

    scale: ma.pressed ? 0.965 : (ma.containsMouse && t.motion ? 1.03 : 1)
    Behavior on scale { SpringAnimation { spring: 5; damping: 0.32; epsilon: 0.001 } }

    Rectangle {
        id: bg
        anchors.fill: parent
        radius: height / 2
        color: b.kind === "hero" ? t.hero : b.kind === "primary" ? (ma.containsMouse ? "#6267c9" : t.accent)
             : (ma.containsMouse ? t.cardHover : "transparent")
        border.width: b.kind === "ghost" ? 1 : 0
        border.color: t.line
        Behavior on color { ColorAnimation { duration: 140 } }
        layer.enabled: b.kind !== "ghost"
        layer.effect: MultiEffect {
            shadowEnabled: true
            shadowColor: b.kind === "hero" ? (t.dark ? "#dabbe9" : "#5359bb") : "#5359bb"
            shadowBlur: 1.0
            shadowVerticalOffset: 2
            shadowHorizontalOffset: 0
            shadowOpacity: ma.containsMouse ? 0.6 : 0.18
            Behavior on shadowOpacity { NumberAnimation { duration: 200 } }
        }
    }
    Rectangle {  // keyboard focus ring
        anchors.fill: parent; anchors.margins: -3
        radius: height / 2; color: "transparent"
        border.width: 2; border.color: t.accentSoft
        visible: b.activeFocus
    }
    Row {
        id: row
        anchors.centerIn: parent
        spacing: 8
        Text {
            text: b.text
            font.family: t.font; font.pixelSize: b.small ? 13 : 14; font.weight: Font.Medium
            color: b.kind === "hero" ? t.inkOnHero : b.kind === "primary" ? t.inkOnAccent : t.fg
        }
        Text {
            visible: b.hint !== ""
            text: b.hint
            font.family: t.font; font.pixelSize: b.small ? 12 : 14
            color: b.kind === "hero" ? t.inkOnHero : b.kind === "primary" ? t.inkOnAccent : t.muted
            opacity: 0.55
        }
    }
    MouseArea {
        id: ma
        anchors.fill: parent
        hoverEnabled: true
        cursorShape: Qt.PointingHandCursor
        onClicked: b.clicked()
    }
}

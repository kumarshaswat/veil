import QtQuick

Item {
    id: s
    property bool checked: false
    signal toggled(bool on)
    Theme { id: t }
    implicitWidth: 40; implicitHeight: 24
    activeFocusOnTab: true
    Accessible.role: Accessible.CheckBox
    Accessible.checked: checked
    Keys.onSpacePressed: s.toggled(!s.checked)
    Rectangle {
        anchors.fill: parent; radius: height / 2
        color: s.checked ? t.accent : (t.dark ? Qt.rgba(1, 1, 1, 0.14) : Qt.rgba(0.125, 0.129, 0.161, 0.16))
        Behavior on color { ColorAnimation { duration: 160 } }
        border.width: s.activeFocus ? 2 : 0; border.color: t.accentSoft
    }
    Rectangle {
        width: 20; height: 20; radius: 10; y: 2
        x: s.checked ? s.width - width - 2 : 2
        color: "white"
        Behavior on x { SpringAnimation { spring: 5; damping: 0.35; epsilon: 0.1 } }
    }
    MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: s.toggled(!s.checked) }
}

import QtQuick

Rectangle {
    id: k
    property string text
    property bool big: false
    Theme { id: t }
    implicitWidth: Math.max(implicitHeight, label.implicitWidth + (big ? 22 : 14))
    implicitHeight: big ? 44 : 24
    radius: big ? 10 : 6
    color: t.dark ? Qt.rgba(1, 1, 1, 0.07) : Qt.rgba(1, 1, 1, 0.85)
    border.width: 1
    border.color: t.line
    Rectangle {  // bottom edge, like a key
        anchors { left: parent.left; right: parent.right; bottom: parent.bottom }
        height: k.big ? 3 : 2; radius: k.radius
        color: t.dark ? Qt.rgba(0, 0, 0, 0.35) : Qt.rgba(0.125, 0.129, 0.161, 0.10)
    }
    Text {
        id: label
        anchors.centerIn: parent
        anchors.verticalCenterOffset: -1
        text: k.text
        font.family: t.font; font.pixelSize: k.big ? 20 : 12; font.weight: Font.Medium
        color: t.fg
    }
}

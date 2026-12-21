import QtQuick

// What Veil hides: one card per group, plus "Advanced" for single kinds. Used in onboarding and Settings.
Column {
    id: picker
    property bool on: true
    property int base: 0
    property int columns: 2
    property real listHeight: 300  // advanced list scrolls inside this height
    property bool advanced: false
    readonly property real cardWidth: (width - (columns - 1) * 10) / columns
    Theme { id: t }
    spacing: 14

    function offIn(g) { return g.kinds.filter(k => veil.kindsOff.indexOf(k.id) >= 0).length }
    function ids(g) { return g.kinds.map(k => k.id) }

    Flow {
        visible: !picker.advanced
        width: picker.width
        spacing: 10
        Repeater {
            model: veil.kindGroups
            Reveal {
                required property var modelData
                required property int index
                readonly property int off: picker.offIn(modelData)
                on: picker.on; delay: picker.base + index * 45; rise: 12
                width: picker.cardWidth; height: 60
                Card {
                    anchors.fill: parent; pad: 0; radius: 12; tilt: false
                    selected: off < modelData.kinds.length
                    Column {
                        x: 16; anchors.verticalCenter: parent.verticalCenter
                        width: parent.width - 80
                        spacing: 2
                        Text { width: parent.width; elide: Text.ElideRight; text: modelData.label; font.family: t.font; font.pixelSize: 14; font.weight: Font.Medium; color: t.fg }
                        Text {
                            width: parent.width; elide: Text.ElideRight
                            text: off === 0 || off === modelData.kinds.length ? modelData.example
                                : (modelData.kinds.length - off) + " of " + modelData.kinds.length + " hidden"
                            font.family: t.font; font.pixelSize: 12; color: t.muted
                        }
                    }
                    MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: veil.setKinds(picker.ids(modelData), off > 0) }
                    Toggle {
                        anchors { right: parent.right; rightMargin: 16; verticalCenter: parent.verticalCenter }
                        checked: off < modelData.kinds.length
                        onToggled: veil.setKinds(picker.ids(modelData), off > 0)
                    }
                }
            }
        }
    }

    Flickable {
        visible: picker.advanced
        width: picker.width
        height: Math.min(list.height, picker.listHeight)
        contentHeight: list.height
        interactive: contentHeight > height  // in Settings the page scrolls instead
        clip: true
        boundsBehavior: Flickable.StopAtBounds
        Column {
            id: list
            width: parent.width
            spacing: 16
            Repeater {
                model: veil.kindGroups
                Column {
                    required property var modelData
                    width: list.width
                    spacing: 6
                    Text { text: modelData.label; font.family: t.font; font.pixelSize: 13; font.weight: Font.Medium; color: t.muted }
                    Flow {
                        width: parent.width
                        spacing: 8
                        Repeater {
                            model: modelData.kinds
                            Rectangle {
                                required property var modelData
                                readonly property bool hidden: veil.kindsOff.indexOf(modelData.id) < 0
                                width: chip.implicitWidth + 40; height: 32; radius: 8
                                color: hidden ? t.accentTint : t.card
                                border.width: 1; border.color: hidden ? t.accent : t.line
                                Behavior on color { ColorAnimation { duration: 140 } }
                                Text {
                                    x: 12; anchors.verticalCenter: parent.verticalCenter
                                    text: parent.hidden ? "✓" : ""; font.pixelSize: 12; color: t.accentSoft
                                }
                                Text {
                                    id: chip; x: 28; anchors.verticalCenter: parent.verticalCenter
                                    text: modelData.label; font.family: t.font; font.pixelSize: 13; color: t.fg
                                }
                                MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onClicked: veil.setKinds([modelData.id], !parent.hidden) }
                                Accessible.role: Accessible.CheckBox
                                Accessible.name: modelData.label
                                Accessible.checked: hidden
                            }
                        }
                    }
                }
            }
        }
    }

    Reveal {
        on: picker.on; delay: picker.base + 400
        width: link.implicitWidth; height: link.implicitHeight
        PillButton {
            id: link; small: true; kind: "ghost"
            text: picker.advanced ? "Back to groups" : "Advanced selections"
            onClicked: picker.advanced = !picker.advanced
        }
    }
}

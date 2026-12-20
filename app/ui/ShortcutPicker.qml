import QtQuick

// Presets (system shortcuts) as toggle chips, plus shortcuts the user records themselves.
Column {
    id: picker
    property bool on: true
    property int base: 0
    property int columns: 3
    property real chipWidth: (width - (columns - 1) * 10) / columns
    Theme { id: t }
    spacing: 12

    Flow {
        width: picker.width
        spacing: 10
        Repeater {
            model: veil.presets
            Reveal {
                required property var modelData
                required property int index
                on: picker.on; delay: picker.base + index * 55; rise: 12
                width: picker.chipWidth; height: 72
                Chip {
                    anchors.fill: parent
                    label: modelData.label; hint: modelData.hint
                    selected: veil.shortcutLabels.indexOf(modelData.label) >= 0
                    onPicked: veil.toggleShortcut(modelData.label)
                }
            }
        }
        Repeater {
            model: veil.customShortcuts
            Reveal {
                required property var modelData
                on: picker.on; delay: 60
                width: picker.chipWidth; height: 72
                Chip {
                    anchors.fill: parent
                    label: modelData.label; hint: "Your shortcut"; selected: true; removable: true
                    onPicked: veil.removeShortcut(modelData.label)
                }
            }
        }
        Reveal {  // record your own
            on: picker.on; delay: picker.base + 320; rise: 12
            width: picker.chipWidth; height: 72
            Card {
                id: rec
                anchors.fill: parent; pad: 12; tilt: false
                selected: veil.recording
                Column {
                    anchors.centerIn: parent
                    spacing: 4
                    Text {
                        anchors.horizontalCenter: parent.horizontalCenter
                        text: veil.recording ? "Press your shortcut…" : "+  Record your own"
                        font.family: t.font; font.pixelSize: 14; font.weight: Font.Medium
                        color: veil.recording ? t.accentSoft : t.fg
                        SequentialAnimation on opacity {
                            running: veil.recording && t.motion; loops: Animation.Infinite
                            NumberAnimation { to: 0.45; duration: 650; easing.type: Easing.InOutSine }
                            NumberAnimation { to: 1; duration: 650; easing.type: Easing.InOutSine }
                            onStopped: parent.opacity = 1
                        }
                    }
                    Text {
                        anchors.horizontalCenter: parent.horizontalCenter
                        text: veil.recording ? "Esc to cancel" : (veil.platform === "mac" ? "e.g. ⇧⌘S from a screenshot app" : "e.g. Ctrl+Shift+S")
                        font.family: t.font; font.pixelSize: 11; color: t.muted
                    }
                }
                MouseArea {
                    anchors.fill: parent; anchors.margins: -rec.pad; cursorShape: Qt.PointingHandCursor
                    onClicked: veil.recording ? veil.stopRecording() : veil.startRecording()
                }
            }
        }
    }

    component Chip: Card {
        id: chip
        property string label
        property string hint
        property bool removable: false
        signal picked
        pad: 12; tilt: false
        Row {
            anchors.verticalCenter: parent.verticalCenter
            spacing: 12
            Keycap { anchors.verticalCenter: parent.verticalCenter; text: chip.label; big: true }
            Text {
                anchors.verticalCenter: parent.verticalCenter
                width: chip.width - 2 * chip.pad - 12 - x - 22
                text: chip.hint; wrapMode: Text.WordWrap
                font.family: t.font; font.pixelSize: 12; color: t.muted
            }
        }
        Rectangle {  // check / remove badge
            anchors { right: parent.right; top: parent.top; rightMargin: -chip.pad + 8; topMargin: -chip.pad + 8 }
            width: 18; height: 18; radius: 9
            color: chip.removable && chip.hovered ? t.warn : t.accent
            scale: chip.selected ? 1 : 0
            Behavior on scale { SpringAnimation { spring: 5; damping: 0.3; epsilon: 0.01 } }
            Text { anchors.centerIn: parent; text: chip.removable && chip.hovered ? "×" : "✓"; color: "white"; font.pixelSize: 11; font.bold: true }
        }
        MouseArea { anchors.fill: parent; anchors.margins: -chip.pad; cursorShape: Qt.PointingHandCursor; onClicked: chip.picked() }
    }
}

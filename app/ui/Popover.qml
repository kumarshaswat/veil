import QtQuick

// Left-click on the menu bar / tray icon: status, shortcuts, stats and quick actions.
Item {
    id: root
    width: 320
    height: col.y + col.height + 18 + footer.height + 14  // the window follows (ui.py)
    Theme { id: t }
    property bool shown: false
    Connections {
        target: veil
        function onPopoverOpened() { root.shown = false; again.restart() }
    }
    Timer { id: again; interval: 16; onTriggered: root.shown = true }
    Component.onCompleted: again.start()

    Rectangle {
        anchors.fill: parent
        radius: 18
        color: veil.glass ? "transparent" : t.bg  // the system glass is the background
        border.width: veil.glass ? 0 : 1; border.color: t.line
    }

    Column {
        id: col
        x: 14; y: 14; width: parent.width - 28
        spacing: 12

        Reveal {  // header: logo, status, on/off
            on: root.shown; delay: 0; width: col.width; height: 44; rise: 8
            Row {
                spacing: 12
                Logo { size: 40; glow: false; sheen: root.shown && !veil.paused; sheenDelay: 250 }
                Column {
                    anchors.verticalCenter: parent.verticalCenter
                    spacing: 2
                    Text { text: "Veil"; font.family: t.font; font.pixelSize: 16; font.weight: Font.DemiBold; color: t.fg }
                    Row {
                        spacing: 6
                        Rectangle {
                            anchors.verticalCenter: parent.verticalCenter
                            width: 7; height: 7; radius: 3.5
                            color: veil.paused ? t.warn : (veil.listening ? t.good : t.warn)
                        }
                        Text {
                            text: veil.paused ? "Paused" : (veil.listening ? "Protecting your screenshots" : "Can’t see your shortcut yet")
                            font.family: t.font; font.pixelSize: 12; color: t.muted
                        }
                    }
                }
            }
            Toggle {
                anchors { right: parent.right; verticalCenter: parent.verticalCenter }
                checked: !veil.paused
                onToggled: (on) => veil.setPaused(!on)
                Accessible.name: "Protection"
            }
        }

        Reveal {  // a warning when the shortcut can't be seen
            on: root.shown && !veil.listening && veil.platform === "mac"; delay: 40
            visible: !veil.listening && veil.platform === "mac"
            width: col.width; height: visible ? 56 : 0; rise: 8
            Rectangle {
                anchors.fill: parent; radius: 10; color: t.warnTint
                Text {
                    x: 12; width: parent.width - 100; anchors.verticalCenter: parent.verticalCenter
                    wrapMode: Text.WordWrap; font.family: t.font; font.pixelSize: 12; color: t.warn
                    text: "Allow Input Monitoring so Veil knows when you take a screenshot."
                }
                PillButton { anchors { right: parent.right; rightMargin: 10; verticalCenter: parent.verticalCenter } small: true; text: "Fix"; onClicked: veil.requestInputMonitoring() }
            }
        }

        Reveal {  // shortcuts
            on: root.shown; delay: 60; width: col.width; height: keys.height + 22; rise: 8
            Column {
                spacing: 8
                Text { text: "LISTENING FOR"; font.family: t.font; font.pixelSize: 10; font.letterSpacing: 1.4; font.weight: Font.Medium; color: t.faint }
                Flow {
                    id: keys
                    width: col.width; spacing: 6
                    Repeater { model: veil.shortcutLabels; Keycap { required property var modelData; text: modelData } }
                    Text { visible: veil.shortcutLabels.length === 0; text: "No shortcuts set"; font.family: t.font; font.pixelSize: 12; color: t.warn }
                }
            }
        }

        Reveal {  // stats
            on: root.shown; delay: 110; width: col.width; height: 84; rise: 8
            Row {
                spacing: 8
                Repeater {
                    model: [[veil.checks, "Screenshots checked"], [veil.caught, "Secrets caught"]]
                    Card {
                        required property var modelData
                        width: (col.width - 8) / 2; height: 84; pad: 12; radius: 12; tilt: false
                        Column {
                            anchors.bottom: parent.bottom
                            spacing: 2
                            Text { text: Number(modelData[0]).toLocaleString(Qt.locale(), "f", 0); font.family: t.font; font.pixelSize: 26; font.weight: Font.DemiBold; font.letterSpacing: -0.8; color: t.fg }
                            Text { text: modelData[1]; font.family: t.font; font.pixelSize: 11; color: t.muted }
                        }
                    }
                }
            }
        }

        Reveal {
            on: root.shown; delay: 150; width: col.width; height: 16; rise: 6
            Text { text: veil.lastCheck; font.family: t.font; font.pixelSize: 12; color: t.muted }
        }

        Rectangle { width: col.width; height: 1; color: t.line }

        Column {  // actions
            width: col.width
            spacing: 2
            Repeater {
                model: [
                    ["Check clipboard now", "checkClipboard"],
                    ["Open redacted screenshots", "openSavedFolder"],
                    ["Settings…", "openSettings"],
                    ["Welcome tour", "replayTour"]
                ]
                Reveal {
                    required property var modelData
                    required property int index
                    on: root.shown; delay: 190 + index * 35; width: col.width; height: 34; rise: 6
                    Rectangle {
                        anchors.fill: parent; radius: 8
                        color: rowMa.containsMouse ? (t.dark ? Qt.rgba(1, 1, 1, 0.07) : Qt.rgba(0.125, 0.129, 0.161, 0.06)) : "transparent"
                        Behavior on color { ColorAnimation { duration: 100 } }
                        Text { x: 10; anchors.verticalCenter: parent.verticalCenter; text: modelData[0]; font.family: t.font; font.pixelSize: 13; color: t.fg }
                        Text { anchors { right: parent.right; rightMargin: 10; verticalCenter: parent.verticalCenter } text: "›"; font.pixelSize: 16; color: t.faint }
                        MouseArea { id: rowMa; anchors.fill: parent; hoverEnabled: true; cursorShape: Qt.PointingHandCursor; onClicked: veil[modelData[1]]() }
                    }
                }
            }
        }
    }

    Item {  // footer
        id: footer
        anchors { left: parent.left; right: parent.right; bottom: parent.bottom; margins: 14 }
        height: 28
        Rectangle { anchors { left: parent.left; right: parent.right; top: parent.top; topMargin: -8 } height: 1; color: t.line }
        Text { anchors.verticalCenter: parent.verticalCenter; text: "Veil " + veil.version + "  ·  on-device"; font.family: t.font; font.pixelSize: 11; color: t.faint }
        PillButton { anchors { right: parent.right; verticalCenter: parent.verticalCenter } small: true; kind: "ghost"; text: "Quit"; onClicked: veil.quit() }
    }
}

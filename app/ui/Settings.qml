import QtQuick

// Right-click → Settings…  Shortcuts, permissions, general options and about.
Item {
    id: root
    width: 560; height: 640
    Theme { id: t }
    Rectangle { anchors.fill: parent; color: t.base }

    Flickable {
        anchors.fill: parent
        anchors.topMargin: 40
        contentHeight: col.height + 40
        clip: true
        boundsBehavior: Flickable.StopAtBounds

        Column {
            id: col
            x: 32; width: root.width - 64
            spacing: 28

            Row {
                spacing: 14
                Logo { size: 48; glow: false }
                Column {
                    anchors.verticalCenter: parent.verticalCenter
                    Text { text: "Settings"; font.family: t.font; font.pixelSize: 24; font.weight: Font.Medium; font.letterSpacing: -0.6; color: t.fg }
                    Text { text: "Veil " + veil.version; font.family: t.font; font.pixelSize: 12; color: t.muted }
                }
            }

            Section {
                title: "Screenshot shortcuts"
                note: "Veil reacts only to these keys. Click one to turn it off, or record your own."
                ShortcutPicker { width: col.width; columns: 2 }
            }

            Section {
                title: "What to hide"
                note: "Veil hides everything below by default. Switch off what you’re happy to share."
                KindPicker { width: col.width; listHeight: 100000 }
            }

            Section {
                title: "Permissions"
                Option {
                    label: "Input Monitoring"
                    detail: veil.platform !== "mac" ? "Not needed on Windows" : veil.inputMonitoring ? (veil.listening ? "Allowed" : "Allowed · relaunch Veil to finish") : "Off: Veil checks every copied image instead"
                    good: veil.inputMonitoring
                    PillButton {
                        visible: veil.platform === "mac" && (!veil.inputMonitoring || !veil.listening)
                        small: true; text: veil.inputMonitoring ? "Relaunch" : "Allow…"
                        onClicked: veil.inputMonitoring ? veil.relaunch() : veil.requestInputMonitoring()
                    }
                }
                Option {
                    visible: veil.platform === "mac"
                    label: "Screenshots to clipboard"
                    detail: veil.toClipboard ? "On" : "Off: hold ⌃ Control with your shortcut, or change it in Screenshot"
                    good: veil.toClipboard
                    PillButton { visible: !veil.toClipboard; small: true; kind: "ghost"; text: "Open Screenshot"; onClicked: veil.openScreenshotApp() }
                }
            }

            Section {
                title: "General"
                Option {
                    label: "Start Veil when I log in"
                    detail: veil.loginAvailable ? "" : "Available in the installed app"
                    Toggle { enabled: veil.loginAvailable; opacity: enabled ? 1 : 0.4; checked: veil.launchAtLogin; onToggled: (on) => veil.setLaunchAtLogin(on) }
                }
                Option {
                    label: "Keep a copy of redacted screenshots"
                    detail: "Saved to Pictures/Veil. Originals are never saved."
                    Toggle { checked: veil.saveCopies; onToggled: (on) => veil.setSaveCopies(on) }
                }
            }

            Section {
                title: "About"
                Row {
                    spacing: 10
                    PillButton { small: true; kind: "ghost"; text: "Replay welcome tour"; onClicked: veil.replayTour() }
                    PillButton { small: true; kind: "ghost"; text: "View on GitHub"; onClicked: veil.openRepo() }
                }
                Text { width: col.width; wrapMode: Text.WordWrap; text: "Open source under the MIT license. Everything runs on this computer: screenshots and their text are never uploaded."; font.family: t.font; font.pixelSize: 12; lineHeight: 1.3; color: t.muted }
            }
        }
    }

    component Section: Column {
        property string title
        property string note: ""
        default property alias items: body.data
        spacing: 10
        width: col.width
        Text { text: parent.title; font.family: t.font; font.pixelSize: 13; font.weight: Font.Medium; color: t.muted }
        Text { visible: parent.note !== ""; width: col.width; wrapMode: Text.WordWrap; text: parent.note; font.family: t.font; font.pixelSize: 12; color: t.muted }
        Column { id: body; spacing: 8; width: col.width }
    }

    component Option: Rectangle {
        id: opt
        property string label
        property string detail: ""
        property bool good: true
        default property alias control: slot.data
        width: col.width; height: 60; radius: 12
        color: t.card; border.width: 1; border.color: t.line
        Column {
            x: 16; anchors.verticalCenter: parent.verticalCenter
            width: parent.width - slot.width - 48
            spacing: 3
            Text { text: opt.label; font.family: t.font; font.pixelSize: 14; font.weight: Font.Medium; color: t.fg }
            Text { visible: opt.detail !== ""; width: parent.width; elide: Text.ElideRight; text: opt.detail; font.family: t.font; font.pixelSize: 12; color: opt.good ? t.muted : t.warn }
        }
        Row { id: slot; anchors { right: parent.right; rightMargin: 16; verticalCenter: parent.verticalCenter } spacing: 8 }
    }
}

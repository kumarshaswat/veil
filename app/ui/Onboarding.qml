import QtQuick
import QtQuick.Effects

// First-launch tour: intro → permissions → shortcut → try it → what Veil catches → what to hide → the editor → done.
// Each page staggers its contents in with springs (Reveal.qml); pages slide in the direction you move.
Item {
    id: root
    width: 920; height: 640
    focus: true
    Theme { id: t }

    readonly property int steps: 8
    property int step: 0
    property bool started: false
    readonly property string firstShortcut: veil.shortcutLabels.length ? veil.shortcutLabels[0] : (veil.platform === "mac" ? "⇧⌘4" : "Win+Shift+S")
    readonly property bool canContinue: true

    function restart() {
        started = false
        step = veil.takeResumeStep()  // after "quit and reopen" for a permission, come back to that page
        veil.practiceArmed = (step === 3)
        kick.restart()
        root.forceActiveFocus()
    }
    function go(i) {
        if (i < 0 || i >= steps) return
        veil.stopRecording()
        step = i
        veil.practiceArmed = (i === 3)
    }
    function next() { step === steps - 1 ? veil.finishOnboarding() : go(step + 1) }

    Timer { id: kick; interval: 80; onTriggered: root.started = true }
    Component.onCompleted: kick.start()
    Keys.onReturnPressed: next()
    Keys.onEnterPressed: next()
    Keys.onLeftPressed: if (step > 0) go(step - 1)
    Keys.onRightPressed: next()

    // autoplay for renders: VEIL_AUTOPLAY=1 (see ui.py)
    Timer {
        running: veil.autoplay > 0 && root.started; repeat: true
        interval: veil.autoplay
        onTriggered: {
            if (root.step === 3) veil.simulatePractice()
            if (root.step < root.steps - 1) root.go(root.step + 1)
        }
    }

    // ---------------------------------------------------------------- stage 1: ambient background
    Rectangle { anchors.fill: parent; color: t.base }
    Glass {
        id: glass
        anchors.fill: parent
        opacity: root.started ? 1 : 0
        glow: root.step === 0 || root.step === 7 ? 1 : 0.55
        center: root.step === 0 || root.step === 7 ? Qt.vector2d(0.86, 0.08) : Qt.vector2d(0.98, -0.06)
        Behavior on opacity { NumberAnimation { duration: 1400; easing.type: Easing.OutCubic } }
    }
    Rectangle {  // keeps text readable over the glow on content pages
        anchors.fill: parent
        color: t.bg
        opacity: root.step === 0 || root.step === 7 ? 0 : (veil.glass ? 0.12 : 0.35)
        Behavior on opacity { NumberAnimation { duration: 500 } }
    }

    // ---------------------------------------------------------------- pages
    component Page: Item {
        property int index
        readonly property bool on: root.started && root.step === index
        width: root.width; height: root.height
        visible: opacity > 0.01
        opacity: on ? 1 : 0
        x: on ? 0 : (index < root.step ? -70 : 70)
        Behavior on opacity { NumberAnimation { duration: on ? 260 : 180 } }
        Behavior on x { SpringAnimation { spring: 2.2; damping: 0.3; epsilon: 0.5 } }
    }

    // 0 · intro ------------------------------------------------------------
    Page {
        id: p0; index: 0
        Column {
            anchors.centerIn: parent
            anchors.verticalCenterOffset: -6
            spacing: 0
            Reveal {  // stage 2: logo
                on: p0.on; delay: 350; width: 104; height: 104; fromScale: 0.8; rise: 6; blur: 1
                anchors.horizontalCenter: parent.horizontalCenter
                Logo { size: 104; sheen: p0.on; sheenDelay: 950 }
            }
            Item { width: 1; height: 30 }
            Reveal {  // stage 3: type
                on: p0.on; delay: 750; width: 640; height: title.implicitHeight; blur: 0.9; rise: 18
                anchors.horizontalCenter: parent.horizontalCenter
                Column {
                    id: title
                    width: parent.width
                    Text {
                        width: parent.width; horizontalAlignment: Text.AlignHCenter
                        text: "Screenshots that"
                        font.family: t.font; font.pixelSize: 44; font.weight: Font.Medium; font.letterSpacing: -1.4
                        lineHeight: 1.05; color: t.muted
                    }
                    Item {  // second line is "redacted" first: a bar sweeps over it, then lifts off to show the words
                        width: parent.width; height: line2.implicitHeight
                        Text {
                            id: line2
                            width: parent.width; horizontalAlignment: Text.AlignHCenter
                            text: "hide your secrets."
                            font.family: t.font; font.pixelSize: 44; font.weight: Font.Medium; font.letterSpacing: -1.4
                            lineHeight: 1.05; color: t.fg
                            opacity: wipe.shown ? 1 : 0
                        }
                        Rectangle {
                            id: wipe
                            property bool shown: !t.motion
                            readonly property real x0: (parent.width - line2.contentWidth) / 2 - 8
                            readonly property real full: line2.contentWidth + 16
                            x: x0; y: line2.height * 0.14; height: line2.height * 0.76; width: 0
                            radius: 8; color: t.accent
                            SequentialAnimation {
                                running: p0.on && t.motion
                                onStopped: if (!p0.on) { wipe.width = 0; wipe.shown = false }
                                PauseAnimation { duration: 1000 }
                                NumberAnimation { target: wipe; property: "width"; from: 0; to: wipe.full; duration: 380; easing.type: Easing.OutCubic }
                                PropertyAction { target: wipe; property: "shown"; value: true }
                                PauseAnimation { duration: 120 }
                                ParallelAnimation {
                                    NumberAnimation { target: wipe; property: "x"; from: wipe.x0; to: wipe.x0 + wipe.full; duration: 460; easing.type: Easing.InOutCubic }
                                    NumberAnimation { target: wipe; property: "width"; from: wipe.full; to: 0; duration: 460; easing.type: Easing.InOutCubic }
                                }
                            }
                        }
                    }
                }
            }
            Item { width: 1; height: 14 }
            Reveal {
                on: p0.on; delay: 1500; width: 460; height: sub0.implicitHeight
                anchors.horizontalCenter: parent.horizontalCenter
                Text {
                    id: sub0
                    width: parent.width; horizontalAlignment: Text.AlignHCenter; wrapMode: Text.WordWrap
                    text: "Veil checks every screenshot and blacks out keys, passwords and personal data before you paste. Let’s get you set up."
                    font.family: t.font; font.pixelSize: 15; lineHeight: 1.3; color: t.fg; opacity: 0.74
                }
            }
            Item { width: 1; height: 28 }
            Reveal {  // stage 4: action
                on: p0.on; delay: 1750; width: start.implicitWidth; height: start.implicitHeight; fromScale: 0.9
                anchors.horizontalCenter: parent.horizontalCenter
                PillButton { id: start; kind: "hero"; text: "Get Started"; hint: "⏎"; onClicked: root.next() }
            }
        }
        Reveal {
            on: p0.on; delay: 2000; width: parent.width; height: 20; rise: 6
            anchors.bottom: parent.bottom; anchors.bottomMargin: 26
            Text {
                width: parent.width; horizontalAlignment: Text.AlignHCenter
                text: "100% on-device  ·  Open source  ·  Veil " + veil.version
                font.family: t.font; font.pixelSize: 12; color: t.faint
            }
        }
    }

    // 1 · permissions ------------------------------------------------------
    Page {
        id: p1; index: 1
        Column {
            anchors.horizontalCenter: parent.horizontalCenter
            y: 64
            spacing: 30
            StepHeader {
                on: p1.on; anchors.horizontalCenter: parent.horizontalCenter
                title: veil.platform === "mac" ? "Two quick things on your Mac" : "Nothing to allow on Windows"
                sub: veil.platform === "mac" ? "Veil needs to notice your screenshot shortcut and see the image you capture. Nothing leaves this computer."
                                             : "Windows lets Veil see your screenshot shortcut and the clipboard without extra permissions."
            }
            Column {
                spacing: 12
                anchors.horizontalCenter: parent.horizontalCenter
                Reveal {
                    on: p1.on; delay: 380; width: 640; height: 112
                    SetupRow {
                        anchors.fill: parent
                        glyph: "⌘"
                        title: "Input Monitoring"
                        body: veil.platform !== "mac" ? "Veil listens only for the screenshot shortcuts you pick next."
                            : veil.inputMonitoring ? "Lets Veil notice the screenshot shortcut you pick next. It listens for those keys only and never records typing."
                            : "Lets Veil notice your screenshot shortcut. Already on in System Settings? After an update, remove Veil with − and add it again."
                        done: veil.inputMonitoring
                        doneText: veil.listening || veil.platform !== "mac" ? "Allowed" : "Allowed · relaunch to finish"
                        action: !veil.inputMonitoring ? "Allow…" : (!veil.listening && veil.platform === "mac" ? "Relaunch" : "")
                        onActivated: veil.inputMonitoring ? veil.relaunch(1) : veil.requestInputMonitoring()
                    }
                }
                Reveal {
                    on: p1.on; delay: 470; width: 640; height: 112
                    SetupRow {
                        anchors.fill: parent
                        glyph: "clip"
                        title: "Screenshots go to the clipboard"
                        body: veil.platform === "mac"
                              ? (veil.toClipboard ? "Your screenshots are copied, so Veil can check them before you paste."
                                                  : "macOS saves screenshots as files by default. Hold ⌃ Control with your shortcut, or switch Screenshot → Options → Clipboard.")
                              : "Snipping Tool and Print Screen copy to the clipboard, which is where Veil checks."
                        done: veil.toClipboard
                        doneText: "Set"
                        warn: true
                        action: veil.toClipboard ? "" : "Open Screenshot"
                        onActivated: veil.openScreenshotApp()
                    }
                }
            }
        }
    }

    // 2 · shortcut -------------------------------------------------------
    Page {
        id: p2; index: 2
        Column {
            anchors.horizontalCenter: parent.horizontalCenter
            y: 64
            spacing: 28
            StepHeader {
                on: p2.on; anchors.horizontalCenter: parent.horizontalCenter
                title: "How do you take screenshots?"
                sub: "Pick every shortcut you use, or record your own if a screenshot app gives you a different one. Veil reacts to these keys only."
            }
            ShortcutPicker {
                on: p2.on; base: 360
                width: 690
                anchors.horizontalCenter: parent.horizontalCenter
            }
        }
    }

    // 3 · try it ----------------------------------------------------------
    Page {
        id: p3; index: 3
        readonly property bool caught: veil.practiceCount > 0
        Column {
            anchors.horizontalCenter: parent.horizontalCenter
            y: 64
            spacing: 26
            StepHeader {
                on: p3.on; anchors.horizontalCenter: parent.horizontalCenter
                title: p3.caught ? "Caught it" : "Take a screenshot of this card"
                sub: p3.caught ? "That editor is what you’ll see whenever Veil finds something. Clean screenshots just get a quick check mark."
                               : "Use " + root.firstShortcut + " and drag over the card. Everything on it is fake."
            }
            Reveal {
                on: p3.on; delay: 380; width: 560; height: 176; fromScale: 0.94; blur: 0.8
                anchors.horizontalCenter: parent.horizontalCenter
                Rectangle {  // practice card: dark terminal with fake secrets
                    id: practice
                    anchors.fill: parent
                    radius: 14
                    color: t.code
                    border.width: p3.caught ? 2 : 1
                    border.color: p3.caught ? t.good : Qt.rgba(1, 1, 1, 0.12)
                    Behavior on border.color { ColorAnimation { duration: 300 } }
                    Column {
                        x: 22; y: 18; spacing: 9
                        Row {
                            spacing: 6
                            Repeater { model: ["#ff5f57", "#febc2e", "#28c840"]; Rectangle { width: 10; height: 10; radius: 5; color: modelData } }
                        }
                        Item { width: 1; height: 2 }
                        Text { text: "$ cat .env"; font.family: t.mono; font.pixelSize: 16; color: "#9395b8" }
                        Text { text: "AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE"; font.family: t.mono; font.pixelSize: 16; color: "#eceaf7" }
                        Text { text: "DB_PASSWORD=Hunter2-Veil-Demo!"; font.family: t.mono; font.pixelSize: 16; color: "#eceaf7" }
                        Text { text: "SUPPORT_EMAIL=maria.gonzalez@example.com"; font.family: t.mono; font.pixelSize: 16; color: "#eceaf7" }
                    }
                }
            }
            Reveal {
                on: p3.on; delay: 520; width: 560; height: 34
                anchors.horizontalCenter: parent.horizontalCenter
                Row {
                    anchors.horizontalCenter: parent.horizontalCenter
                    spacing: 10
                    Rectangle {
                        anchors.verticalCenter: parent.verticalCenter
                        width: 8; height: 8; radius: 4
                        color: p3.caught ? t.good : t.accentSoft
                    }
                    Text {
                        anchors.verticalCenter: parent.verticalCenter
                        text: p3.caught ? "Veil found " + veil.practiceCount + " sensitive items and blacked them out."
                                        : (veil.toClipboard || veil.platform !== "mac" ? "Waiting for your screenshot…" : "Waiting… tip: hold ⌃ Control so the screenshot goes to the clipboard")
                        font.family: t.font; font.pixelSize: 13; color: p3.caught ? t.good : t.muted
                    }
                }
            }
        }
    }

    // 4 · what Veil catches (bento) ------------------------------------------
    Page {
        id: p4; index: 4
        Column {
            anchors.horizontalCenter: parent.horizontalCenter
            y: 54
            spacing: 18
            StepHeader {
                on: p4.on; anchors.horizontalCenter: parent.horizontalCenter
                title: "It catches what you’d miss"
                sub: "Hover a card to peek at what was hidden."
            }
            Grid {
                id: bento
                anchors.horizontalCenter: parent.horizontalCenter
                columns: 3; spacing: 10
                readonly property var cols: [262, 316, 262]
                readonly property var rows: [96, 140, 96]
                // ring order for the assemble: [cell, delay order, dx, dy]
                Repeater {
                    model: [
                        { kind: "line", eyebrow: "API keys & tokens", before: "AWS_SECRET=", secret: "wJalrXUtnFEMI", after: "" },
                        { kind: "line", eyebrow: "Passwords in chat", before: "password is ", secret: "Tr0ub4dor&3", after: "", sans: true },
                        { kind: "stat", big: "25+", small: "kinds of secrets and personal data" },
                        { kind: "line", eyebrow: "Cards & bank numbers", before: "4242 ", secret: "4242 4242", after: " 4242" },
                        { kind: "hero" },
                        { kind: "line", eyebrow: "Names in chats", before: "", secret: "Maria Gonzalez", after: "  10:42 AM", sans: true },
                        { kind: "stat", big: "0.2 s", small: "to check a screenshot, on this computer" },
                        { kind: "line", eyebrow: "Emails & phones", before: "", secret: "maria@example.com", after: "", sans: true },
                        { kind: "stat", big: "Blackout", small: "by default. Blur can be undone; black bars can’t." }
                    ]
                    Reveal {
                        id: cell
                        required property var modelData
                        required property int index
                        readonly property int col: index % 3
                        readonly property int row: Math.floor(index / 3)
                        readonly property bool hero: modelData.kind === "hero"
                        width: bento.cols[col]; height: bento.rows[row]
                        on: p4.on
                        delay: hero ? 260 : 620 + [0, 1, 2, 7, 0, 3, 6, 5, 4][index] * 70
                        fromScale: hero ? 1.14 : 0.94
                        riseX: hero ? 0 : (col - 1) * 26
                        rise: hero ? 0 : (row - 1) * 22
                        blur: hero ? 1 : 0.6
                        z: hero ? 2 : 1

                        Card {
                            id: card
                            anchors.fill: parent
                            visible: !cell.hero
                            pad: 16
                            Column {
                                visible: cell.modelData.kind === "line"
                                anchors.bottom: parent.bottom
                                spacing: 10
                                Text { text: cell.modelData.eyebrow || ""; font.family: t.font; font.pixelSize: 12; color: t.muted }
                                Redaction {
                                    before: cell.modelData.before || ""; secret: cell.modelData.secret || ""; after: cell.modelData.after || ""
                                    mono: !cell.modelData.sans; size: 14
                                    on: p4.on; delay: cell.delay + 450; peek: card.hovered
                                }
                            }
                            Column {
                                visible: cell.modelData.kind === "stat"
                                anchors.bottom: parent.bottom
                                spacing: 4
                                Text { text: cell.modelData.big || ""; font.family: t.font; font.pixelSize: 30; font.weight: Font.Medium; font.letterSpacing: -1; color: t.fg }
                                Text { width: card.width - 32; wrapMode: Text.WordWrap; text: cell.modelData.small || ""; font.family: t.font; font.pixelSize: 12; color: t.muted }
                            }
                        }
                        Item {  // the hero card: glass glow, logo, the promise
                            anchors.fill: parent
                            visible: cell.hero
                            layer.enabled: true
                            layer.effect: MultiEffect { maskEnabled: true; maskSource: heroMask; shadowEnabled: false }
                            Rectangle { anchors.fill: parent; color: "#202129" }
                            Glass { anchors.fill: parent; center: Qt.vector2d(0.75, 0.25); glow: 1; strips: 5 }
                            Logo { x: 18; y: 16; size: 26; glow: false; sheen: p4.on; sheenDelay: 900 }
                            Text { x: 52; y: 21; text: "Veil"; font.family: t.font; font.pixelSize: 14; font.weight: Font.Medium; color: "#f3f1fb" }
                            Column {
                                x: 18; anchors.bottom: parent.bottom; anchors.bottomMargin: 16
                                spacing: 4
                                Text { text: "Never leaves your computer"; font.family: t.font; font.pixelSize: 20; font.weight: Font.Medium; font.letterSpacing: -0.5; color: "#f3f1fb" }
                                Text { text: "Everything runs on-device."; font.family: t.font; font.pixelSize: 12; color: Qt.rgba(0.95, 0.94, 0.98, 0.75) }
                            }
                        }
                        Item { id: heroMask; anchors.fill: parent; visible: false; layer.enabled: true; Rectangle { anchors.fill: parent; radius: 16 } }
                    }
                }
            }
        }
    }

    // 5 · what to hide ------------------------------------------------------
    Page {
        id: pk; index: 5
        Column {
            anchors.horizontalCenter: parent.horizontalCenter
            y: 64
            spacing: 26
            StepHeader {
                on: pk.on; anchors.horizontalCenter: parent.horizontalCenter
                title: "What should Veil hide?"
                sub: "Everything is on. Turn off what you’re happy to share, like names."
            }
            KindPicker {
                on: pk.on; base: 340
                width: 640; listHeight: 300
                anchors.horizontalCenter: parent.horizontalCenter
            }
        }
    }

    // 6 · the editor -------------------------------------------------------
    Page {
        id: p5; index: 6
        Column {
            anchors.horizontalCenter: parent.horizontalCenter
            y: 64
            spacing: 30
            StepHeader {
                on: p5.on; anchors.horizontalCenter: parent.horizontalCenter
                title: "You get the final say"
                sub: "The editor opens with everything blacked out. Adjust it, then paste as usual."
            }
            Row {
                anchors.horizontalCenter: parent.horizontalCenter
                spacing: 34
                Reveal {
                    on: p5.on; delay: 360; width: 380; height: 236; fromScale: 0.94; blur: 0.8
                    EditorDemo { anchors.fill: parent; running: p5.on }
                }
                Column {
                    spacing: 14
                    anchors.verticalCenter: parent.verticalCenter
                    Repeater {
                        model: [
                            { keys: ["Click"], text: "a box to switch between blackout, blur and visible" },
                            { keys: ["Drag"], text: "anywhere to hide something Veil missed" },
                            { keys: ["⏎"], text: "copies the clean image, ready to paste" },
                            { keys: ["Esc"], text: "keeps your original instead" }
                        ]
                        Reveal {
                            required property var modelData
                            required property int index
                            on: p5.on; delay: 520 + index * 80; riseX: 14; rise: 0
                            width: 300; height: 30
                            Row {
                                spacing: 10
                                Keycap { anchors.verticalCenter: parent.verticalCenter; text: modelData.keys[0] }
                                Text {
                                    anchors.verticalCenter: parent.verticalCenter
                                    width: 300 - x; wrapMode: Text.WordWrap
                                    text: modelData.text; font.family: t.font; font.pixelSize: 13; color: t.fg
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    // 7 · done -------------------------------------------------------------
    Page {
        id: p6; index: 7
        Column {
            anchors.centerIn: parent
            anchors.verticalCenterOffset: -24
            spacing: 0
            Reveal {
                on: p6.on; delay: 200; width: 84; height: 84; fromScale: 0.8; blur: 1
                anchors.horizontalCenter: parent.horizontalCenter
                Logo { size: 84; sheen: p6.on; sheenDelay: 700 }
            }
            Item { width: 1; height: 24 }
            Reveal {
                on: p6.on; delay: 420; width: 600; height: done.implicitHeight; blur: 0.9
                anchors.horizontalCenter: parent.horizontalCenter
                Text { id: done; width: parent.width; horizontalAlignment: Text.AlignHCenter; text: "You’re all set"; font.family: t.font; font.pixelSize: 40; font.weight: Font.Medium; font.letterSpacing: -1.2; color: t.fg }
            }
            Item { width: 1; height: 10 }
            Reveal {
                on: p6.on; delay: 540; width: 520; height: doneSub.implicitHeight
                anchors.horizontalCenter: parent.horizontalCenter
                Text {
                    id: doneSub
                    width: parent.width; horizontalAlignment: Text.AlignHCenter; wrapMode: Text.WordWrap
                    text: "Veil now runs " + (veil.platform === "mac" ? "in your menu bar" : "in your system tray") + " and checks every screenshot you take with " + root.firstShortcut + "."
                    font.family: t.font; font.pixelSize: 15; lineHeight: 1.3; color: t.fg; opacity: 0.78
                }
            }
            Item { width: 1; height: 28 }
            Reveal {
                on: p6.on; delay: 700; width: 560; height: 92; fromScale: 0.95
                anchors.horizontalCenter: parent.horizontalCenter
                MenuBarHint { anchors.fill: parent; running: p6.on }
            }
            Item { width: 1; height: 28 }
            Reveal {
                on: p6.on; delay: 900; width: finish.implicitWidth; height: finish.implicitHeight; fromScale: 0.9
                anchors.horizontalCenter: parent.horizontalCenter
                PillButton { id: finish; kind: "hero"; text: "Start using Veil"; hint: "⏎"; onClicked: veil.finishOnboarding() }
            }
        }
    }

    // ---------------------------------------------------------------- bottom bar
    Item {
        id: bar
        anchors { left: parent.left; right: parent.right; bottom: parent.bottom }
        height: 76
        opacity: root.started && root.step > 0 && root.step < root.steps - 1 ? 1 : 0
        visible: opacity > 0.01
        Behavior on opacity { NumberAnimation { duration: 300 } }
        Rectangle { anchors { left: parent.left; right: parent.right; top: parent.top } height: 1; color: t.line }
        Row {  // progress segments, top right (opposite the window buttons)
            parent: root
            anchors { right: parent.right; rightMargin: 24; top: parent.top; topMargin: 20 }
            opacity: bar.opacity
            spacing: 6
            Repeater {
                model: root.steps - 2
                Rectangle {
                    required property int index
                    width: index + 1 === root.step ? 34 : 18; height: 4; radius: 2
                    color: index + 1 <= root.step ? t.accent : t.line
                    Behavior on width { SpringAnimation { spring: 4; damping: 0.35; epsilon: 0.2 } }
                    Behavior on color { ColorAnimation { duration: 250 } }
                }
            }
        }
        Row {
            anchors { right: parent.right; rightMargin: 24; verticalCenter: parent.verticalCenter }
            spacing: 10
            PillButton { kind: "ghost"; text: "Back"; onClicked: root.go(root.step - 1) }
            PillButton {
                kind: "primary"
                hint: "⏎"
                text: root.step === 1 && !veil.inputMonitoring ? "Skip for now"
                    : root.step === 3 && veil.practiceCount === 0 ? "Skip"
                    : "Continue"
                onClicked: root.next()
            }
        }
    }

    // ---------------------------------------------------------------- pieces
    component SetupRow: Card {
        id: row
        property string glyph
        property string title
        property string body
        property bool done: false
        property string doneText: "Allowed"
        property string action: ""
        property bool warn: false
        signal activated
        tilt: false; pad: 20
        Rectangle {
            id: icon
            width: 44; height: 44; radius: 12
            anchors.verticalCenter: parent.verticalCenter
            color: row.done ? t.goodTint : t.accentTint
            Behavior on color { ColorAnimation { duration: 300 } }
            Text { visible: row.glyph !== "clip"; anchors.centerIn: parent; text: row.glyph; font.pixelSize: 20; color: row.done ? t.good : t.accentSoft }
            Item {  // clipboard
                visible: row.glyph === "clip"; anchors.centerIn: parent; width: 18; height: 22
                Rectangle { anchors.fill: parent; anchors.topMargin: 2; radius: 3; color: "transparent"; border.width: 2; border.color: row.done ? t.good : t.accentSoft }
                Rectangle { anchors.horizontalCenter: parent.horizontalCenter; width: 10; height: 6; radius: 2; color: row.done ? t.good : t.accentSoft }
            }
        }
        Column {
            x: icon.width + 16
            width: parent.width - x - 150
            anchors.verticalCenter: parent.verticalCenter
            spacing: 5
            Text { text: row.title; font.family: t.font; font.pixelSize: 15; font.weight: Font.Medium; color: t.fg }
            Text { width: parent.width; wrapMode: Text.WordWrap; text: row.body; font.family: t.font; font.pixelSize: 13; lineHeight: 1.25; color: t.muted }
        }
        Item {
            anchors { right: parent.right; verticalCenter: parent.verticalCenter }
            width: 140; height: 40
            Rectangle {  // status pill
                anchors { right: parent.right; verticalCenter: parent.verticalCenter }
                visible: row.done && row.action === ""
                width: pillText.implicitWidth + 30; height: 28; radius: 14
                color: t.goodTint
                scale: visible ? 1 : 0.6
                Behavior on scale { SpringAnimation { spring: 4; damping: 0.3; epsilon: 0.01 } }
                Text { id: pillText; anchors.centerIn: parent; text: "✓  " + row.doneText; font.family: t.font; font.pixelSize: 12; font.weight: Font.Medium; color: t.good }
            }
            PillButton {
                anchors { right: parent.right; verticalCenter: parent.verticalCenter }
                visible: row.action !== ""
                small: true; kind: row.done ? "ghost" : "primary"
                text: row.action
                onClicked: row.activated()
            }
        }
    }

    component EditorDemo: Item {  // loop: cursor clicks a box through blackout → blur → visible
        id: demo
        property bool running: false
        property int mode: 0  // 0 black, 1 blur, 2 visible
        Rectangle {
            anchors.fill: parent; radius: 16
            color: t.dark ? "#1b1c23" : "#ffffff"
            border.width: 1; border.color: t.line
        }
        Text { x: 18; y: 14; text: "1 sensitive item found"; font.family: t.font; font.pixelSize: 13; font.weight: Font.Medium; color: t.fg }
        Rectangle {
            id: shot
            x: 18; y: 42; width: parent.width - 36; height: 136; radius: 8
            color: "#f7f7fa"
            Column {
                x: 14; y: 14; spacing: 10
                Text { text: "Kevin Patel  10:44 AM"; font.family: t.font; font.pixelSize: 12; font.weight: Font.Medium; color: "#202129" }
                Text { text: "can you send me the staging login?"; font.family: t.font; font.pixelSize: 12; color: "#202129" }
                Text { text: "Maria Gonzalez  10:45 AM"; font.family: t.font; font.pixelSize: 12; font.weight: Font.Medium; color: "#202129" }
                Row {
                    Text { text: "username is admin and password is "; font.family: t.font; font.pixelSize: 12; color: "#202129" }
                    Item {
                        id: secret
                        width: pw.implicitWidth + 6; height: pw.implicitHeight + 4
                        Text { id: pw; x: 3; y: 2; text: "Tr0ub4dor&3"; font.family: t.font; font.pixelSize: 12; color: "#202129"; layer.enabled: demo.mode === 1; layer.effect: MultiEffect { blurEnabled: true; blur: 0.6; blurMax: 16 } }
                        Rectangle { anchors.fill: parent; color: "#000"; opacity: demo.mode === 0 ? 1 : 0; Behavior on opacity { NumberAnimation { duration: 180 } } }
                        Rectangle { anchors.fill: parent; color: "transparent"; border.width: 1.5; border.color: "#ff6b6b"; radius: 2 }
                    }
                }
            }
        }
        Rectangle {  // mode pill above the box
            x: shot.x + 14 + 214 - 10; y: shot.y + 74 - 4
            width: modeText.implicitWidth + 20; height: 22; radius: 11
            color: "#202129"; border.width: 1; border.color: "#ff6b6b"
            opacity: cursor.over ? 1 : 0
            Behavior on opacity { NumberAnimation { duration: 150 } }
            Text { id: modeText; anchors.centerIn: parent; text: "Password  ·  " + ["Blackout", "Blur", "Visible"][demo.mode]; font.family: t.font; font.pixelSize: 11; color: "#eceaf7" }
        }
        Row {
            anchors { right: parent.right; bottom: parent.bottom; margins: 14 }
            spacing: 8
            Rectangle { width: 92; height: 28; radius: 14; color: t.dark ? "#2c2d3a" : "#ecebf5"; Text { anchors.centerIn: parent; text: "Keep original"; font.family: t.font; font.pixelSize: 11; color: t.fg } }
            Rectangle { width: 62; height: 28; radius: 14; color: t.accent; Text { anchors.centerIn: parent; text: "Done"; font.family: t.font; font.pixelSize: 11; font.weight: Font.Medium; color: "#f3f1fb" } }
        }
        Item {  // the cursor
            id: cursor
            property bool over: false
            x: 300; y: 200; width: 16; height: 22
            visible: t.motion
            Canvas {
                anchors.fill: parent
                onPaint: {
                    var c = getContext("2d"); c.reset()
                    c.fillStyle = "#ffffff"; c.strokeStyle = "#000000"; c.lineWidth = 1.2
                    c.beginPath(); c.moveTo(1, 1); c.lineTo(1, 17); c.lineTo(5, 13); c.lineTo(8, 20); c.lineTo(11, 19); c.lineTo(8, 12); c.lineTo(14, 12); c.closePath()
                    c.fill(); c.stroke()
                }
            }
            Rectangle {  // click ripple
                id: ripple
                x: -9; y: -9; width: 20; height: 20; radius: 10
                color: "transparent"; border.width: 2; border.color: t.accentSoft; opacity: 0
            }
        }
        SequentialAnimation {
            running: demo.running && t.motion
            loops: Animation.Infinite
            ScriptAction { script: { demo.mode = 0; cursor.over = false } }
            PauseAnimation { duration: 700 }
            ParallelAnimation {
                SpringAnimation { target: cursor; property: "x"; to: shot.x + 14 + 214 + 30; spring: 2.5; damping: 0.4 }
                SpringAnimation { target: cursor; property: "y"; to: shot.y + 74 + 24; spring: 2.5; damping: 0.4 }
            }
            ScriptAction { script: cursor.over = true }
            PauseAnimation { duration: 500 }
            ScriptAction { script: demo.mode = 1 }
            ParallelAnimation { NumberAnimation { target: ripple; property: "opacity"; from: 1; to: 0; duration: 420 } NumberAnimation { target: ripple; property: "scale"; from: 0.4; to: 1.6; duration: 420 } }
            PauseAnimation { duration: 700 }
            ScriptAction { script: demo.mode = 2 }
            ParallelAnimation { NumberAnimation { target: ripple; property: "opacity"; from: 1; to: 0; duration: 420 } NumberAnimation { target: ripple; property: "scale"; from: 0.4; to: 1.6; duration: 420 } }
            PauseAnimation { duration: 900 }
            ScriptAction { script: demo.mode = 0 }
            ParallelAnimation { NumberAnimation { target: ripple; property: "opacity"; from: 1; to: 0; duration: 420 } NumberAnimation { target: ripple; property: "scale"; from: 0.4; to: 1.6; duration: 420 } }
            PauseAnimation { duration: 600 }
            ScriptAction { script: cursor.over = false }
            ParallelAnimation {
                SpringAnimation { target: cursor; property: "x"; to: 300; spring: 2; damping: 0.4 }
                SpringAnimation { target: cursor; property: "y"; to: 200; spring: 2; damping: 0.4 }
            }
            PauseAnimation { duration: 800 }
        }
    }

    component MenuBarHint: Item {  // a little menu bar with Veil's icon and what each click does
        id: mb
        property bool running: false
        Rectangle {
            id: strip
            anchors.horizontalCenter: parent.horizontalCenter
            width: 300; height: 30; radius: 9
            color: t.dark ? Qt.rgba(1, 1, 1, 0.08) : Qt.rgba(1, 1, 1, 0.8)
            border.width: 1; border.color: t.line
            Row {
                anchors { right: parent.right; rightMargin: 12; verticalCenter: parent.verticalCenter }
                spacing: 14
                Repeater { model: 3; Rectangle { anchors.verticalCenter: parent.verticalCenter; width: 14; height: 10; radius: 3; color: t.faint; opacity: 0.6 } }
                Item {
                    width: 18; height: 18
                    anchors.verticalCenter: parent.verticalCenter
                    Rectangle {
                        anchors.centerIn: parent; width: 30; height: 24; radius: 6; color: t.accentTint
                    }
                    Column {  // template icon: three bars
                        anchors.centerIn: parent; spacing: 2
                        Rectangle { width: 14; height: 3; radius: 1; color: t.fg; opacity: 0.55 }
                        Rectangle { width: 14; height: 5; radius: 1; color: t.fg }
                        Rectangle { width: 8; height: 3; radius: 1; color: t.fg; opacity: 0.55 }
                    }
                }
                Text { anchors.verticalCenter: parent.verticalCenter; text: "9:41"; font.family: t.font; font.pixelSize: 12; font.weight: Font.Medium; color: t.fg }
            }
        }
        Row {
            anchors { horizontalCenter: parent.horizontalCenter; top: strip.bottom; topMargin: 16 }
            spacing: 28
            Repeater {
                model: [["Left-click", "status & quick actions"], ["Right-click", "settings & quit"]]
                Row {
                    required property var modelData
                    spacing: 8
                    Keycap { text: modelData[0] }
                    Text { anchors.verticalCenter: parent.verticalCenter; text: modelData[1]; font.family: t.font; font.pixelSize: 13; color: t.muted }
                }
            }
        }
    }
}

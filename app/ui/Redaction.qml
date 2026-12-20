import QtQuick

// A line of example text with a black bar that sweeps over the secret part. `peek` slides it away.
Row {
    id: r
    property string before: ""
    property string secret: ""
    property string after: ""
    property bool on: false
    property bool peek: false
    property int delay: 400
    property int size: 13
    property bool mono: true
    property bool shown: false
    Theme { id: t }
    spacing: 0
    Timer { interval: r.delay; running: r.on; onTriggered: r.shown = true }
    onOnChanged: if (!on) shown = false
    Text { text: r.before; font.family: r.mono ? t.mono : t.font; font.pixelSize: r.size; color: t.fg }
    Item {
        width: secretText.implicitWidth; height: secretText.implicitHeight
        Text { id: secretText; text: r.secret; font.family: r.mono ? t.mono : t.font; font.pixelSize: r.size; color: t.fg }
        Rectangle {
            id: bar
            height: parent.height + 2; y: -1; radius: 2
            color: t.redact
            width: (r.shown && !r.peek) ? parent.width : 0
            Behavior on width { SpringAnimation { spring: 3; damping: 0.34; epsilon: 0.2 } }
        }
    }
    Text { text: r.after; font.family: r.mono ? t.mono : t.font; font.pixelSize: r.size; color: t.fg }
}

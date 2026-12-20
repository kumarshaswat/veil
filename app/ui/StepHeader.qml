import QtQuick

Column {
    id: h
    property bool on: false
    property string eyebrow
    property string title
    property string sub
    property int base: 120
    Theme { id: t }
    spacing: 10
    width: 640
    Reveal {
        on: h.on; delay: h.base; width: h.width; height: eyebrowText.implicitHeight
        Text { id: eyebrowText; width: parent.width; horizontalAlignment: Text.AlignHCenter; text: h.eyebrow.toUpperCase(); font.family: t.font; font.pixelSize: 11; font.letterSpacing: 1.6; font.weight: Font.Medium; color: t.accentSoft }
    }
    Reveal {
        on: h.on; delay: h.base + 80; width: h.width; height: titleText.implicitHeight; blur: 0.8
        Text { id: titleText; width: parent.width; horizontalAlignment: Text.AlignHCenter; wrapMode: Text.WordWrap; text: h.title; font.family: t.font; font.pixelSize: 30; font.weight: Font.DemiBold; font.letterSpacing: -0.8; color: t.fg }
    }
    Reveal {
        on: h.on; delay: h.base + 170; width: h.width; height: subText.implicitHeight
        Text { id: subText; width: parent.width; horizontalAlignment: Text.AlignHCenter; wrapMode: Text.WordWrap; text: h.sub; font.family: t.font; font.pixelSize: 14; lineHeight: 1.25; color: t.muted }
    }
}

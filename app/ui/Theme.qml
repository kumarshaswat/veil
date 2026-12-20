import QtQuick

// Colours from the website (site/app/globals.css), dark and light, plus motion settings.
QtObject {
    readonly property bool dark: veil.dark
    readonly property bool motion: !veil.reduceMotion
    readonly property color bg: dark ? "#202129" : "#ecebf5"
    // over native frosted glass the base is see-through; without it, solid
    readonly property color base: veil.glass ? (dark ? Qt.rgba(0.11, 0.115, 0.14, 0.62) : Qt.rgba(0.93, 0.925, 0.965, 0.55)) : bg
    readonly property color card: dark ? Qt.rgba(0.153, 0.157, 0.196, 0.78) : Qt.rgba(1, 1, 1, 0.72)
    readonly property color cardHover: dark ? Qt.rgba(0.20, 0.205, 0.25, 0.92) : Qt.rgba(1, 1, 1, 0.95)
    readonly property color fg: dark ? "#eceaf7" : "#202129"
    readonly property color muted: dark ? "#9395b8" : "#5f6180"
    readonly property color faint: dark ? Qt.rgba(0.576, 0.584, 0.722, 0.55) : Qt.rgba(0.373, 0.38, 0.502, 0.6)
    readonly property color line: dark ? Qt.rgba(0.925, 0.918, 0.969, 0.10) : Qt.rgba(0.125, 0.129, 0.161, 0.12)
    readonly property color accent: "#5359bb"
    readonly property color accentSoft: dark ? "#dabbe9" : "#3f44a6"
    readonly property color accentTint: dark ? Qt.rgba(0.325, 0.349, 0.733, 0.22) : Qt.rgba(0.325, 0.349, 0.733, 0.12)
    readonly property color inkOnAccent: "#f3f1fb"
    readonly property color hero: dark ? "#f3f1fb" : "#202129"
    readonly property color inkOnHero: dark ? "#202129" : "#f3f1fb"
    readonly property color good: dark ? "#8fd6a8" : "#2c7a4b"
    readonly property color goodTint: dark ? Qt.rgba(0.56, 0.84, 0.66, 0.14) : Qt.rgba(0.17, 0.48, 0.29, 0.10)
    readonly property color warn: dark ? "#ffc27a" : "#9a5800"
    readonly property color warnTint: dark ? Qt.rgba(1, 0.76, 0.48, 0.12) : Qt.rgba(0.6, 0.35, 0, 0.08)
    readonly property color redact: dark ? "#000000" : "#202129"
    readonly property color code: dark ? "#16161d" : "#202129"
    readonly property string font: "Geist"
    readonly property string mono: Qt.platform.os === "osx" ? "Menlo" : "Consolas"
}

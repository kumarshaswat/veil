import QtQuick
import QtQuick.Shapes

// Frosted card with a light that follows the cursor and a slight spring tilt toward it.
Item {
    id: c
    property bool tilt: true
    property bool selected: false
    property color fill: t.card
    property real radius: 16
    property real pad: 18
    readonly property bool hovered: ma.containsMouse
    default property alias content: body.data
    property real lx: width / 2
    property real ly: -60
    property real rx: 0
    property real ry: 0
    Theme { id: t }

    transform: [
        Rotation { origin.x: c.width / 2; origin.y: c.height / 2; axis { x: 1; y: 0; z: 0 } angle: c.rx },
        Rotation { origin.x: c.width / 2; origin.y: c.height / 2; axis { x: 0; y: 1; z: 0 } angle: c.ry }
    ]
    Behavior on rx { SpringAnimation { spring: 3; damping: 0.3; epsilon: 0.01 } }
    Behavior on ry { SpringAnimation { spring: 3; damping: 0.3; epsilon: 0.01 } }

    Rectangle {
        id: bg
        anchors.fill: parent
        radius: c.radius
        color: c.selected ? t.accentTint : (c.hovered ? t.cardHover : c.fill)
        border.width: c.selected ? 1.5 : 1
        border.color: c.selected ? t.accent : t.line
        Behavior on color { ColorAnimation { duration: 160 } }
        Behavior on border.color { ColorAnimation { duration: 160 } }
    }
    Shape {  // the cursor light
        anchors.fill: parent
        opacity: c.hovered ? 1 : 0
        Behavior on opacity { NumberAnimation { duration: 260 } }
        preferredRendererType: Shape.CurveRenderer
        ShapePath {
            strokeColor: "transparent"
            fillGradient: RadialGradient {
                centerX: c.lx; centerY: c.ly; focalX: c.lx; focalY: c.ly
                centerRadius: Math.max(c.width, c.height) * 0.75; focalRadius: 0
                GradientStop { position: 0; color: t.dark ? Qt.rgba(0.855, 0.733, 0.914, 0.13) : Qt.rgba(1, 1, 1, 0.75) }
                GradientStop { position: 1; color: "transparent" }
            }
            PathRectangle { x: 0; y: 0; width: c.width; height: c.height; radius: c.radius }
        }
    }
    Item { id: body; anchors.fill: parent; anchors.margins: c.pad }
    MouseArea {
        id: ma
        anchors.fill: parent
        hoverEnabled: true
        acceptedButtons: Qt.NoButton
        onPositionChanged: (m) => {
            c.lx = m.x; c.ly = m.y
            if (c.tilt && t.motion) { c.ry = (m.x / c.width - 0.5) * 7; c.rx = -(m.y / c.height - 0.5) * 7 }
        }
        onExited: { c.rx = 0; c.ry = 0 }
    }
}

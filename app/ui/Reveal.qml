import QtQuick
import QtQuick.Effects

// Springs its content in when `on` turns true, after `delay` ms: fade, rise, scale and blur-to-sharp.
// With Reduce Motion on, it only fades.
Item {
    id: r
    property bool on: false
    property int delay: 0
    property real rise: 16       // px it travels up from
    property real riseX: 0       // px it travels sideways from
    property real fromScale: 0.97
    property real blur: 0.55     // 0..1 blur at the start
    property real p: 0
    readonly property bool motion: !veil.reduceMotion
    default property alias content: holder.data
    implicitWidth: holder.childrenRect.width
    implicitHeight: holder.childrenRect.height

    Item {
        id: holder
        width: r.width
        height: r.height
        opacity: Math.max(0, Math.min(1, r.p))
        transform: [
            Translate { x: r.motion ? (1 - r.p) * r.riseX : 0; y: r.motion ? (1 - r.p) * r.rise : 0 },
            Scale {
                origin.x: holder.width / 2; origin.y: holder.height / 2
                xScale: r.motion ? r.fromScale + (1 - r.fromScale) * r.p : 1
                yScale: xScale
            }
        ]
        layer.enabled: r.motion && r.blur > 0 && r.p < 0.985
        layer.smooth: true
        layer.effect: MultiEffect { blurEnabled: true; blurMax: 40; blur: Math.max(0, 1 - r.p) * r.blur }
    }

    Behavior on p {
        SpringAnimation { spring: r.motion ? 2.4 : 6; damping: r.motion ? 0.26 : 1; epsilon: 0.002 }
    }
    Timer { id: wait; interval: Math.max(1, r.delay); onTriggered: r.p = 1 }
    onOnChanged: { if (on) wait.restart(); else { wait.stop(); r.p = 0 } }
    Component.onCompleted: if (on) wait.restart()
}

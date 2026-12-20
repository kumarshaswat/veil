"""Screenshot shortcuts: presets, labels and matching.

A shortcut is a dict {"mods": [...], "key": int, "label": str, "hint": str}. `key` is a macOS virtual keycode
or a Windows virtual-key code, so it matches the physical key whatever the keyboard layout prints on it.
Mods are "ctrl", "alt", "shift", "cmd" ("cmd" is the Windows key on Windows).

    python shortcuts.py     # self-check
"""
import sys

MAC = sys.platform == "darwin"
MOD_ORDER = ["ctrl", "alt", "shift", "cmd"]  # Apple's display order: ⌃⌥⇧⌘
MAC_SYMBOLS = {"ctrl": "⌃", "alt": "⌥", "shift": "⇧", "cmd": "⌘"}
WIN_NAMES = {"ctrl": "Ctrl", "alt": "Alt", "shift": "Shift", "cmd": "Win"}

# macOS ANSI virtual keycodes (Carbon kVK_*)
MAC_KEYS = {0: "A", 1: "S", 2: "D", 3: "F", 4: "H", 5: "G", 6: "Z", 7: "X", 8: "C", 9: "V", 11: "B", 12: "Q",
            13: "W", 14: "E", 15: "R", 16: "Y", 17: "T", 18: "1", 19: "2", 20: "3", 21: "4", 22: "6", 23: "5",
            24: "=", 25: "9", 26: "7", 27: "-", 28: "8", 29: "0", 30: "]", 31: "O", 32: "U", 33: "[", 34: "I",
            35: "P", 37: "L", 38: "J", 39: "'", 40: "K", 41: ";", 42: "\\", 43: ",", 44: "/", 45: "N", 46: "M",
            47: ".", 49: "Space", 50: "`", 96: "F5", 97: "F6", 98: "F7", 99: "F3", 100: "F8", 101: "F9",
            103: "F11", 105: "F13", 109: "F10", 111: "F12", 118: "F4", 120: "F2", 122: "F1"}
WIN_KEYS = {**{c: chr(c) for c in range(0x30, 0x3A)}, **{c: chr(c) for c in range(0x41, 0x5B)},
            **{0x70 + i: f"F{i + 1}" for i in range(12)}, 0x2C: "PrtScn", 0x20: "Space"}
MAC_MODIFIER_KEYS = {54, 55, 56, 57, 58, 59, 60, 61, 62, 63}  # cmd, shift, caps, option, control, fn


def key_name(key: int) -> str:
    names = MAC_KEYS if MAC else WIN_KEYS
    return names.get(key, f"Key {key}")


def label(mods, key: int) -> str:
    mods = sorted(set(mods), key=MOD_ORDER.index)
    if MAC:
        return "".join(MAC_SYMBOLS[m] for m in mods) + key_name(key)
    return "+".join([WIN_NAMES[m] for m in mods] + [key_name(key)])


def make(mods, key: int, hint: str = "") -> dict:
    mods = sorted(set(mods), key=MOD_ORDER.index)
    return {"mods": mods, "key": int(key), "label": label(mods, key), "hint": hint}


if MAC:
    PRESETS = [make(["cmd", "shift"], 21, "Selection"), make(["cmd", "shift"], 20, "Full screen"),
               make(["cmd", "shift"], 23, "Screenshot app"), make(["ctrl", "cmd", "shift"], 21, "Selection to clipboard"),
               make(["ctrl", "cmd", "shift"], 20, "Screen to clipboard")]
    DEFAULTS = PRESETS[:3]  # the Control variants match these too (extra modifiers are allowed)
else:
    PRESETS = [make(["cmd", "shift"], 0x53, "Snipping Tool"), make([], 0x2C, "Print Screen"),
               make(["alt"], 0x2C, "Active window"), make(["cmd"], 0x2C, "Save to Pictures")]
    DEFAULTS = PRESETS[:2]


def defaults() -> list[dict]:
    return [dict(s) for s in DEFAULTS]


def matches(shortcut: dict, mods: set, key: int) -> bool:
    """Same key with at least the shortcut's modifiers: ⌘⇧4 also fires for ⌃⌘⇧4 (copy to clipboard)."""
    return key == shortcut["key"] and set(shortcut["mods"]) <= set(mods)


def any_match(shortcuts, mods: set, key: int) -> bool:
    return any(matches(s, mods, key) for s in shortcuts)


if __name__ == "__main__":
    s = make(["shift", "cmd"], 21 if MAC else 0x53)
    assert s["mods"] == ["shift", "cmd"]
    assert s["label"] == ("⇧⌘4" if MAC else "Shift+Win+S")
    assert matches(s, {"cmd", "shift"}, s["key"]) and matches(s, {"cmd", "shift", "ctrl"}, s["key"])
    assert not matches(s, {"cmd"}, s["key"]) and not matches(s, {"cmd", "shift"}, s["key"] + 1)
    assert len({p["label"] for p in PRESETS}) == len(PRESETS)
    print("ok")

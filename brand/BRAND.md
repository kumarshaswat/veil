# Veil brand

**Name**: Veil. A veil covers what shouldn't be seen; it's short, easy to say, and works as a verb ("veil it").
Alternates considered: Blackbar, Hush, Redacta, Shroud.

**Tagline**: Screenshots that hide your secrets.
**Alt lines**: "Paste without panic." · "Redact before you react." · "Your pixels never leave."

## Palette (v4, from the Pryzm look)
Background stops, lightest → darkest: **#dabbe9 · #5359bb · #353974 · #202129**

| Token | Dark | Light |
|---|---|---|
| bg | #202129 | #ecebf5 |
| card | #272832 | #f8f8fc |
| accent (buttons) | #5359bb | #5359bb |
| accent text | #dabbe9 | #3f44a6 |

## Background recipe (Pryzm settings, recreated in `site/components/glass-glow.tsx`)
- Gradient: radial, center 0.50/0.45 (drifts), warp 0.60, flow animated (FLOW 0.25), scale 1.30, detail 1, contrast 1.25
- Glass: 18 liquid-glass strips (Aceternity Liquid Glass optics: scale 100, bevel 40, tint 0.02), left rim catch-light, shade to the right
- Dither: blue noise, scale 1, 8 levels, strength 1, RGB
- Grain: 0.10, size 1, additive

## Type
- Display: Geist Sans semibold, -3.5% tracking (pixel font tried and dropped)
- Body: Geist Sans; large section heads in regular weight, -3% tracking
- Labels/buttons: Geist Mono uppercase, 0.12em tracking

## Signature components
- `Sky`: `GlassGlow` WebGL shader, ~30 fps, paused off-screen / hidden tab / reduced motion
- Hero: original text-left + chat-window demo on the right (giga-style split panel tried and dropped as too derivative)
- KineticText: "Your pixels / never leave." and the giant footer wordmark
- GlyphMatrix: periwinkle glyph rain behind the final CTA

## Motif
The black redaction bar: logo middle bar (periwinkle `#5359bb`), demo boxes, 404 page, OG image.

## Files
- `logo-mark.svg`: app icon / favicon
- `../app/assets/Veil.icns`, `Veil.ico`: desktop app icons (regenerate with `python packaging/make_icons.py`)

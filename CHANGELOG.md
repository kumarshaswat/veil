# Changelog

## 0.3.0
- Open-sourced as Veil (formerly ScreenGuard), MIT license
- Downloadable apps: macOS .dmg (Apple silicon) and Windows installer, OCR and models bundled
- New Veil look: brand colors, Geist font, logo tray icon
- Choose what Veil hides (names, emails, keys and more) in onboarding and Settings, with single kinds under Advanced
- An image already checked is not checked again when another app (like a dictation tool) puts it back on the clipboard
- `--scan` for scripts and CI: JSON output, exit 0 clean / 1 found / 2 error
- IP addresses are caught when OCR reads a 0 as `O` or `@`
- Step-by-step setup guide for macOS and Windows
- First-run onboarding: permissions, pick or record your screenshot shortcut, a live practice screenshot, and a tour of what Veil catches
- Menu bar popover on left-click (status, stats, quick actions); right-click for the menu; new Settings window
- Veil listens only for the shortcuts you choose (e.g. ⇧⌘S from a screenshot app)
- Emails are caught when OCR adds a space before the domain ending

## 0.2.0
- Menu bar and tray app that watches the screenshot shortcut
- Redaction editor: cycle visible / blur / blackout, drag, draw
- Boxes snap to measured word positions so no edge of a secret stays readable
- Whole-token redaction for partially matched emails, URLs and keys

## 0.1.0
- On-device OCR with dark-theme inversion and smart upscaling
- Regex detectors for 30+ secret and PII types, Luhn-checked cards
- Two-model NER consensus for names, orgs and places
- ML line classifier plus Shannon-entropy check for random tokens

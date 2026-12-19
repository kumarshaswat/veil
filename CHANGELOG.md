# Changelog

## 0.3.0
- Open-sourced as Veil (formerly ScreenGuard), MIT license
- IP addresses are caught when OCR reads a 0 as `O` or `@`
- Step-by-step setup guide for macOS and Windows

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

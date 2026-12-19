# Feature ideas (beyond the public roadmap)

## Near term (engine already supports most of it)
- **Auto-redact mode**: skip the editor when every finding is high-confidence (regex hits like AWS/Stripe keys).
- **Custom rules UI**: regex + word lists (customer names, codenames) layered on `regex_detector.py`.
- **Per-app policies**: e.g. always strict when the frontmost app is Slack, relaxed for Figma.
- **Redaction receipts**: a tiny "Redacted by Veil · 4 items" watermark corner (optional), viral loop.
- **Drag-and-drop**: drop any image on the tray icon to scan it (the app already accepts `python app.py img.png`).

## Mid term
- **Browser extension**: intercept image paste/upload on Slack/GitHub/Jira web and run a WASM build of
  the OCR + regex layers (tesseract.js) in the page. Still on-device.
- **Screen-recording/GIF support**: sample frames, track boxes across frames.
- **Encrypted local history**: metadata only (type, app, time), never pixels.
- **Team policy sync**: signed JSON policy file pulled from a URL; no server sees content.

## Long term
- **Live screen-share shield**: virtual camera/display that masks secrets in real time.
- **Mobile**: iOS share extension / Android screenshot observer.
- **Compliance exports**: counts-only reports for SOC 2 / HIPAA / PCI evidence.
- **SDK/API (local)**: `veil scan image.png --json` CLI for CI pipelines that publish screenshots (docs, e2e test artifacts).

## Growth / site ideas
- Interactive "drop your screenshot" demo on the site running tesseract.js + the regex set in-browser.
- "Leak of the week" blog: real public incidents of keys leaked via screenshots.
- Comparison pages: Veil vs. manual cropping, vs. cloud redaction tools.

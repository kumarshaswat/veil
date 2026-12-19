<p align="center">
  <img src="brand/logo-mark.svg" width="72" alt="Veil logo">
</p>

<h1 align="center">Veil</h1>

<p align="center">
  <b>Screenshots that hide your secrets.</b><br>
  Veil checks every screenshot the moment you take it, finds API keys, passwords, card numbers and personal data,
  and blacks them out before you paste. Everything runs on your machine.
</p>

<p align="center">
  <a href="https://github.com/kumarshaswat/veil/actions/workflows/ci.yml"><img src="https://github.com/kumarshaswat/veil/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="MIT license"></a>
  <img src="https://img.shields.io/badge/platform-macOS%20%7C%20Windows-lightgrey.svg" alt="macOS and Windows">
  <img src="https://img.shields.io/badge/python-3.12-blue.svg" alt="Python 3.12">
</p>

---

```
screenshot → OCR → regex + NER + classifier → merge → editor (only if something is found) → redacted copy
```

## Why

A screenshot pasted into Slack, a GitHub issue or a support ticket is one of the easiest ways to leak a key.
Most redaction tools upload your image to find what to hide, which is the leak you were trying to prevent.
Veil never sends your pixels anywhere.

## Features

- **100% on-device.** OCR, detection and redaction run locally. The original image stays in memory only.
- **30+ detectors.** Provider keys (AWS, GitHub, Slack, Stripe, Google, OpenAI), JWTs, private keys, connection
  strings, passwords, emails, phones, SSNs, Luhn-checked cards, IBANs, bank numbers, IDs, IPs, names, addresses and more.
- **Three detection layers.** Regex rules, two-model spaCy NER consensus for names, and an ML line classifier
  with an entropy check for random-looking tokens.
- **Quiet by default.** Clean screenshots get a short toast. The editor only opens when something is found.
- **Blackout first.** Every finding starts blacked out. Blur is offered but marked as not secure.
- **Fast.** About 0.2 s for small captures, 2–3 s for a full Retina window.

## Quick start

Requires Python 3.12 and [Tesseract](https://github.com/tesseract-ocr/tesseract).

```bash
# macOS: brew install tesseract   ·   Windows: https://github.com/UB-Mannheim/tesseract/wiki
git clone https://github.com/kumarshaswat/veil.git
cd veil/app
python3.12 -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m spacy download en_core_web_sm
python -m spacy download en_core_web_md
python app.py
```

A green icon appears in the menu bar or system tray. Take a screenshot to the clipboard
(macOS: <kbd>Cmd</kbd>+<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>4</kbd>, Windows: <kbd>Win</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd>).
If anything sensitive is found, the editor opens:

- Click a box to cycle **visible → blur → blackout**. Hover to see what it is.
- Drag a box to move it, or drag on empty space to add your own.
- **Done** (<kbd>Enter</kbd>) puts the redacted PNG on the clipboard. **Keep original** (<kbd>Esc</kbd>) closes without changes.

Full setup notes (macOS permissions, Windows paths, EasyOCR) are in [`app/README.md`](app/README.md).

## Accuracy

| Set | Precision | Recall | F1 | False-positive rate |
|---|---|---|---|---|
| Dev (10 synthetic screenshots) | 1.00 | 1.00 | 1.00 | 0.000 |
| Held-out (6 synthetic screenshots) | 1.00 | 1.00 | 1.00 | 0.000 |

These numbers are from small synthetic sets that the rules were tuned on, so treat them as a smoke test, not a
real-world score. Building a larger benchmark of real app screenshots is the top item on the roadmap.
Help is welcome: see [Contributing](CONTRIBUTING.md).

## Repository layout

```
app/      Python engine and desktop app (OCR, detectors, merge, redaction, tray app, evaluation)
site/     Website (Next.js, static export)
brand/    Logo and brand notes
docs/     Feature ideas and copy
```

## Roadmap

- Real-world screenshot benchmark with a locked test split
- Many more provider key formats (gitleaks-style rule set)
- International phone numbers, webhook URLs, handles, health data
- Custom rules and word lists
- Signed one-click installers for macOS and Windows
- Linux support and a browser extension

See [`docs/feature-ideas.md`](docs/feature-ideas.md) for more.

## Contributing

Bug reports, missed detections and new detectors are all welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first.
**Never include real secrets or personal data** in issues, test images or pull requests.

## Credits

Veil started as ScreenGuard, a university AI + Cybersecurity course project built by Shaz (desktop app and
pipeline), Huy (OCR and redaction), Mohammad (regex detection and classifier) and Sahas (NER, merging,
evaluation and the dataset).

## License

[MIT](LICENSE)

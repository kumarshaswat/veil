# Contributing to Veil

Thanks for helping. The most useful contributions right now are:

1. **Missed detections and false positives.** Open an issue with the *fake* text that was missed or wrongly flagged.
2. **Benchmark screenshots.** Real app screenshots (Slack, VS Code, terminals, browsers) filled with fake data, plus annotations.
3. **New detectors.** A regex rule or NER cue for a format Veil doesn't catch yet, with a test.

## Ground rules

- **Fake data only.** Never commit or paste real secrets or personal information. GitHub may block realistic-looking fake keys; use obviously fake values (`AKIAIOSFODNN7EXAMPLE`).
- **Everything stays local.** Veil must never send a screenshot or its text to an outside service. PRs that add network calls to the pipeline will not be merged.
- Keep changes small and focused, one fix or feature per pull request.

## Development setup

See [`app/README.md`](app/README.md) for installing Tesseract, the Python packages and the spaCy models. Then, from `app/`:

```bash
python test_detect.py                                  # detection checks
python test_app.py                                     # editor and app checks (no screen needed)
python evaluate.py                                     # dev-set metrics
python evaluate.py --data data/heldout --out results/heldout
```

All of these must pass, and the metrics must not drop, before a pull request is merged.

## Adding a detector

1. Add the rule to `app/regex_detector.py` (or a cue/pattern to `app/ner.py`).
2. Add at least one line that must be caught **and** one similar line that must not be to `app/test_detect.py`.
3. Run the commands above.

## Module contract

Types are in `app/schema.py`; images are BGR NumPy arrays (OpenCV).

| File | Function |
|------|----------|
| `ocr.py` | `extract_text(image) -> list[OCRItem]` |
| `regex_detector.py`, `ner.py`, `classifier.py` | `detect(items: list[OCRItem]) -> list[Detection]` |
| `merge.py` | `merge(items, detections, image=None) -> list[Finding]` |
| `redact.py` | `highlight(image, findings) -> image`, `redact(image, findings) -> image` |
| `pipeline.py` | `analyze(image) -> list[Finding]` |

Changes to `schema.py` affect every module, so open an issue to discuss them first.

## Adding test screenshots

Put `name_01.png` in `app/data/` with a `name_01.json` next to it listing the sensitive regions (see
`app/data/sahas_01.json` for the format: text, pixel box, category, label). `evaluate.py` picks up every annotation.

## Website

```bash
cd site
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in site/out/
```

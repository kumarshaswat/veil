# Security policy

Veil is a privacy tool, so security reports are taken seriously.

## Reporting a vulnerability

Please **do not open a public issue**. Use GitHub's
[private vulnerability reporting](https://github.com/kumarshaswat/veil/security/advisories/new) instead.
You'll get a reply within a few days.

In scope, for example:
- Any path where a screenshot, its OCR text or a finding leaves the machine or is written to disk unredacted.
- A redaction that leaves the secret recoverable (e.g. partial box coverage, metadata, clipboard leftovers).
- Code execution through a crafted image.

A detector simply missing a format is not a vulnerability: please open a regular issue with fake example text.

## Known limits

- Blur and pixelate are not secure; use blackout for real secrets.
- Detection is best-effort. Always glance at the editor before sharing.

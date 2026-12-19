# Veil evaluation (6 screenshots, OCR: tesseract)

| Detectors | Precision | Recall | F1 | Fully redacted | FP rate (lines) |
|---|---|---|---|---|---|
| regex | 1.00 | 0.67 | 0.80 | 0.67 | 0.000 |
| regex+ner | 1.00 | 1.00 | 1.00 | 1.00 | 0.000 |
| regex+ner+classifier | 1.00 | 1.00 | 1.00 | 1.00 | 0.000 |

| Stage | Mean s/image | Median |
|---|---|---|
| ocr | 0.149 | 0.148 |
| regex | 0.000 | 0.000 |
| ner | 0.007 | 0.007 |
| classifier | 0.001 | 0.001 |
| merge | 0.001 | 0.001 |
| total | 0.157 | 0.157 |

| Category | Detected |
|---|---|
| access_code | 1/1 |
| address | 1/1 |
| api_key | 2/2 |
| credit_card | 1/1 |
| email | 1/1 |
| github_token | 1/1 |
| ip_address | 1/1 |
| name | 4/4 |
| password | 2/2 |
| phone | 1/1 |

Safe screenshots with any finding: 0/1

| Image | Type | Detected | Fully redacted | Missed | False positives |
|---|---|---|---|---|---|
| sahas_h01.png | terminal | 2/2 | 2/2 | - | - |
| sahas_h02.png | chat | 5/5 | 5/5 | - | - |
| sahas_h03.png | settings | 3/3 | 3/3 | - | - |
| sahas_h04.png | receipt | 3/3 | 3/3 | - | - |
| sahas_h05.png | yaml | 2/2 | 2/2 | - | - |
| sahas_h06.png | doc_safe | 0/0 | 0/0 | - | - |

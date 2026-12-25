# Changelog

## 0.1.0 — 2026-12-25 (seed, not yet published)

- Initial registry: 14 organisations (SBI, HDFC Bank, ICICI Bank, RBI,
  NPCI, UIDAI, IRCTC, India Post, Sanchar Saathi, National Cyber Crime
  Reporting Portal, Airtel, PhonePe, Amazon India, Flipkart), every field
  verified from an official source on 2026-12-25; unverified fields
  (most SMS sender IDs, UPI handles, app package IDs) deliberately omitted.
- Checker library (`check`, `loadRegistry`, `validateRegistry`), CLI
  (`check` / `list` / `validate`, `--json`, exit codes 0/1/2), static
  English/Hindi web demo with large-text mode and registry browser.
- Validator + CI (Node 18/20/22), JSON Schema, contribution templates.

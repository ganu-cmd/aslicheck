# Contributing to AsliCheck

The most valuable contribution is simple: **add one organisation** (or
re-verify an existing entry) with proof from its official source. One
organisation = one JSON file = one pull request. No coding needed.

## Add an organisation in 5 steps

1. **Pick an organisation** people get impersonated by: a bank, payment
   app, government service, telecom, courier, airline, e-commerce site,
   electricity/water board, insurer… See `docs/GOOD-FIRST-ISSUES.md`.
   Check `data/registry/` first so you don't duplicate.
2. **Find the official source.** The organisation's own website (ideally
   its contact/help page) or an official government/regulator listing.
   Search-engine snippets, blogs, "customer care number" sites and social
   posts are **not** sources.
3. **Copy an existing file** in `data/registry/` to
   `data/registry/<org-id>.json` (lowercase kebab-case id, e.g.
   `axis-bank.json`) and fill it in following `data/schema.json`:
   - `domains`: bare hostnames only (`axis.bank.in`), no `https://`, no `www.`
   - `phoneNumbers`: canonical `+91…` format, or a 3–5 digit short code
     exactly as dialled (`1930`, `14646`), each with a clear `label`.
   - `smsSenderIds`: `XX-XXXXXX` format — only if the official source
     itself lists the sender ID.
   - `upiHandles`, `appPackages`, `socialHandles`: only if the official
     source lists them.
   - `sources`: the exact official URL(s) you used + a `note` saying what
     each page proves.
   - `lastVerified`: today's date (`YYYY-MM-DD`).
   - `notes`: name every field you **omitted** because you could not
     verify it. Omitting is always better than guessing.
4. **Validate:** `npm run validate && npm test && npm run build:web`
   (commit the regenerated `web/registry.json` / `web/registry-data.js`).
5. **Open a PR** using the template. In the PR description, quote the
   exact lines from the official page that prove each number/domain.

## Anti-impersonation review rules (maintainers)

This registry is a trust product: a wrong "official" entry can send a
victim straight to a fraudster. Therefore, for every data PR:

- [ ] **Open every source link yourself.** The number/domain must appear
      on a page served from the organisation's official domain (or a
      government/regulator domain). Screenshots alone are not proof.
- [ ] Check the domain in the source URL is really the organisation's —
      lookalike domains in PRs are exactly the attack this project fights.
- [ ] Reject fields sourced from search snippets, aggregator "customer
      care" sites, Wikipedia, or the contributor's memory.
- [ ] One organisation per PR; no bulk additions without per-org sources.
- [ ] If anything cannot be verified, ask for it to be removed, not
      "probably corrected".
- [ ] Wrong-entry reports (see SECURITY.md) jump the queue over features.

## Code contributions

Zero runtime dependencies, Node ≥ 18, `node:test` for tests. Keep the
checker conservative: when in doubt, the verdict is `unverified`, never
"safe". Add tests for every checker change, using clearly fictional
example domains (`*.example`) for lookalike cases.

## Translations

Hindi is in `web/app.js` (`STR.hi`). Regional-language additions (Marathi,
Bengali, Tamil, Telugu, Kannada, Malayalam, Gujarati, Punjabi…) are very
welcome — keep the wording plain and never soften "unverified ≠ safe".

By contributing you agree your code is MIT-licensed and your data
contributions are CC BY 4.0 (see LICENSE / DATA-LICENSE).

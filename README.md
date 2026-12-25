# AsliCheck ✅

**Is this number, link or UPI ID really official? Check before you trust it.**

AsliCheck is a free, open registry of the *real* official contacts of
organisations in India — banks, payment apps, government services, telecom,
couriers, travel and e-commerce — plus a checker (web, CLI and library) that
answers one question about a phone number, website link, UPI ID, SMS sender
ID or social handle:

| Verdict | Meaning |
|---|---|
| ✅ **Official** | Matches a verified entry in the registry, with its official source. |
| ⚠️ **Lookalike** | Uses a real organisation's name but is *not* its verified contact — likely impersonation. |
| ❓ **Not in registry — unverified** | We don't know. **Unverified never means safe.** Verify through official channels. |

## Why

Impersonation is the engine of most digital fraud in India: fake
customer-care numbers found on search engines, lookalike bank/KYC links,
fake SMS sender IDs, and personal UPI IDs posing as brands. Government
figures reported in December 2026 (Ministry of Finance data tabled in the
Lok Sabha) put UPI fraud in April–November 2026 at **19.45 lakh reported
incidents involving ₹1,701.29 crore** — that is the amount *involved in
reported frauds*, not necessarily the final net loss, since some money is
frozen or recovered. Behind almost every such case is the same moment: a
person trusted a number, link or UPI ID that was not really the bank's.

There is no single open, machine-readable list of "the real number/domain/
sender ID" for Indian organisations that apps, bots and people can check
against. AsliCheck is that list — one JSON file per organisation, every
field backed by an official source, open for anyone to add to.

## What AsliCheck is / is not

- ✅ An open dataset (`data/registry/*.json`, CC BY 4.0) + zero-dependency
  checker library, CLI and static web page (code MIT).
- ✅ India-first, Hindi + English web UI, works offline after load, your
  input never leaves your device.
- ❌ Not a government or bank service, and not endorsed by the listed
  organisations.
- ❌ Not a guarantee: caller ID and SMS sender IDs can be spoofed, entries
  can go stale, and **absence from the registry never means "safe"**.

**If money has already been lost:** call the national cyber-fraud helpline
**1930** immediately and report at **cybercrime.gov.in** (verified on the
official Cybercrime Portal and Sanchar Saathi portal). Report suspected
fraud calls/SMS/WhatsApp on **Sanchar Saathi** (`sancharsaathi.gov.in` →
Chakshu). Never share OTP, UPI PIN, CVV or password with anyone — and
remember, you never enter a UPI PIN to *receive* money.

## Quickstart

No dependencies. Node ≥ 18 for the CLI/library; the web page is plain HTML.

```bash
git clone <this-repo> aslicheck && cd aslicheck
node bin/aslicheck.js check 18001234
node bin/aslicheck.js check https://hdfc-kyc-verify.example.com
node bin/aslicheck.js check hdfcbank.kyc@okaxis
node bin/aslicheck.js list --category bank
node bin/aslicheck.js validate
npm test
```

Real output (captured 2026-12-25):

```text
$ node bin/aslicheck.js check 18001234
✅ OFFICIAL — State Bank of India
Input: 18001234  (type: phone)
- +9118001234 is listed for State Bank of India: Toll-free customer care (last verified 2026-12-25). Caller ID can be spoofed, so if they called you, hang up and dial it yourself.
```

```text
$ node bin/aslicheck.js check https://hdfc-kyc-verify.example.com
⚠️  LOOKALIKE of HDFC Bank — warning
Input: https://hdfc-kyc-verify.example.com  (type: domain)
- The domain contains "hdfc", the name of HDFC Bank, but it is not one of HDFC Bank's verified official domains (hdfc.bank.in, hdfcbank.com).
```

```text
$ node bin/aslicheck.js check 9876543210
❓ NOT IN REGISTRY — unverified, be careful
Input: 9876543210  (type: phone)
- +919876543210 is not in the AsliCheck registry. Many real numbers are not listed yet, and many fake customer-care numbers exist — treat it as unverified, not safe.
```

Exit codes: `0` official · `1` lookalike · `2` unverified or usage error.
Add `--json` for machine-readable output.

### Library

```js
import { check, loadRegistry } from "aslicheck";

const orgs = loadRegistry();
const result = check("AD-HDFCBK-S", orgs);
// { verdict: "lookalike", org: { id: "hdfc-bank", name: "HDFC Bank" },
//   type: "sms-sender-id", reasons: [...], nextSteps: [...] }
```

### Web

Open `web/index.html` in any browser (or serve `web/` on GitHub Pages).
No build step, no external requests, English/Hindi toggle, large-text mode,
and a searchable registry browser. `web/registry.json` is generated from
`data/registry/` by `npm run build:web` — regenerate it after data changes.

## The registry

One file per organisation: `data/registry/<org-id>.json`, shaped by
`data/schema.json`:

```jsonc
{
  "id": "sbi", "name": "State Bank of India", "aliases": ["SBI"],
  "category": "bank", "country": "IN",
  "domains": ["sbi.bank.in"],
  "smsSenderIds": [],                       // only if verified from an official source
  "phoneNumbers": [{ "number": "+9118001234", "label": "Toll-free customer care" }],
  "upiHandles": [], "appPackages": { "android": [], "ios": [] },
  "socialHandles": {},
  "sources": [{ "url": "https://sbi.bank.in/web/customer-care/contact-centre",
                "note": "Official SBI contact centre page listing these numbers" }],
  "lastVerified": "2026-12-25",
  "notes": "Fields omitted because they could not be verified are named here."
}
```

The seed registry (14 organisations, verified 2026-12-25) covers SBI, HDFC
Bank, ICICI Bank, RBI, NPCI, UIDAI, IRCTC, India Post, Sanchar Saathi,
the National Cyber Crime Reporting Portal, Airtel, PhonePe, Amazon India
and Flipkart. **Data accuracy policy:** a field is included only if it was
seen on the organisation's official website or an official
government/regulator page, recorded in `sources`. Anything unverified —
most SMS sender IDs, UPI handles and app package IDs so far — is omitted,
never guessed. A wrong "official" entry could harm someone, so the bar is
deliberately high; see [CONTRIBUTING.md](CONTRIBUTING.md) and
[SECURITY.md](SECURITY.md).

## Contributing

**Add one organisation = one JSON file + official source proof.** India has
hundreds of banks, government bodies, utilities, airlines, couriers and
state services that people get impersonated by every day — each verified
entry directly protects someone. Start with
[CONTRIBUTING.md](CONTRIBUTING.md) and
[docs/GOOD-FIRST-ISSUES.md](docs/GOOD-FIRST-ISSUES.md).

## Licence

Code: MIT ([LICENSE](LICENSE)). Registry data: CC BY 4.0
([DATA-LICENSE](DATA-LICENSE)) — reuse it in your app, bot or research
with attribution. Organisation names/trademarks belong to their owners.

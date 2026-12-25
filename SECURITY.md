# Security & data-safety policy

## A wrong registry entry is a security issue

If an entry lists a number, domain, UPI handle, sender ID or social handle
that is **not** really the organisation's, someone could be defrauded
because they trusted AsliCheck. Treat reports of wrong entries as
**priority fixes**, ahead of all feature work:

1. Open an issue with the **"Wrong / dangerous entry"** template (or, if
   the repository is not public yet, contact the maintainer directly).
   Include: the entry, the wrong field, and evidence from the official
   source (link to the organisation's own page).
2. Maintainers: verify against the official source immediately. If the
   field cannot be re-verified, **remove it first and investigate after** —
   an omitted field only causes "unverified"; a wrong field causes harm.
3. Ship the correction, regenerate `web/registry.json`
   (`npm run build:web`), and note the fix in CHANGELOG.md.

## Code security

- The checker and web page make **no network requests** and never transmit
  user input. Keep it that way; any change that sends input anywhere needs
  explicit maintainer review.
- Report code vulnerabilities via the same issue template (mark it
  `[security]`) if no private channel is listed. Please do not publish
  exploit details for an unpatched issue that could harm users.

## What AsliCheck will never do

Ask for OTP/PIN/CVV/passwords, charge for checking, or declare an unknown
number/link "safe". Any site or account doing so in AsliCheck's name is an
impersonator — report it via Sanchar Saathi Chakshu
(sancharsaathi.gov.in) and, if money is lost, call 1930.

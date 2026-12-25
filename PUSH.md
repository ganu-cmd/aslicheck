# Publishing AsliCheck (maintainer checklist)

This repository was built and committed **locally only**. Nothing is
public until you do these steps yourself.

## 1. Confirm the name is available

- GitHub: check that `aslicheck` is free as a repository name under your
  account (and ideally as an organisation name later).
- npm: check `aslicheck` is available (`npm view aslicheck` should 404).
- If either is taken, pick a close variant and update `package.json`
  `name`, the README title and this file before pushing.

## 2. Put your own identity on the commit

The seed commit uses a placeholder author ("AsliCheck contributors").
Replace it with yours before pushing:

```bash
cd aslicheck
git config user.name "Your Name"
git config user.email "you@example.com"   # the email on your GitHub account
git commit --amend --reset-author --no-edit
```

## 3. Create the GitHub repo and push

Create an empty public repo named `aslicheck` on GitHub (no README/licence
— this repo already has them), then:

```bash
git remote add origin https://github.com/<your-username>/aslicheck.git
git branch -M main
git push -u origin main
```

Suggested repo description: "Open registry of real official contacts
(India first) — check if a number/link/UPI ID is official, unverified or
a lookalike. Fight impersonation fraud."
Suggested topics: `india`, `fraud-prevention`, `phishing`, `upi`,
`open-data`, `cyber-safety`, `registry`.

Then, in repo settings: enable Issues, and create labels
`good first issue`, `add-organisation`, `wrong-entry`, `translation`.
Turn the items in `docs/GOOD-FIRST-ISSUES.md` into real issues a few at a
time, labelled `good first issue`.

## 4. GitHub Pages (web demo)

Settings → Pages → "Deploy from a branch" → branch `main`, folder `/web`.
The demo is static (`index.html` + `app.js` + generated registry data),
makes no external requests, and works offline after load. After every
registry change merged to `main`, run `npm run build:web` and commit the
regenerated `web/registry.json` / `web/registry-data.js` (CI validates
data; it does not rebuild Pages for you).

## 5. npm publish (optional, after GitHub)

```bash
npm run validate && npm test
npm publish --access public
```

Bump `version` in `package.json` and update `CHANGELOG.md` for each
release. Add the repository URL to `package.json` once it exists.

## 6. Launch honestly

Share the checker where impersonation victims actually are (family
WhatsApp groups, bank/customer-care search results, community forums),
say plainly that the registry is small and growing, and invite people to
add their bank/utility/state service via one PR. Do not claim user,
download or contributor numbers you do not have.

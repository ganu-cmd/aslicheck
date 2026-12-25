# Roadmap (honest version)

AsliCheck only helps if the data is trusted and the checker is where
people already are. No promises, no vanity metrics — just the order of
work that makes the registry more useful.

## Now — seed (done locally, not yet published)

- 14 verified organisations, checker library + CLI + web demo, validator,
  tests, contribution on-ramp (one org = one PR).

## Next — publish and prove trust

- Publish the repository, enable GitHub Pages for `web/`, publish the
  `aslicheck` npm package (see PUSH.md).
- Grow the registry through contributor PRs: more banks, payment apps,
  government services, utilities, couriers, airlines, state services.
  Target quality over count: every field source-backed, re-verified
  before entries pass 180 days (validator warns).
- Fill in verified SMS sender IDs / app package IDs / social handles
  where official sources list them.
- Regional-language web UI beyond Hindi.

## Later — be embeddable

- Stable JSON dataset releases (versioned `web/registry.json`) so other
  apps, bots and scam-detector tools can embed the data (CC BY 4.0).
- Browser-extension / WhatsApp-bot style checkers built on the same data,
  if contributors want to build them.
- A public "recently corrected entries" log so trust is auditable.

## Explicitly not goals

- Declaring unknown contacts "safe", scoring people, or collecting user
  input. The checker stays offline and conservative.
- Any claim of official status or endorsement by listed organisations.

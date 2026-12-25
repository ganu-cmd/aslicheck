#!/usr/bin/env node
// AsliCheck CLI. Exit codes: 0 = official, 1 = lookalike, 2 = unverified or usage error.
import { check } from "../src/check.js";
import { loadRegistry } from "../src/registry.js";
import { validateRegistry } from "../src/validate.js";

const args = process.argv.slice(2);
const json = args.includes("--json");
const rest = args.filter((a) => a !== "--json");
const [command, ...params] = rest;

function usage() {
  console.log(`AsliCheck — is this number / link / UPI ID / SMS sender ID really official?

Usage:
  aslicheck check <input> [--json]     Check a phone number, URL/domain, UPI ID or SMS sender ID
  aslicheck list [--category bank]     List organisations in the registry
  aslicheck validate                   Validate the registry data
  aslicheck --help                     This help

Verdicts: official | lookalike | unverified   (unknown is NEVER called "safe")
Exit codes: 0 official, 1 lookalike, 2 unverified or usage error.

Examples:
  aslicheck check 18001234
  aslicheck check https://hdfc-kyc-verify.example.com
  aslicheck check hdfcbank.kyc@okaxis`);
}

if (!command || command === "--help" || command === "-h" || command === "help") { usage(); process.exit(command ? 0 : 2); }

const orgs = loadRegistry();

if (command === "check") {
  const input = params.join(" ").trim();
  if (!input) { console.error("Usage: aslicheck check <input>"); process.exit(2); }
  const r = check(input, orgs);
  if (json) console.log(JSON.stringify(r, null, 2));
  else {
    const headline = r.verdict === "official" ? `✅ OFFICIAL — ${r.org.name}`
      : r.verdict === "lookalike" ? `⚠️  LOOKALIKE of ${r.org.name} — warning`
      : "❓ NOT IN REGISTRY — unverified, be careful";
    console.log(`${headline}\nInput: ${r.input}  (type: ${r.type})`);
    for (const reason of r.reasons) console.log(`- ${reason}`);
    console.log("\nWhat to do next:");
    for (const step of r.nextSteps) console.log(`- ${step}`);
  }
  process.exit(r.verdict === "official" ? 0 : r.verdict === "lookalike" ? 1 : 2);
}

if (command === "list") {
  const i = params.indexOf("--category");
  const category = i >= 0 ? params[i + 1] : null;
  const rows = orgs.filter((o) => !category || o.category === category);
  if (json) console.log(JSON.stringify(rows, null, 2));
  else {
    for (const o of rows) console.log(`${o.id.padEnd(20)} ${o.category.padEnd(12)} ${o.name}  [${o.domains.join(", ")}]  verified ${o.lastVerified}`);
    console.log(`\n${rows.length} organisation(s)${category ? ` in category "${category}"` : ""}.`);
  }
  process.exit(0);
}

if (command === "validate") {
  const { errors, warnings } = validateRegistry(orgs);
  if (json) console.log(JSON.stringify({ organisations: orgs.length, errors, warnings }, null, 2));
  else {
    console.log(`Checked ${orgs.length} organisation(s).`);
    for (const w of warnings) console.log(`warning: ${w}`);
    for (const e of errors) console.error(`error: ${e}`);
    console.log(errors.length ? `FAILED with ${errors.length} error(s).` : "Registry is valid.");
  }
  process.exit(errors.length ? 1 : 0);
}

console.error(`Unknown command: ${command}\n`);
usage();
process.exit(2);

#!/usr/bin/env node
// CI entry point: validate data/registry against the rules in src/validate.js
// and check that each file name matches the entry id.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadRegistry, DEFAULT_REGISTRY_DIR } from "../src/registry.js";
import { validateRegistry } from "../src/validate.js";

const orgs = loadRegistry();
const { errors, warnings } = validateRegistry(orgs);
for (const f of readdirSync(DEFAULT_REGISTRY_DIR).filter((f) => f.endsWith(".json"))) {
  const entry = JSON.parse(readFileSync(join(DEFAULT_REGISTRY_DIR, f), "utf8"));
  if (f !== `${entry.id}.json`) errors.push(`${f}: file name must match id "${entry.id}"`);
}
console.log(`Checked ${orgs.length} organisation(s) in data/registry/.`);
for (const w of warnings) console.log(`warning: ${w}`);
for (const e of errors) console.error(`error: ${e}`);
if (errors.length) { console.error(`FAILED with ${errors.length} error(s).`); process.exit(1); }
console.log("Registry is valid.");

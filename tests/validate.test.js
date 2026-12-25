import { test } from "node:test";
import assert from "node:assert/strict";
import { loadRegistry, validateRegistry } from "../src/index.js";

const base = () => JSON.parse(JSON.stringify(loadRegistry()));
const TODAY = new Date("2026-12-25T00:00:00Z");

test("seed registry validates clean", () => {
  const { errors, warnings } = validateRegistry(base(), { today: TODAY });
  assert.deepEqual(errors, []); assert.deepEqual(warnings, []);
});
test("duplicate domain across orgs is an error", () => {
  const orgs = base(); orgs[1].domains.push(orgs[0].domains[0]);
  assert.ok(validateRegistry(orgs, { today: TODAY }).errors.some((e) => e.includes("duplicate domain")));
});
test("duplicate phone across orgs is an error", () => {
  const orgs = base(); orgs[1].phoneNumbers.push({ number: orgs[0].phoneNumbers[0].number, label: "dup" });
  assert.ok(validateRegistry(orgs, { today: TODAY }).errors.some((e) => e.includes("duplicate phoneNumber")));
});
test("missing or non-https source is an error", () => {
  const a = base(); a[0].sources = [];
  assert.ok(validateRegistry(a, { today: TODAY }).errors.length > 0);
  const b = base(); b[0].sources[0].url = "http://insecure.example";
  assert.ok(validateRegistry(b, { today: TODAY }).errors.some((e) => e.includes("https")));
});
test("future lastVerified is an error, stale is a warning", () => {
  const a = base(); a[0].lastVerified = "2027-01-01";
  assert.ok(validateRegistry(a, { today: TODAY }).errors.some((e) => e.includes("future")));
  const b = base(); b[0].lastVerified = "2025-01-01";
  const r = validateRegistry(b, { today: TODAY });
  assert.equal(r.errors.length, 0);
  assert.ok(r.warnings.some((w) => w.includes("re-verify")));
});
test("unknown field and bad category are errors", () => {
  const orgs = base(); orgs[0].surprise = true; orgs[0].category = "spaceship";
  const { errors } = validateRegistry(orgs, { today: TODAY });
  assert.ok(errors.some((e) => e.includes("unknown field")));
  assert.ok(errors.some((e) => e.includes("category")));
});
test("non-canonical phone format is an error", () => {
  const orgs = base(); orgs[0].phoneNumbers.push({ number: "1800 1234", label: "spaces" });
  assert.ok(validateRegistry(orgs, { today: TODAY }).errors.some((e) => e.includes("canonical")));
});

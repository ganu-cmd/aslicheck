import { test } from "node:test";
import assert from "node:assert/strict";
import { check, loadRegistry } from "../src/index.js";

const orgs = loadRegistry();
// Fictional fixture org (clearly not real) to test UPI/sender-ID official paths,
// because the seed registry intentionally lists no unverified UPI handles/sender IDs.
const fixture = [{
  id: "example-bank", name: "Example Bank (fictional test fixture)", aliases: ["ExampleBank"],
  category: "bank", country: "IN", domains: ["examplebank.example"],
  smsSenderIds: ["VM-EXMPLB"], phoneNumbers: [{ number: "+9118009999", label: "Fictional" }],
  upiHandles: ["examplebank@okexample"], appPackages: { android: [], ios: [] },
  socialHandles: {}, sources: [{ url: "https://examplebank.example/contact", note: "Fictional test fixture source" }],
  lastVerified: "2026-12-25", notes: "Test fixture only.",
}];

test("seed registry has at least 12 organisations", () => assert.ok(orgs.length >= 12));

test("official toll-free number", () => {
  const r = check("18001234", orgs);
  assert.equal(r.verdict, "official"); assert.equal(r.org.id, "sbi");
});
test("official number with +91 and spaces", () => {
  assert.equal(check("+91 1800 1600", orgs).org.id, "hdfc-bank");
});
test("official landline in 080 format", () => {
  assert.equal(check("080-26599990", orgs).verdict, "official");
});
test("official short code 1930", () => {
  const r = check("1930", orgs);
  assert.equal(r.verdict, "official"); assert.equal(r.org.id, "cybercrime-portal");
});
test("Devanagari digits are understood", () => {
  assert.equal(check("१९३०", orgs).verdict, "official");
});
test("official domain and subdomain", () => {
  assert.equal(check("https://www.hdfcbank.com/personal", orgs).verdict, "official");
  assert.equal(check("support.phonepe.com", orgs).verdict, "official");
  assert.equal(check("https://sancharsaathi.gov.in/", orgs).org.id, "sanchar-saathi");
});
test("official email domain", () => {
  assert.equal(check("support@hdfcbank.com", orgs).verdict, "official");
});
test("lookalike KYC domain (fictional example)", () => {
  const r = check("https://hdfc-kyc-verify.example.com/login", orgs);
  assert.equal(r.verdict, "lookalike"); assert.equal(r.org.id, "hdfc-bank");
});
test("official domain used as subdomain of another site is lookalike", () => {
  assert.equal(check("hdfcbank.com.evil.example", orgs).verdict, "lookalike");
});
test("homoglyph-ish domain is lookalike (0 for o)", () => {
  assert.equal(check("phonepe0fficial.example", orgs).verdict, "lookalike");
});
test("punycode brand domain is flagged", () => {
  const r = check("xn--hdfcbank-9we.example", orgs);
  assert.equal(r.verdict, "lookalike");
  assert.ok(r.reasons.some((x) => x.includes("punycode")));
});
test("one-digit-off customer-care number is lookalike", () => {
  const r = check("18001235", orgs);
  assert.equal(r.verdict, "lookalike"); assert.equal(r.org.id, "sbi");
});
test("unknown phone number is unverified, never safe", () => {
  const r = check("9876543210", orgs);
  assert.equal(r.verdict, "unverified");
  assert.ok(!JSON.stringify(r).toLowerCase().includes('"safe"'));
});
test("unknown domain is unverified", () => {
  assert.equal(check("some-random-shop.example", orgs).verdict, "unverified");
});
test("UPI ID posing as a bank is lookalike", () => {
  const r = check("hdfcbank.kyc@okaxis", orgs);
  assert.equal(r.verdict, "lookalike"); assert.equal(r.org.id, "hdfc-bank");
  assert.ok(r.reasons.join(" ").includes("never enter a UPI PIN to receive"));
});
test("ordinary personal UPI ID is unverified", () => {
  assert.equal(check("rahul.sharma@okhdfcbank", orgs).verdict, "unverified");
});
test("brand-like SMS sender ID not in registry is lookalike", () => {
  const r = check("AD-HDFCBK-S", orgs);
  assert.equal(r.verdict, "lookalike"); assert.equal(r.type, "sms-sender-id");
});
test("unknown SMS sender ID is unverified", () => {
  assert.equal(check("VM-XYZABC", orgs).verdict, "unverified");
});
test("verified social handle is official, impersonator handle is lookalike", () => {
  assert.equal(check("@PhonePeSupport", orgs).verdict, "official");
  assert.equal(check("@PhonePeSupportOfficial", orgs).verdict, "lookalike");
});
test("fixture: official UPI handle and sender ID", () => {
  assert.equal(check("examplebank@okexample", fixture).verdict, "official");
  assert.equal(check("VM-EXMPLB", fixture).verdict, "official");
});
test("empty input is unverified with explanation", () => {
  assert.equal(check("", orgs).verdict, "unverified");
});
test("every verdict carries next steps incl. 1930 guidance where relevant", () => {
  assert.ok(check("9876543210", orgs).nextSteps.join(" ").includes("1930"));
  assert.ok(check("hdfc-kyc-verify.example", orgs).nextSteps.join(" ").includes("cybercrime.gov.in"));
});

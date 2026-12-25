import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizePhone, normalizeDomain, toAsciiDigits, normalizeUpi, normalizeSenderId } from "../src/index.js";

test("phone formats normalise to one canonical form", () => {
  for (const raw of ["18001234", "+91 1800 1234", "1800-1234"])
    assert.equal(normalizePhone(raw), "+9118001234", raw);
  for (const raw of ["080-26599990", "+91-80-26599990", "918026599990"])
    assert.equal(normalizePhone(raw), "+918026599990", raw);
  assert.equal(normalizePhone("94491 12211"), "+919449112211");
  assert.equal(normalizePhone("0091 9449112211"), "+919449112211");
});
test("short codes stay exactly as dialled", () => {
  for (const raw of ["121", "198", "1930", "1947", "14646"]) assert.equal(normalizePhone(raw), raw);
});
test("non-phone input returns null", () => {
  assert.equal(normalizePhone("call-me"), null);
  assert.equal(normalizePhone(""), null);
});
test("Devanagari digits convert", () => assert.equal(toAsciiDigits("१८००१२३४"), "18001234"));
test("domain extraction strips scheme, www, path, port", () => {
  assert.equal(normalizeDomain("https://www.HDFCBank.com:443/login?x=1"), "hdfcbank.com");
  assert.equal(normalizeDomain("support@icici.bank.in"), "icici.bank.in");
});
test("UPI and sender ID parsing", () => {
  assert.deepEqual(normalizeUpi("Name@OkAxis").handle, "okaxis");
  assert.equal(normalizeUpi("not-an-upi"), null);
  assert.equal(normalizeSenderId("ad-hdfcbk-s").header, "HDFCBK");
  assert.equal(normalizeSenderId("hello"), null);
});

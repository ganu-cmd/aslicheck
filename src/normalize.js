// Input normalisation helpers. Zero dependencies, Node >= 18 (also browser-safe).

const DEVANAGARI = "०१२३४५६७८९";

/** Convert Devanagari digits (०-९) to ASCII digits. */
export function toAsciiDigits(s) {
  return String(s).replace(/[०-९]/g, (d) => String(DEVANAGARI.indexOf(d)));
}

/**
 * Normalise an Indian phone number to canonical form:
 *  - short codes (121, 198, 1930, 1947, 14646) stay as-is
 *  - everything else becomes +91 followed by the national number
 *    (1800 toll-free numbers keep their 1800 prefix: +9118001234)
 * Returns null if the input does not look like a phone number.
 */
export function normalizePhone(raw) {
  if (raw == null) return null;
  let s = toAsciiDigits(String(raw).trim());
  if (/[a-zA-Z]/.test(s)) return null;
  s = s.replace(/[\s\-().]/g, "");
  if (!/^\+?\d+$/.test(s)) return null;
  let digits = s.replace(/^\+/, "");
  if (digits.startsWith("0091")) digits = digits.slice(2); // 0091... -> 91...
  if (digits.length <= 5) return digits; // short code, exactly as dialled
  if (digits.startsWith("911800") && (digits.length === 10 || digits.length === 13)) return "+" + digits; // +91 1800...
  if (digits.startsWith("91") && digits.length >= 12) return "+" + digits;
  if (digits.startsWith("0") && digits.length === 11) return "+91" + digits.slice(1); // STD landline
  if (digits.startsWith("1800") && (digits.length === 8 || digits.length === 11)) return "+91" + digits;
  if (digits.length === 10) return "+91" + digits; // mobile / landline without STD 0
  if (digits.length === 11 && digits.startsWith("1800")) return "+91" + digits;
  return "+" + digits; // best effort; will simply not match the registry
}

/** Extract a bare hostname from a URL / domain / email-ish input. */
export function normalizeDomain(raw) {
  let s = toAsciiDigits(String(raw).trim().toLowerCase());
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, ""); // scheme
  s = s.split(/[/?#]/)[0]; // path/query/fragment
  if (s.includes("@")) s = s.split("@").pop(); // email / userinfo
  s = s.split(":")[0]; // port
  s = s.replace(/\.$/, "").replace(/^www\./, "");
  return s;
}

export function isPunycode(host) {
  return host.split(".").some((label) => label.startsWith("xn--"));
}

/** Fold common lookalike substitutions so hdfc / hdfc-with-0-for-o compare equal. */
export function foldLookalikes(s) {
  return String(s)
    .toLowerCase()
    .replace(/rn/g, "m")
    .replace(/vv/g, "w")
    .replace(/0/g, "o")
    .replace(/1/g, "l")
    .replace(/5/g, "s")
    .replace(/8/g, "b")
    .replace(/[^a-z]/g, "");
}

export function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

/** Brand tokens for an org: id parts, aliases and domain labels, folded. */
export function brandTokens(org) {
  const tokens = new Set();
  const add = (t) => {
    const f = foldLookalikes(t || "");
    if (f.length >= 3) tokens.add(f);
  };
  add(org.id);
  for (const a of org.aliases || []) add(a);
  for (const d of org.domains || []) add(d.split(".")[0]);
  // e.g. hdfc-bank -> hdfcbank, india-post -> indiapost
  add((org.id || "").replace(/-/g, ""));
  return [...tokens];
}

export function normalizeUpi(raw) {
  const s = String(raw).trim().toLowerCase();
  const m = s.match(/^([a-z0-9._-]{2,})@([a-z]{2,})$/);
  return m ? { local: m[1], handle: m[2], full: s } : null;
}

export function normalizeSenderId(raw) {
  const s = String(raw).trim().toUpperCase();
  const m = s.match(/^([A-Z]{2})-([A-Z0-9]{6})(?:-([A-Z]))?$/);
  if (m) return { full: s, header: m[2], prefix: m[1] };
  if (/^[A-Z]{6}$/.test(s)) return { full: s, header: s, prefix: null };
  return null;
}

// Core checker: paste a number / link / UPI ID / SMS sender ID / handle,
// get one of three verdicts. Unknown is NEVER called "safe".
import {
  toAsciiDigits, normalizePhone, normalizeDomain, isPunycode,
  foldLookalikes, editDistance, brandTokens, normalizeUpi, normalizeSenderId,
} from "./normalize.js";

export const NEXT_STEPS = {
  official: [
    "This matches a verified entry in the AsliCheck registry. Still, never share OTP, UPI PIN, CVV or password — no bank or government office will ever ask for them.",
    "If someone called you claiming to be this organisation, hang up and call this number yourself, or open the official app/website yourself instead of using links they sent.",
  ],
  unverified: [
    "Not in the registry does NOT mean safe — the registry is still small. Do not pay, do not share OTP/UPI PIN/CVV/password, and do not install apps on a caller's instruction.",
    "Verify through a channel you trust: the number on the back of your card, the official app, the organisation's official website typed by you, or your nearest branch/office.",
    "If money has already been lost, call the national cyber-fraud helpline 1930 immediately and report at cybercrime.gov.in. Report suspected fraud calls/SMS/WhatsApp on Sanchar Saathi (sancharsaathi.gov.in, Chakshu).",
  ],
  lookalike: [
    "Do not click, do not pay, do not share OTP/UPI PIN/CVV/password. This looks like impersonation.",
    "Contact the real organisation only through its official app, official website (typed by you) or the number on the back of your card.",
    "If money has already been lost, call 1930 immediately and report at cybercrime.gov.in. Report the suspected fraud communication on Sanchar Saathi (sancharsaathi.gov.in, Chakshu).",
  ],
};

function result(input, type, verdict, org, matchedField, matchedValue, reasons) {
  return {
    input, type, verdict,
    org: org ? { id: org.id, name: org.name } : null,
    matchedField: matchedField || null,
    matchedValue: matchedValue || null,
    reasons,
    nextSteps: NEXT_STEPS[verdict],
  };
}

function brandHit(foldedText, orgs) {
  // Returns {org, token} if folded text contains a brand token.
  // Short tokens (sbi, rbi) must appear as a whole segment to avoid false hits.
  const segments = foldedText.split(/[^a-z]+/).filter(Boolean);
  for (const org of orgs) {
    for (const token of brandTokens(org)) {
      if (token.length >= 4 && foldedText.replace(/[^a-z]/g, "").includes(token)) return { org, token };
      if (token.length === 3 && segments.some((s) => s === token || s.startsWith(token) && s.length <= token.length + 4)) return { org, token };
    }
  }
  return null;
}

function checkDomain(input, host, orgs) {
  for (const org of orgs) {
    for (const d of org.domains || []) {
      if (host === d || host.endsWith("." + d)) {
        return result(input, "domain", "official", org, "domains", d,
          [`${host} is ${host === d ? "" : "a subdomain of "}the verified official domain ${d} of ${org.name} (last verified ${org.lastVerified}).`]);
      }
    }
  }
  const reasons = [];
  if (isPunycode(host)) reasons.push("This domain uses punycode (xn--), which can hide lookalike characters from other scripts.");
  const hit = brandHit(host, orgs);
  if (hit) {
    reasons.push(`The domain contains "${hit.token}", the name of ${hit.org.name}, but it is not one of ${hit.org.name}'s verified official domains (${(hit.org.domains || []).join(", ") || "none listed"}).`);
    return result(input, "domain", "lookalike", hit.org, "domains", host, reasons);
  }
  // Edit-distance lookalike, e.g. hdfcbankk.com / icicibnak.com (fictional examples)
  const label = foldLookalikes(host.split(".")[0]);
  for (const org of orgs) {
    for (const token of brandTokens(org)) {
      if (token.length >= 4 && Math.abs(label.length - token.length) <= 2 && editDistance(label, token) <= 2 && label !== token) {
        reasons.push(`"${host.split(".")[0]}" is very close to "${token}" (${org.name}) but is not an official domain — a classic lookalike pattern.`);
        return result(input, "domain", "lookalike", org, "domains", host, reasons);
      }
    }
  }
  reasons.push(`${host} is not in the AsliCheck registry. That does not make it safe or unsafe — it is simply unverified.`);
  return result(input, "domain", "unverified", null, null, host, reasons);
}

function checkPhone(input, phone, orgs) {
  for (const org of orgs) {
    for (const p of org.phoneNumbers || []) {
      if (normalizePhone(p.number) === phone) {
        return result(input, "phone", "official", org, "phoneNumbers", p.number,
          [`${phone} is listed for ${org.name}: ${p.label} (last verified ${org.lastVerified}). Caller ID can be spoofed, so if they called you, hang up and dial it yourself.`]);
      }
    }
  }
  // One digit off a long official number = possible lookalike.
  if (phone.length >= 10) {
    for (const org of orgs) {
      for (const p of org.phoneNumbers || []) {
        const official = normalizePhone(p.number);
        if (official.length >= 10 && editDistance(phone, official) === 1) {
          return result(input, "phone", "lookalike", org, "phoneNumbers", phone,
            [`${phone} differs by one digit from ${org.name}'s verified number ${official} (${p.label}). Fake customer-care numbers often do exactly this.`]);
        }
      }
    }
  }
  return result(input, "phone", "unverified", null, null, phone,
    [`${phone} is not in the AsliCheck registry. Many real numbers are not listed yet, and many fake customer-care numbers exist — treat it as unverified, not safe.`]);
}

function checkUpi(input, upi, orgs) {
  for (const org of orgs) {
    if ((org.upiHandles || []).map((h) => h.toLowerCase()).includes(upi.full)) {
      return result(input, "upi", "official", org, "upiHandles", upi.full,
        [`${upi.full} is a verified UPI handle of ${org.name} (last verified ${org.lastVerified}). You still never need a UPI PIN to RECEIVE money.`]);
    }
  }
  const hit = brandHit(upi.local, orgs);
  if (hit) {
    return result(input, "upi", "lookalike", hit.org, "upiHandles", upi.full,
      [`This UPI ID contains "${hit.token}" (${hit.org.name}) but is not a verified ${hit.org.name} handle. Personal UPI IDs posing as brands are a common fraud. Remember: you never enter a UPI PIN to receive money.`]);
  }
  return result(input, "upi", "unverified", null, null, upi.full,
    [`${upi.full} is not in the registry. It may be an ordinary personal UPI ID — unverified, not safe. Never enter a UPI PIN to receive money; a PIN is only for paying.`]);
}

function checkSender(input, sender, orgs) {
  for (const org of orgs) {
    for (const id of org.smsSenderIds || []) {
      const norm = normalizeSenderId(id);
      if (norm && (norm.full === sender.full || norm.header === sender.header)) {
        return result(input, "sms-sender-id", "official", org, "smsSenderIds", id,
          [`${sender.full} matches a verified SMS sender ID of ${org.name} (last verified ${org.lastVerified}). Sender IDs can still be spoofed — never act on links/numbers inside an SMS without verifying independently.`]);
      }
    }
  }
  const hit = brandHit(sender.header.toLowerCase(), orgs);
  if (hit) {
    return result(input, "sms-sender-id", "lookalike", hit.org, "smsSenderIds", sender.full,
      [`This sender ID looks like ${hit.org.name} ("${hit.token}") but is not in the verified registry. Fake KYC/bank SMS often uses lookalike sender IDs. Do not use any link or number in that SMS.`]);
  }
  return result(input, "sms-sender-id", "unverified", null, null, sender.full,
    [`${sender.full} is not in the registry — unverified, not safe. Do not use links or numbers from an SMS until you verify them through the official app/website.`]);
}

function checkHandle(input, handle, orgs) {
  const h = handle.toLowerCase();
  for (const org of orgs) {
    for (const [platform, handles] of Object.entries(org.socialHandles || {})) {
      if (handles.map((x) => x.toLowerCase()).includes(h)) {
        return result(input, "social-handle", "official", org, "socialHandles", handle,
          [`${handle} is a verified ${platform} handle of ${org.name} (last verified ${org.lastVerified}).`]);
      }
    }
  }
  const hit = brandHit(h.replace(/^@/, ""), orgs);
  if (hit) {
    return result(input, "social-handle", "lookalike", hit.org, "socialHandles", handle,
      [`${handle} uses the name of ${hit.org.name} but is not a verified handle in the registry. Fake support accounts are common — never share OTP/PIN/CVV in DMs.`]);
  }
  return result(input, "social-handle", "unverified", null, null, handle,
    [`${handle} is not in the registry — unverified, not safe.`]);
}

/**
 * Check one input against a registry (array of org entries).
 * Returns {input, type, verdict, org, matchedField, matchedValue, reasons, nextSteps}
 * verdict is "official" | "lookalike" | "unverified". Never "safe".
 */
export function check(rawInput, orgs) {
  const input = String(rawInput ?? "").trim();
  if (!input) return result(input, "unknown", "unverified", null, null, null, ["Empty input — nothing to check."]);
  const ascii = toAsciiDigits(input);

  const sender = normalizeSenderId(ascii);
  if (sender && /^[A-Za-z]{2}-/.test(ascii)) return checkSender(input, sender, orgs);

  if (/^@[A-Za-z0-9._]+$/.test(ascii)) return checkHandle(input, ascii, orgs);
  if (ascii.includes("@") && !/\s/.test(ascii)) {
    const upi = normalizeUpi(ascii);
    if (upi) return checkUpi(input, upi, orgs);
    // email address -> check its domain
    return checkDomain(input, normalizeDomain(ascii), orgs);
  }
  const phone = normalizePhone(ascii);
  const digitCount = (ascii.match(/\d/g) || []).length;
  if (phone && digitCount >= 3 && !/[a-zA-Z]/.test(ascii)) return checkPhone(input, phone, orgs);

  if (sender) return checkSender(input, sender, orgs);

  const host = normalizeDomain(ascii);
  if (host.includes(".")) return checkDomain(input, host, orgs);

  const hit = brandHit(ascii.toLowerCase(), orgs);
  if (hit) {
    return result(input, "unknown", "lookalike", hit.org, null, input,
      [`This mentions "${hit.token}" (${hit.org.name}) but does not match any verified contact in the registry. Treat it as possible impersonation until verified through official channels.`]);
  }
  return result(input, "unknown", "unverified", null, null, input,
    ["Could not recognise this as a phone number, link, UPI ID or SMS sender ID, and it is not in the registry — unverified, not safe."]);
}

// Registry validator: schema shape, duplicates, source proof, freshness.
// Returns {errors: string[], warnings: string[]}. Errors fail CI;
// staleness (>180 days since lastVerified) is a warning, not an error.
import { normalizePhone } from "./normalize.js";

export const CATEGORIES = ["bank", "payments", "government", "telecom", "courier", "travel", "ecommerce", "utility", "insurance", "other"];
const REQUIRED = ["id", "name", "aliases", "category", "country", "domains", "smsSenderIds", "phoneNumbers", "upiHandles", "appPackages", "socialHandles", "sources", "lastVerified", "notes"];

export function validateRegistry(orgs, { today = new Date() } = {}) {
  const errors = [], warnings = [];
  const seen = { domains: new Map(), phoneNumbers: new Map(), upiHandles: new Map(), smsSenderIds: new Map(), ids: new Map() };
  const dup = (kind, value, org) => {
    if (seen[kind].has(value)) errors.push(`duplicate ${kind.slice(0, -1)} "${value}" in ${seen[kind].get(value)} and ${org.id}`);
    else seen[kind].set(value, org.id);
  };

  for (const org of orgs) {
    const at = org && org.id ? org.id : "(missing id)";
    if (!org || typeof org !== "object") { errors.push(`${at}: entry is not an object`); continue; }
    for (const key of REQUIRED) if (!(key in org)) errors.push(`${at}: missing required field "${key}"`);
    for (const key of Object.keys(org)) if (!REQUIRED.includes(key)) errors.push(`${at}: unknown field "${key}" (see data/schema.json)`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(org.id || "")) errors.push(`${at}: id must be lowercase kebab-case`);
    else dup("ids", org.id, org);
    if (!org.name) errors.push(`${at}: name is empty`);
    if (!CATEGORIES.includes(org.category)) errors.push(`${at}: category "${org.category}" not in ${CATEGORIES.join("/")}`);
    if (!/^[A-Z]{2}$/.test(org.country || "")) errors.push(`${at}: country must be a 2-letter code`);
    if (!Array.isArray(org.domains) || org.domains.length === 0) errors.push(`${at}: at least one official domain is required`);
    for (const d of org.domains || []) {
      if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) errors.push(`${at}: domain "${d}" must be a bare lowercase hostname (no scheme, no www., no path)`);
      dup("domains", d, org);
    }
    for (const p of org.phoneNumbers || []) {
      if (!p || !p.number || !p.label) { errors.push(`${at}: every phoneNumbers entry needs number + label`); continue; }
      if (!/^(\+91[0-9]{8,11}|[0-9]{3,5})$/.test(p.number)) errors.push(`${at}: phone "${p.number}" must be canonical +91 format or a 3-5 digit short code`);
      dup("phoneNumbers", normalizePhone(p.number), org);
    }
    for (const u of org.upiHandles || []) {
      if (!/^[a-z0-9._-]{2,}@[a-z]{2,}$/.test(u)) errors.push(`${at}: UPI handle "${u}" is not in handle@bank format`);
      dup("upiHandles", String(u).toLowerCase(), org);
    }
    for (const s of org.smsSenderIds || []) {
      if (!/^[A-Z]{2}-[A-Z0-9]{6}(-[A-Z])?$/.test(s)) errors.push(`${at}: SMS sender ID "${s}" must look like XX-XXXXXX`);
      dup("smsSenderIds", s, org);
    }
    if (!org.appPackages || !Array.isArray(org.appPackages.android) || !Array.isArray(org.appPackages.ios))
      errors.push(`${at}: appPackages must be {android: [], ios: []}`);
    if (!Array.isArray(org.sources) || org.sources.length === 0) errors.push(`${at}: at least one official source is required`);
    for (const s of org.sources || []) {
      if (!s.url || !s.url.startsWith("https://")) errors.push(`${at}: source url must be https: ${s.url || "(missing)"}`);
      if (!s.note || s.note.length < 10) errors.push(`${at}: every source needs a note saying what it proves`);
    }
    const verified = new Date(org.lastVerified + "T00:00:00Z");
    if (Number.isNaN(verified.getTime())) errors.push(`${at}: lastVerified "${org.lastVerified}" is not a YYYY-MM-DD date`);
    else {
      const ageDays = Math.floor((today - verified) / 86400000);
      if (ageDays < 0) errors.push(`${at}: lastVerified ${org.lastVerified} is in the future`);
      else if (ageDays > 180) warnings.push(`${at}: lastVerified ${org.lastVerified} is ${ageDays} days old (>180) — please re-verify against the official source`);
    }
  }
  return { errors, warnings };
}

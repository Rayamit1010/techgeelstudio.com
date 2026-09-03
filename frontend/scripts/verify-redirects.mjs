#!/usr/bin/env node
/**
 * Refuse to ship a redirect that only exists in the config nobody serves.
 *
 * Production is a static export on Apache, so next.config.ts's redirects() is
 * dead code there and public/.htaccess is the only file that redirects a real
 * request. Both are supposed to be driven by lib/redirects.mjs. Nothing was
 * checking that, and they drifted: the entire 2026-06-14 cannibalization audit
 * landed in next.config.ts and has never redirected a single visitor, while
 * .htaccess grew rules — retired cities, blog de-duplication, /case-studies —
 * that next.config.ts has never heard of.
 *
 * Drift in the .htaccess-only direction is harmless: that file is production,
 * so a rule there is by definition live. Drift the other way is the silent
 * failure, and this script is what makes it loud.
 *
 * A redirect may still be deliberately dev-only — list it in NOT_IN_PRODUCTION
 * with a reason and it passes. The point is that it cannot happen by accident.
 *
 * Exit codes: 0 ok · 1 unexplained drift · 2 could not run the check at all.
 */
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  WP_POST_REDIRECTS,
  CANNIBALIZATION_FIXES,
  WP_ARCHIVE_REDIRECTS,
  NOT_IN_PRODUCTION,
  PREFIX_RULE_COVERAGE,
} from "../lib/redirects.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const htaccessPath = process.argv[2] || join(here, "..", "public", ".htaccess");

// A missing .htaccess is not "nothing to check" — it is the production routing
// file being absent, which is worse than any drift. Fail loudly.
if (!existsSync(htaccessPath)) {
  console.error(`verify-redirects: ${htaccessPath} not found — cannot verify production routing.`);
  process.exit(2);
}

const htaccess = await readFile(htaccessPath, "utf8");

/**
 * Is this source path served by some rule in .htaccess?
 *
 * Apache writes patterns without the leading slash and usually with an optional
 * trailing slash, so `/services/seo` appears as `^services/seo/?$`. Match on the
 * anchored pattern rather than the bare path, so a substring of a longer slug
 * cannot report a false positive.
 */
function hasRule(source) {
  const explicit = PREFIX_RULE_COVERAGE[source];
  // Every mapping must name a pattern this function can actually look for.
  // There used to be a `null` value meaning "covered by something other than a
  // rule, trust me" — its only user was /wp-admin, where the claim was wrong:
  // no route served it, no rule matched it, and the verifier called a redirect
  // that had never fired "live". An exemption the checker cannot check is not
  // an exemption, it is a hole. Removed rather than corrected.
  if (explicit) return htaccess.includes(explicit);

  const path = source.replace(/^\//, "");
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`RewriteRule\\s+\\^${escaped}/?\\??\\$`).test(htaccess);
}

const tables = [
  ["WP_POST_REDIRECTS", WP_POST_REDIRECTS],
  ["CANNIBALIZATION_FIXES", CANNIBALIZATION_FIXES],
  ["WP_ARCHIVE_REDIRECTS", WP_ARCHIVE_REDIRECTS],
];

const missing = [];
const held = [];
let checked = 0;

for (const [table, entries] of tables) {
  for (const [source, destination] of entries) {
    checked++;
    if (hasRule(source)) continue;
    if (source in NOT_IN_PRODUCTION) {
      held.push({ source, reason: NOT_IN_PRODUCTION[source] });
      continue;
    }
    missing.push({ table, source, destination });
  }
}

console.log(`verify-redirects: checked ${checked} redirect(s) against ${htaccessPath}`);
if (held.length) {
  console.log(`verify-redirects: ${held.length} deliberately dev-only:`);
  for (const h of held) console.log(`  · ${h.source} — ${h.reason}`);
}

// A stale exemption is its own kind of rot: it says "deliberately not live"
// about something that is now live, and the next reader believes it.
const staleExemptions = Object.keys(NOT_IN_PRODUCTION).filter(hasRule);
if (staleExemptions.length) {
  console.warn(
    `verify-redirects: WARNING — ${staleExemptions.length} entr(ies) in NOT_IN_PRODUCTION now HAVE ` +
      `an .htaccess rule. Remove them from that list so it keeps meaning something:`
  );
  for (const s of staleExemptions) console.warn(`  · ${s}`);
}

if (missing.length) {
  console.error(
    `\nverify-redirects: ${missing.length} redirect(s) exist only in lib/redirects.mjs and would ` +
      `never fire in production:\n`
  );
  for (const m of missing) {
    console.error(`  ${m.table}: ${m.source} → ${m.destination}`);
  }
  console.error(
    `\nAdd a rule to public/.htaccess, e.g.\n` +
      `  RewriteRule ^${missing[0].source.replace(/^\//, "")}/?$ ${missing[0].destination}/ [R=301,L]\n\n` +
      `or, if it is meant to stay dev-only, add it to NOT_IN_PRODUCTION in ` +
      `lib/redirects.mjs with a reason.`
  );
  process.exit(1);
}

console.log("verify-redirects: OK — every redirect is live or explained.");

/**
 * Legacy-URL redirect tables — the single source these rules are read from.
 *
 * WHICH FILE ACTUALLY REDIRECTS TRAFFIC
 * -------------------------------------
 * Production is a STATIC EXPORT on Apache. `next.config.ts` puts redirects(),
 * headers() and rewrites() inside its non-static branch, so in production none
 * of them run — `public/.htaccess` is what serves every request. These tables
 * therefore feed two consumers with different standing:
 *
 *   next.config.ts            dev server only (`npm run dev`)
 *   public/.htaccess          production, hand-maintained
 *
 * That split is how the two drifted apart in the first place. `scripts/
 * verify-redirects.mjs` now fails the build when an entry here has no rule in
 * .htaccess, unless it is listed in NOT_IN_PRODUCTION below with a reason. A
 * redirect can still be dev-only — it just cannot be dev-only by accident.
 *
 * @typedef {[source: string, destination: string]} Redirect
 */

/**
 * WordPress post slugs → Next.js canonical URLs.
 * Fixes the GSC "19 pages with redirects" report.
 * @type {Redirect[]}
 */
export const WP_POST_REDIRECTS = [

  ["/seo-services",               "/services/seo"],
  ["/seo-company-india",          "/services/seo"],
  ["/seo-agency",                 "/services/seo"],
  ["/ppc-management",             "/services/ppc"],
  ["/google-ads-management",      "/services/ppc"],
  ["/social-media-marketing",     "/services/social-media"],
  ["/social-media-agency",        "/services/social-media"],
  ["/web-design-services",        "/services/web-design"],
  ["/website-design-india",       "/services/web-design"],
  ["/content-marketing-services", "/services/content-marketing"],
  ["/graphic-design-services",    "/services/graphic-design"],
  ["/shopify-development",        "/services/shopify"],
  ["/app-development",            "/services/app-development"],
  ["/mobile-app-development",     "/services/app-development"],
  ["/crm-development",            "/services/crm"],
  ["/custom-crm",                 "/services/crm"],
  ["/cms-development",            "/services/cms-development"],
  ["/ui-ux-design",               "/services/ui-ux"],
  ["/ai-automation",              "/services/ai-automation"],
  ["/ai-agents",                  "/services/ai-agents"],
  ["/about-us",                   "/about"],
  ["/our-work",                   "/portfolio"],
  ["/get-quote",                  "/contact"],
  ["/get-a-quote",                "/contact"],
  ["/free-consultation",          "/contact"],
  ["/hire-us",                    "/contact"],
  ["/digital-marketing-services", "/services"],
  ["/our-services",               "/services"],
];

/**
 * Keyword cannibalization fixes (2026-06-14 audit).
 * Blog posts competing with their own service page.
 *
 * READ NOT_IN_PRODUCTION BEFORE ADDING TO .htaccess — most of this table is
 * deliberately not live.
 * @type {Redirect[]}
 */
export const CANNIBALIZATION_FIXES = [

  // SEO conflicts
  ["/blog/seo-agency-india-complete-guide-uGV7",          "/services/seo"],
  ["/blog/seo-services-india-complete-guide",             "/services/seo"],

  // PPC conflicts
  ["/blog/ppc-management-services-india-complete-guide-2026-DAQD", "/services/ppc"],

  // Web Design conflicts
  ["/blog/web-design-company-india-complete-guide-2026-EvII",     "/services/web-design"],
  ["/blog/web-design-agency-india-complete-guide-2026-PcRz",      "/services/web-design"],

  // Content Marketing conflicts
  ["/blog/content-marketing-agency-india-complete-guide-2026-J0gl", "/services/content-marketing"],

  // Shopify conflicts
  ["/blog/shopify-development-india-complete-guide-2026-HYpB",     "/services/shopify"],

  // CRM conflicts
  ["/blog/crm-development-company-india-complete-guide-2026-jUR4",  "/services/crm"],

  // AI Marketing conflicts
  ["/blog/ai-marketing-agency-india-complete-guide-2026-IEtU",      "/services/ai-marketing"],

  // Graphic Design conflicts
  ["/blog/graphic-design-company-india-complete-guide-2026-cyV0",   "/services/graphic-design"],
  ["/blog/graphic-design-agency-india-complete-guide-2026-XkUY",    "/services/graphic-design"],

  // Digital Marketing conflicts
  ["/blog/digital-marketing-agency-india-ultimate-guide-Em2L",      "/"],
];

/**
 * WordPress category/tag archive patterns → blog index.
 * Apache expresses these as prefix rules, so the verifier maps them by hand.
 * @type {Redirect[]}
 */
export const WP_ARCHIVE_REDIRECTS = [

  ["/blogs",             "/blog"],
  ["/blogs/:slug*",      "/blog/:slug*"],
  ["/category/:slug*",   "/blog"],
  ["/tag/:slug*",        "/blog"],
  ["/author/:slug*",     "/blog"],
  ["/feed",              "/"],
  ["/feed/",             "/"],
  ["/wp-login.php",      "/"],
  ["/wp-admin",          "/"],
  ["/xmlrpc.php",        "/"],
  ["/comments/feed",     "/"],
  ["/comments/feed/",    "/"],
];

/**
 * Sources that intentionally have NO production rule, and why.
 *
 * Everything here is from CANNIBALIZATION_FIXES. That audit ran 2026-06-14 and
 * never reached .htaccess, so it has been inert ever since — and the site moved
 * on without it. In August a separate de-duplication pass consolidated orphaned
 * duplicate posts INTO seven of these very slugs, which are now the canonical
 * survivors of that merge (see the "Blog duplicate → canonical" block in
 * .htaccess).
 *
 * Applying the June rules on top of the August ones would undo that
 * consolidation and turn each merged pair into a two-hop chain:
 *
 *     /blog/…-uNZG  →  /blog/…-DAQD  →  /services/ppc
 *
 * Whether these posts should still be redirected is a live SEO question that
 * needs ranking data to answer, not a config question. Left off deliberately;
 * remove an entry from this list only together with the duplicate rule that
 * feeds it.
 *
 * @type {Record<string, string>}
 */
export const NOT_IN_PRODUCTION = {
  "/blog/ppc-management-services-india-complete-guide-2026-DAQD":
    "canonical survivor of the …-uNZG merge; redirecting it would chain",
  "/blog/web-design-company-india-complete-guide-2026-EvII":
    "canonical survivor of the …-Drb6 merge; redirecting it would chain",
  "/blog/content-marketing-agency-india-complete-guide-2026-J0gl":
    "canonical survivor of the …-UzL1 merge; redirecting it would chain",
  "/blog/shopify-development-india-complete-guide-2026-HYpB":
    "canonical survivor of the …-yCd8 merge; redirecting it would chain",
  "/blog/crm-development-company-india-complete-guide-2026-jUR4":
    "canonical survivor of the …-9LBy merge; redirecting it would chain",
  "/blog/ai-marketing-agency-india-complete-guide-2026-IEtU":
    "canonical survivor of the …-0nGV merge; redirecting it would chain",
  "/blog/graphic-design-agency-india-complete-guide-2026-XkUY":
    "canonical survivor of the …-i2t6 merge; redirecting it would chain",

  // No merge conflict, but same audit and same unverified premise. Held with
  // the rest so the decision is made once, on data, rather than piecemeal.
  "/blog/seo-agency-india-complete-guide-uGV7":
    "2026-06 cannibalization audit, never applied; needs ranking data first",
  "/blog/web-design-agency-india-complete-guide-2026-PcRz":
    "2026-06 cannibalization audit, never applied; needs ranking data first",
  "/blog/graphic-design-company-india-complete-guide-2026-cyV0":
    "2026-06 cannibalization audit, never applied; needs ranking data first",
  "/blog/digital-marketing-agency-india-ultimate-guide-Em2L":
    "2026-06 cannibalization audit, never applied; needs ranking data first",

  // Suffix-less slug, so almost certainly already a soft 404 served by the SPA
  // placeholder — the canonical post is …-2026-uGV7. Redirecting it to
  // /services/seo would likely be a strict improvement over a placeholder, and
  // is the cheapest entry here to clear. Held only so the whole June audit is
  // decided in one pass on real data rather than cherry-picked.
  "/blog/seo-services-india-complete-guide":
    "2026-06 cannibalization audit, never applied; likely a soft 404 already",
};

/**
 * Wildcard sources whose production rule is a prefix match rather than a
 * literal path, mapped to the .htaccess pattern that covers them.
 * @type {Record<string, string>}
 */
export const PREFIX_RULE_COVERAGE = {
  "/blogs": "^blogs(/.*)?$",
  "/blogs/:slug*": "^blogs(/.*)?$",
  "/category/:slug*": "^category/.*$",
  "/tag/:slug*": "^tag/.*$",
  "/author/:slug*": "^author/.*$",
  "/feed": "^feed/?$",
  "/feed/": "^feed/?$",
  "/comments/feed": "^comments/feed/?",
  "/comments/feed/": "^comments/feed/?",
  // Blocked outright by Apache ([F,L]) rather than redirected — a 403 is the
  // stronger answer for an attack path, so this is an upgrade, not a gap.
  //
  // /wp-admin was the exception until a review caught it: it was mapped to
  // /dashboard and exempted here with `null` and the claim that the dashboard
  // route served it. Nothing served it — there is no /wp-admin route in the
  // export, and .htaccess had no rule — so the verifier reported a redirect
  // that had never once fired as covered. That is the exact bug this script
  // exists to catch, waved through by a hand-written exemption. It is now
  // refused like its siblings, and every entry below names a real pattern.
  "/wp-login.php": "^wp-login\\.php$",
  "/wp-admin": "^wp-admin(/.*)?$",
  "/xmlrpc.php": "^xmlrpc\\.php$",
};

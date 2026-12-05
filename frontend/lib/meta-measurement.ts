/** All visitor choices here apply only to Meta measurement. */
const KEY = "tgs_meta_consent_v1";
export type MetaConsent = "yes" | "no" | null;

// Allow only known public marketing routes. Do not track applications,
// auth, embeds, dashboards, portals, or checkout receipts in the browser.
export function metaPublicPath(path: string): string | null {
  const normalized = path.replace(/\/+$/, "") || "/";
  if (normalized === "/") return "/";
  if (!/^\/[a-zA-Z0-9/-]{1,240}$/.test(normalized) || normalized.includes("//")) return null;
  const top = normalized.split("/")[1];
  return /^(about|australia|blog|contact|free-audit|free-google-ads-audit|free-local-seo-audit|free-ppc-budget-template|free-seo-checklist|free-website-audit|guides|industries|locations|partners|portfolio|pricing|research|resources|services|technologies|testimonials|tools|uae|uk|us)$/.test(top)
    ? normalized : null;
}

// Meta's SDK reads the current URL. Skip pages with unknown URL data
// rather than letting arbitrary form or authentication parameters leak.
export function allowMetaQuery(search: string): boolean {
  const safe = /^(utm_(source|medium|campaign|term|content|id)|fbclid|gclid|topic|request)$/;
  for (const [key, value] of new URLSearchParams(search)) {
    if (!safe.test(key) || !/^[a-zA-Z0-9_.~ -]{1,220}$/.test(value)) return false;
  }
  return true;
}

export function readMetaConsent(): MetaConsent {
  try {
    const choice = window.localStorage.getItem(KEY);
    return choice === "yes" || choice === "no" ? choice : null;
  } catch {
    return null;
  }
}

export function writeMetaConsent(choice: Exclude<MetaConsent, null>): void {
  try { window.localStorage.setItem(KEY, choice); } catch { /* blocked storage fails closed */ }
}

type MetaPayload = { meta_consent?: true; meta_path?: string; meta_fbc?: string; meta_fbp?: string };

function readMetaCookie(key: "_fbc" | "_fbp"): string | undefined {
  try {
    const raw = document.cookie.split(";").map((entry) => entry.trim()).find((entry) => entry.startsWith(key + "="));
    const value = raw?.slice(key.length + 1);
    return value && /^fb\.[0-9]{1,3}\.[0-9]{13}\.[a-zA-Z0-9_-]{1,240}$/.test(value) ? value : undefined;
  } catch { return undefined; }
}

export function metaMeasurementPayload(includeAdIds = false): MetaPayload {
  if (readMetaConsent() !== "yes") return {};
  const path = window.location.pathname;
  // Payment conversion comes from the confirmed backend payment, not a page view.
  const safe = /^\/checkout\/?$/.test(path) ? "/checkout" : metaPublicPath(path);
  if (!safe) return {};
  const result: MetaPayload = { meta_consent: true, meta_path: safe };
  // Only existing identifiers set by the allowed Pixel; never fabricate click matches.
  if (!includeAdIds) return result;
  const fbc = readMetaCookie("_fbc"), fbp = readMetaCookie("_fbp");
  if (fbc) result.meta_fbc = fbc;
  if (fbp) result.meta_fbp = fbp;
  return result;
}

export function createMetaPageViewTracker() {
  let last: string | null = null;
  return (path: string, permitted: boolean, emit: (path: string) => void) => {
    const next = permitted ? metaPublicPath(path) : null;
    if (next && next !== last) emit(next);
    last = next;
  };
}

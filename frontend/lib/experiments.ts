/**
 * Lightweight A/B testing for the static site.
 *
 * Assignment is CLIENT-SIDE and sticky (the site is a static export, so there is
 * no per-request server). A visitor gets a stable random id in localStorage;
 * each experiment deterministically hashes (id + experiment name) to a variant,
 * so a visitor always sees the same variant, and traffic splits evenly.
 *
 * Results live in GA4: every exposure fires `experiment_view {experiment, variant}`
 * and conversions fire with the same params — segment/compare by `variant` in GA4.
 *
 * QA: force a variant with `?exp_<name>=<variant>` (e.g. ?exp_hero_primary_cta=v1).
 */

const VISITOR_KEY = "tgs_vid";

/** Stable per-visitor id (created on first visit). Returns "ssr" on the server. */
export function getVisitorId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

/** Stable 32-bit string hash. */
function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(h, 31) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

/**
 * Deterministically assign a variant for this visitor + experiment.
 * Honors a `?exp_<name>=<variant>` override for QA. Returns variants[0] on the
 * server so SSR/first paint is always the control (no hydration mismatch).
 */
export function getVariant(experiment: string, variants: readonly string[]): string {
  if (variants.length === 0) return "control";
  if (typeof window === "undefined") return variants[0];

  try {
    const forced = new URLSearchParams(window.location.search).get(`exp_${experiment}`);
    if (forced && variants.includes(forced)) return forced;
  } catch {
    /* ignore */
  }

  return variants[hashString(`${getVisitorId()}:${experiment}`) % variants.length];
}

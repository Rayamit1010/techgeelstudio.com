import { metaMeasurementPayload } from "./meta-measurement";

/**
 * Lead attribution: where a visitor came from, recorded in the browser and
 * sent with every lead.
 *
 * Two touches are kept:
 *   - first touch (localStorage, never overwritten): the page and referrer of
 *     the visitor's very first visit, so a lead who first arrived from a blog
 *     post and converted weeks later is still credited to that post.
 *   - latest campaign touch (sessionStorage): UTM tags / ad click IDs and the
 *     external referrer of this session, which decide the channel.
 *
 * The backend derives the channel (App\Support\LeadAttribution::channel).
 * Nothing here identifies a person; it is stored only with a submitted lead.
 */

const FIRST_KEY = "tgs_first_touch";
const SESSION_KEY = "tgs_touch";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"] as const;

type Touch = Partial<Record<(typeof PARAMS)[number] | "referrer" | "landing_page", string>>;

export type Attribution = Touch & { first_landing_page?: string } & ReturnType<typeof metaMeasurementPayload>;

function read(storage: Storage, key: string): Touch | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as Touch) : null;
  } catch {
    return null;
  }
}

function write(storage: Storage, key: string, value: Touch): void {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked (private mode): attribution is best-effort */
  }
}

function externalReferrer(): string {
  try {
    const ref = document.referrer;
    if (!ref) return "";
    return new URL(ref).hostname.endsWith(window.location.hostname.replace(/^www\./, "")) ? "" : ref.slice(0, 500);
  } catch {
    return "";
  }
}

/** Record this page view's touch. Call on every route change. */
export function captureAttribution(): void {
  if (typeof window === "undefined") return;

  const url = new URL(window.location.href);
  const landing = (url.pathname + url.search).slice(0, 500);
  const referrer = externalReferrer();

  const params: Touch = {};
  for (const p of PARAMS) {
    const v = url.searchParams.get(p);
    if (v) params[p] = v.slice(0, 255);
  }
  const hasCampaign = Object.keys(params).length > 0;

  if (!read(localStorage, FIRST_KEY)) {
    write(localStorage, FIRST_KEY, { landing_page: landing, referrer, ...params });
  }

  // A new campaign click or an arrival from another site starts a new touch;
  // internal navigation keeps the one the session began with.
  const session = read(sessionStorage, SESSION_KEY);
  if (hasCampaign || referrer || !session) {
    write(sessionStorage, SESSION_KEY, { landing_page: landing, referrer, ...params });
  }
}

/** Fields to spread into any /api/leads request body. */
export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};

  const first = read(localStorage, FIRST_KEY) ?? {};
  const touch = read(sessionStorage, SESSION_KEY) ?? first;
  const out: Attribution = { ...touch, first_landing_page: first.landing_page };

  // Drop empty values so the backend receives only what was observed.
  return { ...Object.fromEntries(Object.entries(out).filter(([, v]) => typeof v === "string" && v !== "")), ...metaMeasurementPayload() };
}

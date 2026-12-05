const FIRST_KEY = "tgs_first_touch";
const SESSION_KEY = "tgs_touch";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "fbclid"] as const;
type Touch = Partial<Record<(typeof PARAMS)[number] | "referrer" | "landing_page", string>>;
type Input = { href: string; referrer: string; storage: (scope: "localStorage" | "sessionStorage") => Pick<Storage, "getItem" | "setItem"> };
type Attribution = Touch & { first_landing_page?: string };

function browserInput(): Input | null {
  if (typeof window === "undefined") return null;
  return { href: window.location.href, referrer: document.referrer, storage: (scope) => window[scope] };
}

export function createAttributionTracker(input = browserInput) {
  // document.referrer describes the initial navigation, not every route in a
  // Next.js session. Reusing it during client navigation erased UTMs and click
  // IDs just before the form was submitted.
  let isFirstPage = true;
  let sessionMemory: Touch | null = null;
  let firstMemory: Touch | null = null;

  function read(ctx: Input, scope: "localStorage" | "sessionStorage", key: string): Touch | null {
    try {
      const value: unknown = JSON.parse(ctx.storage(scope).getItem(key) ?? "null");
      return value && typeof value === "object" && !Array.isArray(value) ? value as Touch : null;
    } catch { return null; }
  }

  function write(ctx: Input, scope: "localStorage" | "sessionStorage", key: string, touch: Touch) {
    try { ctx.storage(scope).setItem(key, JSON.stringify(touch)); } catch { /* use in-document memory */ }
  }

  function capture() {
    const ctx = input();
    if (!ctx) return;
    const url = new URL(ctx.href);
    let referrer = "";
    if (isFirstPage) {
      isFirstPage = false;
      try {
        const ref = new URL(ctx.referrer);
        const host = url.hostname.toLowerCase().replace(/^www\./, "");
        if (/^https?:$/.test(ref.protocol) && ref.hostname !== host && !ref.hostname.endsWith("." + host)) {
          referrer = ref.origin;
        }
      } catch { /* no usable referrer */ }
    }

    const touch: Touch = { landing_page: url.pathname.slice(0, 500), referrer };
    let campaign = false;
    for (const key of PARAMS) {
      const v = url.searchParams.get(key)?.trim();
      if (v) {
        touch[key] = v.slice(0, 255);
        campaign = true;
      }
    }
    if (!firstMemory) {
      firstMemory = read(ctx, "localStorage", FIRST_KEY) ?? touch;
      write(ctx, "localStorage", FIRST_KEY, firstMemory);
    }
    sessionMemory ??= read(ctx, "sessionStorage", SESSION_KEY);
    if (campaign || referrer || !sessionMemory) {
      sessionMemory = touch;
      write(ctx, "sessionStorage", SESSION_KEY, touch);
    }
  }

  function report(): Attribution {
    const ctx = input();
    if (!ctx) return {};
    // Also support a visitor who submits before the navigation effect ran.
    capture();
    const out: Attribution = { ...sessionMemory, first_landing_page: firstMemory?.landing_page };
    return Object.fromEntries(Object.entries(out).filter(([, v]) => typeof v === "string" && v !== ""));
  }

  return { capture, report };
}

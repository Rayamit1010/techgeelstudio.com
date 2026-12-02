"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * First-party pageview beacon.
 *
 * GA4 is installed, but its numbers are only reachable behind a Google login —
 * which is why a two-month collapse in visitors went unnoticed by everyone.
 * This puts the same basic question ("is anyone visiting?") inside our own
 * database, where the dashboard can show it and an alert can fire on it.
 *
 * Sends a path and a referrer, nothing else: no cookie, no id, no fingerprint.
 * The server stores aggregate counters and only the referrer HOST.
 */
/** localStorage key marking this device as ours, so our own visits aren't counted. */
const INTERNAL_KEY = "tgs_internal";

/**
 * Is this our own device?
 *
 * Our own browsing was the single largest "traffic source" on the site —
 * 283 of ~350 views in a 30-day window arrived with no referrer, and days
 * where the site was being worked on showed 28 distinct paths viewed, which
 * no real visitor does. That made the only traffic number we have a measure
 * of how much we worked on the site rather than of demand.
 *
 * Marked three ways: visiting the dashboard, an explicit ?internal=1, or
 * running on localhost. Reading localStorage can throw outright in private
 * mode, so every access is guarded.
 */
function isInternal(pathname: string): boolean {
  if (typeof window === "undefined") return false;

  const host = window.location.hostname;
  if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".local")) return true;

  try {
    const params = new URLSearchParams(window.location.search);
    const flag = params.get("internal");
    if (flag === "1") {
      localStorage.setItem(INTERNAL_KEY, "1");
      return true;
    }
    if (flag === "0") {
      localStorage.removeItem(INTERNAL_KEY);
      return false;
    }

    // Anyone reaching the dashboard or client portal is us or a client, not a
    // prospect being acquired. Mark the device so the rest of their browsing
    // is excluded too.
    if (pathname.startsWith("/dashboard") || pathname.startsWith("/portal")) {
      localStorage.setItem(INTERNAL_KEY, "1");
      return true;
    }

    return localStorage.getItem(INTERNAL_KEY) === "1";
  } catch {
    // Storage unavailable — count the visit rather than lose it.
    return false;
  }
}

export default function PageViewBeacon() {
  const pathname = usePathname();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (isInternal(pathname)) return;
    // The app is a SPA after first load, so this effect re-runs on navigation.
    // Guard against double-firing for the same path (React strict mode in dev
    // mounts effects twice, which would double every count).
    if (lastSent.current === pathname) return;
    lastSent.current = pathname;

    // Respect an explicit opt-out.
    if (typeof navigator !== "undefined" && navigator.doNotTrack === "1") return;

    const backend = process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
    let ref = "";
    try {
      if (document.referrer) ref = new URL(document.referrer).origin;
    } catch { /* invalid or unavailable referrer */ }
    const body = JSON.stringify({
      path: pathname,
      // Only the first referrer of the session is meaningful; internal
      // navigation referrers are discarded server-side anyway.
      ref,
    });

    // keepalive so the request still completes if the visitor navigates away
    // immediately — bounce traffic is exactly what we most need to count.
    fetch(`${backend}/api/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      /* a counter must never surface an error to a visitor */
    });
  }, [pathname]);

  return null;
}

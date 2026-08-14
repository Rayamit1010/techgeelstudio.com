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
export default function PageViewBeacon() {
  const pathname = usePathname();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    // The app is a SPA after first load, so this effect re-runs on navigation.
    // Guard against double-firing for the same path (React strict mode in dev
    // mounts effects twice, which would double every count).
    if (lastSent.current === pathname) return;
    lastSent.current = pathname;

    // Respect an explicit opt-out.
    if (typeof navigator !== "undefined" && navigator.doNotTrack === "1") return;

    const backend = process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
    const body = JSON.stringify({
      path: pathname,
      // Only the first referrer of the session is meaningful; internal
      // navigation referrers are discarded server-side anyway.
      ref: typeof document !== "undefined" ? document.referrer || "" : "",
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

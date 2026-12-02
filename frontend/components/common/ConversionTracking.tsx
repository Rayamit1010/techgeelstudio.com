"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution } from "@/lib/attribution";
import { trackBookCall, trackEmailClick, trackPhoneClick, trackWhatsAppClick } from "@/lib/analytics";
import { BOOKING_URL } from "@/lib/booking";

/**
 * Site-wide conversion tracking.
 *
 * 1. Records lead attribution on every route change (lib/attribution.ts).
 * 2. Tracks contact clicks with ONE delegated listener instead of per-button
 *    onClick handlers. Only 3 of the site's many WhatsApp and phone links were
 *    tracked before, so the numbers GA4 showed described three buttons, not
 *    the site. Any link added later is tracked without extra code.
 */
export default function ConversionTracking() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution();
  }, [pathname]);

  useEffect(() => {
    const bookingHost = (() => {
      try {
        return BOOKING_URL ? new URL(BOOKING_URL).hostname : "";
      } catch {
        return "";
      }
    })();

    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;

      const href = link.getAttribute("href") || "";
      const where = link.closest("[data-track-location]")?.getAttribute("data-track-location")
        || link.closest("section, header, footer, nav, aside")?.className?.toString().split(" ")[0]
        || "page";
      const location = `${window.location.pathname}#${where}`.slice(0, 100);

      if (href.startsWith("tel:")) {
        trackPhoneClick(location);
      } else if (href.startsWith("mailto:")) {
        trackEmailClick(location);
      } else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href)) {
        trackWhatsAppClick(location);
      } else if (bookingHost && href.includes(bookingHost)) {
        trackBookCall(location);
      }
    };

    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}

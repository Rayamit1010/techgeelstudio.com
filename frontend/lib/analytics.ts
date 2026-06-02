/**
 * GA4 conversion event helpers.
 * Call these anywhere in client components to track conversions.
 * All calls are safe — they no-op if gtag isn't loaded.
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

function track(eventName: string, params?: Record<string, string | number | boolean>) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", eventName, params ?? {});
  }
}

/** Fire when contact / lead form is successfully submitted */
export function trackLeadFormSubmit(source: string, service?: string, budget?: string) {
  track("generate_lead", {
    event_category: "Lead",
    event_label: source,
    service_interest: service ?? "unknown",
    budget_range: budget ?? "unknown",
    value: 1,
    currency: "INR",
  });
  // Also fires the recommended GA4 conversion event
  track("lead_form_submit", {
    source,
    service_interest: service ?? "unknown",
    budget_range: budget ?? "unknown",
  });
}

/** Fire when phone number is clicked */
export function trackPhoneClick(location: string) {
  track("phone_click", {
    event_category: "Contact",
    event_label: location,
  });
}

/** Fire when WhatsApp button is clicked */
export function trackWhatsAppClick(location: string) {
  track("whatsapp_click", {
    event_category: "Contact",
    event_label: location,
  });
}

/** Fire when chatbot captures a lead (email/phone collected) */
export function trackChatbotLead() {
  track("chatbot_lead", {
    event_category: "Lead",
    event_label: "chatbot",
  });
}

/** Fire when Free Audit form is submitted */
export function trackAuditRequest(source: string) {
  track("audit_request", {
    event_category: "Lead",
    event_label: source,
  });
  track("generate_lead", {
    event_category: "Lead",
    event_label: "free_audit",
    value: 1,
    currency: "INR",
  });
}

/** Fire when pricing page CTA is clicked */
export function trackPricingCTA(plan: string) {
  track("pricing_cta_click", {
    event_category: "CTA",
    event_label: plan,
  });
}

/** Scroll depth milestone — call at 25%, 50%, 75%, 90% */
export function trackScrollDepth(pct: number) {
  track("scroll", {
    event_category: "Engagement",
    percent_scrolled: pct,
  });
}

/**
 * Auto-attach scroll depth tracking to window.
 * Call once from a client component (e.g. layout).
 */
export function initScrollDepthTracking() {
  if (typeof window === "undefined") return;
  const milestones = [25, 50, 75, 90];
  const fired = new Set<number>();

  const handler = () => {
    const scrolled = window.scrollY;
    const total    = document.documentElement.scrollHeight - window.innerHeight;
    if (total <= 0) return;
    const pct = Math.round((scrolled / total) * 100);
    for (const m of milestones) {
      if (pct >= m && !fired.has(m)) {
        fired.add(m);
        trackScrollDepth(m);
      }
    }
  };

  window.addEventListener("scroll", handler, { passive: true });
  return () => window.removeEventListener("scroll", handler);
}

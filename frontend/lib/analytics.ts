/**
 * GA4 conversion event helpers.
 * Call these anywhere in client components to track conversions.
 * All calls are safe — they no-op if gtag isn't loaded.
 */

import { hasAuditLeadReceipt } from "./audit-lead-receipt";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
    lintrk?: (...args: unknown[]) => void;
  }
}

function track(eventName: string, params?: Record<string, string | number | boolean>) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    try { window.gtag("event", eventName, params ?? {}); } catch { /* Measurement must never change a form outcome. */ }
  }
}

/** A/B test exposure — fire once when a visitor first sees an experiment variant. */
export function trackExperimentView(experiment: string, variant: string): void {
  track("experiment_view", { experiment, variant });
}

/** A/B test conversion — fire when a visitor acts on an experiment (e.g. clicks the tested CTA). */
export function trackExperimentClick(experiment: string, variant: string, action = "cta_click"): void {
  track(action, { experiment, variant });
}

/**
 * Fire a "lead" conversion to every configured ad pixel (Meta, Google Ads,
 * LinkedIn). Each branch is a safe no-op unless that pixel is loaded and its
 * env is configured — see components/common/MarketingTags.tsx.
 */
function fireLeadConversions(value = 1): void {
  if (typeof window === "undefined") return;

  // Meta "Lead" conversions are sent SERVER-SIDE via the Conversions API
  // (backend MetaCapiService) for reliability, so we intentionally do NOT fire a
  // browser fbq "Lead" here — that would double-count. The browser Pixel still
  // handles PageView/reach via MarketingTags.tsx.
  // Google Ads — needs a conversion label "AW-XXXXX/label"
  const adsLabel = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL;
  if (adsLabel && typeof window.gtag === "function") {
    window.gtag("event", "conversion", { send_to: adsLabel, value, currency: "INR" });
  }
  // LinkedIn — needs a numeric conversion id
  const liConversion = process.env.NEXT_PUBLIC_LINKEDIN_CONVERSION_ID;
  if (liConversion && typeof window.lintrk === "function") {
    window.lintrk("track", { conversion_id: Number(liConversion) });
  }
}

type LeadIntent = "audit_request" | "quote_request";
type LeadOffer = "us_owner_lead_audit" | "us_maintenance_pipeline_audit" | "us_scoped_quote";
const trackedLeadIds = new Set<string>();

/** Only a newly saved, explicitly non-test CRM lead counts. The ID stays local. */
function claimLead(receipt: unknown): boolean {
  if (typeof window === "undefined" || !hasAuditLeadReceipt(receipt)
    || receipt.is_test !== false || receipt.replayed !== false) return false;
  const id = String(receipt.lead_id);
  if (trackedLeadIds.has(id)) return false;
  trackedLeadIds.add(id);
  return true;
}

/** Count generate_lead as the one primary enquiry key event, not intent events or CTA clicks. */
export function trackLeadFormSubmit(
  receipt: unknown,
  source: string,
  service?: string,
  budget?: string,
  intent?: LeadIntent,
  offer?: LeadOffer,
): boolean {
  if (!claimLead(receipt)) return false;
  const offerParams: Record<string, string> = offer ? { lead_offer: offer } : {};
  track("generate_lead", {
    event_category: "Lead",
    event_label: source,
    service_interest: service ?? "unknown",
    budget_range: budget ?? "unknown",
    ...offerParams,
  });
  track("form_submit", {
    form: source,
    service_interest: service ?? "unknown",
    ...offerParams,
  });
  if (intent) {
    track(intent, { event_category: "Lead", event_label: source, service_interest: service ?? "unknown", ...offerParams });
  }
  try { fireLeadConversions(); } catch { /* Ad pixels cannot undo the receipt. */ }
  return true;
}

/** A payment link opening is not a confirmed lead or purchase. */
export function trackCheckoutStart() {
  track("begin_checkout");
}

/** Fire when an email address link is clicked */
export function trackEmailClick(location: string) {
  track("email_click", { event_category: "Contact", event_label: location });
}

/** Fire when a meeting-booking link is opened */
export function trackBookCall(location: string) {
  track("book_call", { event_category: "Lead", event_label: location });
}

/** Fire when a quote is requested outside a lead form (e.g. pricing CTA) */
export function trackQuoteRequest(source: string, service?: string) {
  track("quote_request", { event_category: "Lead", event_label: source, service_interest: service ?? "unknown" });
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

/** Chat qualification is indicative, not a sales-qualified CRM stage. */
export function trackChatbotLead(receipt: unknown, qualified = false) {
  if (trackLeadFormSubmit(receipt, "chatbot") && qualified) {
    track("ai_qualified_lead", { event_category: "Lead", event_label: "chatbot" });
  }
}

export function trackAuditRequest(receipt: unknown, source: string) {
  trackLeadFormSubmit(receipt, source, undefined, undefined, "audit_request");
}

/** Fire once per page view when someone starts using a calculator */
export function trackCalculatorUse(calculator: string) {
  track("calculator_use", { event_category: "Tool", event_label: calculator });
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

import { LEAD_SERVICES, SERVICE_CTAS, serviceSlugFromPath } from "@/lib/cta";

/**
 * Qualification for enquiries captured by the website assistant.
 *
 * The chat form used to save every lead as "Chatbot enquiry" with only a name
 * and email, so nobody could tell a ready-to-buy visitor from a student. It now
 * asks for service, budget and timeline, pre-selecting the service from the
 * page and the conversation so most visitors only confirm it.
 */

export const LEAD_TIMELINES = ["As soon as possible", "Within 1–3 months", "Just researching"] as const;

/** Budget bands (values from LEAD_BUDGETS) that can afford a published plan or project. */
const QUALIFYING_BUDGETS = new Set(["15k-30k", "30k-50k", "50k-1 lakh", "1 lakh-3 lakh", "3 lakh+"]);

type LeadService = (typeof LEAD_SERVICES)[number];

const KEYWORDS: [RegExp, LeadService][] = [
  [/\bwhats\s?app\b/i, "WhatsApp & Email Automation"],
  [/\b(email marketing|newsletter|drip)\b/i, "WhatsApp & Email Automation"],
  [/\b(local seo|google (my )?business|map pack|near me)\b/i, "Local SEO"],
  [/\b(lead gen|leads?|enquir(y|ies))\b/i, "Lead Generation"],
  [/\b(google ads|ppc|adwords|meta ads|facebook ads|paid ads)\b/i, "Google Ads / PPC"],
  [/\b(seo|rank(ing)?|organic|keywords?)\b/i, "SEO"],
  [/\b(shopify|e-?commerce|online store|woocommerce)\b/i, "Shopify / Ecommerce"],
  [/\b(app|android|ios|flutter)\b/i, "Mobile App Development"],
  [/\bcrm\b/i, "CRM Development"],
  [/\b(ai|automat\w*|chat ?bot|agent)\b/i, "AI Automation & Chatbots"],
  [/\b(website|web design|landing page|wordpress|redesign)\b/i, "Website Design & Development"],
  [/\b(social media|instagram|linkedin|reels)\b/i, "Social Media Marketing"],
  [/\b(content|blog|articles?)\b/i, "Content Marketing"],
];

/** Best guess at the service a visitor wants: the page they are on, then what they typed. */
export function guessLeadService(pathname: string | null, userMessages: string[]): LeadService | "" {
  const slug = serviceSlugFromPath(pathname);
  const fromPage = slug ? SERVICE_CTAS[slug]?.service : "";
  if (fromPage && (LEAD_SERVICES as readonly string[]).includes(fromPage)) return fromPage as LeadService;

  // Most recent message first: people narrow down as they talk.
  for (const text of [...userMessages].reverse()) {
    const hit = KEYWORDS.find(([re]) => re.test(text));
    if (hit) return hit[1];
  }
  return "";
}

/** A lead worth fast-tracking: a budget that fits a published plan and a near-term timeline. */
export function isQualifiedLead(budget: string, timeline: string): boolean {
  return QUALIFYING_BUDGETS.has(budget) && timeline !== "" && timeline !== "Just researching";
}

/** The visitor's own words, for whoever follows up. Trimmed, newest last. */
export function conversationSummary(userMessages: string[], max = 600): string {
  const joined = userMessages.map((m) => m.replace(/\s+/g, " ").trim()).filter(Boolean).slice(-4).join(" | ");
  return joined.length > max ? `${joined.slice(0, max - 1)}…` : joined;
}

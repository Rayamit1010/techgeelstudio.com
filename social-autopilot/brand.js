/**
 * brand.js — the single source of truth about the business, injected into every
 * AI generation prompt so posts sound like TechGeekStudio and stay factual.
 *
 * IMPORTANT: everything here must be TRUE. The agent is instructed never to invent
 * client names, testimonials, or metrics — proof is limited to what's listed here.
 */

const BRAND = {
  name: "TechGeekStudio",
  url: "https://techgeekstudio.com",
  audit: "techgeekstudio.com/free-audit",
  whatsapp: "+91 93542 23369",
  location: "Delhi, India",

  // One-line positioning
  tagline: "AI-powered digital marketing for Indian small & medium businesses.",

  // What we actually sell (drives topic variety)
  services: [
    "SEO & local search (Google Maps / GMB)",
    "Google Ads & Meta (Facebook/Instagram) ads",
    "Web design & development (fast, conversion-focused)",
    "AI agents & business automation (lead response, support, follow-up)",
    "Content marketing & SEO content",
    "Social media marketing",
    "WhatsApp & email automation",
    "Shopify & e-commerce",
    "Analytics & reporting",
  ],

  // Who we talk to
  audience:
    "Owners and marketing leads of Indian SMBs — local service businesses, D2C/e-commerce, " +
    "clinics, real estate, coaching/EdTech, hospitality — who wear many hats and can't afford " +
    "wasted marketing spend.",

  // What keeps them up at night (hooks come from these)
  painPoints: [
    "leads that go cold because nobody replies fast enough",
    "ad budget burning with no clear return",
    "invisible on Google when customers search",
    "a slow or dated website that doesn't convert",
    "doing everything manually — no time to market consistently",
    "agencies that overpromise, lock them in, and underdeliver",
  ],

  // What they actually want
  dreams: [
    "a predictable flow of qualified leads",
    "more customers without hiring a bigger team",
    "being the first business customers find and trust",
    "marketing that runs itself while they run the business",
  ],

  // Service scope; commercial terms require a separately approved offer.
  usp: [
    "Define the workflow, human handoff and measurement before automation",
    "Review enquiries and business outcomes alongside activity metrics",
    "one team across SEO, ads, web, and automation",
  ],

  // Brand voice
  voice:
    "Concrete, credible, plain-spoken. Confident but never hypey. Teaches something real. " +
    "Sounds like a sharp practitioner, not a marketer. No jargon, no clichés, no clickbait.",

  // Client proof was set aside; no public-reuse approvals are configured.
  proof: {},

  // Standard CTAs the agent can rotate
  ctas: [
    "Discuss your service goals",
    "Ask about the scope and next step",
  ],
};

/** Compact, prompt-ready brand brief for the system message. */
function brandBrief() {
  return [
    `Business: ${BRAND.name} — ${BRAND.tagline} Based in ${BRAND.location}.`,
    `Services: ${BRAND.services.join("; ")}.`,
    `Audience: ${BRAND.audience}`,
    `Their pains: ${BRAND.painPoints.join("; ")}.`,
    `Their goals: ${BRAND.dreams.join("; ")}.`,
    "Positioning: one team across SEO, advertising, websites, content and automation. " +
      "Discuss scope and measurement before making a service commitment.",
    `Voice: ${BRAND.voice}`,
    "Public proof policy: no client names, testimonials, numerical business claims, " +
      "contract terms or response-time promises are approved for this agent. " +
      "Use clearly labelled sample workflows and practical educational advice.",
    `Contact: ${BRAND.url}/contact/. Do not promise a free offer or turnaround time.`,
  ].join("\n");
}

module.exports = { BRAND, brandBrief };


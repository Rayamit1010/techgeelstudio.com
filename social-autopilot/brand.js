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

  // Why us (all true / defensible)
  usp: [
    "AI-first: we build systems that respond, qualify and follow up 24/7",
    "outcome-focused, not vanity metrics",
    "no lock-in contracts, transparent reporting, 24-hour response",
    "one team across SEO, ads, web, and automation",
  ],

  // Brand voice
  voice:
    "Concrete, credible, plain-spoken. Confident but never hypey. Teaches something real. " +
    "Sounds like a sharp practitioner, not a marketer. No jargon, no clichés, no clickbait.",

  // The ONLY proof the agent may cite (honest, verifiable). No invented numbers/quotes.
  proof: {
    projects: "20+ projects delivered",
    cities: "16 cities across India",
    industries: "12+ industries",
    realClients:
      "Real client brands we've built for include Opulent Echoes, Monk & Mei, AutoNexus, " +
      "Montrose Pet Clinic and others (live sites in our portfolio).",
    terms: "90-day roadmap, no lock-in, 24-hour response, free audit included",
  },

  // Standard CTAs the agent can rotate
  ctas: [
    "Get a free website & SEO audit",
    "Book a free 30-min strategy call",
    "DM us 'AUDIT' for a free teardown",
    "Message us on WhatsApp",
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
    `Why us (all true): ${BRAND.usp.join("; ")}.`,
    `Voice: ${BRAND.voice}`,
    `Proof you may cite (ONLY this — never invent clients, quotes or numbers): ` +
      `${BRAND.proof.projects}, ${BRAND.proof.cities}, ${BRAND.proof.industries}. ${BRAND.proof.realClients} ${BRAND.proof.terms}.`,
    `Free audit URL: ${BRAND.audit}. WhatsApp: ${BRAND.whatsapp}.`,
  ].join("\n");
}

module.exports = { BRAND, brandBrief };

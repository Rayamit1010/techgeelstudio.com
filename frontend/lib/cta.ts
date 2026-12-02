/**
 * Contextual calls to action, per service.
 *
 * Until 2026-09-14 281 of 299 pages asked for the same thing ("Get My Growth
 * Audit"), whether the visitor was reading about SEO, a Shopify build or an AI
 * chatbot. Each service now asks for the next step that visitor actually wants.
 */

export interface ServiceCta {
  /** Visible H1 for the service page: the keyword the page should rank for. */
  h1: string;
  /** Primary button label. */
  label: string;
  /** Where the primary button goes. */
  href: string;
  /** Headline for the lead form section. */
  formHeading: string;
  /** Option pre-selected in the lead form. */
  service: string;
  /** GA4 event the primary action represents. */
  intent: "audit_request" | "quote_request" | "book_call";
}

/** Services offered in lead forms, in the order visitors think of them. */
export const LEAD_SERVICES = [
  "SEO",
  "Local SEO",
  "Google Ads / PPC",
  "Social Media Marketing",
  "Website Design & Development",
  "Shopify / Ecommerce",
  "AI Automation & Chatbots",
  "WhatsApp & Email Automation",
  "Content Marketing",
  "Mobile App Development",
  "CRM Development",
  "Lead Generation",
  "Conversion Rate Optimisation",
  "Marketing Automation",
  "White Label / Reseller",
  "Full Growth Package",
  "Conversion Tracking & GA4",
  "Google Shopping",
  "Website Maintenance",
  "Not sure yet",
] as const;

export const LEAD_GOALS = [
  "More leads",
  "More sales",
  "Better Google rankings",
  "New website",
  "Google Ads",
  "Social media",
  "AI automation",
  "Other",
] as const;

/** Values parsed by LeadScoringService::budgetPoints (lower bound of the range). */
export const LEAD_BUDGETS: { value: string; label: string }[] = [
  { value: "Under 10k", label: "Under ₹10,000 / month" },
  { value: "15k-30k", label: "₹15,000 – ₹30,000 / month" },
  { value: "30k-50k", label: "₹30,000 – ₹50,000 / month" },
  { value: "50k-1 lakh", label: "₹50,000 – ₹1 lakh / month" },
  { value: "1 lakh-3 lakh", label: "₹1 lakh – ₹3 lakh / month" },
  { value: "3 lakh+", label: "₹3 lakh+ / month" },
  { value: "Not sure yet", label: "Not sure yet" },
];

const audit = (h1: string, label: string, service: string, formHeading = "Get Your Free Audit"): ServiceCta => ({
  h1, label, service, formHeading, href: `/contact/?service=${encodeURIComponent(service)}`, intent: "audit_request",
});
const quote = (h1: string, label: string, service: string, formHeading = "Get a Project Quote"): ServiceCta => ({
  h1, label, service, formHeading, href: `/contact/?service=${encodeURIComponent(service)}`, intent: "quote_request",
});

export const SERVICE_CTAS: Record<string, ServiceCta> = {
  seo: { ...audit("SEO Services", "Get My Free SEO Audit", "SEO", "Get Your Free SEO Audit"), href: "/free-website-audit/" },
  "local-seo": audit("Local SEO Services", "Get My Local Growth Plan", "Local SEO", "Get Your Local Growth Plan"),
  "technical-seo": audit("Technical SEO Services", "Get My Technical SEO Review", "SEO", "Get Your Free Technical SEO Review"),
  "ecommerce-seo": audit("Ecommerce SEO Services", "Get My Store SEO Review", "SEO", "Get Your Free Store SEO Review"),
  "google-ads": audit("Google Ads Management Services", "Get My Free Google Ads Audit", "Google Ads / PPC", "Get Your Free Google Ads Audit"),
  ppc: audit("Multichannel PPC Management Services", "Review My Paid Media", "Google Ads / PPC", "Get Your Paid Media Review"),
  "conversion-tracking": quote("Conversion Tracking & GA4 Setup Services", "Request a Tracking Review", "Conversion Tracking & GA4", "Scope Your Tracking Setup"),
  "google-shopping": quote("Google Shopping & Performance Max Management", "Request a Store Ads Review", "Google Shopping", "Scope Your Shopping Campaigns"),
  "website-maintenance": quote("Website Maintenance Services & Care Plans", "Get a Website Care Quote", "Website Maintenance", "Scope Your Website Care Plan"),
  "social-media": audit("Social Media Marketing Services", "Get My Social Media Growth Plan", "Social Media Marketing", "Get Your Social Media Growth Plan"),
  "content-marketing": audit("Content Marketing Services", "Get My Free Content Audit", "Content Marketing", "Get Your Free Content Audit"),
  "ai-marketing": audit("AI Marketing Services", "Review My Marketing Workflows", "AI Automation & Chatbots", "Review Your Marketing Workflows"),
  "email-marketing": audit("Email Marketing Services", "Find What You Can Automate", "WhatsApp & Email Automation", "Find What You Can Automate"),
  "whatsapp-marketing": audit("WhatsApp Marketing & Automation Services", "Find What You Can Automate", "WhatsApp & Email Automation", "Find What You Can Automate"),
  "ai-automation": audit("AI Automation Services", "Find What You Can Automate", "AI Automation & Chatbots", "Find What You Can Automate"),
  "ai-agents": audit("AI Agent Development Services", "Find What You Can Automate", "AI Automation & Chatbots", "Find What You Can Automate"),
  crm: quote("CRM Development & Automation Services", "Get a CRM Project Quote", "CRM Development"),
  "lead-generation": audit("Lead Generation Services", "Get My Free Growth Plan", "Lead Generation", "Get Your Free Growth Plan"),
  "conversion-rate-optimization": audit("Conversion Rate Optimisation Services", "Get My Conversion Review", "Conversion Rate Optimisation", "Get Your Free Conversion Review"),
  "marketing-automation": audit("Marketing Automation Services", "Find What You Can Automate", "Marketing Automation", "Find What You Can Automate"),
  "web-design": quote("Website Design Services", "Get a Website Design Quote", "Website Design & Development", "Get a Website Quote"),
  "wordpress-development": quote("WordPress Development Services", "Get a WordPress Quote", "Website Design & Development", "Get a WordPress Quote"),
  "web-development": quote("Website Development Services", "Get a Website Development Quote", "Website Design & Development", "Get a Website Development Quote"),
  "cms-development": quote("CMS Development Services", "Get a Website Development Quote", "Website Design & Development", "Get a Website Quote"),
  "ui-ux": quote("UI/UX Design Services", "Get a Design Project Quote", "Website Design & Development"),
  "graphic-design": quote("Graphic Design Services", "Get a Design Quote", "Not sure yet"),
  shopify: quote("Shopify Development Services", "Get a Shopify Store Quote", "Shopify / Ecommerce", "Get a Shopify Quote"),
  "app-development": quote("Mobile App Development Services", "Get an App Development Quote", "Mobile App Development", "Get an App Quote"),
  "white-label": quote("White Label SEO & PPC Services for Agencies", "Get a White Label Quote", "White Label / Reseller", "Get a White Label Quote"),
};

export interface ServicePricing {
  /** Headline price, or null when the service has no published price. */
  from: string | null;
  note: string;
  includes: string[];
}

/**
 * "Starting from" prices per service.
 *
 * Every figure here is already published on /pricing/ (plans and add-ons), so
 * nothing is quoted that the business has not committed to. Services without a
 * published price say so and offer a quote instead of showing a made-up number.
 * Change prices on /pricing/ and here together.
 */
const STARTER_INCLUDES = [
  "SEO for 10 keywords",
  "Google Ads management (up to ₹30K ad spend)",
  "Social media on 2 platforms, 8 posts a month",
  "Monthly report and a dedicated account manager",
];
const STARTER_NOTE = "Starter plan: ₹20,000/month when billed annually. No setup fees, month-to-month.";
const CUSTOM: ServicePricing = {
  from: null,
  note: "Priced per project after a free scoping call, so you only pay for what your business needs.",
  includes: [],
};

export const SERVICE_PRICING: Record<string, ServicePricing> = {
  seo: { from: "₹25,000/month", note: `${STARTER_NOTE} A one-time technical SEO audit starts at ₹12,000.`, includes: STARTER_INCLUDES },
  "google-ads": { from: "₹25,000/month", note: `${STARTER_NOTE} Google Shopping setup is ₹20,000 one-time.`, includes: STARTER_INCLUDES },
  ppc: { from: "₹25,000/month", note: `${STARTER_NOTE} Google Shopping setup is ₹20,000 one-time.`, includes: STARTER_INCLUDES },
  "social-media": { from: "₹25,000/month", note: STARTER_NOTE, includes: STARTER_INCLUDES },
  "content-marketing": {
    from: "₹3,500/post",
    note: "For individual SEO articles, AI-assisted and human-edited. The Growth plan (₹55,000/month) includes 4 posts a month alongside SEO, ads and social.",
    includes: ["SEO-optimised articles", "Human editing", "Growth plan: 4 posts a month + SEO + Google & Meta Ads"],
  },
  "email-marketing": {
    from: "₹18,000/month",
    note: "Add-on to any plan, or on its own.",
    includes: ["Drip sequences", "Newsletters", "Email automation"],
  },
  "web-design": {
    from: "₹15,000",
    note: "One-time, for a conversion-focused landing page. Full websites are quoted per project.",
    includes: ["Conversion-focused, mobile-first landing page"],
  },
  "lead-generation": {
    from: "₹25,000/month",
    note: "Starter covers SEO and Google Ads. Most lead generation programmes also need Meta Ads, landing pages and conversion work, which the Growth plan (₹55,000/month) includes. Ad spend is paid to the platforms separately.",
    includes: ["Google Ads and SEO for buying-intent searches", "Growth plan adds Meta Ads, 4 blog posts a month and conversion rate optimisation", "Landing pages from ₹15,000 one-time", "No setup fees, month-to-month"],
  },
  "web-development": CUSTOM,
  "wordpress-development": CUSTOM,
  "technical-seo": {
    from: "₹12,000",
    note: "One-time technical SEO audit with a prioritised fix list. Ongoing technical SEO, with fixes implemented, is part of our SEO plans from ₹25,000/month.",
    includes: ["Crawl and Search Console review", "Indexing, redirects and canonicals", "Core Web Vitals and speed", "Structured data and architecture"],
  },
  "ecommerce-seo": {
    from: "₹25,000/month",
    note: "Starter covers 10 keywords. Most stores need a wider keyword set and regular content, which the Growth plan (₹55,000/month) includes. Technical SEO audit ₹12,000 one-time; Google Shopping setup ₹20,000 one-time.",
    includes: ["Category and product page optimisation", "Filters and duplicate control", "Product schema", "Monthly report and account manager"],
  },
  "conversion-rate-optimization": {
    from: "₹55,000/month",
    note: "Conversion rate optimisation is part of the Growth plan (₹45,000/month billed annually), alongside SEO, Google & Meta Ads and content. Landing pages are ₹15,000 one-time. No setup fees, month-to-month.",
    includes: ["Conversion tracking and research", "Landing page and form improvements", "SEO for 30 keywords plus content", "Google & Meta Ads (up to ₹1L ad spend)"],
  },
  "marketing-automation": {
    from: "₹18,000/month",
    note: "For email automation: drip sequences, newsletters and automated follow-up. WhatsApp, CRM and multi-step lead routing are quoted after a free scoping call.",
    includes: ["Email drip and nurture sequences", "Newsletters", "Automated lead follow-up"],
  },
  "conversion-tracking": CUSTOM,
  "google-shopping": { ...CUSTOM, note: "Campaign management is scoped separately from ad spend. Published Google Shopping setup starts at ₹20,000 one-time; feed repairs, tracking and ongoing management are quoted after review." },
  "website-maintenance": { ...CUSTOM, note: "Monthly care and one-time repairs are quoted after a takeover review. Hosting, licences, rebuilds and emergency work are scoped separately; no new response-time commitment is assumed." },
  "local-seo": CUSTOM,
  "ai-marketing": CUSTOM,
  "whatsapp-marketing": CUSTOM,
  "ai-automation": CUSTOM,
  "ai-agents": CUSTOM,
  crm: CUSTOM,
  "cms-development": CUSTOM,
  "white-label": CUSTOM,
  "ui-ux": CUSTOM,
  "graphic-design": CUSTOM,
  shopify: CUSTOM,
  "app-development": CUSTOM,
};

/** The service a path belongs to: "/services/seo/delhi/" → "seo". */
export function serviceSlugFromPath(pathname: string | null | undefined): string | null {
  const m = (pathname || "").match(/^\/services\/([^/]+)/);
  return m && SERVICE_CTAS[m[1]] ? m[1] : null;
}

/** Map a ?service= value (label or slug) to a form option. */
export function leadServiceFromParam(param: string | null): string {
  if (!param) return "";
  if ((LEAD_SERVICES as readonly string[]).includes(param)) return param;
  return SERVICE_CTAS[param]?.service ?? "";
}

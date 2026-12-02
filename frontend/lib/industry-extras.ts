/**
 * Conversion content for industry pages, kept apart from the descriptive copy
 * in industry-data.ts: which service the enquiry form pre-selects, a first-90-
 * days plan, published pricing and the free tools worth pointing to.
 *
 * Prices are the published ones (/pricing/, lib/cta.ts SERVICE_PRICING); change
 * them together.
 */

export interface IndustryExtras {
  /** LEAD_SERVICES value the contact form pre-selects. */
  leadService: string;
  /** SERVICE_CTAS key used for the bottom CTA banner. */
  ctaServiceSlug: string;
  ctaLabel: string;
  firstNinetyDays?: { phase: string; title: string; items: string[] }[];
  pricing?: { from: string; note: string };
  tools?: { label: string; href: string; desc: string }[];
}

const TOOLS = {
  googleAdsAudit: { label: "Google Ads Audit Scorecard", href: "/free-google-ads-audit/", desc: "16 questions, an instant score and a fix list for your ad account." },
  ppcBudget: { label: "PPC Budget Calculator", href: "/free-ppc-budget-template/", desc: "Plan a Google and Meta budget and see expected leads." },
  costPerLead: { label: "Cost Per Lead Calculator", href: "/tools/cost-per-lead-calculator/", desc: "Work out what each lead and customer really costs." },
  adBudget: { label: "Ad Budget Split Calculator", href: "/tools/ad-budget-calculator/", desc: "Compare leads and cost per lead across Google and Meta." },
  marketingRoi: { label: "Marketing ROI Calculator", href: "/tools/marketing-roi-calculator/", desc: "See whether a marketing budget pays for itself, fees included." },
  websiteCost: { label: "Website Cost Calculator", href: "/tools/website-cost-calculator/", desc: "Scope a website and see what drives its cost." },
  seoRoi: { label: "SEO ROI Calculator", href: "/tools/seo-roi-calculator/", desc: "Estimate what organic search could return for your business." },
  localSeoAudit: { label: "Local SEO Audit Scorecard", href: "/free-local-seo-audit/", desc: "16 questions, an instant score and a fix list for your Google profile and listings." },
  websiteAudit: { label: "AI Website Audit", href: "/free-website-audit/", desc: "An instant check of your site's SEO, speed and technical health." },
};

export const INDUSTRY_EXTRAS: Record<string, IndustryExtras> = {
  "real-estate": {
    leadService: "Lead Generation",
    ctaServiceSlug: "lead-generation",
    ctaLabel: "Get Your Free Real Estate Growth Plan",
    firstNinetyDays: [
      {
        phase: "Days 1–15",
        title: "Tracking and speed-to-lead",
        items: [
          "Conversion tracking for forms, calls and WhatsApp clicks",
          "Every lead recorded with its source, campaign and project",
          "Instant WhatsApp or email acknowledgement and agent alerts",
        ],
      },
      {
        phase: "Days 15–45",
        title: "Project pages and search campaigns",
        items: [
          "One landing page per project or micro-market",
          "Search campaigns on project, builder and location searches",
          "Google Business Profile and local listings cleaned up",
        ],
      },
      {
        phase: "Days 45–90",
        title: "Qualify, nurture and reallocate",
        items: [
          "Lead scoring on budget, location and purchase timeline",
          "Nurture sequences for buyers deciding over weeks",
          "Budget moved to campaigns that produce site visits",
        ],
      },
    ],
    pricing: {
      from: "₹25,000/month",
      note: "Starter covers SEO and Google Ads management (up to ₹30K ad spend). Project launches that also need Meta Ads, landing pages and conversion work usually fit the Growth plan at ₹55,000/month. Landing pages are ₹15,000 one-time; ad spend is paid to the platforms separately.",
    },
    tools: [TOOLS.googleAdsAudit, TOOLS.ppcBudget, TOOLS.costPerLead],
  },

  ecommerce: {
    leadService: "Shopify / Ecommerce",
    ctaServiceSlug: "ecommerce-seo",
    ctaLabel: "Get Your Free Store Growth Review",
    firstNinetyDays: [
      {
        phase: "Days 1–15",
        title: "Tracking and store health",
        items: [
          "GA4 ecommerce tracking checked from product view to purchase",
          "Merchant Center feed and product data reviewed",
          "Speed, mobile and checkout friction audited",
        ],
      },
      {
        phase: "Days 15–45",
        title: "Fix structure and conversion",
        items: [
          "Category and product pages mapped to buying searches",
          "Filter and variant duplicates controlled, product schema added",
          "Product page and checkout fixes on the highest-revenue sections",
        ],
      },
      {
        phase: "Days 45–90",
        title: "Grow and retain",
        items: [
          "Shopping and Performance Max campaigns on a clean feed",
          "Abandoned cart, welcome and post-purchase flows",
          "Buying guides that link to the right categories",
        ],
      },
    ],
    pricing: {
      from: "₹25,000/month",
      note: "Starter covers SEO and Google Ads management. Stores that also run Meta Ads with regular content and conversion work fit the Growth plan at ₹55,000/month. Google Shopping setup is ₹20,000 one-time and email marketing ₹18,000/month.",
    },
    tools: [TOOLS.googleAdsAudit, TOOLS.adBudget, TOOLS.websiteAudit],
  },

  saas: {
    leadService: "Conversion Rate Optimisation",
    ctaServiceSlug: "conversion-rate-optimization",
    ctaLabel: "Get Your Free SaaS Growth Review",
    firstNinetyDays: [
      {
        phase: "Days 1–15",
        title: "Measure the funnel",
        items: [
          "Sign-up, demo request and activation events tracked in GA4",
          "Source recorded on every trial and demo",
          "Baseline conversion rate by channel and landing page",
        ],
      },
      {
        phase: "Days 15–45",
        title: "Fix the leaks",
        items: [
          "Pricing, demo and sign-up page improvements",
          "Technical SEO audit of docs, blog and marketing site",
          "Comparison and alternative page plan for high-intent searches",
        ],
      },
      {
        phase: "Days 45–90",
        title: "Compounding acquisition",
        items: [
          "Use-case, integration and comparison content",
          "Search campaigns on high-intent product searches",
          "Onboarding and trial nurture emails",
        ],
      },
    ],
    pricing: {
      from: "₹55,000/month",
      note: "Most SaaS growth work combines SEO and content with paid search and conversion optimisation, which the Growth plan covers (₹45,000/month billed annually). A one-time technical SEO audit is ₹12,000.",
    },
    tools: [TOOLS.marketingRoi, TOOLS.seoRoi, TOOLS.costPerLead],
  },

  "local-businesses": {
    leadService: "Local SEO",
    ctaServiceSlug: "local-seo",
    ctaLabel: "Get Your Free Local Growth Plan",
    firstNinetyDays: [
      {
        phase: "Days 1–15",
        title: "Get found and tracked",
        items: [
          "Google Business Profile completed: categories, services, hours, photos",
          "Name, address and phone made consistent across listings",
          "Call, WhatsApp and form tracking so every enquiry is counted",
        ],
      },
      {
        phase: "Days 15–45",
        title: "Turn searches into calls",
        items: [
          "Service and area pages for what customers actually search",
          "Local search ads on service-plus-area and near-me searches",
          "A simple review request process after each job or visit",
        ],
      },
      {
        phase: "Days 45–90",
        title: "Build the reputation loop",
        items: [
          "Regular Business Profile posts, photos and review replies",
          "Local citations and directory listings",
          "Monthly report on calls, bookings and enquiries by source",
        ],
      },
    ],
    pricing: {
      from: "₹25,000/month",
      note: "Starter covers SEO, Google Ads (up to ₹30K ad spend) and social media on 2 platforms, which suits most single-location businesses. Landing pages are ₹15,000 one-time; ad spend is paid to Google separately.",
    },
    tools: [TOOLS.localSeoAudit, TOOLS.googleAdsAudit, TOOLS.costPerLead],
  },

  healthcare: { leadService: "Local SEO", ctaServiceSlug: "local-seo", ctaLabel: "Get Your Free Clinic Growth Plan", tools: [TOOLS.localSeoAudit, TOOLS.googleAdsAudit, TOOLS.websiteAudit] },
  education: { leadService: "Lead Generation", ctaServiceSlug: "lead-generation", ctaLabel: "Get Your Free Enrolment Growth Plan", tools: [TOOLS.googleAdsAudit, TOOLS.costPerLead] },
  automotive: { leadService: "Local SEO", ctaServiceSlug: "local-seo", ctaLabel: "Get Your Free Local Growth Plan", tools: [TOOLS.localSeoAudit, TOOLS.googleAdsAudit, TOOLS.costPerLead] },
  hospitality: { leadService: "SEO", ctaServiceSlug: "seo", ctaLabel: "Get Your Free Direct Booking Review", tools: [TOOLS.websiteAudit, TOOLS.adBudget] },
  manufacturing: { leadService: "Lead Generation", ctaServiceSlug: "lead-generation", ctaLabel: "Get Your Free B2B Lead Plan", tools: [TOOLS.seoRoi, TOOLS.websiteAudit] },
};

export function getIndustryExtras(slug: string): IndustryExtras | undefined {
  return INDUSTRY_EXTRAS[slug];
}

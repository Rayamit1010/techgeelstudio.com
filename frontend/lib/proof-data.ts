export const opulentEchoesCasePath = "/portfolio/opulent-echoes/";

export interface SelectedWorkCard {
  name: string;
  sector: string;
  service: string;
  accent: string;
  href: string;
  stack: string;
  summary: string;
  proof: string;
}

export interface ProofCard {
  company: string;
  service: string;
  href: string;
  summary: string;
  outcome: string;
}

export interface FeaturedRead {
  title: string;
  href: string;
  category: string;
  summary: string;
}

export const homeSelectedWork: SelectedWorkCard[] = [
  {
    name: "Opulent Echoes",
    sector: "Jewellery / D2C",
    service: "Shopify + SEO",
    accent: "#2563EB",
    href: "https://opulentechoes.com",
    stack: "Shopify / Luxury Commerce",
    summary: "A premium Shopify storefront for handcrafted jewellery — themed collections, occasion-based navigation, and conversion-focused product flows.",
    proof: "Luxury positioning, occasion-based collection architecture, and a checkout path built to convert high-intent buyers.",
  },
  {
    name: "Monk & Mei",
    sector: "Fashion / Luxury",
    service: "Shopify + Performance Marketing",
    accent: "#4338CA",
    href: "https://monkandmei.com",
    stack: "Shopify / Luxury Ethnic Wear",
    summary: "Women's luxury ethnic wear with worldwide 48-hour delivery — a Shopify build combining brand storytelling with global fulfilment trust signals.",
    proof: "Wedding and occasion positioning, worldwide shipping confidence, and a premium product discovery flow built for high-AOV transactions.",
  },
  {
    name: "Let's Blujam",
    sector: "Hospitality",
    service: "Web Design + SEO",
    accent: "#7C3AED",
    href: "https://letsblujam.com",
    stack: "WordPress / Villa Rentals",
    summary: "Curated luxury holiday villa rentals in Goa — photography-driven layout built to convert direct bookings and reduce OTA commission dependency.",
    proof: "Premium villa presentation, direct booking optimization, and pricing clarity that competes with Airbnb listing pages.",
  },
];

export const serviceProofContent: Record<
  string,
  { proofItems: ProofCard[]; featuredReads: FeaturedRead[] }
> = {
  seo: {
    proofItems: [
      {
        company: "ROF Gurugram",
        service: "SEO-ready site structure",
        href: "https://rofgurugram.in",
        summary: "Property discovery pages organized around project, location, and buyer-intent themes.",
        outcome: "Stronger topical alignment for real-estate search journeys and cleaner internal linking opportunities.",
      },
      {
        company: "M3M New Launch",
        service: "Search-focused landing architecture",
        href: "https://m3mnewlaunch.co.in",
        summary: "Launch-led page organization supporting project visibility and campaign-ready destination pages.",
        outcome: "Better support for cluster content, launch keywords, and local-intent search targeting.",
      },
      {
        company: "Smartworld India",
        service: "Scalable content pathways",
        href: "https://smartworldindia.com",
        summary: "A structured site experience that supports project narratives, locality signals, and conversion paths.",
        outcome: "Improved foundation for organic growth, richer internal links, and location-led trust signals.",
      },
    ],
    featuredReads: [
      {
        title: "Best SEO Agency in Laxmi Nagar: Complete Guide",
        href: "/blog/best-seo-agency-in-laxmi-nagar-complete-guide-2026-0TQN",
        category: "SEO",
        summary: "A local search example built around intent, service fit, and city-level buying behavior.",
      },
      {
        title: "SEO Agency for D2C Brands India",
        href: "/blog/seo-agency-for-d2c-brands-india-guide",
        category: "SEO",
        summary: "How category pages, collections, and content clusters work together for D2C growth.",
      },
      {
        title: "Local SEO for Dentists in India",
        href: "/blog/local-seo-for-dentists-india-guide",
        category: "SEO",
        summary: "A niche local-SEO playbook for clinics competing on maps, trust, and treatment intent.",
      },
    ],
  },
  ppc: {
    proofItems: [
      {
        company: "Opulent Echoes",
        service: "E-commerce funnel alignment",
        href: "https://opulentechoes.com",
        summary: "A storefront structure that supports cleaner paid-traffic routing into collections and products.",
        outcome: "Better landing-page intent match for prospecting, retargeting, and promotional campaigns.",
      },
      {
        company: "Monk & Mei",
        service: "Campaign-ready luxury commerce",
        href: "https://monkandmei.com",
        summary: "A luxury ethnic wear store with the product presentation and trust signals required to convert high-value paid traffic.",
        outcome: "Premium brand positioning and a clean purchase flow built to convert fashion ad clicks at high AOV.",
      },
      {
        company: "Detailing Bull",
        service: "Service lead capture flow",
        href: "https://detailingbull.com",
        summary: "A local-service layout designed to support high-intent campaign traffic and enquiry capture.",
        outcome: "Better ad-to-page continuity for automotive service offers and location-based campaign messaging.",
      },
    ],
    featuredReads: [
      {
        title: "Google Ads Agency Mumbai Under 15000",
        href: "/blog/google-ads-agency-mumbai-under-15000-guide",
        category: "PPC",
        summary: "A practical look at what smaller paid-media budgets need to focus on first.",
      },
      {
        title: "PPC Agency for SaaS Startups Bangalore",
        href: "/blog/ppc-agency-for-saas-startups-bangalore-guide",
        category: "PPC",
        summary: "How SaaS funnels, demo intent, and city-level competition change paid acquisition.",
      },
      {
        title: "AI Marketing Automation for Real Estate India",
        href: "/blog/ai-marketing-automation-for-real-estate-india-guide",
        category: "AI & Automation",
        summary: "How automation can tighten lead follow-up and nurture after the initial paid click.",
      },
    ],
  },
  shopify: {
    proofItems: [
      {
        company: "Opulent Echoes",
        service: "Luxury Shopify storefront",
        href: "https://opulentechoes.com",
        summary: "A premium commerce experience built around product storytelling and polished collection flows.",
        outcome: "Stronger brand presentation and clearer buying paths for higher-intent sessions.",
      },
      {
        company: "Label Iris",
        service: "Made-to-order Shopify store",
        href: "https://labeliris.com",
        summary: "A luxury prêt-wear brand with made-to-order positioning, curated collections, and a Shopify build that supports high price-point fashion purchases.",
        outcome: "Stronger brand narrative, well-organized seasonal collections, and a confident buyer journey for high-consideration fashion orders.",
      },
      {
        company: "Fine Silver Jewels",
        service: "Catalog clarity and trust",
        href: "https://finesilverjewels.com",
        summary: "Product presentation focused on category clarity, purchase confidence, and brand feel.",
        outcome: "A better foundation for organic collection growth and conversion-led storefront improvements.",
      },
    ],
    featuredReads: [
      {
        title: "Shopify SEO Agency India Growth Playbook",
        href: "/blog/shopify-seo-agency-india-growth-playbook",
        category: "Shopify",
        summary: "How technical Shopify cleanup and content clusters support store growth together.",
      },
      {
        title: "SEO Agency for D2C Brands India",
        href: "/blog/seo-agency-for-d2c-brands-india-guide",
        category: "SEO",
        summary: "A D2C-focused organic growth view that pairs well with Shopify execution.",
      },
      {
        title: "Content Marketing for SaaS in India",
        href: "/blog/content-marketing-for-saas-india-pipeline-guide",
        category: "Content Marketing",
        summary: "A content pipeline model that also applies to higher-consideration commerce niches.",
      },
    ],
  },
  crm: {
    proofItems: [
      {
        company: "Fin-Trench",
        service: "Trust-first lead intake",
        href: "https://fin-trench.com",
        summary: "A finance-facing website structure that can feed cleaner enquiries into a CRM workflow.",
        outcome: "Improved handoff potential from website enquiry to qualification and follow-up systems.",
      },
      {
        company: "LedgerPrime",
        service: "Service clarity for pipeline mapping",
        href: "https://ledgerprime.in",
        summary: "Business-service messaging shaped to support segmentation, follow-up logic, and deal qualification.",
        outcome: "A more usable starting point for CRM stages, lead routing, and nurture automations.",
      },
      {
        company: "Dollars Accounting",
        service: "Operational services presentation",
        href: "https://dollarsaccounting.com",
        summary: "A structure suited to turning service enquiries into repeatable sales and service workflows.",
        outcome: "Better readiness for custom CRM fields, service pipelines, and recurring follow-up actions.",
      },
    ],
    featuredReads: [
      {
        title: "CRM Development for Small Business India",
        href: "/blog/crm-development-for-small-business-india-guide",
        category: "AI & Automation",
        summary: "A practical breakdown of when businesses should customize CRM instead of forcing generic tools.",
      },
      {
        title: "AI Marketing Automation for Real Estate India",
        href: "/blog/ai-marketing-automation-for-real-estate-india-guide",
        category: "AI & Automation",
        summary: "Automation examples that overlap directly with CRM handoff, follow-up, and nurture systems.",
      },
      {
        title: "Content Marketing for SaaS in India",
        href: "/blog/content-marketing-for-saas-india-pipeline-guide",
        category: "Content Marketing",
        summary: "How content production can be tied directly to pipeline movement and lead qualification.",
      },
    ],
  },
  "ai-automation": {
    proofItems: [
      {
        company: "SkillzRevo",
        service: "Workflow-ready product environment",
        href: "https://skillzrevo.com",
        summary: "An education platform context that benefits from lead flow, onboarding, and content automation.",
        outcome: "Good fit for automating repeated user journeys, internal handoffs, and nurture flows.",
      },
      {
        company: "ShiftKey Labs",
        service: "Technology delivery context",
        href: "https://shiftkeylabs.ca",
        summary: "A digital-services environment where AI-assisted routing, qualification, and operations can scale output.",
        outcome: "Supports automation opportunities across enquiries, internal workflows, and reporting loops.",
      },
      {
        company: "Fin-Trench",
        service: "Lead and document process potential",
        href: "https://fin-trench.com",
        summary: "A finance services context suited to document handling, lead capture, and follow-up automation.",
        outcome: "A strong example of where AI workflows can reduce manual handling and response lag.",
      },
    ],
    featuredReads: [
      {
        title: "AI Marketing Automation for Real Estate India",
        href: "/blog/ai-marketing-automation-for-real-estate-india-guide",
        category: "AI & Automation",
        summary: "A sector-specific blueprint for automating lead response, routing, and nurture workflows.",
      },
      {
        title: "CRM Development for Small Business India",
        href: "/blog/crm-development-for-small-business-india-guide",
        category: "AI & Automation",
        summary: "Where automation should stop being patchwork and start living inside a proper system.",
      },
      {
        title: "Google Ads Agency Mumbai Under 15000",
        href: "/blog/google-ads-agency-mumbai-under-15000-guide",
        category: "PPC",
        summary: "A useful paid-media example for showing where automation improves follow-up after acquisition.",
      },
    ],
  },
};

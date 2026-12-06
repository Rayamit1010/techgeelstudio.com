import { US_INDUSTRY_AUDITS, type USLeadTopic } from "./us-lead-context";

export type USLanding = {
  path: string;
  title: string;
  heading: string;
  description: string;
  kicker: string;
  intro: string;
  cta: string;
  leadTopic: USLeadTopic;
  offer?: { name: string; review: string; outcome: string; deliverables: readonly string[] };
  services: readonly { title: string; body: string; href: string; label: string }[];
  planTitle: string;
  plan: readonly { title: string; body: string }[];
  faqs: readonly { question: string; answer: string }[];
};

export const usMarket: USLanding = {
  path: "/us/",
  title: "Digital Marketing Agency for U.S. Businesses",
  heading: "Digital marketing for U.S. businesses",
  description: "TechGeekStudio helps U.S. businesses with SEO, Google Ads, website development and lead tracking. Explore our property industry services.",
  kicker: "United States · Primary market",
  intro: "We help U.S. businesses get found, turn visits into qualified inquiries, and see which channels produce leads. Our team works remotely from India; your campaigns, content and reporting are scoped to the U.S. market you serve.",
  cta: "Discuss your U.S. project",
  leadTopic: "us-business",
  services: [
    { title: "SEO and local search", body: "Fix indexing and site structure, build useful service pages, and improve local search visibility wherever you genuinely serve customers.", href: "/services/seo/", label: "Explore SEO services" },
    { title: "Google Ads and lead generation", body: "Build campaigns around buying intent, exclude irrelevant traffic, and distinguish a form fill from a qualified phone call or sales opportunity.", href: "/services/google-ads/", label: "Explore Google Ads management" },
    { title: "Web design and development", body: "Create fast websites and landing pages with clear calls to action, accessible forms, and a practical handoff to the people who maintain them.", href: "/services/web-development/", label: "Explore website development" },
    { title: "Custom CRM development", body: "Give sales and operations one place to review incoming requests, assign follow-up, and track which inquiries became opportunities.", href: "/services/crm/", label: "Explore CRM development" },
  ],
  planTitle: "How we work with U.S. teams",
  plan: [
    { title: "Start with one business outcome", body: "Tell us where you sell, who buys, and what counts as a good lead. We’ll separate the offers and service areas worth testing from broad traffic that won’t help." },
    { title: "Agree the scope and budget", body: "We confirm meeting overlap, reporting cadence, what the work costs, and what is paid separately. Advertising spend goes directly to the platform." },
    { title: "Track lead quality and follow-up", body: "Check that the website and forms work, then agree how to pass qualified outcomes back into reporting. You retain ownership of your accounts and data." },
  ],
  faqs: [
    { question: "Is TechGeekStudio based in the United States?", answer: "No. We’re based in Delhi, India, and serve U.S. businesses remotely. We agree meeting times and handoffs for your U.S. time zone before kickoff." },
    { question: "Do you work with both property managers and maintenance contractors?", answer: "Yes. We scope them separately. Managers generally want more property-owner inquiries, while maintenance contractors need quote requests, service calls or recurring contracts from the areas they cover." },
    { question: "Can you start with just SEO, a website, or an ads audit?", answer: "Yes. We can scope one service first and connect it to a broader plan only if it makes sense for your team." },
  ],
};

export const propertyManagement: USLanding = {
  path: "/industries/property-management/",
  title: "Property Management Marketing Agency",
  heading: "Property management marketing for more owner leads",
  description: "SEO, Google Ads, property management website design, and lead tracking for U.S. property managers who want qualified owner inquiries.",
  kicker: "U.S. property management",
  intro: "More traffic won’t help if it all comes from tenants looking for a rental or a maintenance portal. We help property management companies attract owners and landlords who need a manager, and track those inquiries separately from resident and leasing activity.",
  cta: "Request an Owner Lead Audit",
  offer: { name: US_INDUSTRY_AUDITS["us-property-management"], review: "We review how owners find you, where inquiries land, and whether tenant or resident activity is counted as acquisition.", outcome: "Get a prioritized list of gaps and one measurable test to run next, with a scoped implementation quote if you want help.", deliverables: [
    "A review of the pages owners use to decide whether to hire you.",
    "A way to count owner inquiries separately from leasing and resident requests.",
    "One change to test first, with a metric such as qualified owner inquiries or booked consultations.",
  ] },
  leadTopic: "us-property-management",
  services: [
    { title: "SEO for property management companies", body: "Build owner-focused pages for the property types and markets you actually manage. Give owners useful answers on leasing, fees, owner reporting, and onboarding before asking them to book a call.", href: "/services/local-seo/", label: "Explore local SEO" },
    { title: "Google Ads for property management", body: "Separate owner-acquisition campaigns from tenant and leasing searches. Review the terms producing calls, add exclusions carefully, and track which inquiries your team qualifies.", href: "/services/google-ads/", label: "Explore Google Ads management" },
    { title: "Property management website design", body: "Make the owner services, management proposal form, available rentals, and resident portal easy to find without forcing them into the same funnel.", href: "/services/web-design/", label: "Explore website design" },
    { title: "Property management lead generation", body: "Capture service area, property type and portfolio size when useful. Route those leads to the people who can follow up, and report on booked consultations and proposals, not just submissions.", href: "/services/lead-generation/", label: "Explore lead generation" },
  ],
  planTitle: "Track an inquiry from landlord to signed agreement",
  plan: [
    { title: "Agree what you can take on", body: "List the markets, property types, and portfolio sizes you want. A single-family rental owner and a multifamily portfolio operator may need different pages and follow-up." },
    { title: "Audit the owner journey", body: "Review search visibility, landing pages, forms and phone reporting. Keep rental applications, resident requests and owner prospects separate in your measurement." },
    { title: "Measure quality, not just cost per lead", body: "Track qualified owner inquiries, booked calls and signed agreements where your CRM records them. Evaluate paid search with those outcomes, not a low price for a generic form fill." },
  ],
  faqs: [
    { question: "Do you help residential property managers in Texas?", answer: "Yes. We can scope campaigns for the Texas markets you actually serve, and work with property managers elsewhere in the United States. We don’t present a local office where we don’t have one." },
    { question: "Can you support a site with an existing property management platform?", answer: "Yes, where its links or integrations allow it. We scope owner forms, listings and resident portal navigation separately so visitors can find the right experience." },
    { question: "Do you sell lists of landlord leads?", answer: "No. We build campaigns and website paths that let interested owners reach your team. We focus on the fit and follow-up of those inquiries." },
  ],
};

export const propertyMaintenance: USLanding = {
  path: "/industries/property-maintenance/",
  title: "Marketing for Property Maintenance Companies",
  heading: "Marketing for property maintenance companies",
  description: "Local SEO, Google Ads and websites for U.S. property maintenance contractors who want service calls, quote requests and recurring work.",
  kicker: "U.S. property maintenance",
  intro: "Reach property managers, landlords, apartment operators and facilities teams looking for a reliable maintenance contractor. We help U.S. maintenance and handyman businesses show what they do, where they work, and how to request a quote.",
  cta: "Request a Quote & Contract Pipeline Audit",
  offer: { name: US_INDUSTRY_AUDITS["us-property-maintenance"], review: "We review service-area pages, incoming calls, quote forms, and the follow-up process. We separate one-off repairs from recurring contract opportunities.", outcome: "Get a prioritized list of gaps and one measurable test to run next, with a scoped implementation quote if you want help.", deliverables: [
    "A review of which service pages show your coverage and how to request a quote.",
    "A way to separate one-off repair calls from recurring contract opportunities.",
    "One change to test first, with a metric such as in-area quote requests or bids issued.",
  ] },
  leadTopic: "us-property-maintenance",
  services: [
    { title: "Local SEO for maintenance and handyman businesses", body: "Build accurate service-area pages around work you actually do, like rental turnovers, preventive maintenance, or repair calls. Make coverage, work examples and quote options easy to find.", href: "/services/local-seo/", label: "Explore local SEO services" },
    { title: "Google Ads for repair calls and estimates", body: "Separate urgent repair searches from recurring contract opportunities. Match your ads to crew availability, geographic limits and the types of jobs you can take on.", href: "/services/google-ads/", label: "Explore Google Ads management" },
    { title: "Property maintenance website design", body: "Show buyers your service list, commercial or residential fit, job photos you can publish, and the best way to request an estimate. Don’t promise response times your crew can’t meet.", href: "/services/web-design/", label: "Explore website design" },
    { title: "Quote tracking and follow-up", body: "Send calls and quote requests to a clear owner. Record job type, service area and quote status so you can tell recurring accounts from one-off jobs and out-of-area calls.", href: "/services/crm/", label: "Explore CRM development" },
  ],
  planTitle: "Win work that fits your crew and schedule",
  plan: [
    { title: "Separate recurring contracts from one-off jobs", body: "A property manager looking for a turnover crew needs a different page and form than someone looking for one repair. Start with the work you most want to win." },
    { title: "Make your service area clear", body: "Prioritize the ZIP codes and markets you can cover reliably. Add local content only when it helps buyers judge coverage and service fit." },
    { title: "Report on bids and booked work", body: "Measure estimates requested, estimates issued and accepted jobs where that data is available. Compare which channels bring the kinds of jobs you can staff profitably." },
  ],
  faqs: [
    { question: "Can you help us find recurring property maintenance contracts?", answer: "We can build a path for property managers and facilities teams to request a bid, with clear service coverage and follow-up. We don’t guarantee contracts or provide scraped contact lists." },
    { question: "Is this different from property management marketing?", answer: "Yes. This page is for contractors who carry out the work. Our property management marketing page is for firms trying to win new owners and managed properties." },
    { question: "Can you market our handyman or turnover services?", answer: "Yes, if those are services you deliver. We can scope separate campaigns or landing pages for handyman jobs, rental turnovers, inspections or recurring maintenance, depending on demand and capacity." },
  ],
};

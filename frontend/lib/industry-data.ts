// Industry landing page data — powers /industries/[slug] detail pages.
// Each entry targets commercial-intent queries like "digital marketing for <industry>".
// Content is intentionally sector-specific (not templated) for topical authority + SEO.

export interface IndustryFAQ {
  question: string;
  answer: string;
}

export interface IndustryService {
  icon: string;
  name: string;
  desc: string;
}

export interface IndustryPoint {
  title: string;
  description: string;
}

export interface IndustryData {
  slug: string;
  name: string;
  icon: string;
  color: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  heroHeadline: string;
  heroSubline: string;
  intro: string;
  challenges: IndustryPoint[];
  approach: IndustryPoint[];
  services: IndustryService[];
  marketInsight: string;
  faqs: IndustryFAQ[];
  relatedServices: { label: string; href: string }[];
}

export const industryData: Record<string, IndustryData> = {
  "real-estate": {
    slug: "real-estate",
    name: "Real Estate",
    icon: "🏢",
    color: "#2563EB",
    badge: "Real Estate Marketing",
    metaTitle: "Digital Marketing for Real Estate | More Qualified Buyer Leads",
    metaDescription:
      "Real estate digital marketing that fills your pipeline with serious buyers — local SEO, Google & Meta Ads, CRM automation, and AI lead scoring for developers, brokers, and property portals.",
    heroHeadline: "Digital Marketing for Real Estate That Fills Your Pipeline With Serious Buyers",
    heroSubline:
      "Property is a high-ticket, high-consideration purchase. We build lead engines that capture intent early, qualify automatically, and follow up relentlessly — so your sales team only talks to people ready to buy.",
    intro:
      "Most real estate marketing burns budget on tyre-kickers. The buyers who matter compare projects for weeks, search at odd hours, and abandon slow forms. We engineer the full journey — from the first 'flats in <area>' search to a booked site visit — around capturing real intent and qualifying it before it ever reaches a human.",
    challenges: [
      {
        title: "Floods of unqualified leads",
        description:
          "Portal and broadcast leads convert poorly because intent is shallow. Sales teams waste hours chasing people who were just browsing, while genuine buyers slip through unanswered.",
      },
      {
        title: "Long, multi-touch sales cycles",
        description:
          "A property decision can take 30–90 days across many touchpoints. Without structured nurture, warm leads go cold and competitors with faster follow-up win the booking.",
      },
      {
        title: "High cost-per-lead on paid media",
        description:
          "Real estate keywords are among the most expensive in PPC. Poor tracking and broad targeting quietly drain budget on clicks that never become site visits.",
      },
    ],
    approach: [
      {
        title: "Intent-first targeting",
        description:
          "We map micro-market and project-level keywords, layer in geo + life-stage signals on Meta, and route every campaign to a conversion-optimized landing page — not a generic homepage.",
      },
      {
        title: "AI lead scoring",
        description:
          "Every inbound lead is scored on budget, location fit, and behaviour so your team calls the hottest leads first. Low-intent leads enter automated nurture instead of being dropped.",
      },
      {
        title: "Speed-to-lead automation",
        description:
          "Instant WhatsApp + email acknowledgement, auto-assignment to the right agent, and reminder sequences mean no enquiry waits more than minutes for a first response.",
      },
      {
        title: "Closed-loop reporting",
        description:
          "We tie ad spend to site visits and bookings — not just form fills — so you can see true cost per booking and double down on what actually sells inventory.",
      },
    ],
    services: [
      { icon: "📍", name: "Local SEO & Google Business Profile", desc: "Rank for 'property in <area>' and project-name searches; dominate the local map pack." },
      { icon: "🎯", name: "Google & Meta Ads", desc: "Intent search campaigns plus geo-targeted social prospecting and retargeting funnels." },
      { icon: "🧮", name: "Custom CRM & Lead Scoring", desc: "Centralized pipeline with AI scoring so agents prioritize buyers most likely to close." },
      { icon: "📄", name: "High-Converting Landing Pages", desc: "Project pages built for fast load, gallery impact, and frictionless enquiry capture." },
      { icon: "🔁", name: "WhatsApp & Email Nurture", desc: "Automated drip sequences that keep your project top-of-mind through a long decision cycle." },
    ],
    marketInsight:
      "Property buyers research online for weeks before visiting a site, comparing projects, locations and builders. The developer or broker who answers an enquiry first, with the right details, is usually the one who gets the site visit, so marketing and speed-to-lead have to work as one system.",
    faqs: [
      {
        question: "How do you generate qualified real estate leads instead of just clicks?",
        answer:
          "We target project-level and micro-market search intent, send every campaign to a dedicated landing page, and score each lead on budget and location fit. Low-intent leads go into automated nurture while sales focuses on high-intent buyers — so you pay for bookings, not browsing.",
      },
      {
        question: "Can you help both residential developers and individual brokers?",
        answer:
          "Yes. For developers we build project-launch funnels, CRM, and lead scoring at scale. For brokers and small agencies we focus on local SEO, Google Business Profile, and cost-efficient lead-gen campaigns sized to your inventory and budget.",
      },
      {
        question: "What does real estate digital marketing cost?",
        answer:
          "Our plans start at ₹25,000/month (₹20,000/month billed annually) and scale with ad spend and project count. Real estate keywords are competitive, so we typically recommend a focused ad budget plus management — we will size both to your launch timeline on a free consultation.",
      },
      {
        question: "How quickly will we see results?",
        answer:
          "Paid campaigns can produce enquiries within 48–72 hours of launch. Local SEO and organic visibility build over several months. Lead quality usually improves as scoring and follow-up automation go live and campaigns are tuned to the leads that turn into site visits.",
      },
      {
        question: "Do you integrate with our existing CRM?",
        answer:
          "Yes — we work with your existing CRM or set up a custom pipeline. Either way we wire in lead capture, auto-assignment, scoring, and WhatsApp/email follow-up so no enquiry is ever missed.",
      },
    ],
    relatedServices: [
      { label: "Lead Generation", href: "/services/lead-generation" },
      { label: "Marketing Automation", href: "/services/marketing-automation" },
      { label: "Local SEO Services", href: "/services/local-seo" },
      { label: "Google Ads Management", href: "/services/google-ads" },
      { label: "CRM Development", href: "/services/crm" },
      { label: "WhatsApp Marketing", href: "/services/whatsapp-marketing" },
    ],
  },

  ecommerce: {
    slug: "ecommerce",
    name: "E-Commerce & D2C",
    icon: "🛒",
    color: "#4338CA",
    badge: "E-Commerce & D2C Marketing",
    metaTitle: "Digital Marketing for E-Commerce & D2C | Scale Revenue Profitably",
    metaDescription:
      "E-commerce and D2C marketing that scales revenue without scaling headcount — Shopify development, performance SEO, Meta & Google Ads, email/WhatsApp flows, and retention automation.",
    heroHeadline: "Digital Marketing for E-Commerce & D2C Brands That Scales Revenue, Not Just Spend",
    heroSubline:
      "Acquisition is only half the game. We build full-funnel systems — storefront, ads, email, and retention — that turn first-time browsers into repeat customers and protect your margins as you scale.",
    intro:
      "Plenty of agencies can spend your ad budget. Far fewer can grow contribution margin. We treat your store as a system: a fast, trustworthy storefront, performance campaigns measured on blended ROAS, and lifecycle automation that compounds the value of every customer you acquire.",
    challenges: [
      {
        title: "Rising acquisition costs",
        description:
          "Ad platforms keep getting more expensive. Brands that rely on cold traffic alone watch margins erode as CAC climbs faster than first-order value.",
      },
      {
        title: "Cart and checkout leakage",
        description:
          "Slow pages, clumsy checkout, and weak trust signals quietly kill conversion. Many shoppers who add to cart never pay, and each extra step or doubt at checkout loses more of them.",
      },
      {
        title: "No retention engine",
        description:
          "Without email, WhatsApp, and win-back flows, every sale is a one-off. The brands that win make their second and third orders nearly free.",
      },
    ],
    approach: [
      {
        title: "Conversion-first storefront",
        description:
          "We optimize Shopify (or custom) for speed, mobile UX, product storytelling, and a frictionless checkout so more of your existing traffic actually converts.",
      },
      {
        title: "Blended-ROAS media buying",
        description:
          "Meta and Google campaigns managed against blended ROAS and contribution margin — not vanity platform ROAS — with creative testing as the core growth lever.",
      },
      {
        title: "Lifecycle automation",
        description:
          "Welcome, abandoned-cart, post-purchase, and win-back flows across email and WhatsApp that recover lost revenue and lift repeat purchase rate.",
      },
      {
        title: "Profit-focused reporting",
        description:
          "Dashboards tie spend to real contribution margin so scaling decisions are made on profit, not just top-line revenue.",
      },
    ],
    services: [
      { icon: "🛍️", name: "Shopify Development & CRO", desc: "Fast, conversion-optimized storefronts with frictionless checkout and strong trust signals." },
      { icon: "📈", name: "Performance SEO", desc: "Category, product, and content SEO that drives compounding, lower-cost organic revenue." },
      { icon: "🎯", name: "Meta & Google Ads", desc: "Creative-led prospecting and retargeting managed on blended ROAS and margin." },
      { icon: "✉️", name: "Email & WhatsApp Flows", desc: "Abandoned-cart, welcome, and post-purchase automation that recovers and compounds revenue." },
      { icon: "🔁", name: "Retention & Loyalty", desc: "Segmentation, win-back, and loyalty programs that raise lifetime value." },
    ],
    marketInsight:
      "Acquiring a new customer costs far more than retaining one, yet most D2C brands pour nearly all of their budget into the top of the funnel. The brands that scale profitably are the ones that turn the first order into a relationship — retention is the real growth multiplier.",
    faqs: [
      {
        question: "Do you work on Shopify, WooCommerce, or custom stores?",
        answer:
          "We specialize in Shopify but also build and optimize WooCommerce and custom Next.js/Laravel storefronts. Whatever your stack, we focus on speed, mobile UX, and a frictionless checkout because those directly drive conversion rate.",
      },
      {
        question: "How do you measure success — platform ROAS or actual profit?",
        answer:
          "We optimize against blended ROAS and contribution margin, not just the ROAS each ad platform reports. That prevents the common trap of 'profitable' campaigns that quietly lose money once you account for discounts, shipping, and overlapping attribution.",
      },
      {
        question: "Can you recover abandoned carts and lift repeat purchases?",
        answer:
          "Yes. We build abandoned-cart, welcome, post-purchase, and win-back flows across email and WhatsApp. They recover some of the carts that would otherwise be lost and are the main lever for raising repeat purchase rate and lifetime value.",
      },
      {
        question: "What budget do I need to scale e-commerce ads?",
        answer:
          "We usually recommend a minimum monthly ad budget that gives the algorithms enough data to optimize, plus management fees. On a free consultation we will model the right budget for your margins and growth targets before you commit.",
      },
      {
        question: "How soon will I see results?",
        answer:
          "Conversion-rate and flow improvements can show up in revenue within the first few weeks. Paid scaling ramps over 4–8 weeks as creative testing matures, and SEO compounds over 3–6 months for durable, lower-cost growth.",
      },
    ],
    relatedServices: [
      { label: "Ecommerce SEO", href: "/services/ecommerce-seo" },
      { label: "Shopify Development", href: "/services/shopify" },
      { label: "Conversion Rate Optimisation", href: "/services/conversion-rate-optimization" },
      { label: "Google Ads Management", href: "/services/google-ads" },
      { label: "Email Marketing", href: "/services/email-marketing" },
    ],
  },

  "local-businesses": {
    slug: "local-businesses",
    name: "Local Businesses",
    icon: "📍",
    color: "#2563EB",
    badge: "Local Business Marketing",
    metaTitle: "Digital Marketing for Local Businesses | More Calls, Bookings and Walk-ins",
    metaDescription:
      "Digital marketing for local businesses: Google Business Profile and local SEO, local search ads, review growth, a website that turns visitors into calls, and tracking that shows which channel brought each customer.",
    heroHeadline: "Digital Marketing for Local Businesses That Turns Nearby Searches Into Customers",
    heroSubline:
      "Clinics, salons, restaurants, coaching centres, repair and home services: your customers search for what you do in your area, compare a few options on the map and call. We make sure you're one of those options, and that the call actually reaches you.",
    intro:
      "Local customers rarely browse for long. They search for a service near them, look at the map results, check reviews and photos, and contact the business that looks trustworthy and easy to reach. Winning that moment takes a complete Business Profile, steady reviews, a clear website, local search ads where they pay off, and fast follow-up on every call and message.",
    challenges: [
      {
        title: "Invisible on the map",
        description:
          "An incomplete or unverified Google Business Profile, wrong categories and inconsistent addresses across listings keep businesses out of the local results customers actually use.",
      },
      {
        title: "Few or stale reviews",
        description:
          "Customers compare ratings, recent reviews and how businesses reply. Without a simple way to ask happy customers for reviews, a competitor with more recent feedback wins the call.",
      },
      {
        title: "Enquiries that go nowhere",
        description:
          "Missed calls, WhatsApp messages answered hours later and no record of where customers came from mean you pay for visibility without knowing what works.",
      },
    ],
    approach: [
      {
        title: "Business Profile first",
        description:
          "Correct categories, services, hours, photos and regular posts, with consistent name, address and phone details across directories.",
      },
      {
        title: "Reviews as a routine",
        description:
          "A simple request after each visit or job, polite replies to every review, and no fake or incentivised reviews that put the profile at risk.",
      },
      {
        title: "Local ads where they pay",
        description:
          "Search campaigns on service-plus-area searches with tight location targeting and call tracking, so budget only goes where customers are nearby.",
      },
      {
        title: "Every enquiry counted",
        description:
          "Call, WhatsApp and form tracking with the source recorded, so you can see which channel brings customers and move money accordingly.",
      },
    ],
    services: [
      { icon: "📍", name: "Google Business Profile & Local SEO", desc: "Profile optimisation, local pages and citations to rank in map and local results." },
      { icon: "⭐", name: "Review Growth", desc: "A simple, policy-safe process to ask for reviews and respond to every one." },
      { icon: "🎯", name: "Local Search Ads", desc: "Google Ads on service-plus-area searches with call tracking and tight location targeting." },
      { icon: "🌐", name: "Website & Landing Pages", desc: "Fast, mobile-first pages with tap-to-call, WhatsApp and a short enquiry form." },
      { icon: "💬", name: "WhatsApp Follow-Up", desc: "Instant replies, booking confirmations and reminders so fewer enquiries go cold." },
    ],
    marketInsight:
      "Local search is where intent is highest: people searching for a service in their area usually want it soon. Businesses that combine a complete Business Profile, recent reviews and fast responses to calls and messages consistently turn more of that intent into customers than those relying on a website alone.",
    faqs: [
      {
        question: "What kinds of local businesses do you work with?",
        answer:
          "Clinics and dental practices, salons and spas, restaurants and cafés, coaching and tuition centres, repair and home services, retail stores and other businesses that serve customers in a specific area.",
      },
      {
        question: "How much does local digital marketing cost?",
        answer:
          "Our plans start at ₹25,000/month (₹20,000/month billed annually), covering SEO, Google Ads management up to ₹30K ad spend and social media on 2 platforms. Landing pages are ₹15,000 one-time. Ad spend is paid to Google separately.",
      },
      {
        question: "Can you get us more Google reviews?",
        answer:
          "We set up a simple process to ask real customers for reviews after a visit or job and help you reply to every review. We never buy, write or incentivise reviews, because that breaks Google's policies and can get a profile suspended.",
      },
      {
        question: "Do I need a website if I have a Google Business Profile?",
        answer:
          "A strong profile can bring calls on its own, but a fast website with clear service pages helps you rank for more searches, supports ads, and gives customers the details they check before contacting you.",
      },
      {
        question: "How soon will we see more calls?",
        answer:
          "Local search ads can bring calls soon after launch once tracking is in place. Improvements to your Business Profile and reviews build over weeks to months, depending on competition in your area. We report calls and enquiries by source every month.",
      },
    ],
    relatedServices: [
      { label: "Local SEO Services", href: "/services/local-seo" },
      { label: "Google Ads Management", href: "/services/google-ads" },
      { label: "Website Design", href: "/services/web-design" },
      { label: "WhatsApp Marketing", href: "/services/whatsapp-marketing" },
    ],
  },

  healthcare: {
    slug: "healthcare",
    name: "Healthcare & Clinics",
    icon: "🏥",
    color: "#7C3AED",
    badge: "Healthcare Marketing",
    metaTitle: "Digital Marketing for Healthcare & Clinics | More Patients, Less Hassle",
    metaDescription:
      "Healthcare digital marketing for clinics, hospitals, and practitioners — local SEO, Google Business Profile, review management, and booking automation that keep appointment books full.",
    heroHeadline: "Digital Marketing for Healthcare That Keeps Your Appointment Book Full",
    heroSubline:
      "Patients choose clinics they can find quickly and trust instantly. We make you the top result in local search, build your reputation, and automate booking so your front desk stops chasing and starts confirming.",
    intro:
      "Healthcare marketing lives or dies on trust and proximity. When someone searches for a doctor or treatment near them, they pick from the first few trusted results — fast. We make sure that's you, with strong local visibility, a credible reputation, and a booking path so smooth that intent turns into a confirmed appointment.",
    challenges: [
      {
        title: "Invisible in local search",
        description:
          "If your clinic isn't in the Google map pack for 'near me' searches, you're invisible at the exact moment patients are choosing where to go.",
      },
      {
        title: "Reputation gaps",
        description:
          "A handful of old or negative reviews can send patients to a competitor. Most clinics have no system to consistently earn and surface positive reviews.",
      },
      {
        title: "Leaky booking process",
        description:
          "Phone tag, missed calls, and clunky forms lose patients who were ready to book. Every unanswered enquiry is a patient who simply calls the next clinic.",
      },
    ],
    approach: [
      {
        title: "Own the local map pack",
        description:
          "We optimize your Google Business Profile, build local citations, and create location + treatment pages so you rank for the searches that bring patients through the door.",
      },
      {
        title: "Systematic review growth",
        description:
          "Automated, compliant review requests after each visit steadily build a strong, recent rating that earns trust and improves local ranking.",
      },
      {
        title: "Frictionless booking",
        description:
          "Online booking, click-to-call, and instant WhatsApp confirmation so patients can book in seconds and your front desk spends less time on the phone.",
      },
      {
        title: "Patient nurture & recall",
        description:
          "Automated reminders and recall campaigns reduce no-shows and bring patients back for follow-ups and seasonal check-ups.",
      },
    ],
    services: [
      { icon: "📍", name: "Local SEO", desc: "Rank for treatment + 'near me' searches across your service area." },
      { icon: "⭐", name: "Google Business Profile & Reviews", desc: "Optimized profile plus automated, compliant review generation." },
      { icon: "📅", name: "Booking Automation", desc: "Online booking, click-to-call, and instant confirmation flows." },
      { icon: "✍️", name: "Healthcare Content", desc: "Trustworthy, E-E-A-T-aligned condition and treatment content." },
      { icon: "🔔", name: "Reminders & Recall", desc: "Automated appointment reminders and patient win-back campaigns." },
    ],
    marketInsight:
      "Patients usually search for a clinic or doctor nearby, compare ratings and recent reviews, and book with a provider who looks trustworthy and easy to reach. Strong local visibility, a steady flow of genuine reviews and a simple booking path matter more than clever advertising.",
    faqs: [
      {
        question: "How do you get my clinic to the top of local search?",
        answer:
          "We optimize your Google Business Profile, build consistent local citations, create treatment and location pages, and grow recent positive reviews. Together these are the strongest signals for ranking in the local map pack for 'near me' and treatment searches.",
      },
      {
        question: "Is healthcare marketing compliant with advertising rules?",
        answer:
          "Yes. We follow platform health-advertising policies and applicable medical advertising guidelines, keep claims evidence-based, and design review requests to be compliant. Trust and credibility are the foundation of everything we do for healthcare clients.",
      },
      {
        question: "Can you handle multiple clinic locations?",
        answer:
          "Absolutely. We manage multi-location healthcare brands with a profile and location page for each branch, location-specific reviews, and unified reporting so you can see performance per clinic and across the group.",
      },
      {
        question: "How do you reduce no-shows?",
        answer:
          "Automated appointment reminders over WhatsApp, SMS, and email significantly reduce no-shows, while recall campaigns bring patients back for follow-ups and routine check-ups — improving both schedule efficiency and patient outcomes.",
      },
      {
        question: "How soon will we see more bookings?",
        answer:
          "Google Business Profile optimization and review growth often lift calls and bookings within the first 4–8 weeks. Broader local SEO compounds over 3–4 months as your visibility and reputation strengthen across your service area.",
      },
    ],
    relatedServices: [
      { label: "Local SEO Services", href: "/services/local-seo" },
      { label: "SEO Services", href: "/services/seo" },
      { label: "Content Marketing", href: "/services/content-marketing" },
      { label: "WhatsApp Marketing", href: "/services/whatsapp-marketing" },
    ],
  },

  saas: {
    slug: "saas",
    name: "SaaS & Tech",
    icon: "⚙️",
    color: "#2563EB",
    badge: "SaaS & Tech Marketing",
    metaTitle: "Digital Marketing for SaaS & Tech | Lower CAC, Higher LTV",
    metaDescription:
      "SaaS digital marketing that lowers CAC and grows LTV — product-led SEO, full-funnel demand generation, marketing automation, and AI-powered retention for software companies.",
    heroHeadline: "Digital Marketing for SaaS That Lowers CAC and Compounds Growth",
    heroSubline:
      "SaaS growth is a system of funnels, content, and retention working together. We build product-led SEO, full-funnel demand generation, and automation that reduce acquisition cost while lifting activation and lifetime value.",
    intro:
      "For SaaS, marketing is unit economics. A blog post that ranks pays back for years; a leaky onboarding flow taxes every campaign you run. We focus on the levers that move CAC and LTV together — compounding organic acquisition, full-funnel demand gen, and retention systems that make growth durable.",
    challenges: [
      {
        title: "Rising CAC, shrinking payback",
        description:
          "Paid-only growth gets expensive fast. When CAC payback stretches past a year, growth becomes a cash-flow problem rather than an advantage.",
      },
      {
        title: "Thin organic moat",
        description:
          "Without product-led SEO and a content engine, you're renting every visitor from ad platforms instead of building a compounding acquisition asset.",
      },
      {
        title: "Churn quietly killing growth",
        description:
          "Weak activation and retention mean you're filling a leaky bucket — every new customer barely replaces one that left, no matter how good acquisition looks.",
      },
    ],
    approach: [
      {
        title: "Product-led SEO",
        description:
          "We build topic clusters around use-cases, comparisons, and integrations that capture high-intent buyers and compound into a lasting organic moat.",
      },
      {
        title: "Full-funnel demand generation",
        description:
          "Coordinated search, social, and retargeting mapped to awareness, consideration, and decision — measured on pipeline and CAC payback, not clicks.",
      },
      {
        title: "Lifecycle & activation automation",
        description:
          "Onboarding, trial-nurture, and expansion sequences that lift activation, conversion to paid, and net revenue retention.",
      },
      {
        title: "AI retention engine",
        description:
          "Behavioural scoring flags at-risk accounts and triggers win-back plays before they churn — protecting the LTV your acquisition spend paid for.",
      },
    ],
    services: [
      { icon: "🔍", name: "SaaS & Product-Led SEO", desc: "Use-case, comparison, and integration content that captures high-intent demand." },
      { icon: "🎯", name: "Full-Funnel Demand Gen", desc: "Search, social, and retargeting measured on pipeline and CAC payback." },
      { icon: "⚡", name: "Marketing Automation", desc: "Onboarding, trial nurture, and expansion flows that lift activation and conversion." },
      { icon: "🧠", name: "AI Retention Engine", desc: "Churn-risk scoring and automated win-back to protect net revenue retention." },
      { icon: "📊", name: "Analytics & Attribution", desc: "Full-funnel tracking so every spend decision ties back to pipeline and LTV." },
    ],
    marketInsight:
      "In SaaS, sustainable growth comes from CAC payback and net revenue retention, not raw signups. Companies that invest in compounding organic acquisition and strong retention outgrow those that rely on paid alone — because every cohort makes the next one cheaper to acquire and more valuable to keep.",
    faqs: [
      {
        question: "How is SaaS marketing different from regular digital marketing?",
        answer:
          "SaaS growth is driven by unit economics — CAC payback and net revenue retention — not one-off purchases. We focus on compounding organic acquisition, full-funnel demand generation measured on pipeline, and lifecycle automation that improves activation and reduces churn.",
      },
      {
        question: "Can you help reduce our customer acquisition cost?",
        answer:
          "Yes. We lower CAC by building product-led SEO that compounds over time, tightening paid funnels around high-intent keywords, and improving conversion across the funnel so you get more pipeline from the same spend.",
      },
      {
        question: "Do you work with early-stage startups or only scale-ups?",
        answer:
          "Both. For early-stage SaaS we focus on a few high-leverage channels and foundational SEO. For scale-ups we build the full system — demand gen, automation, and retention — and the analytics to manage it against CAC and LTV.",
      },
      {
        question: "Can you improve retention and reduce churn?",
        answer:
          "Yes. We implement onboarding and activation flows, behavioural churn-risk scoring, and automated win-back sequences. Because retention compounds, improving it is often the single highest-ROI growth lever for a SaaS business.",
      },
      {
        question: "How do you report on results?",
        answer:
          "We tie everything to pipeline, CAC payback, and LTV through full-funnel attribution. You get a live dashboard plus a monthly review focused on the metrics that actually determine SaaS growth — not vanity traffic numbers.",
      },
    ],
    relatedServices: [
      { label: "Conversion Rate Optimisation", href: "/services/conversion-rate-optimization" },
      { label: "Technical SEO", href: "/services/technical-seo" },
      { label: "Content Marketing", href: "/services/content-marketing" },
      { label: "Marketing Automation", href: "/services/marketing-automation" },
      { label: "Google Ads Management", href: "/services/google-ads" },
    ],
  },

  education: {
    slug: "education",
    name: "Education & EdTech",
    icon: "🎓",
    color: "#4338CA",
    badge: "Education & EdTech Marketing",
    metaTitle: "Digital Marketing for Education & EdTech | More Enrollments, Lower CPA",
    metaDescription:
      "Education and EdTech marketing that grows enrollments at a lower cost — search ads, landing page optimization, SEO, and email/WhatsApp nurture for institutes, courses, and platforms.",
    heroHeadline: "Digital Marketing for Education & EdTech That Grows Enrollments Affordably",
    heroSubline:
      "Students and parents research for weeks before they enrol. We capture that intent early, nurture it across every channel, and optimize the path to enquiry so you fill seats without overspending on acquisition.",
    intro:
      "Education is a considered, emotional decision made by students and parents together. The institutes and platforms that win are the ones present at every research touchpoint with clear proof and a frictionless way to enquire. We build that presence — and the nurture that turns curiosity into a confirmed enrollment.",
    challenges: [
      {
        title: "Seasonal demand spikes",
        description:
          "Admissions cycles concentrate demand into short windows. Without campaigns tuned for peak season, you either miss the rush or overpay when competition spikes.",
      },
      {
        title: "Long consideration, many stakeholders",
        description:
          "Students, parents, and sometimes counselors all weigh in over weeks. A single ad rarely closes an enrollment — it takes structured, multi-touch nurture.",
      },
      {
        title: "Weak lead-to-enrollment conversion",
        description:
          "Plenty of enquiries, few enrollments. Slow follow-up and generic messaging let warm prospects drift to competitors with a clearer, faster process.",
      },
    ],
    approach: [
      {
        title: "Intent-driven search & social",
        description:
          "Course- and exam-specific campaigns plus parent-targeted social, scaled up ahead of admission windows and pulled back when efficiency drops.",
      },
      {
        title: "Conversion-optimized landing pages",
        description:
          "Program pages with outcomes, faculty credibility, fees clarity, and a short enquiry form designed to convert both students and parents.",
      },
      {
        title: "Multi-channel nurture",
        description:
          "Automated email and WhatsApp sequences with brochures, success stories, and counseling prompts that move enquiries toward enrollment.",
      },
      {
        title: "SEO for evergreen demand",
        description:
          "Content targeting career, course-comparison, and exam queries that brings in lower-cost enquiries year-round, not just in peak season.",
      },
    ],
    services: [
      { icon: "🎯", name: "Search & Social Ads", desc: "Course and exam-intent campaigns scaled around admission cycles." },
      { icon: "📄", name: "Landing Page Optimization", desc: "Program pages built to convert students and parents alike." },
      { icon: "🔍", name: "Education SEO", desc: "Career, course, and exam content for evergreen, lower-cost enquiries." },
      { icon: "✉️", name: "Email & WhatsApp Nurture", desc: "Automated sequences that guide enquiries to confirmed enrollment." },
      { icon: "📞", name: "Lead Management", desc: "Fast follow-up and counselor handoff so no enquiry goes cold." },
    ],
    marketInsight:
      "Education buyers research extensively and decide as a group, often over several weeks. The institutions that win enrollments are not always the cheapest — they are the ones that show up consistently with credible proof and follow up fast, because in education trust and responsiveness convert better than discounts.",
    faqs: [
      {
        question: "How do you handle seasonal admission cycles?",
        answer:
          "We plan campaigns around your admission calendar — scaling spend and creative ahead of peak windows and shifting to efficiency and SEO between cycles. That captures the demand spike without overpaying, and keeps a steady flow of enquiries year-round.",
      },
      {
        question: "Can you market to both students and parents?",
        answer:
          "Yes. We craft separate messaging and channels for students and parents, since they value different things — outcomes and peer proof for students, credibility, safety, and ROI for parents — and our nurture sequences address both decision-makers.",
      },
      {
        question: "Do you work with coaching institutes, schools, and online courses?",
        answer:
          "All three. Whether you run a physical institute, a school, or an online course or EdTech platform, we tailor the funnel — local SEO and walk-in drivers for physical institutes, and scalable digital funnels for online programs.",
      },
      {
        question: "How do you improve enquiry-to-enrollment conversion?",
        answer:
          "We combine fast follow-up, multi-touch email and WhatsApp nurture, and clear counselor handoff. Most leakage happens because enquiries aren't contacted quickly or consistently — fixing that is usually the biggest single lift in enrollments.",
      },
      {
        question: "How soon will enrollments improve?",
        answer:
          "Paid campaigns generate enquiries within days, and nurture improvements lift conversion within the first cycle. SEO builds evergreen demand over 3–6 months, lowering your blended cost per enrollment over time.",
      },
    ],
    relatedServices: [
      { label: "PPC & Google Ads", href: "/services/ppc" },
      { label: "SEO Services", href: "/services/seo" },
      { label: "Social Media Marketing", href: "/services/social-media" },
      { label: "WhatsApp Marketing", href: "/services/whatsapp-marketing" },
    ],
  },

  automotive: {
    slug: "automotive",
    name: "Automotive & Services",
    icon: "🚗",
    color: "#7C3AED",
    badge: "Automotive Marketing",
    metaTitle: "Digital Marketing for Automotive & Services | Predictable Lead Flow",
    metaDescription:
      "Automotive digital marketing for dealerships, detailing studios, and service centers — Google Ads, local SEO, landing pages, and review management that drive premium, ready-to-buy customers.",
    heroHeadline: "Digital Marketing for Automotive & Service Businesses That Drives Premium Customers",
    heroSubline:
      "Whether you sell cars, detail them, or service them, your customers search locally with high intent. We capture that demand with sharp Google Ads, local SEO, and a reputation that makes choosing you the obvious call.",
    intro:
      "Automotive buyers and service customers act on intent — they search for a dealership, a detailing studio, or a service center and choose quickly from the top trusted local options. We make you that option with high-converting paid campaigns, strong local visibility, and reviews that close the decision before a competitor gets the call.",
    challenges: [
      {
        title: "High-intent but fierce local competition",
        description:
          "Customers are ready to act, but so are your competitors bidding on the same keywords and fighting for the same map-pack spots. Standing out requires precision, not spray-and-pray.",
      },
      {
        title: "Wasted ad spend on the wrong clicks",
        description:
          "Broad campaigns burn budget on tyre-kickers and out-of-area searches. Without tight targeting and tracking, you pay for clicks that never walk in.",
      },
      {
        title: "Reputation drives the final choice",
        description:
          "For a service people are cautious about, a weak or stale review profile sends customers straight to a better-rated competitor.",
      },
    ],
    approach: [
      {
        title: "High-intent Google Ads",
        description:
          "Tightly themed campaigns with location and service targeting, negative-keyword sculpting, and call tracking so spend goes to ready-to-act local customers.",
      },
      {
        title: "Local SEO dominance",
        description:
          "Google Business Profile, service-area pages, and citations that put you in the map pack for 'near me' service and dealership searches.",
      },
      {
        title: "Landing pages that convert",
        description:
          "Service- and offer-specific pages with click-to-call and quick quote forms that turn high-intent clicks into booked jobs and showroom visits.",
      },
      {
        title: "Review & reputation engine",
        description:
          "Automated review requests after every job build the recent, positive rating that wins the final decision.",
      },
    ],
    services: [
      { icon: "🎯", name: "Google Ads", desc: "High-intent search and call campaigns tuned to your service area and margins." },
      { icon: "📍", name: "Local SEO", desc: "Map-pack visibility for dealership, detailing, and service searches." },
      { icon: "📄", name: "Landing Pages", desc: "Offer and service pages with click-to-call and fast quote capture." },
      { icon: "⭐", name: "Review Management", desc: "Automated review generation that builds a decision-winning reputation." },
      { icon: "🧮", name: "CRM Integration", desc: "Lead capture and follow-up so no enquiry or service reminder is missed." },
    ],
    marketInsight:
      "Automotive customers search with strong local, immediate intent and choose from the top few trusted results. Winning this market is about precision and reputation — reaching ready-to-act customers in your service area and being the best-reviewed option at the moment they decide.",
    faqs: [
      {
        question: "Do you work with dealerships, detailing studios, and service centers?",
        answer:
          "Yes — across the automotive sector. The fundamentals are the same: capture high-intent local search with Google Ads and local SEO, convert it with strong landing pages and click-to-call, and win the final decision with a great review profile. We tailor the mix to your business.",
      },
      {
        question: "How do you stop wasting budget on the wrong clicks?",
        answer:
          "We tightly theme campaigns, layer in location targeting, build out negative-keyword lists, and use call tracking. That keeps spend focused on ready-to-act customers in your service area instead of out-of-area browsers and irrelevant searches.",
      },
      {
        question: "How important are reviews for automotive businesses?",
        answer:
          "Critical. For a service customers are cautious about, a recent, positive review profile is often the deciding factor. We automate review requests after every job so your rating keeps growing and your map-pack ranking improves alongside it.",
      },
      {
        question: "Can you track which campaigns actually drive bookings?",
        answer:
          "Yes. We implement call tracking and conversion tracking tied to quote forms and bookings, so you can see exactly which campaigns and keywords produce real jobs — not just clicks — and we shift budget toward what converts.",
      },
      {
        question: "How quickly will leads start coming in?",
        answer:
          "Google Ads can produce calls and enquiries within 48–72 hours of launch. Local SEO and review growth strengthen over 2–4 months, steadily lowering your cost per lead as organic visibility builds.",
      },
    ],
    relatedServices: [
      { label: "PPC & Google Ads", href: "/services/ppc" },
      { label: "Local SEO Services", href: "/services/local-seo" },
      { label: "Web Design", href: "/services/web-design" },
      { label: "CRM Development", href: "/services/crm" },
    ],
  },

  hospitality: {
    slug: "hospitality",
    name: "Hospitality & Travel",
    icon: "🏨",
    color: "#2563EB",
    badge: "Hospitality & Travel Marketing",
    metaTitle: "Digital Marketing for Hospitality & Travel | More Direct Bookings",
    metaDescription:
      "Hospitality and travel marketing that grows direct bookings and cuts OTA commission — travel SEO, Google & Meta campaigns, direct-booking optimization, and email automation for hotels, resorts, and villas.",
    heroHeadline: "Digital Marketing for Hospitality That Grows Direct Bookings and Cuts OTA Commission",
    heroSubline:
      "Every booking through an OTA costs you commission and the guest relationship. We build the SEO, campaigns, and automation that drive travelers to book directly with you — and come back.",
    intro:
      "OTAs are great for discovery and brutal on margins. The properties that thrive build a direct channel — found in search, inspired on social, and converted on their own fast, trustworthy booking flow. We help you own the guest relationship instead of renting it from a platform.",
    challenges: [
      {
        title: "OTA commission eats margins",
        description:
          "Relying on online travel agencies means handing over 15–25% of every booking and losing the direct guest relationship and data that drive repeat stays.",
      },
      {
        title: "Seasonal, volatile demand",
        description:
          "Occupancy swings hard by season and event. Without agile campaigns, you leave rooms empty in shoulder season and underprice in peak.",
      },
      {
        title: "Weak direct-booking experience",
        description:
          "Slow sites, clunky booking engines, and thin storytelling push travelers back to the OTA they trust to check out smoothly.",
      },
    ],
    approach: [
      {
        title: "Travel & destination SEO",
        description:
          "Rank for destination, property-type, and experience searches so travelers discover you directly — not only inside an OTA listing.",
      },
      {
        title: "Inspire-and-capture campaigns",
        description:
          "Visual Meta and Google campaigns that inspire in the dreaming phase and retarget in the planning phase, driving traffic to your own booking flow.",
      },
      {
        title: "Direct-booking optimization",
        description:
          "A fast, beautiful site and a frictionless booking engine with best-rate messaging that gives travelers a reason to book with you, not the OTA.",
      },
      {
        title: "Guest lifecycle automation",
        description:
          "Pre-stay upsells, post-stay reviews, and win-back offers over email that lift direct repeat bookings and lifetime guest value.",
      },
    ],
    services: [
      { icon: "🔍", name: "Travel & Destination SEO", desc: "Rank for destination, property, and experience searches that drive direct discovery." },
      { icon: "🎯", name: "Google & Meta Campaigns", desc: "Inspire-and-retarget funnels that send travelers to your own booking flow." },
      { icon: "🛏️", name: "Direct-Booking Optimization", desc: "Fast site and frictionless booking engine with best-rate messaging." },
      { icon: "✉️", name: "Email Automation", desc: "Pre-stay upsells, review requests, and win-back offers that lift repeat stays." },
      { icon: "⭐", name: "Reputation Management", desc: "Review growth that builds trust and improves both ranking and conversion." },
    ],
    marketInsight:
      "Travelers research across many touchpoints before booking, and most still default to the OTA where checkout feels easy. Properties that invest in direct discovery and a frictionless booking experience reclaim margin and the guest relationship — turning one-time OTA guests into repeat direct bookers.",
    faqs: [
      {
        question: "How do you reduce our dependency on OTAs?",
        answer:
          "We build your direct channel: destination and property SEO so travelers discover you outside the OTA, inspire-and-retarget campaigns that drive traffic to your own site, and a frictionless booking engine with best-rate messaging that gives guests a reason to book direct.",
      },
      {
        question: "Can you handle seasonal demand swings?",
        answer:
          "Yes. We run agile campaigns that scale up for peak and event demand and shift to efficiency and SEO in shoulder seasons, plus email offers to fill gaps — so you protect occupancy and rate across the whole calendar.",
      },
      {
        question: "Do you work with hotels, resorts, and villa rentals?",
        answer:
          "All of them. From boutique villas to resorts, the strategy is the same at its core — own direct discovery, optimize the booking experience, and build guest lifecycle automation — tailored to your property type, location, and average booking value.",
      },
      {
        question: "Can you improve our direct booking conversion rate?",
        answer:
          "Yes. We optimize site speed, visual storytelling, and the booking engine flow, and add best-rate and trust messaging. Most properties lose direct bookings to friction, so smoothing that path is often the fastest way to grow direct revenue.",
      },
      {
        question: "How soon will direct bookings grow?",
        answer:
          "Campaigns and booking-flow improvements can lift direct bookings within the first 4–8 weeks. Destination SEO compounds over 3–6 months, steadily reducing your reliance on OTAs and the commission that comes with them.",
      },
    ],
    relatedServices: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "PPC & Google Ads", href: "/services/ppc" },
      { label: "Web Design", href: "/services/web-design" },
      { label: "Social Media Marketing", href: "/services/social-media" },
    ],
  },

  manufacturing: {
    slug: "manufacturing",
    name: "Manufacturing & B2B",
    icon: "🏭",
    color: "#4338CA",
    badge: "Manufacturing & B2B Marketing",
    metaTitle: "Digital Marketing for Manufacturing & B2B | Generate Leads at Scale",
    metaDescription:
      "B2B and manufacturing digital marketing that builds a real pipeline — technical SEO and content, LinkedIn advertising, lead generation, and a website that wins procurement teams.",
    heroHeadline: "Digital Marketing for Manufacturing & B2B That Builds a Real Pipeline",
    heroSubline:
      "B2B buyers research quietly and decide by committee. We put your capabilities in front of the right procurement and engineering teams with technical content, LinkedIn campaigns, and a website that earns trust and enquiries.",
    intro:
      "Manufacturing and B2B sales cycles are long, technical, and driven by committees who research extensively before they ever reach out. We build the authority and demand-generation system that gets you onto the shortlist — strong technical content, targeted LinkedIn reach, and a website that proves capability and captures enquiries.",
    challenges: [
      {
        title: "Long, committee-driven sales cycles",
        description:
          "Multiple stakeholders evaluate over months. Without content that answers each one's questions, deals stall and you never learn why.",
      },
      {
        title: "Outdated, low-trust websites",
        description:
          "Many manufacturers have brochure sites that fail to communicate capability or capture enquiries — losing credibility with technical buyers from the first click.",
      },
      {
        title: "Invisible in technical search",
        description:
          "If you don't rank for the specific products, specs, and applications buyers search, you're absent from the research that decides the shortlist.",
      },
    ],
    approach: [
      {
        title: "Technical SEO & content",
        description:
          "Product, spec, and application content that ranks for the precise terms procurement and engineering teams search during evaluation.",
      },
      {
        title: "LinkedIn demand generation",
        description:
          "Targeted campaigns and thought-leadership that reach decision-makers by role, industry, and company size — the channel where B2B buyers actually engage.",
      },
      {
        title: "Conversion-focused website",
        description:
          "A credible, capability-led website with clear specs, certifications, case studies, and easy RFQ capture that turns researchers into enquiries.",
      },
      {
        title: "Lead capture & nurture",
        description:
          "Gated resources, RFQ flows, and email nurture that keep you front-of-mind through a long, multi-stakeholder buying process.",
      },
    ],
    services: [
      { icon: "🔍", name: "B2B & Technical SEO", desc: "Rank for product, spec, and application searches buyers use to build shortlists." },
      { icon: "💼", name: "LinkedIn Advertising", desc: "Reach procurement and engineering decision-makers by role and industry." },
      { icon: "✍️", name: "Content Strategy", desc: "Technical content and thought leadership that proves capability and builds trust." },
      { icon: "🌐", name: "Website Development", desc: "Capability-led B2B sites with specs, certifications, and RFQ capture." },
      { icon: "🧲", name: "Lead Generation & Nurture", desc: "Gated resources and email nurture for long, committee-driven cycles." },
    ],
    marketInsight:
      "B2B and manufacturing buyers complete most of their research before contacting a vendor, and decisions are made by committees comparing specs, proof, and credibility. The manufacturers that win are the ones present and trusted throughout that quiet research phase — with content and a website that get them onto the shortlist before a sales conversation even begins.",
    faqs: [
      {
        question: "How do you generate B2B leads for manufacturers?",
        answer:
          "We combine technical SEO that ranks for product and application searches, LinkedIn campaigns that reach decision-makers by role and industry, and a capability-led website with RFQ capture. Together these get you onto the shortlist during the long research phase and turn researchers into qualified enquiries.",
      },
      {
        question: "B2B sales cycles are long — does digital marketing really work?",
        answer:
          "Yes, precisely because cycles are long. Buyers research for months before reaching out, so being visible and credible throughout that phase is what gets you shortlisted. We use content, retargeting, and nurture to stay front-of-mind across the whole committee-driven decision.",
      },
      {
        question: "Do we need a new website first?",
        answer:
          "Not always, but for many manufacturers the website is the biggest gap. If yours doesn't clearly communicate capability, specs, and proof, or capture enquiries, we will prioritize fixing it — because it's where trust is won or lost with technical buyers.",
      },
      {
        question: "Is LinkedIn worth it for manufacturing and B2B?",
        answer:
          "For most B2B and manufacturing businesses, yes. LinkedIn lets us target by job role, industry, and company size, reaching procurement and engineering decision-makers directly — which is far more efficient than broad channels for high-value, considered purchases.",
      },
      {
        question: "How soon will we see pipeline growth?",
        answer:
          "LinkedIn campaigns and lead capture can produce enquiries within weeks, while technical SEO and content compound over 4–6 months. Because B2B deals are large and long, the pipeline built early keeps maturing into revenue well after the work begins.",
      },
    ],
    relatedServices: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "Content Marketing", href: "/services/content-marketing" },
      { label: "Web Design", href: "/services/web-design" },
      { label: "Social Media Marketing", href: "/services/social-media" },
    ],
  },
};

export function getIndustryData(slug: string): IndustryData | undefined {
  return industryData[slug];
}

export function getAllIndustrySlugs(): string[] {
  return Object.keys(industryData);
}

export function getAllIndustries(): IndustryData[] {
  return Object.values(industryData);
}

/**
 * Country pages for markets we serve remotely from Delhi (/uk/, /australia/).
 *
 * These deliberately do NOT chase local-intent terms like "seo sydney": we have
 * no office there, those results belong to local agencies, and Search Console
 * showed our retired city pages sitting at position ~95 for exactly those
 * searches. They target the decision a business actually makes — whether to
 * work with an agency in India, and how to do it safely.
 *
 * Nothing here may claim an office, a client or a credential we don't have.
 */

export interface MarketData {
  slug: string;
  /** Used mid-sentence, e.g. "businesses in the UK". */
  name: string;
  country: string;
  countryCode: string;
  locale: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  ogImage: string;
  heroHeadline: string;
  heroSubline: string;
  /** Said plainly, above the fold: where we are and what that means. */
  plainFacts: string[];
  services: { icon: string; name: string; desc: string }[];
  whyUs: { title: string; description: string }[];
  hours: { title: string; lines: string[] };
  /** Objections a buyer abroad actually has. Answered without spin. */
  concerns: { question: string; answer: string }[];
  howWeWork: { step: string; title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  relatedLinks: { label: string; href: string }[];
}

const SHARED_SERVICES = (place: string) => [
  { icon: "🔍", name: "SEO", desc: `Technical fixes, service and location pages, and content aimed at the searches your ${place} customers actually use.` },
  { icon: "📣", name: "Google Ads", desc: "Search and Performance Max campaigns with conversion tracking, call tracking and regular search-term reviews." },
  { icon: "🌐", name: "Websites and landing pages", desc: "WordPress, Shopify and custom builds, designed to load fast and turn visitors into enquiries." },
  { icon: "🛒", name: "E-commerce", desc: "Shopify and WooCommerce stores: product pages, feeds, and campaigns that account for margin, not just revenue." },
  { icon: "📊", name: "Tracking and reporting", desc: "Analytics, conversion tracking and lead attribution set up so you can see which channel pays for itself." },
  { icon: "🤖", name: "AI automation", desc: "Lead qualification, follow-up and reporting workflows that run without adding headcount." },
];

export const MARKETS: Record<string, MarketData> = {
  uk: {
    slug: "uk",
    name: "the UK",
    country: "United Kingdom",
    countryCode: "GB",
    locale: "en-GB",
    metaTitle: "Digital Marketing Agency for UK Businesses (Based in India)",
    metaDescription:
      "A Delhi-based SEO, Google Ads and web team working with UK businesses remotely. Honest about what offshore does and doesn't solve, how the hours overlap, UK GDPR and who owns your accounts.",
    keywords: "digital marketing agency for uk businesses, outsource seo to india, indian seo agency uk, offshore digital marketing uk, white label seo india uk",
    ogImage: "market-uk",
    heroHeadline: "Digital Marketing for UK Businesses, From a Team in India",
    heroSubline:
      "SEO, Google Ads, websites and tracking for UK companies that want senior attention without a London agency's retainer. We work remotely from Delhi, and we're straight about what that means.",
    plainFacts: [
      "We're based in East Delhi, India. We have no UK office and don't pretend to: everything runs remotely, the way most agency work already does.",
      "Our working day overlaps your morning and early afternoon, so you get same-day answers rather than overnight ones.",
      "Our prices are published in Indian rupees on our pricing page. We'll confirm the invoicing currency and payment method with you before anything is signed.",
    ],
    services: SHARED_SERVICES("UK"),
    whyUs: [
      {
        title: "Senior time, not junior time",
        description:
          "Cost is why most UK businesses look abroad in the first place, and we won't pretend otherwise: the same monthly budget buys more experienced attention from Delhi than it does in London. What you give up is a supplier in your own time zone, which is the trade to weigh.",
      },
      {
        title: "One team for search, ads and the website",
        description:
          "Most problems we find aren't campaign problems. They're a slow page, a broken form, or tracking that never recorded the lead. We fix the site and the campaigns together instead of sending you to another supplier.",
      },
      {
        title: "You keep your accounts",
        description:
          "Your Google Ads, Analytics, Search Console, domain and hosting stay in your name, with us added as a user. If we part ways, nothing has to be rebuilt and you take your history with you.",
      },
      {
        title: "Written in English, for British readers",
        description:
          "Pages and ads are written in British English and reviewed for the way your customers phrase things, not translated from a template.",
      },
    ],
    hours: {
      title: "How the hours actually work",
      lines: [
        "India is on IST (UTC+5:30) all year — we don't change clocks.",
        "In British Summer Time we're 4½ hours ahead of you; in winter, 5½ hours.",
        "That puts your 9am–1:30pm inside our normal working day, most of the year. Calls are usually easiest in your morning.",
        "Anything you send in your afternoon is normally answered by the time you start the next day.",
        "For anything urgent, there's WhatsApp and email — not a ticket queue.",
      ],
    },
    concerns: [
      {
        question: "What about UK GDPR?",
        answer:
          "Personal data you share stays covered by UK GDPR, and India is not on the UK's list of countries with adequacy. In practice that means a written agreement and appropriate safeguards, such as the UK's International Data Transfer Agreement or the addendum to the EU clauses. We'll sign a data processing agreement if your policy requires one, and we prefer to be added as a user to your tools rather than receive exports of customer data. This is what we do in practice, not legal advice — check it against your own DPO or solicitor.",
      },
      {
        question: "How do we know the work is real?",
        answer:
          "We haven't published UK case studies, and we won't borrow someone else's. What we can show you are live client sites you can open yourself, the accounts we'd be working in, and references you can speak to. Start with a small, scoped piece of work before a retainer if you'd rather see the work than read about it.",
      },
      {
        question: "Who actually does the work?",
        answer:
          "Our own team in Delhi. We don't resell your project to another agency, and you'll know who is on your account and can talk to them directly.",
      },
      {
        question: "What if the time difference becomes a problem?",
        answer:
          "It usually shows up as slow approvals rather than slow work. We keep a standing weekly call in your morning, send written updates you can read before your day starts, and make decisions asynchronously where we can, so work doesn't wait a day for a yes.",
      },
      {
        question: "What about VAT and invoicing?",
        answer:
          "We invoice from India. How VAT applies to services bought from outside the UK depends on your registration and the reverse-charge rules, so confirm the treatment with your accountant before you sign. We'll put the currency, payment method and schedule in the agreement.",
      },
    ],
    howWeWork: [
      { step: "01", title: "A call in your morning", description: "Thirty minutes on what you sell, who buys it, and what you've already tried. No pitch deck." },
      { step: "02", title: "We look before we quote", description: "We check your site, tracking, Search Console and ads if you have them, and tell you what we'd do first and what we'd leave alone." },
      { step: "03", title: "A scoped start", description: "A fixed first piece of work with a clear deliverable, so you can judge us on output rather than promises." },
      { step: "04", title: "Monthly, with the numbers", description: "Reporting that shows leads and where they came from, not a screenshot of rankings." },
    ],
    faqs: [
      {
        question: "Do you have an office in the UK?",
        answer:
          "No. We're in East Delhi, India, and work with UK clients remotely. If a supplier tells you they have a London office when the work happens elsewhere, ask who sits in it.",
      },
      {
        question: "How much does it cost?",
        answer:
          "Our plans start at ₹25,000/month, with Growth at ₹55,000 and Scale at ₹1,20,000, and lower rates when billed annually. Websites are quoted per project. Ad spend goes to Google or Meta separately. See the pricing page for what each plan includes.",
      },
      {
        question: "Can you work with our existing developer or in-house marketer?",
        answer:
          "Yes, and it often works well: we handle search, ads and tracking while your team owns the product and the brand. We'll agree who changes what so two people aren't editing the same thing.",
      },
      {
        question: "Will my site be written in British English?",
        answer:
          "Yes. Spelling, currency, dates and phrasing follow UK conventions, and we'll use your own terminology where you have it.",
      },
      {
        question: "What happens if we want to stop?",
        answer:
          "Monthly plans are month to month, with no lock-in. Your accounts, site and data are already in your name, so stopping is an email rather than an extraction project.",
      },
    ],
    relatedLinks: [
      { label: "How to outsource digital marketing to India", href: "/guides/outsource-digital-marketing-to-india/" },
      { label: "Check your site with the free website audit", href: "/free-website-audit/" },
      { label: "See whether the budget pays for itself", href: "/tools/marketing-roi-calculator/" },
      { label: "Our pricing", href: "/pricing/" },
    ],
  },

  australia: {
    slug: "australia",
    name: "Australia",
    country: "Australia",
    countryCode: "AU",
    locale: "en-AU",
    metaTitle: "Digital Marketing Agency for Australian Businesses (Based in India)",
    metaDescription:
      "A Delhi-based SEO, Google Ads and web team working with Australian businesses remotely. Clear on the hours across AEST, AEDT and AWST, the Privacy Act, account ownership and what offshore does and doesn't fix.",
    keywords: "digital marketing agency for australian businesses, outsource seo to india, offshore digital marketing australia, indian seo agency australia, shopify developer india australia",
    ogImage: "market-australia",
    heroHeadline: "Digital Marketing for Australian Businesses, From a Team in India",
    heroSubline:
      "SEO, Google Ads, Shopify and tracking for Australian companies that want experienced people on the account without an Australian agency's rates. We work remotely from Delhi, and we're clear about what that means.",
    plainFacts: [
      "We're based in East Delhi, India. There's no Australian office, and we won't pretend otherwise.",
      "Your afternoon is our morning, so there's a real window every day when both teams are at their desks.",
      "Our prices are published in Indian rupees on our pricing page. We'll confirm the invoicing currency and payment method with you before anything is signed.",
    ],
    services: SHARED_SERVICES("Australian"),
    whyUs: [
      {
        title: "Budget that buys attention",
        description:
          "Cost is why most Australian businesses consider an offshore team, and we won't pretend otherwise: the same monthly budget buys more experienced attention from Delhi. What you give up is a supplier in your own time zone, which is the trade to weigh.",
      },
      {
        title: "Strong on Shopify and e-commerce",
        description:
          "A large share of our work is Shopify and WooCommerce stores: product pages, feeds, speed and campaigns judged on margin rather than revenue. Our portfolio has live stores you can open and inspect.",
      },
      {
        title: "You keep your accounts",
        description:
          "Google Ads, Analytics, Search Console, your domain and hosting stay in your name with us added as users. Nothing has to be rebuilt if we part ways.",
      },
      {
        title: "Local-sounding copy, checked",
        description:
          "Pages and ads use Australian spelling and the terms your customers use, including state and suburb naming where it matters.",
      },
    ],
    hours: {
      title: "How the hours actually work",
      lines: [
        "India is on IST (UTC+5:30) all year and doesn't observe daylight saving.",
        "Sydney, Melbourne and Brisbane are 4½ hours ahead of us on AEST; during daylight saving in the south-east, 5½.",
        "So your 2pm–5pm is roughly our 8:30am–11:30am — an ordinary working morning here, and the easiest slot for calls.",
        "Perth is the simplest: AWST is only 2½ hours ahead of us, which gives most of the day in common.",
        "Work done during our day lands before you start yours, so changes are usually waiting for you in the morning.",
      ],
    },
    concerns: [
      {
        question: "What about the Privacy Act?",
        answer:
          "If the Privacy Act 1988 applies to you, Australian Privacy Principle 8 makes you responsible for what an overseas provider does with personal information, so you need reasonable steps and usually a written agreement. In practice we ask to be added as users to your own tools rather than taking exports of customer data, and we'll sign an agreement covering how data is handled. That is our practice, not legal advice — check it against your own adviser.",
      },
      {
        question: "How do we know the work is real?",
        answer:
          "We haven't published Australian case studies, and we won't borrow someone else's. We'll show you live client sites you can open, walk you through the accounts we'd work in, and put you in touch with references. A small scoped project first is a fair way to test us.",
      },
      {
        question: "Who actually does the work?",
        answer:
          "Our own team in Delhi. Your project isn't resold to another agency, and you'll deal with the people doing the work.",
      },
      {
        question: "Is the time difference a problem in practice?",
        answer:
          "Less than people expect. There's a daily overlap in your afternoon, we send written updates that land before your morning, and we keep decisions asynchronous where possible so nothing waits a day for approval.",
      },
      {
        question: "What about GST and invoicing?",
        answer:
          "We invoice from India. How GST applies to services bought from overseas depends on your registration and the reverse-charge rules, so confirm it with your accountant. Currency, payment method and schedule go in the agreement before you sign.",
      },
    ],
    howWeWork: [
      { step: "01", title: "A call in your afternoon", description: "Thirty minutes on what you sell, who buys it and what you've already tried. No pitch deck." },
      { step: "02", title: "We look before we quote", description: "We review your site, tracking, Search Console and any ad accounts, then tell you what we'd do first and what we'd leave alone." },
      { step: "03", title: "A scoped start", description: "A fixed first piece of work with a clear deliverable, so you can judge the output before committing to a retainer." },
      { step: "04", title: "Monthly, with the numbers", description: "Reporting on leads and their sources, not a screenshot of rankings." },
    ],
    faqs: [
      {
        question: "Do you have an office in Australia?",
        answer:
          "No. We're in East Delhi, India, and work with Australian clients remotely. If an agency claims a Sydney or Melbourne address, it's worth asking who actually sits there and who does the work.",
      },
      {
        question: "How much does it cost?",
        answer:
          "Plans start at ₹25,000/month, with Growth at ₹55,000 and Scale at ₹1,20,000, and lower rates when billed annually. Websites and stores are quoted per project, and ad spend is paid to Google or Meta separately. The pricing page lists what each plan includes.",
      },
      {
        question: "Can you rank us for local searches in our city?",
        answer:
          "For local searches, what decides the result is your Google Business Profile, reviews, listings and pages about the areas you serve — not where your agency sits. We set those up and run them for you. Start with our free local SEO audit to see where you stand.",
      },
      {
        question: "Do you work with Shopify stores?",
        answer:
          "Yes, it's one of the things we do most: store builds, theme work, speed, product feeds and campaigns. Several live stores in our portfolio are ones we built.",
      },
      {
        question: "What happens if we want to stop?",
        answer:
          "Monthly plans run month to month with no lock-in, and your accounts and site are already in your name, so there's nothing to hand back.",
      },
    ],
    relatedLinks: [
      { label: "How to outsource digital marketing to India", href: "/guides/outsource-digital-marketing-to-india/" },
      { label: "Free local SEO audit scorecard", href: "/free-local-seo-audit/" },
      { label: "Shopify development services", href: "/services/shopify/" },
      { label: "Our pricing", href: "/pricing/" },
    ],
  },

  uae: {
    slug: "uae",
    name: "the UAE",
    country: "United Arab Emirates",
    countryCode: "AE",
    locale: "en-AE",
    metaTitle: "Digital Marketing Agency for UAE Businesses (Based in India)",
    metaDescription:
      "A Delhi-based SEO, Google Ads and web team working with businesses in Dubai, Abu Dhabi and across the UAE. Ninety minutes apart, clear on Arabic content, the PDPL, VAT and who owns your accounts.",
    keywords: "digital marketing agency for uae businesses, outsource seo to india from dubai, seo agency dubai from india, offshore digital marketing uae, indian marketing agency dubai",
    ogImage: "market-uae",
    heroHeadline: "Digital Marketing for UAE Businesses, From a Team in India",
    heroSubline:
      "SEO, Google Ads, websites and tracking for companies in Dubai, Abu Dhabi and the wider UAE. We're ninety minutes behind you, work the same weekdays, and are clear about what we do and don't do in Arabic.",
    plainFacts: [
      "We're based in East Delhi, India. There's no Dubai office, and we won't claim one.",
      "India is only 1½ hours ahead of UAE time, so almost the whole working day overlaps — the closest of any market we serve.",
      "Our prices are published in Indian rupees on our pricing page. We'll confirm the invoicing currency and payment method before anything is signed.",
    ],
    services: [
      { icon: "🔍", name: "SEO", desc: "Technical fixes, service pages and content for the searches your customers in the UAE actually use, in English." },
      { icon: "📣", name: "Google Ads", desc: "Search and Performance Max campaigns with conversion and call tracking, and weekly search-term reviews — which matter more where clicks are expensive." },
      { icon: "🏙️", name: "Real estate marketing", desc: "Project sites, launch landing pages and lead tracking. Property is a large part of our work in India, and the playbook carries over." },
      { icon: "🌐", name: "Websites and landing pages", desc: "WordPress, Shopify and custom builds that load fast on mobile and make enquiring easy." },
      { icon: "📍", name: "Local visibility", desc: "Google Business Profile, reviews and listings for clinics, salons, studios and showrooms." },
      { icon: "📊", name: "Tracking and reporting", desc: "Analytics, conversion tracking and lead attribution, so you can see which channel pays for itself." },
    ],
    whyUs: [
      {
        title: "Almost a shared working day",
        description:
          "At 1½ hours apart, this is the easiest market we work with. You can call us in your morning and get an answer the same morning, which removes the usual complaint about offshore teams.",
      },
      {
        title: "Expensive clicks reward attention",
        description:
          "Paid search in the UAE is competitive, and wasted spend adds up quickly. Regular search-term reviews, negative keywords and proper conversion tracking are ordinary work — but they're the difference between a campaign that pays and one that doesn't.",
      },
      {
        title: "Real estate is familiar ground",
        description:
          "A large share of our portfolio is property: developer and project websites, launch campaigns and lead handling for high-value enquiries. Those are live sites you can open and check.",
      },
      {
        title: "You keep your accounts",
        description:
          "Google Ads, Analytics, Search Console, your domain and hosting stay in your name, with us added as users. Nothing has to be rebuilt if we part ways.",
      },
    ],
    hours: {
      title: "How the hours actually work",
      lines: [
        "India is on IST (UTC+5:30); the UAE is on GST (UTC+4). We're 1½ hours ahead of you, all year.",
        "Your 9am is our 10:30am, so a normal working day here covers a normal working day there.",
        "Both countries work Monday to Friday. If your business runs Sunday to Thursday, say so and we'll cover the Sunday.",
        "Calls can be any time in your working day rather than squeezed into one window.",
      ],
    },
    concerns: [
      {
        question: "Do you write in Arabic?",
        answer:
          "Our team works in English. If you need Arabic pages or ads, we won't machine-translate them and call it done: we'd bring in a native Arabic writer, tell you the cost before we start, and have a native speaker review anything published. Plenty of UAE businesses sell mainly in English, so it's worth deciding deliberately rather than by default.",
      },
      {
        question: "What about the UAE's data protection law?",
        answer:
          "The federal PDPL (Federal Decree-Law No. 45 of 2021) covers personal data for most businesses, and the DIFC and ADGM have their own data protection laws with their own rules on transfers abroad. In practice we ask to be added as users to your own tools rather than taking exports of customer data, and we'll sign an agreement covering how data is handled. That's our practice, not legal advice — check it against your own adviser, especially if you're in a free zone.",
      },
      {
        question: "How do we know the work is real?",
        answer:
          "We haven't published UAE case studies, and we won't borrow anyone else's. We'll show you live client sites you can open, walk you through the accounts we'd be working in, and put you in touch with references. A small scoped project is a fair way to test us before a retainer.",
      },
      {
        question: "What about VAT and invoicing?",
        answer:
          "We invoice from India. UAE VAT on services bought from outside the country generally falls under the reverse-charge rules if you're registered, so confirm the treatment with your accountant. Currency, payment method and schedule go into the agreement before you sign.",
      },
      {
        question: "Can you work with our in-house team or another agency?",
        answer:
          "Yes. We often handle search, ads and tracking while an in-house team owns brand and content, or work behind another agency. We'll agree in writing who changes what, so two people aren't editing the same thing.",
      },
    ],
    howWeWork: [
      { step: "01", title: "A call in your working day", description: "Thirty minutes on what you sell, who buys it and what you've already tried. No pitch deck." },
      { step: "02", title: "We look before we quote", description: "We review your site, tracking, Search Console and ad accounts, then say what we'd do first and what we'd leave alone." },
      { step: "03", title: "A scoped start", description: "A fixed first piece of work with a clear deliverable, so you judge the output before committing to a retainer." },
      { step: "04", title: "Monthly, with the numbers", description: "Reporting on leads and their sources, and on wasted spend removed, not a screenshot of rankings." },
    ],
    faqs: [
      {
        question: "Do you have an office in Dubai?",
        answer:
          "No. We're in East Delhi, India, and work with UAE clients remotely. If an agency advertises a Dubai address, it's worth asking who sits there and who does the actual work.",
      },
      {
        question: "How much does it cost?",
        answer:
          "Plans start at ₹25,000/month, with Growth at ₹55,000 and Scale at ₹1,20,000, and lower monthly rates when billed annually. Websites are quoted per project, and ad spend is paid to Google or Meta separately. The pricing page lists what each plan includes.",
      },
      {
        question: "Can you get us ranking in Dubai for local searches?",
        answer:
          "Local results depend on your Google Business Profile, reviews, listings and pages about the areas you serve, not on where your agency sits. We set those up and run them. Our free local SEO audit will show you where you stand today.",
      },
      {
        question: "Do you work with real estate developers and brokers?",
        answer:
          "Yes. Property is one of our biggest categories in India: project websites, launch pages, lead forms and follow-up. The live sites are in our portfolio.",
      },
      {
        question: "What happens if we want to stop?",
        answer:
          "Monthly plans run month to month with no lock-in, and your accounts and site are already in your name, so there's nothing to hand back.",
      },
    ],
    relatedLinks: [
      { label: "How to outsource digital marketing to India", href: "/guides/outsource-digital-marketing-to-india/" },
      { label: "Digital marketing for real estate", href: "/industries/real-estate/" },
      { label: "Free local SEO audit scorecard", href: "/free-local-seo-audit/" },
      { label: "Our pricing", href: "/pricing/" },
    ],
  },
};

export const MARKET_SLUGS = Object.keys(MARKETS);

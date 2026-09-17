import type { AuditSection, Band } from "@/lib/audit-scorecard";

/**
 * Local SEO self-audit (/free-local-seo-audit/). Checks a business owner can
 * answer from their Google Business Profile, website and listings without
 * any tool.
 */
export const LOCAL_SEO_SECTIONS: AuditSection[] = [
  {
    title: "Google Business Profile",
    checks: [
      {
        id: "gbp-verified",
        weight: 3,
        question: "Is your Google Business Profile claimed and verified?",
        why: "An unverified profile can't be fully managed, often shows outdated details and is easy for someone else to edit.",
        fix: "Search for your business on Google Maps, choose \"Own this business?\" or add it at business.google.com, and complete Google's verification.",
      },
      {
        id: "gbp-category",
        weight: 3,
        question: "Is your primary category the most specific one for your main service?",
        why: "The primary category is one of the strongest signals for which local searches you appear in.",
        fix: "Choose the most specific category that describes your main service (for example \"Dental clinic\" rather than \"Clinic\"), then add secondary categories for other services.",
      },
      {
        id: "gbp-complete",
        weight: 2,
        question: "Are your services, opening hours (including holiday hours), service area and description complete?",
        why: "Incomplete profiles lose customers who check hours or services before calling, and give Google less to match against searches.",
        fix: "Fill in every section of the profile, list your services with short descriptions, and update special hours before holidays.",
      },
      {
        id: "gbp-fresh",
        weight: 1,
        question: "Have you added new photos or updates to your profile in the last 30 days?",
        why: "Recent photos and updates show customers the business is active and give them a reason to choose you.",
        fix: "Add real photos of your premises, team and work every month, and post offers, events or updates when you have them.",
      },
    ],
  },
  {
    title: "Reviews",
    checks: [
      {
        id: "reviews-recent",
        weight: 3,
        question: "Have you received new Google reviews in the last 30 days?",
        why: "Customers compare how many reviews you have and how recent they are. A profile with no recent reviews looks less active than competitors.",
        fix: "Ask every happy customer for a review, using the review link from your Business Profile, by WhatsApp or on a card at the counter.",
      },
      {
        id: "reviews-replies",
        weight: 2,
        question: "Do you reply to every review, including negative ones?",
        why: "Replies show future customers how you treat people, and a calm, helpful reply to a complaint can matter more than the complaint itself.",
        fix: "Reply within a few days: thank positive reviewers by name, and answer complaints politely with a way to resolve the issue offline.",
      },
      {
        id: "reviews-routine",
        weight: 2,
        question: "Do you have a routine for asking customers for reviews, without offering discounts or gifts in return?",
        why: "Reviews come from asking consistently. Offering incentives for reviews breaks Google's policies and can get reviews removed.",
        fix: "Make the request part of every visit or job: a short WhatsApp message with your review link after the service, and a reminder a few days later.",
      },
    ],
  },
  {
    title: "Listings and consistency",
    checks: [
      {
        id: "nap-consistent",
        weight: 3,
        question: "Are your business name, address and phone number identical on your website, Google, Justdial, Facebook and other listings?",
        why: "Conflicting addresses or numbers confuse customers and weaken the signals search engines use to trust your location.",
        fix: "Pick one exact format for your name, address and phone number, and update every listing and your website footer to match.",
      },
      {
        id: "directories",
        weight: 1,
        question: "Are you listed on the main directories for your city and industry?",
        why: "Accurate listings on trusted directories help customers find you and reinforce your business details.",
        fix: "Claim and complete your listings on the directories customers in your industry actually use, such as Justdial, Sulekha, Practo or Zomato, with matching details.",
      },
    ],
  },
  {
    title: "Website",
    checks: [
      {
        id: "service-pages",
        weight: 3,
        question: "Does your website have a page for each main service (and each area you serve, if you serve several)?",
        why: "A single home page can't rank for every service and area. Dedicated pages give searchers and Google a clear match.",
        fix: "Create a page for each main service, and for businesses serving several areas, pages for key areas with genuinely local details.",
      },
      {
        id: "contact-details",
        weight: 2,
        question: "Does your website clearly show your address or service area, phone number and a map or directions?",
        why: "Local customers want to know you're nearby and how to reach you before they call.",
        fix: "Add your address or service area, phone number and a map or directions link to the contact page and footer.",
      },
      {
        id: "mobile",
        weight: 2,
        question: "Does your site load quickly on a phone and have tap-to-call and WhatsApp buttons?",
        why: "Most local searches happen on phones. A slow page or a number people can't tap loses customers who were ready to call.",
        fix: "Test the site on your phone and with PageSpeed Insights, compress large images, and add visible tap-to-call and WhatsApp buttons.",
      },
      {
        id: "schema",
        weight: 1,
        question: "Does your website use LocalBusiness structured data with the same details as your Google profile?",
        why: "Structured data helps search engines read your business name, address, phone and hours reliably.",
        fix: "Add LocalBusiness (or a more specific type) structured data with your exact name, address, phone and hours, and test it with Google's Rich Results Test.",
      },
    ],
  },
  {
    title: "Tracking",
    checks: [
      {
        id: "gbp-performance",
        weight: 3,
        question: "Do you check how many calls, direction requests and website clicks your Business Profile gets each month?",
        why: "The profile's performance report shows whether local visibility is turning into real actions.",
        fix: "Open your Business Profile, go to Performance, and note calls, direction requests and website clicks each month to spot changes.",
      },
      {
        id: "enquiry-tracking",
        weight: 2,
        question: "Are calls and enquiries from your website tracked, with the source of each one recorded?",
        why: "Without tracking you can't tell whether customers came from Google, ads, social media or word of mouth.",
        fix: "Track form submissions, tap-to-call and WhatsApp clicks in Google Analytics, and ask new customers how they found you.",
      },
      {
        id: "search-terms",
        weight: 1,
        question: "Do you know which searches people use to find your business on Google?",
        why: "The searches customers use show which services and areas to strengthen on your profile and website.",
        fix: "Check the searches listed in your Business Profile's Performance report, and the Queries report in Google Search Console for your website.",
      },
    ],
  },
];

export const LOCAL_SEO_BANDS: Record<Band, { title: string; text: string }> = {
  attention: {
    title: "Needs attention",
    text: "Several local basics are missing or unknown. A verified, complete profile and consistent listings come before anything else.",
  },
  gains: {
    title: "Solid base, clear gains",
    text: "The foundations are partly there. The fixes below are where local customers are most likely slipping away.",
  },
  solid: {
    title: "Well set up",
    text: "The basics look covered. Growth from here comes from steady reviews, fresh profile activity and pages for more services or areas.",
  },
};

export const BUSINESS_TYPES = [
  "Clinic or healthcare",
  "Salon or spa",
  "Restaurant or café",
  "Coaching or education",
  "Home or repair services",
  "Retail store",
  "Other local business",
] as const;

export const LOCATION_COUNTS = ["1 location", "2–5 locations", "6+ locations"] as const;

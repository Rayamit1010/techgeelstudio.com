export interface WebsiteShowcase {
  id: number;
  name: string;
  url: string;
  description: string;
  category: string;
  tags: string[];
  color: string;
  technology: string;
  businessCategory: string;
}

/* ── Real client website showcase ── */
export const portfolioWebsites: WebsiteShowcase[] = [
  // ── Real Estate ──
  { id: 1,  name: "Ganga Developers",       url: "https://gangadevelopers.in",          description: "Premium real estate developer in Gurugram — luxury residential projects.", category: "Web Design",      tags: ["Real Estate", "Gurugram"],       color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 2,  name: "ROF Developers",         url: "https://rofdevelopers.in",            description: "Leading Gurgaon developer — affordable luxury homes and commercial spaces.", category: "Web Design",      tags: ["Real Estate", "Builder"],        color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 3,  name: "ROF Gurugram",           url: "https://rofgurugram.in",              description: "ROF Group Gurugram projects — modern living spaces and smart townships.", category: "SEO",              tags: ["Real Estate", "SEO"],            color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 4,  name: "Smartworld India",       url: "https://smartworldindia.com",         description: "Smartworld Developers — next-gen residential and commercial properties.", category: "Web Design",      tags: ["Real Estate", "Premium"],        color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 6,  name: "M3M Antalya Hills",      url: "https://m3mantalyahills.in",          description: "M3M Antalya Hills Gurugram — Turkish-inspired luxury villas and apartments.", category: "Web Design",      tags: ["Real Estate", "Luxury"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 7,  name: "M3M New Launch",         url: "https://m3mnewlaunch.co.in",          description: "M3M Group new project launches — latest residential and commercial offerings.", category: "SEO",              tags: ["Real Estate", "Launch"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Real Estate" },

  // ── E-Commerce (Shopify) ──
  { id: 9,  name: "Opulent Echoes",         url: "https://opulentechoes.com",           description: "Luxury lifestyle e-commerce — curated fashion, accessories and home decor.", category: "Shopify",         tags: ["Fashion", "Lifestyle"],          color: "#2563EB", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 10, name: "Monk & Mei",              url: "https://monkandmei.com",              description: "Women's luxury ethnic wear — 48-hour worldwide delivery, wedding & occasion wear.", category: "Shopify",         tags: ["Fashion", "Luxury"],             color: "#4338CA", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 11, name: "Fine Silver Jewels",     url: "https://finesilverjewels.com",        description: "925 certified silver jewellery boutique — bridal, festive & everyday pieces from Jaipur.", category: "Shopify",         tags: ["Jewelry", "Silver"],             color: "#2563EB", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 12, name: "Label Iris",             url: "https://labeliris.com",               description: "Made-to-order luxury prêt wear — contemporary co-ords, dresses & pant suits for women.", category: "Shopify",         tags: ["Fashion", "Designer"],           color: "#7C3AED", technology: "Shopify",     businessCategory: "E-Commerce" },

  // ── Automotive ──
  { id: 13, name: "AutoNexus",              url: "https://autonexus.in",                description: "Premium car detailing, PPF & ceramic coating studio in Gurgaon — serving luxury cars.", category: "Web Design",      tags: ["Automotive", "Detailing"],       color: "#2563EB", technology: "WordPress",   businessCategory: "Automotive" },
  { id: 14, name: "Detailing Bull",         url: "https://detailingbull.com",           description: "Professional car detailing services — ceramic coating, PPF and interior care.", category: "Web Design",      tags: ["Automotive", "Services"],        color: "#2563EB", technology: "WordPress",   businessCategory: "Automotive" },

  // ── Hospitality ──
  { id: 22, name: "Let's Blujam",           url: "https://letsblujam.com",              description: "Curated luxury holiday villa rentals in Goa — private pools, Airbnb-listed, ₹5K–15K/night.", category: "Web Design",      tags: ["Hospitality", "Goa", "Villas"],  color: "#7C3AED", technology: "WordPress",   businessCategory: "Hospitality" },

  // ── Healthcare ──

  // ── Technology ──
  { id: 15, name: "ShiftKey Labs",          url: "https://shiftkeylabs.ca",             description: "Canadian tech innovation lab — software development and digital solutions.", category: "Web Design",      tags: ["IT Services", "Canada"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Technology" },
  { id: 16, name: "SkillzRevo",             url: "https://skillzrevo.com",              description: "Ed-tech platform revolutionizing skill development with interactive learning.", category: "App Development", tags: ["Ed-Tech", "Platform"],           color: "#7C3AED", technology: "React",       businessCategory: "Education" },

  // ── Education ──
  { id: 17, name: "Verma Driving School",   url: "https://vermadrivingschool.com.au",   description: "Australian driving school — professional driving lessons and license preparation.", category: "Web Design",      tags: ["Driving", "Australia"],          color: "#2563EB", technology: "WordPress",   businessCategory: "Education" },
  { id: 18, name: "Craze Neurons",          url: "https://crazeneurons.com",            description: "Creative education platform — engaging learning experiences for curious minds.", category: "Web Design",      tags: ["Education", "Creative"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Education" },

  // ── Finance ──
  { id: 19, name: "Fin-Trench",             url: "https://fin-trench.com",              description: "Financial services and consulting — smart investment strategies and planning.", category: "Web Design",      tags: ["Finance", "Consulting"],         color: "#2563EB", technology: "WordPress",   businessCategory: "Finance" },
  { id: 20, name: "LedgerPrime",            url: "https://ledgerprime.in",              description: "Professional accounting and bookkeeping services for businesses.", category: "Web Design",      tags: ["Accounting", "Bookkeeping"],     color: "#2563EB", technology: "HTML/CSS",    businessCategory: "Finance" },
  { id: 21, name: "Dollars Accounting",     url: "https://dollarsaccounting.com",       description: "Expert accounting solutions — tax filing, auditing and financial management.", category: "Web Design",      tags: ["Accounting", "Tax"],             color: "#2563EB", technology: "HTML/CSS",    businessCategory: "Finance" },
];


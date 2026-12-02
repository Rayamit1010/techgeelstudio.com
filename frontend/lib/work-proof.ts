export interface WorkProject {
  id: number;
  name: string;
  url: string;
  description: string;
  category: string;
  technology: string;
  businessCategory: string;
  slug: string;
  cover?: string;
}

function toSlug(value: string) {
  return value.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// Already-published first-party captures. Omit images with consent overlays,
// placeholder layouts, or unclear site identity instead of requesting iframes.
const existingGalleryCovers: Record<string, string> = {
  "opulent-echoes": "opulent-echoes",
  "monk-mei": "monk-mei",
  "lets-blujam": "let-s-blujam",
  "fine-silver-jewels": "fine-silver-jewels",
  "label-iris": "label-iris",
  "ledgerprime": "ledgerprime",
  "dollars-accounting": "dollars-accounting",
  "fin-trench": "fin-trench",
  "skillzrevo": "skillzrevo",
  "shiftkey-labs": "shiftkey-labs",
};

const existingProjects: Omit<WorkProject, "slug" | "cover">[] = [
  // ── Real Estate ──
  { id: 1,  name: "Ganga Developers",       url: "https://gangadevelopers.in",          description: "Premium real estate developer in Gurugram — luxury residential projects.", category: "Web Design", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 2,  name: "ROF Developers",         url: "https://rofdevelopers.in",            description: "Leading Gurgaon developer — affordable luxury homes and commercial spaces.", category: "Web Design", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 3,  name: "ROF Gurugram",           url: "https://rofgurugram.in",              description: "ROF Group Gurugram projects — modern living spaces and smart townships.", category: "SEO", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 4,  name: "Smartworld India",       url: "https://smartworldindia.com",         description: "Smartworld Developers — next-gen residential and commercial properties.", category: "Web Design", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 6,  name: "M3M Antalya Hills",      url: "https://m3mantalyahills.in",          description: "M3M Antalya Hills Gurugram — Turkish-inspired luxury villas and apartments.", category: "Web Design", technology: "WordPress",   businessCategory: "Real Estate" },
  { id: 7,  name: "M3M New Launch",         url: "https://m3mnewlaunch.co.in",          description: "M3M Group new project launches — latest residential and commercial offerings.", category: "SEO", technology: "WordPress",   businessCategory: "Real Estate" },

  // ── E-Commerce (Shopify) ──
  { id: 9,  name: "Opulent Echoes",         url: "https://opulentechoes.com",           description: "Luxury lifestyle e-commerce — curated fashion, accessories and home decor.", category: "Shopify", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 10, name: "Monk & Mei",              url: "https://monkandmei.com",              description: "Women’s ethnic wear for weddings and occasions.", category: "Shopify", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 11, name: "Fine Silver Jewels",     url: "https://finesilverjewels.com",        description: "Online jewellery catalogue for bridal, festive, and everyday pieces.", category: "Shopify", technology: "Shopify",     businessCategory: "E-Commerce" },
  { id: 12, name: "Label Iris",             url: "https://labeliris.com",               description: "Made-to-order luxury prêt wear — contemporary co-ords, dresses & pant suits for women.", category: "Shopify", technology: "Shopify",     businessCategory: "E-Commerce" },

  // ── Automotive ──
  { id: 13, name: "AutoNexus",              url: "https://autonexus.in",                description: "Premium car detailing, PPF & ceramic coating studio in Gurgaon — serving luxury cars.", category: "Web Design", technology: "WordPress",   businessCategory: "Automotive" },
  { id: 14, name: "Detailing Bull",         url: "https://detailingbull.com",           description: "Professional car detailing services — ceramic coating, PPF and interior care.", category: "Web Design", technology: "WordPress",   businessCategory: "Automotive" },

  // ── Hospitality ──
  { id: 22, name: "Let's Blujam",           url: "https://letsblujam.com",              description: "Holiday villa website for properties in Goa.", category: "Web Design", technology: "WordPress",   businessCategory: "Hospitality" },

  // ── Healthcare ──

  // ── Technology ──
  { id: 15, name: "ShiftKey Labs",          url: "https://shiftkeylabs.ca",             description: "Canadian tech innovation lab — software development and digital solutions.", category: "Web Design", technology: "WordPress",   businessCategory: "Technology" },
  { id: 16, name: "SkillzRevo",             url: "https://skillzrevo.com",              description: "Ed-tech platform revolutionizing skill development with interactive learning.", category: "App Development", technology: "React",       businessCategory: "Education" },

  // ── Education ──
  { id: 17, name: "Verma Driving School",   url: "https://vermadrivingschool.com.au",   description: "Australian driving school — professional driving lessons and license preparation.", category: "Web Design", technology: "WordPress",   businessCategory: "Education" },
  { id: 18, name: "Craze Neurons",          url: "https://crazeneurons.com",            description: "Creative education platform — engaging learning experiences for curious minds.", category: "Web Design", technology: "WordPress",   businessCategory: "Education" },

  // ── Finance ──
  { id: 19, name: "Fin-Trench",             url: "https://fin-trench.com",              description: "Financial services and consulting — smart investment strategies and planning.", category: "Web Design", technology: "WordPress",   businessCategory: "Finance" },
  { id: 20, name: "LedgerPrime",            url: "https://ledgerprime.in",              description: "Professional accounting and bookkeeping services for businesses.", category: "Web Design", technology: "HTML/CSS",    businessCategory: "Finance" },
  { id: 21, name: "Dollars Accounting",     url: "https://dollarsaccounting.com",       description: "Expert accounting solutions — tax filing, auditing and financial management.", category: "Web Design", technology: "HTML/CSS",    businessCategory: "Finance" },
];

export const workProjects: WorkProject[] = existingProjects.map((project) => {
  const slug = toSlug(project.name);
  const cover = existingGalleryCovers[slug];
  return { ...project, slug, ...(cover ? { cover: `/clients/${cover}.webp` } : {}) };
});

export const WORK_PROJECT_SLUGS: readonly string[] = workProjects.map(({ slug }) => slug);

export function isWorkProjectSlug(slug: unknown): slug is string {
  return typeof slug === "string" && WORK_PROJECT_SLUGS.includes(slug);
}

export function projectContactHref(slug?: string) {
  return isWorkProjectSlug(slug) ? `/contact/?project=${slug}#enquiry` : "/contact/#enquiry";
}

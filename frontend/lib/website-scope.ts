/**
 * Website cost calculator (/tools/website-cost-calculator/).
 *
 * Full websites are quoted per project, so this turns a visitor's answers into
 * a scope: what drives the cost, which of our published prices apply, and the
 * one-time and recurring costs to budget for. It never invents a price.
 *
 * PRICE_GUIDE: the only published website price is the landing page. If the
 * owner publishes ranges for other website types, add them here (and on
 * /pricing/) and the calculator shows them.
 */

export type SiteType = "landing" | "small" | "corporate" | "store" | "app";
export type Platform = "wordpress" | "shopify" | "custom" | "unsure";

export const SITE_TYPES: { id: SiteType; label: string; hint: string }[] = [
  { id: "landing", label: "Landing page", hint: "One page for one offer or campaign" },
  { id: "small", label: "Small business website", hint: "Home, about, services, contact" },
  { id: "corporate", label: "Corporate or multi-service website", hint: "Many service, industry or location pages" },
  { id: "store", label: "Online store", hint: "Products, cart, checkout, payments" },
  { id: "app", label: "Web app or portal", hint: "Logins, dashboards, custom workflows" },
];

export const PLATFORMS: { id: Platform; label: string }[] = [
  { id: "wordpress", label: "WordPress" },
  { id: "shopify", label: "Shopify" },
  { id: "custom", label: "Custom build (e.g. Next.js)" },
  { id: "unsure", label: "Not sure yet" },
];

export const FEATURES: { id: string; label: string; weight: number; driver: string }[] = [
  { id: "blog", label: "Blog or news section", weight: 1, driver: "A blog needs its own templates, categories and an easy editor for your team." },
  { id: "booking", label: "Online bookings or appointments", weight: 2, driver: "Bookings need a calendar, confirmations and often reminders or payments." },
  { id: "payments", label: "Online payments", weight: 2, driver: "Payments need a gateway, checkout testing and receipts, and the gateway charges a fee on each transaction." },
  { id: "multilingual", label: "More than one language", weight: 2, driver: "Each language multiplies content, translation and testing." },
  { id: "search", label: "Search and filters (listings, catalogue)", weight: 2, driver: "Search and filters need structured data behind every listing and careful design on mobile." },
  { id: "integrations", label: "CRM, email or ERP integration", weight: 2, driver: "Integrations need mapping and testing against the other system, and they break if either side changes." },
  { id: "logins", label: "Customer or member logins", weight: 3, driver: "Logins bring accounts, permissions, password resets and extra security testing." },
];

export const PRICE_GUIDE: Record<SiteType, string | null> = {
  landing: "₹15,000 one-time",
  small: null,
  corporate: null,
  store: null,
  app: null,
};

export interface Scope {
  type: SiteType;
  platform: Platform;
  templates: number;
  pages: number;
  copyPages: number;
  products: number;
  features: string[];
  photos: boolean;
  seoSetup: boolean;
  migration: boolean;
  urgent: boolean;
}

export type Level = "Higher" | "Moderate" | "Lower";

export interface ScopeResult {
  complexity: "Simple" | "Moderate" | "Complex";
  drivers: { label: string; detail: string; level: Level }[];
  published: { label: string; price: string }[];
  oneTime: string[];
  recurring: string[];
  summary: string[];
}

const TYPE_POINTS: Record<SiteType, number> = { landing: 0, small: 1, corporate: 3, store: 3, app: 5 };

export function analyseScope(s: Scope): ScopeResult {
  const type = SITE_TYPES.find((t) => t.id === s.type)!;
  const platform = PLATFORMS.find((p) => p.id === s.platform)!;
  const isLanding = s.type === "landing";
  const templates = isLanding ? 1 : s.templates;
  const pages = isLanding ? 1 : s.pages;
  const copyPages = isLanding ? Math.min(1, s.copyPages) : s.copyPages;
  // Landing pages have no feature options, so ignore any left over from another type.
  const features = isLanding ? [] : FEATURES.filter((f) => s.features.includes(f.id));
  const has = (id: string) => features.some((f) => f.id === id);

  let points = TYPE_POINTS[s.type];
  if (templates > 12) points += 2; else if (templates > 5) points += 1;
  if (pages > 80) points += 2; else if (pages > 25) points += 1;
  if (copyPages > 10) points += 1;
  if (s.type === "store") { if (s.products > 1000) points += 2; else if (s.products > 100) points += 1; }
  points += features.reduce((sum, f) => sum + f.weight, 0);
  if (s.migration) points += 1;
  if (s.urgent) points += 1;
  const complexity = points <= 2 ? "Simple" : points <= 6 ? "Moderate" : "Complex";

  const drivers: ScopeResult["drivers"] = [];
  drivers.push({
    label: type.label,
    level: TYPE_POINTS[s.type] >= 3 ? "Higher" : TYPE_POINTS[s.type] >= 1 ? "Moderate" : "Lower",
    detail: {
      landing: "One page keeps the build small; the headline, offer, form and tracking are where the skill goes.",
      small: "A handful of page types. Cost rises with each unique page design, not with the number of pages that share one.",
      corporate: "More page types, more content and more people approving it. Building templates first keeps this under control.",
      store: "Catalogue, cart, checkout, payments and shipping all need building and testing.",
      app: "This is software: features, user roles, integrations and testing drive the cost.",
    }[s.type],
  });
  if (!isLanding) {
    drivers.push({
      label: `${templates} unique page design${templates === 1 ? "" : "s"} across ${pages} page${pages === 1 ? "" : "s"}`,
      level: templates > 12 ? "Higher" : templates > 5 ? "Moderate" : "Lower",
      detail: "Pages that share a template are quick to add. Each page designed from scratch adds design and build time.",
    });
  }
  if (copyPages > 0) {
    drivers.push({
      label: `Copywriting for ${copyPages} page${copyPages === 1 ? "" : "s"}`,
      level: copyPages > 10 ? "Higher" : "Moderate",
      detail: "Writing, reviewing and approving content often takes longer than building the pages. Supplying your own text speeds things up.",
    });
  }
  if (s.type === "store" && s.products > 0) {
    drivers.push({
      label: `${s.products.toLocaleString("en-IN")} products to upload`,
      level: s.products > 1000 ? "Higher" : s.products > 100 ? "Moderate" : "Lower",
      detail: "Product upload, variants, photos and descriptions are often more work than building the store itself. A clean spreadsheet helps.",
    });
  }
  for (const f of features) {
    drivers.push({ label: f.label, level: f.weight >= 3 ? "Higher" : "Moderate", detail: f.driver });
  }
  if (s.photos) {
    drivers.push({ label: "Photography or images needed", level: "Moderate", detail: "Real photos of your work and team build trust, but need a shoot or careful sourcing." });
  }
  if (s.migration) {
    drivers.push({ label: "Replacing an existing website", level: "Moderate", detail: "Old pages need redirects to their new addresses so you keep the search traffic they already earn." });
  }
  if (s.urgent) {
    drivers.push({ label: "Launch within a month", level: "Moderate", detail: "A tight deadline means more people working in parallel and fast decisions on content and design." });
  }
  if (s.platform === "unsure") {
    drivers.push({ label: "Platform not decided", level: "Lower", detail: "We'll recommend WordPress, Shopify or a custom build based on how you'll edit the site and what it needs to do." });
  }

  const published: ScopeResult["published"] = [];
  if (PRICE_GUIDE[s.type]) published.push({ label: `${type.label} design and build`, price: PRICE_GUIDE[s.type]! });
  if (has("blog")) published.push({ label: "Blog posts, if you'd like us to write them", price: "₹3,500 per post" });
  if (s.migration) published.push({ label: "Technical SEO audit before the switch (optional)", price: "₹12,000 one-time" });
  if (s.seoSetup) published.push({ label: "Ongoing SEO after launch (optional)", price: "from ₹25,000/month" });

  const oneTime = [
    isLanding ? "Landing page design and build" : "Design and development",
    ...(copyPages > 0 ? [`Copywriting for ${copyPages} page${copyPages === 1 ? "" : "s"}`] : []),
    ...(s.photos ? ["Photography, illustrations or stock images"] : []),
    ...(s.type === "store" && s.products > 0 ? ["Product upload and descriptions"] : []),
    ...(s.seoSetup ? ["SEO setup: titles, descriptions, sitemap, structured data"] : []),
    ...(s.seoSetup || isLanding ? ["Analytics and conversion tracking"] : []),
    ...(s.migration ? ["Redirects from your old website's pages"] : []),
    "Training so your team can update the site",
  ];

  const recurring = ["Domain name renewal every year"];
  if (s.platform === "shopify") recurring.push("Shopify subscription and any paid apps");
  else recurring.push("Hosting (sized to your traffic)");
  if (s.platform === "wordpress") recurring.push("Premium theme or plugin renewals, if you use any");
  if (has("payments") || s.type === "store") recurring.push("Payment gateway fees on each transaction");
  if (has("booking")) recurring.push("Booking or calendar software, if it isn't built in");
  if (has("multilingual")) recurring.push("Translating new content");
  recurring.push(s.type === "app" || has("logins") ? "Developer time for fixes, security updates and new features" : "Updates, backups and security monitoring");

  const summary = [
    `Website type: ${type.label}`,
    `Platform: ${platform.label}`,
    ...(isLanding ? [] : [`Unique page designs: ${templates}`, `Total pages: ${pages}`]),
    `Pages needing copywriting: ${copyPages}`,
    ...(s.type === "store" ? [`Products: ${s.products}`] : []),
    `Features: ${features.length ? features.map((f) => f.label).join(", ") : "none selected"}`,
    `Photography or images needed: ${s.photos ? "yes" : "no"}`,
    `SEO and tracking setup: ${s.seoSetup ? "yes" : "no"}`,
    `Replacing an existing site: ${s.migration ? "yes" : "no"}`,
    `Launch within a month: ${s.urgent ? "yes" : "no"}`,
    `Scope complexity: ${complexity}`,
  ];

  return { complexity, drivers, published, oneTime, recurring, summary };
}

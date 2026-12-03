/** One commercial owner per buying job. Related terms belong to sections first. */
export const SERVICE_LINKS: Record<string, { href: string; label: string }[]> = {
  ppc: [
    { href: "/services/google-ads/", label: "Google Ads campaign management" },
    { href: "/services/conversion-tracking/", label: "Conversion tracking and GA4 setup" },
    { href: "/services/google-shopping/", label: "Google Shopping and product feeds" },
  ],
  "google-ads": [
    { href: "/services/conversion-tracking/", label: "Tracking setup and repair" },
    { href: "/services/google-shopping/", label: "Shopping and Performance Max for stores" },
    { href: "/services/ppc/", label: "Multichannel PPC management" },
  ],
  "conversion-rate-optimization": [{ href: "/services/conversion-tracking/", label: "Validate measurement before testing" }],
  "ecommerce-seo": [
    { href: "/services/google-shopping/", label: "Paid Shopping campaigns and feeds" },
    { href: "/services/conversion-tracking/", label: "Ecommerce purchase tracking" },
    { href: "/services/shopify/", label: "Shopify builds and migrations" },
    { href: "/portfolio/", label: "Browse real websites in the showcase" },
  ],
  shopify: [
    { href: "/services/ecommerce-seo/", label: "Organic growth for an existing store" },
    { href: "/services/conversion-tracking/", label: "Purchase tracking and event validation" },
    { href: "/services/google-shopping/", label: "Shopping campaigns and Merchant Center" },
  ],
  "web-design": [
    { href: "/services/website-maintenance/", label: "Care for your website after launch" },
    { href: "/services/web-development/", label: "Custom development and platform migration" },
    { href: "/portfolio/", label: "Browse published website work" },
  ],
  "web-development": [
    { href: "/services/website-maintenance/", label: "Ongoing website maintenance" },
    { href: "/services/conversion-tracking/", label: "Measure website enquiries and sales" },
  ],
  "wordpress-development": [{ href: "/services/website-maintenance/", label: "WordPress and WooCommerce care plans" }],
  "ai-marketing": [{ href: "/services/ai-search-visibility/", label: "AI search visibility, AEO and GEO audits" }],
  "ai-automation": [{ href: "/services/marketing-automation/", label: "Customer journeys and lead follow-up" }],
  "marketing-automation": [
    { href: "/services/crm/", label: "CRM implementation and integrations" },
    { href: "/services/ai-automation/", label: "Cross-system and n8n workflows" },
    { href: "/services/email-marketing/", label: "Lifecycle email campaigns" },
  ],
  "conversion-tracking": [
    { href: "/services/google-ads/", label: "Google Ads management after tracking is checked" },
    { href: "/services/marketing-automation/", label: "Lead routing and follow-up" },
  ],
  "google-shopping": [
    { href: "/services/conversion-tracking/", label: "Purchase tracking setup" },
    { href: "/services/ecommerce-seo/", label: "Organic product and category visibility" },
    { href: "/services/google-ads/", label: "Google Search and other Google campaigns" },
  ],
  "website-maintenance": [
    { href: "/services/wordpress-development/", label: "WordPress and WooCommerce development" },
    { href: "/services/web-development/", label: "Website rebuilds and integrations" },
  ],
};

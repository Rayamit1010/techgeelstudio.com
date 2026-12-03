"use client";
import { useId, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const groups = [
  { label: "Marketing", links: [
    ["SEO services", "/services/seo/"], ["Google Ads", "/services/google-ads/"],
    ["Social media", "/services/social-media/"], ["Content marketing", "/services/content-marketing/"],
    ["Lead generation", "/services/lead-generation/"], ["Email marketing", "/services/email-marketing/"],
    ["Google Shopping", "/services/google-shopping/"], ["Conversion tracking", "/services/conversion-tracking/"],
  ] },
  { label: "Search", links: [
    ["Local SEO", "/services/local-seo/"], ["Technical SEO", "/services/technical-seo/"],
    ["Ecommerce SEO", "/services/ecommerce-seo/"], ["AI search visibility", "/services/ai-search-visibility/"],
    ["Free website audit", "/free-website-audit/"],
  ] },
  { label: "Web & AI", links: [
    ["Web design", "/services/web-design/"], ["Web development", "/services/web-development/"],
    ["WordPress", "/services/wordpress-development/"], ["Shopify", "/services/shopify/"],
    ["UI / UX design", "/services/ui-ux/"], ["Website maintenance", "/services/website-maintenance/"],
    ["AI automation", "/services/ai-automation/"], ["CRM development", "/services/crm/"],
  ] },
  { label: "Industries", links: [
    ["Real estate", "/industries/real-estate/"], ["Ecommerce", "/industries/ecommerce/"],
    ["Healthcare", "/industries/healthcare/"], ["SaaS", "/industries/saas/"],
    ["Education", "/industries/education/"], ["Automotive", "/industries/automotive/"],
    ["Hospitality", "/industries/hospitality/"], ["Manufacturing", "/industries/manufacturing/"],
  ] },
  { label: "Locations", links: [
    ["Delhi", "/locations/delhi/"], ["Noida", "/locations/noida/"], ["Gurugram", "/locations/gurugram/"],
    ["Mumbai", "/locations/mumbai/"], ["Bangalore", "/locations/bangalore/"], ["Pune", "/locations/pune/"],
    ["United Kingdom", "/uk/"], ["Australia", "/australia/"], ["UAE", "/uae/"],
  ] },
  { label: "Resources", links: [
    ["Blog & insights", "/blog/"], ["Guides", "/guides/"], ["Free tools", "/tools/"],
    ["Selected work", "/portfolio/"], ["Published plans", "/pricing/"], ["Contact the team", "/contact/"],
  ] },
];
const hidden = /^\/(dashboard|portal|embed|login|forgot-password|reset-password)(\/|$)/;

export default function QuickLinksSection() {
  const pathname = usePathname();
  const [active, setActive] = useState(0);
  const id = useId();
  if (hidden.test(pathname)) return null;
  return (
    <nav className="quick-navigation" aria-label="Explore TechGeekStudio">
      <div className="container">
        <div className="quick-navigation__heading">
          <div><p className="section-label">Find your next step</p><h2>Explore the studio.</h2></div>
          <Link href="/services/">All services <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="quick-navigation__groups" role="group" aria-label="Choose a link category">
          {groups.map((group, index) => (
            <button key={group.label} type="button" aria-pressed={active === index} aria-controls={id} onClick={() => setActive(index)}>{group.label}</button>
          ))}
        </div>
        <ul id={id} className="quick-navigation__links" aria-label={groups[active].label}>
          {groups[active].links.map(([label, href]) => <li key={href}><Link href={href}>{label}<span aria-hidden="true">↗</span></Link></li>)}
        </ul>
      </div>
    </nav>
  );
}

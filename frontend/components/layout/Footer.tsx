"use client";
import Link from "next/link";
import { OPEN_SITE_CHAT, WHATSAPP_URL } from "@/lib/site-support";
import BrandLogo from "./BrandLogo";
import { usePathname } from "next/navigation";
import { HostingerPartnerBadge } from "@/components/common/HostingerPartner";

const services = [
  { href: "/services/seo", label: "SEO Services" },
  { href: "/services/technical-seo", label: "Technical SEO" },
  { href: "/services/ecommerce-seo", label: "Ecommerce SEO" },
  { href: "/services/ppc", label: "PPC / Google Ads" },
  { href: "/services/social-media", label: "Social Media Marketing" },
  { href: "/services/lead-generation", label: "Lead Generation" },
  { href: "/services/conversion-rate-optimization", label: "Conversion Optimisation" },
  { href: "/services/marketing-automation", label: "Marketing Automation" },
  { href: "/services/web-design", label: "Web Design" },
  { href: "/services/web-development", label: "Web Development" },
  { href: "/services/wordpress-development", label: "WordPress Development" },
  { href: "/services/content-marketing", label: "Content Marketing" },
  { href: "/services/graphic-design", label: "Graphic Design" },
  { href: "/services/white-label", label: "White Label for Agencies" },
  { href: "/services/shopify", label: "Shopify Development" },
  { href: "/services/app-development", label: "App Development" },
  { href: "/services/crm", label: "CRM Development" },
  { href: "/services/ai-agents", label: "AI Agents" },
  { href: "/services/ai-automation", label: "AI Automation" },
  { href: "/services/ai-marketing", label: "AI Marketing" },
];

const quickLinks = [
  { href: "/about", label: "About Us" },
  { href: "/portfolio", label: "Our Portfolio" },
  { href: "/blog", label: "Blog & Insights" },
  { href: "/guides", label: "Guides" },
  { href: "/research", label: "Research" },
  { href: "/us/", label: "For U.S. Businesses" },
  { href: "/uk", label: "For UK Businesses" },
  { href: "/australia", label: "For Australian Businesses" },
  { href: "/uae", label: "For UAE Businesses" },
  { href: "/pricing", label: "Pricing" },
  { href: "/free-audit", label: "Free Website Audit" },
  { href: "/free-website-audit", label: "Instant Audit Tool" },
  { href: "/free-seo-checklist/", label: "Free SEO Checklist" },
  { href: "/free-ppc-budget-template/", label: "Free PPC Calculator" },
  { href: "/free-google-ads-audit", label: "Free Google Ads Audit" },
  { href: "/free-local-seo-audit", label: "Free Local SEO Audit" },
  { href: "/tools/website-cost-calculator", label: "Website Cost Calculator" },
  { href: "/tools/marketing-roi-calculator", label: "Marketing ROI Calculator" },
  { href: "/tools", label: "Free Tools & Calculators" },
  { href: "/resources", label: "Free Resources" },
  { href: "/industries", label: "Industries We Serve" },
  { href: "/industries/property-management/", label: "Property Management Marketing" },
  { href: "/industries/property-maintenance/", label: "Property Maintenance Marketing" },
  { href: "/careers", label: "Careers" },
  { href: "/partners", label: "Partner Program" },
  { href: "/portal/login", label: "Client Login" },
  { href: "/contact", label: "Contact Us" },
];

const social = [
  {
    href: "https://www.facebook.com/profile.php?id=61591901880669",
    label: "Facebook",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    href: "https://linkedin.com/company/techgeekstudio",
    label: "LinkedIn",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    href: "https://twitter.com/techgeekstudio",
    label: "Twitter / X",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    ),
  },
  {
    href: "https://instagram.com/techgeekstudio",
    label: "Instagram",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    ),
  },
];

const HIDDEN_ON = ["/dashboard", "/portal", "/embed", "/login", "/forgot-password", "/reset-password"];

export default function Footer() {
  const pathname = usePathname();
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;

  return (
    <footer className="footer" id="site-footer">
      <div className="container">
        <div className="footer__mast">
          <div className="footer__brand">
            <Link href="/" className="footer__logo" aria-label="TechGeekStudio Home">
              <BrandLogo className="footer__logo-image" />
            </Link>
            <p className="footer__desc">
              Web development, digital marketing and AI automation for businesses that need a better website and a clearer view of what works.
            </p>
          </div>
          <div className="footer__connect">
            <span className="footer__eyebrow">Follow the studio</span>
            <div className="footer__social">
              {social.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="footer__social-link">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="footer__grid">
          <nav aria-labelledby="footer-services">
            <h2 id="footer-services" className="footer__heading">Services</h2>
            <ul className="footer__links">
              {services.map((s) => (
                <li key={s.href}><Link href={s.href} className="footer__link">{s.label}</Link></li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-quick-links">
            <h2 id="footer-quick-links" className="footer__heading">Quick links</h2>
            <ul className="footer__links">
              {quickLinks.map((l) => (
                <li key={l.href}><Link href={l.href} className="footer__link">{l.label}</Link></li>
              ))}
            </ul>
          </nav>

          <section className="footer__contact" aria-labelledby="footer-contact">
            <span className="footer__eyebrow">Talk to the team</span>
            <h2 id="footer-contact" className="footer__contact-title">Have a project in mind?</h2>
            <p className="footer__response">Strategy response within 1 business day.</p>
            <ul className="footer__contact-list">
              <li><span>Office</span><span>E-23, Harijan Basti, Delhi 110096, India</span></li>
              <li><span>Email</span><a href="mailto:hello@techgeekstudio.com" className="footer__link">hello@techgeekstudio.com</a></li>
              <li><span>Phone</span><a href="tel:+919354223369" className="footer__link">+91 93542 23369</a></li>
            </ul>
            <Link href="/contact" className="footer__action footer__action--primary">
              Talk about your project
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
            </Link>
            <div className="footer__support">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="footer__action">WhatsApp</a>
              <button type="button" className="footer__action" onClick={() => window.dispatchEvent(new Event(OPEN_SITE_CHAT))}>Open chat</button>
            </div>
            <div className="footer__partner"><HostingerPartnerBadge width={144} /></div>
          </section>
        </div>

        <div className="footer__bottom">
          <div className="footer__copy">
            <p>© {new Date().getFullYear()} TechGeekStudio. All rights reserved.</p>
            <p>Registered office: E-23, Harijan Basti, Delhi 110096, India</p>
          </div>
          <nav className="footer__legal" aria-label="Legal">
            <Link href="/privacy-policy" className="footer__link">Privacy Policy</Link>
            <Link href="/terms" className="footer__link">Terms of Service</Link>
            <Link href="/company-policies" className="footer__link">Company Policies</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}

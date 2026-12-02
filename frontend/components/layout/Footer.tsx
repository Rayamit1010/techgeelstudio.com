"use client";
import Link from "next/link";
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
  { href: "/services/ai-agents", label: "AI Agents 🤖" },
  { href: "/services/ai-automation", label: "AI Automation ⚡" },
  { href: "/services/ai-marketing", label: "AI Marketing 🧠" },
];

const quickLinks = [
  { href: "/about", label: "About Us" },
  { href: "/portfolio", label: "Our Portfolio" },
  { href: "/blog", label: "Blog & Insights" },
  { href: "/guides", label: "Guides 📚" },
  { href: "/research", label: "Research 📊" },
  { href: "/uk", label: "For UK Businesses 🇬🇧" },
  { href: "/australia", label: "For Australian Businesses 🇦🇺" },
  { href: "/uae", label: "For UAE Businesses 🇦🇪" },
  { href: "/pricing", label: "Pricing" },
  { href: "/free-audit", label: "Free Website Audit 🎯" },
  { href: "/free-website-audit", label: "Instant Audit Tool ⚡" },
  { href: "/free-seo-checklist", label: "Free SEO Checklist 📋" },
  { href: "/free-ppc-budget-template", label: "Free PPC Calculator 🧮" },
  { href: "/free-google-ads-audit", label: "Free Google Ads Audit 📋" },
  { href: "/free-local-seo-audit", label: "Free Local SEO Audit 📍" },
  { href: "/tools/website-cost-calculator", label: "Website Cost Calculator 🧱" },
  { href: "/tools/marketing-roi-calculator", label: "Marketing ROI Calculator 💹" },
  { href: "/tools", label: "Free Tools & Calculators 🧰" },
  { href: "/resources", label: "Free Resources" },
  { href: "/industries", label: "Industries We Serve" },
  { href: "/careers", label: "Careers" },
  { href: "/partners", label: "Partner Program" },
  { href: "/portal/login", label: "Client Login 🔐" },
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
    <footer className="footer">
      <div className="container">
        <div className="footer__grid">
          {/* Column 1: Brand */}
          <div className="footer__col footer__col--brand">
            <Link href="/" className="footer__logo">
              <span className="mono" style={{ color: "#4338CA" }}>&lt;</span>
              <span style={{ fontFamily: "var(--font-syne,'Syne',sans-serif)", fontWeight: 800 }}>TechGeek</span>
              <span className="mono" style={{ color: "#4338CA" }}>/&gt;</span>
              <span style={{ fontFamily: "var(--font-mono,'JetBrains Mono',monospace)", color: "#2563EB", fontSize: "0.85rem", marginLeft: 4 }}>Studio</span>
            </Link>
            <p className="footer__desc">
              AI-assisted SEO, PPC, content, and conversion support for Indian brands that need cleaner pipeline and sharper reporting.
            </p>
            <div className="footer__social">
              {social.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="footer__social-link">
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Services */}
          <div className="footer__col">
            <h4 className="footer__heading">Services</h4>
            <ul className="footer__links">
              {services.map((s) => (
                <li key={s.href}><Link href={s.href} className="footer__link">{s.label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Column 3: Quick Links */}
          <div className="footer__col">
            <h4 className="footer__heading">Quick Links</h4>
            <ul className="footer__links">
              {quickLinks.map((l) => (
                <li key={l.href}><Link href={l.href} className="footer__link">{l.label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="footer__col">
            <h4 className="footer__heading">Contact</h4>
            <ul className="footer__contact-list">
              <li>
                <span className="footer__contact-icon">📍</span>
                <span>E-23, Harijan Basti, Delhi 110096, India</span>
              </li>
              <li>
                <span className="footer__contact-icon">✉️</span>
                <a href="mailto:hello@techgeekstudio.com" className="footer__link">hello@techgeekstudio.com</a>
              </li>
              <li>
                <span className="footer__contact-icon">📞</span>
                <a href="tel:+919354223369" className="footer__link">+91 93542 23369</a>
              </li>
            </ul>
            <div className="footer__badge" style={{ marginTop: "1.5rem" }}>
              <span className="badge badge-mint">Strategy response within 1 business day</span>
            </div>
            <div style={{ marginTop: "1.25rem" }}>
              <HostingerPartnerBadge width={144} />
            </div>
          </div>
        </div>

        <div className="footer__bottom">
          <p className="footer__copy">
            © {new Date().getFullYear()} TechGeekStudio. All rights reserved.<br />
            <span style={{ opacity: 0.65, fontSize: "0.82em" }}>
              Registered Office: E-23, Harijan Basti, Delhi 110096, India
            </span>
          </p>
          <div className="footer__legal">
            <Link href="/privacy-policy" className="footer__link">Privacy Policy</Link>
            <Link href="/terms" className="footer__link">Terms of Service</Link>
            <Link href="/company-policies" className="footer__link">Company Policies</Link>
          </div>
        </div>
      </div>

      <style>{`
        .footer {
          background: #FFFFFF;
          border-top: 1px solid rgba(67,56,202,0.2);
          padding: 80px 0 0;
          position: relative;
          overflow: hidden;
        }
        .footer::before {
          content: '';
          position: absolute;
          bottom: 0; left: -20%;
          width: 600px; height: 400px;
          background: radial-gradient(circle, rgba(67,56,202,0.08), transparent 70%);
          pointer-events: none;
        }
        .footer__grid {
          display: grid;
          grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 1fr));
          gap: 2.5rem;
          padding-bottom: 3rem;
        }
        @media (max-width: 900px) {
          .footer__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media (max-width: 560px) {
          .footer__grid { grid-template-columns: minmax(0, 1fr); }
        }
        .footer__logo {
          display: flex;
          align-items: center;
          gap: 2px;
          text-decoration: none;
          font-size: 1.15rem;
          margin-bottom: 1rem;
        }
        .footer__desc {
          font-size: 0.875rem;
          line-height: 1.7;
          color: #475569;
          margin-bottom: 1.5rem;
        }
        .footer__social { display: flex; gap: 12px; }
        .footer__social-link {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px; height: 36px;
          border-radius: 8px;
          background: rgba(15,23,42,0.03);
          border: 1px solid rgba(67,56,202,0.2);
          color: #475569;
          transition: all 0.2s;
          text-decoration: none;
        }
        .footer__social-link:hover { color: #2563EB; border-color: #2563EB; background: rgba(37,99,235,0.05); }
        .footer__heading {
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: #0F172A;
          margin-bottom: 1.25rem;
          font-family: 'JetBrains Mono', monospace;
        }
        .footer__links { list-style: none; display: flex; flex-direction: column; gap: 10px; }
        .footer__link {
          color: #475569;
          text-decoration: none;
          font-size: 0.875rem;
          transition: color 0.2s;
        }
        .footer__link:hover { color: #2563EB; }
        .footer__contact-list { list-style: none; display: flex; flex-direction: column; gap: 12px; }
        .footer__contact-list li { display: flex; align-items: flex-start; gap: 8px; font-size: 0.875rem; color: #475569; }
        .footer__contact-icon { flex-shrink: 0; }
        .footer__bottom {
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-top: 1px solid rgba(67,56,202,0.1);
          padding: 1.5rem 0;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .footer__copy { font-size: 0.8rem; color: #475569; }
        .footer__legal { display: flex; flex-wrap: wrap; gap: .75rem 1.5rem; }
        .footer__col { min-width: 0; }
        .footer__logo, .footer__social { flex-wrap: wrap; }
        .footer__contact-list li > :last-child { min-width:0; overflow-wrap:anywhere; }
        @media (max-width: 900px) {
          .footer__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .footer__col--brand { grid-column: 1 / -1; }
        }
        @media (max-width: 600px) {
          .footer { padding: 3rem 0 0; }
          .footer__grid { grid-template-columns: minmax(0, 1fr); gap: 2rem; }
          .footer__bottom { flex-direction: column; text-align: center; }
          .footer__legal { justify-content: center; }
        }
        @media (max-width: 480px) {
          .footer { padding: 2.5rem 0 0; }
          .footer__grid { gap: 1.75rem; }
        }
      `}</style>
    </footer>
  );
}

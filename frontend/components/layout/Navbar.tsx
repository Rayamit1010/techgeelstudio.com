"use client";
import Link from "next/link";
import BrandLogo from "./BrandLogo";
import { usePathname } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";
import { useNavbarScroll } from "@/hooks/useScrollAnimation";

import { customSoftwarePath, technologiesPath } from "@/lib/technology-services";

const digitalServices = [
  { href: "/services/seo",                 label: "SEO Services",           icon: "🔍", desc: "Improve search visibility" },
  { href: "/services/google-ads",          label: "Google Ads",             icon: "📣", desc: "Search & Shopping ads management" },
  { href: "/services/local-seo",           label: "Local SEO",              icon: "📍", desc: "Rank on Google Maps" },
  { href: "/services/technical-seo",       label: "Technical SEO",          icon: "🛠️", desc: "Crawl, index & speed fixes" },
  { href: "/services/ecommerce-seo",       label: "Ecommerce SEO",          icon: "🛒", desc: "Rank categories & products" },
  { href: "/services/social-media",        label: "Social Media",           icon: "📱", desc: "Grow your audience" },
  { href: "/services/lead-generation",     label: "Lead Generation",        icon: "🎯", desc: "Qualified, tracked enquiries" },
  { href: "/services/conversion-rate-optimization", label: "Conversion Optimisation", icon: "📊", desc: "More enquiries from traffic" },
  { href: "/services/marketing-automation", label: "Marketing Automation",   icon: "🔁", desc: "Lead follow-up on autopilot" },
  { href: "/services/email-marketing",     label: "Email Marketing",        icon: "✉️", desc: "Automated email campaigns" },
  { href: "/services/whatsapp-marketing",  label: "WhatsApp Marketing",     icon: "💬", desc: "Broadcasts & automation" },
  { href: "/services/web-design",          label: "Web Design",             icon: "🌐", desc: "Conversion-focused design" },
  { href: "/services/web-development",     label: "Web Development",        icon: "🧩", desc: "Sites, web apps & integrations" },
  { href: customSoftwarePath, label: "Custom Dashboards, CRMs & CMSs", icon: "📊", desc: "Software built around your workflow" },
  { href: technologiesPath, label: "Development Technologies", icon: "⚙️", desc: "WordPress, PHP, Laravel and more" },
  { href: "/services/wordpress-development", label: "WordPress Development", icon: "📝", desc: "Custom themes & WooCommerce" },
  { href: "/services/content-marketing",   label: "Content Marketing",      icon: "✍️", desc: "Authority content at scale" },
  { href: "/services/graphic-design",      label: "Graphic Design",         icon: "🎨", desc: "Brand-first visuals" },
  { href: "/services/shopify",             label: "Shopify Development",    icon: "🛍️", desc: "E-commerce that sells" },
  { href: "/services/app-development",     label: "App Development",        icon: "📲", desc: "iOS & Android apps" },
  { href: "/services/ui-ux",               label: "UI / UX Design",         icon: "✨", desc: "Delightful experiences" },
  { href: "/services/crm",                 label: "CRM Development",        icon: "🤝", desc: "Custom CRM systems" },
  { href: "/services/cms-development",     label: "CMS Development",        icon: "📋", desc: "Headless & WordPress" },
  { href: "/services/ppc",                 label: "PPC / Paid Ads",         icon: "💰", desc: "Multi-channel paid media" },
  { href: "/services/white-label",         label: "White Label for Agencies", icon: "🤝", desc: "Delivered under your brand" },
];

digitalServices.push(
  { href: "/services/conversion-tracking", label: "Conversion Tracking", icon: "◎", desc: "GA4, events & lead attribution" },
  { href: "/services/google-shopping", label: "Google Shopping", icon: "◇", desc: "Product feeds & shopping campaigns" },
  { href: "/services/website-maintenance", label: "Website Maintenance", icon: "↻", desc: "Updates, backups & site care" },
);

const aiServices = [
  { href: "/services/ai-agents",     label: "AI Agents",      icon: "🤖", desc: "Autonomous AI workers" },
  { href: "/services/ai-automation", label: "AI Automation",  icon: "⚡", desc: "Automate your workflows" },
  { href: "/services/ai-marketing",  label: "AI Marketing",   icon: "🧠", desc: "AI-driven campaigns" },
];

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services", hasDropdown: true },
  { href: technologiesPath.replace(/\/$/, ""), label: "Technologies" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/blog", label: "Blog" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact", isContact: true },
];

// Routes where the public Navbar should be hidden
const HIDDEN_ON = ["/dashboard", "/portal", "/embed", "/login", "/forgot-password", "/reset-password"];

export default function Navbar() {
  const scrolled = useNavbarScroll(80);
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const servicesButtonRef = useRef<HTMLButtonElement>(null);
  const currentRoute = pathname.replace(/\/$/, "") || "/";
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!servicesOpen) return;
    const closeOnOutside = (event: PointerEvent) => {
      const dropdown = servicesButtonRef.current?.closest("li");
      if (event.target instanceof Node && !dropdown?.contains(event.target)) setServicesOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutside);
    return () => document.removeEventListener("pointerdown", closeOnOutside);
  }, [servicesOpen]);

  useEffect(() => {
    startTransition(() => {
      setMenuOpen(false);
      setServicesOpen(false);
      setMobileServicesOpen(false);
    });
  }, [pathname]);

  // Close a mobile overlay when rotating/resizing to desktop.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1101px)");
    const onResize = () => { if (desktop.matches) setMenuOpen(false); };
    desktop.addEventListener("change", onResize);
    return () => desktop.removeEventListener("change", onResize);
  }, []);

  // Prevent body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // Escape key closes menu + focus trap inside mobile menu
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!menuOpen) return;
      if (e.key === "Escape") {
        setMenuOpen(false);
        hamburgerRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      // Focus trap: keep Tab cycling within the open menu
      const el = menuRef.current;
      if (!el) return;
      const focusable = Array.from(
        el.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((n) => !n.hasAttribute("aria-hidden") && n.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last)  { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [menuOpen]);

  // Move focus into menu when it opens
  useEffect(() => {
    if (menuOpen && menuRef.current) {
      const first = menuRef.current.querySelector<HTMLElement>(
        'a[href], button:not([disabled])'
      );
      first?.focus();
    }
  }, [menuOpen]);

  // Hide on dashboard and auth routes — AFTER all hooks
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;

  return (
    <>
      <nav
        className={`navbar ${scrolled ? "navbar--scrolled" : ""}`}
        role="navigation"
        aria-label="Main navigation"
      >
        <div className="navbar__inner">
          {/* Logo */}
          <Link href="/" className="navbar__logo" aria-label="TechGeekStudio Home">
            <BrandLogo className="navbar__logo-image" />
          </Link>

          {/* Desktop Nav */}
          <ul className="navbar__links" role="list">
            {navLinks.map((link) =>
              link.hasDropdown ? (
                <li key={link.href} className="navbar__item navbar__item--dropdown"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setServicesOpen(false);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      setServicesOpen(false);
                      servicesButtonRef.current?.focus();
                    }
                  }}
                >
                  <button
                    className={`navbar__link navbar__link--btn ${pathname.startsWith("/services") ? "navbar__link--active" : ""}`}
                    ref={servicesButtonRef}
                    type="button"
                    onClick={() => setServicesOpen((open) => !open)}
                    aria-expanded={servicesOpen}
                    aria-controls="desktop-services"
                  >
                    {link.label}
                    <svg className={`nav-chevron ${servicesOpen ? "nav-chevron--up" : ""}`} width="11" height="11" viewBox="0 0 12 12" fill="currentColor">
                      <path d="M6 8L1 3h10L6 8z" />
                    </svg>
                  </button>

                  {servicesOpen && (
                    <div id="desktop-services" className="navbar__mega">
                      {/* Digital Marketing */}
                      <div className="navbar__mega-col">
                        <div className="navbar__mega-heading">
                          <span className="mega-dot" style={{ background: "#2563EB" }} />
                          Digital Marketing
                        </div>
                        <div className="navbar__mega-grid">
                          {digitalServices.map((s) => (
                            <Link key={s.href} href={s.href} className="mega-item">
                              <span className="mega-icon">{s.icon}</span>
                              <div>
                                <div className="mega-label">{s.label}</div>
                                <div className="mega-desc">{s.desc}</div>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                      {/* Divider */}
                      <div className="navbar__mega-div" />
                      {/* AI Services */}
                      <div className="navbar__mega-col navbar__mega-col--ai">
                        <div className="navbar__mega-heading">
                          <span className="mega-dot" style={{ background: "#4338CA" }} />
                          AI Services
                          <span className="mega-new">NEW</span>
                        </div>
                        <div className="navbar__mega-grid">
                          {aiServices.map((s) => (
                            <Link key={s.href} href={s.href} className="mega-item mega-item--ai">
                              <span className="mega-icon">{s.icon}</span>
                              <div>
                                <div className="mega-label">{s.label}</div>
                                <div className="mega-desc">{s.desc}</div>
                              </div>
                            </Link>
                          ))}
                        </div>
                        <Link href="/services" className="mega-view-all">View all services →</Link>
                      </div>
                    </div>
                  )}
                </li>
              ) : (
                <li key={link.href} className="navbar__item">
                  {(link as {isContact?: boolean}).isContact ? (
                    <Link
                      href={link.href}
                      aria-current={currentRoute === link.href ? "page" : undefined}
                      className="btn btn-primary navbar__contact-button"
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <Link
                      href={link.href}
                      aria-current={currentRoute === link.href ? "page" : undefined}
                      className={`navbar__link ${currentRoute === link.href ? "navbar__link--active" : ""}`}
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              )
            )}
          </ul>

          {/* Phone and WhatsApp in the nav itself: buyers on agency sites look for
               them in the header, and a separate top bar would be a third fixed
               bar under the promo strip. */}
          <div className="navbar__contact">
            <a href="tel:+919354223369" className="navbar__contact-link" aria-label="Call TechGeekStudio">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <span className="navbar__contact-text">+91 93542 23369</span>
            </a>
            <a
              href="https://wa.me/919354223369?text=Hi%2C%20I%27d%20like%20to%20talk%20about%20my%20website."
              target="_blank"
              rel="noopener noreferrer"
              className="navbar__contact-link navbar__contact-link--wa"
              aria-label="Chat on WhatsApp"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.122 1.528 5.855L.057 23.857a.5.5 0 0 0 .614.614l6.004-1.471A11.94 11.94 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.818a9.82 9.82 0 0 1-5.032-1.387l-.36-.214-3.733.914.933-3.636-.234-.374A9.818 9.818 0 0 1 2.182 12C2.182 6.57 6.57 2.182 12 2.182S21.818 6.57 21.818 12 17.43 21.818 12 21.818z"/></svg>
            </a>
          </div>

          {/* CTA */}
          <div className="navbar__cta">
            <button
              className="btn btn-primary"
              style={{ fontSize: "0.875rem", padding: "0.55rem 1.1rem", cursor: "pointer" }}
              onClick={() => window.dispatchEvent(new CustomEvent("open-audit-popup"))}
            >
              Get Free Audit
            </button>
          </div>

          {/* Mobile-only compact CTA — hidden on desktop */}
          <button
            className="navbar__mobile-cta"
            onClick={() => window.dispatchEvent(new CustomEvent("open-audit-popup"))}
          >
            Free Audit
          </button>

          {/* Hamburger */}
          <button
            ref={hamburgerRef}
            className={`navbar__hamburger ${menuOpen ? "navbar__hamburger--open" : ""}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        id="mobile-menu"
        ref={menuRef}
        className={`mobile-menu ${menuOpen ? "mobile-menu--open" : ""}`}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation menu"
      >
        <div className="mobile-menu__inner">
          <button type="button" className="mobile-menu__close" onClick={() => { setMenuOpen(false); hamburgerRef.current?.focus(); }}>
            Close menu <span aria-hidden="true">×</span>
          </button>
          <ul className="mobile-menu__links" role="list">
            {navLinks.map((link, i) => (
              <li key={link.href} className="mm-item" style={{ transitionDelay: `${i * 0.06}s` }}>
                {link.hasDropdown ? (
                  <>
                    <button
                      className={`mm-link mm-link--toggle ${mobileServicesOpen ? "mm-link--open" : ""}`}
                      onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
                    >
                      {link.label}
                      <svg className={`mm-chevron ${mobileServicesOpen ? "mm-chevron--up" : ""}`} width="16" height="16" viewBox="0 0 12 12" fill="currentColor">
                        <path d="M6 8L1 3h10L6 8z" />
                      </svg>
                    </button>
                    {mobileServicesOpen && (
                      <div className="mm-sub-panel">
                        <div className="mm-sub-group">
                          <div className="mm-sub-heading">Digital Marketing</div>
                          {digitalServices.map((s) => (
                            <Link key={s.href} href={s.href} className="mm-sub-link" onClick={() => setMenuOpen(false)}>
                              {s.icon} {s.label}
                            </Link>
                          ))}
                        </div>
                        <div className="mm-sub-group">
                          <div className="mm-sub-heading mm-sub-heading--ai">
                            AI Services <span className="mega-new">NEW</span>
                          </div>
                          {aiServices.map((s) => (
                            <Link key={s.href} href={s.href} className="mm-sub-link mm-sub-link--ai" onClick={() => setMenuOpen(false)}>
                              {s.icon} {s.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <Link href={link.href} aria-current={currentRoute === link.href ? "page" : undefined} className={`mm-link ${currentRoute === link.href ? "mm-link--active" : ""}`} onClick={() => setMenuOpen(false)}>
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
          <div className="mm-footer">
            <button
              className="btn btn-primary mm-cta"
              style={{ cursor: "pointer", width: "100%" }}
              onClick={() => { setMenuOpen(false); window.dispatchEvent(new CustomEvent("open-audit-popup")); }}
            >
              Get Free Audit →
            </button>
            <a href="mailto:hello@techgeekstudio.com" className="mm-email">hello@techgeekstudio.com</a>
          </div>
        </div>
      </div>

      <style>{`
        /* ── Core ── */
        .navbar { position:fixed; top:0; left:0; right:0; z-index:1000; padding:18px 0; transition:all 0.35s ease; }
        .navbar--scrolled { background:rgba(248,249,250,0.95); backdrop-filter:blur(24px); -webkit-backdrop-filter:blur(24px); border-bottom:1px solid rgba(67,56,202,0.18); padding:10px 0; box-shadow:0 1px 3px rgba(15,23,42,0.04), 0 4px 16px rgba(15,23,42,0.06); }
        .navbar__inner { display:flex; align-items:center; gap:1.25rem; max-width:1280px; margin:0 auto; padding:0 clamp(1rem,4vw,2.5rem); width:100%; }
        /* Logo */
        .navbar__logo { display:flex; align-items:center; min-height:36px; text-decoration:none; flex-shrink:0; }
        .navbar__logo-image { display:block; width:clamp(158px,14vw,190px); height:auto; }
        /* Desktop links */
        .navbar__links { display:flex; align-items:center; gap:0.1rem; list-style:none; margin:0 auto; flex:1; justify-content:center; }
        .navbar__item { position:relative; flex-shrink:0; }
        .navbar .navbar__contact-button.btn { font-size:0.82rem; padding:0.45rem 1rem; white-space:nowrap; word-break:normal; overflow-wrap:normal; }
        .navbar__link,.navbar__link--btn { display:flex; align-items:center; gap:4px; padding:7px 12px; color:#475569; font-size:0.875rem; font-weight:500; text-decoration:none; border-radius:8px; transition:color 0.2s,background 0.2s; background:none; border:none; cursor:pointer; font-family:inherit; white-space:nowrap; }
        .navbar__link:hover,.navbar__link--btn:hover { color:#0F172A; background:rgba(15, 23, 42, 0.06); }
        .navbar__link--active { color:#2563EB !important; }
        .nav-chevron { transition:transform 0.25s; flex-shrink:0; }
        .nav-chevron--up { transform:rotate(180deg); }
        .navbar__cta { flex-shrink:0; }
        .navbar__contact { display:flex; align-items:center; gap:0.5rem; flex-shrink:0; margin-right:0.35rem; }
        .navbar__contact-link { display:inline-flex; align-items:center; gap:6px; padding:6px 10px; border-radius:9px; color:#475569; font-size:0.82rem; font-weight:600; text-decoration:none; white-space:nowrap; transition:color .2s, background .2s; }
        .navbar__contact-link:hover { color:#0F172A; background:rgba(15,23,42,0.06); }
        .navbar__contact-link--wa { color:#25D366; }
        .navbar__contact-link--wa:hover { color:#1eb356; background:rgba(37,211,102,0.1); }
        @media (max-width:1320px) { .navbar__contact-text { display:none; } }
        @media (min-width:1101px) and (max-width:1240px) { .navbar__inner { gap:0.9rem; } .navbar__link,.navbar__link--btn { padding-inline:9px; } }
        @media (max-width:1024px) { .navbar__contact { display:none; } }
        /* Mobile CTA pill — hidden on desktop, shown on mobile */
        .navbar__mobile-cta { display:none; font-size:0.75rem; font-weight:700; color:#2563EB; background:rgba(37,99,235,0.1); border:1px solid rgba(37,99,235,0.3); border-radius:100px; padding:7px 14px; cursor:pointer; white-space:nowrap; flex-shrink:0; font-family:inherit; letter-spacing:0.01em; transition:all 0.2s; }
        .navbar__mobile-cta:hover { background:rgba(37,99,235,0.18); border-color:rgba(37,99,235,0.5); }
        /* Mega dropdown */
        .navbar__mega { position:absolute; top:calc(100% + 10px); left:50%; transform:translateX(-50%); background:#FFFFFF; border:1px solid rgba(67,56,202,0.25); border-radius:16px; padding:1.25rem; width:min(700px, calc(100vw - 32px)); max-height:calc(100dvh - 140px); overflow-y:auto; box-shadow:0 8px 16px rgba(15,23,42,0.06), 0 24px 56px rgba(15,23,42,0.14); display:flex; gap:0; z-index:200; }
        .navbar__mega-col { flex:1; min-width:0; }
        .navbar__mega-col--ai { flex:0 0 195px; }
        .navbar__mega-div { width:1px; background:rgba(67,56,202,0.2); margin:0 1rem; flex-shrink:0; }
        .navbar__mega-heading { display:flex; align-items:center; gap:6px; font-size:0.63rem; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#6B6B8E; margin-bottom:0.7rem; padding-bottom:0.5rem; border-bottom:1px solid rgba(15, 23, 42, 0.05); }
        .mega-dot { width:6px; height:6px; border-radius:50%; flex-shrink:0; }
        .mega-new { font-size:0.55rem; background:linear-gradient(90deg,#4338CA,#7C3AED); color:#fff; padding:1px 5px; border-radius:100px; font-weight:800; letter-spacing:0.06em; }
        .navbar__mega-grid { display:grid; grid-template-columns:1fr 1fr; gap:2px; }
        .navbar__mega-col--ai .navbar__mega-grid { grid-template-columns:1fr; }
        .mega-item { display:flex; align-items:flex-start; gap:9px; padding:7px 9px; border-radius:8px; text-decoration:none; transition:all 0.18s; }
        .mega-item:hover { background:rgba(37,99,235,0.06); }
        .mega-item:hover .mega-label { color:#2563EB; }
        .mega-item--ai:hover { background:rgba(67,56,202,0.08); }
        .mega-item--ai:hover .mega-label { color:#7C3AED; }
        .mega-icon { font-size:0.95rem; flex-shrink:0; line-height:1.5; }
        .mega-label { font-size:0.8rem; font-weight:600; color:#0F172A; transition:color 0.18s; }
        .mega-desc { font-size:0.68rem; color:#64748B; margin-top:1px; }
        .mega-view-all { display:block; margin-top:0.75rem; padding:0.4rem 0.7rem; background:rgba(67,56,202,0.1); border:1px solid rgba(67,56,202,0.25); border-radius:8px; color:#7C3AED; font-size:0.75rem; font-weight:600; text-align:center; text-decoration:none; transition:all 0.2s; }
        .mega-view-all:hover { background:rgba(67,56,202,0.2); color:#7C3AED; }
        /* Hamburger */
        .navbar__hamburger { display:none; flex-direction:column; gap:5px; background:none; border:none; cursor:pointer; padding:10px 12px; margin-left:8px; flex-shrink:0; min-width:44px; min-height:44px; align-items:center; justify-content:center; }
        .navbar__hamburger span { display:block; width:22px; height:2px; background:#0F172A; border-radius:2px; transition:all 0.3s; }
        .navbar__hamburger--open span:nth-child(1) { transform:rotate(45deg) translate(5px,5px); }
        .navbar__hamburger--open span:nth-child(2) { opacity:0; transform:scaleX(0); }
        .navbar__hamburger--open span:nth-child(3) { transform:rotate(-45deg) translate(5px,-5px); }
        /* Mobile menu */
        .mobile-menu { position:fixed; inset:0; background:rgba(248,249,250,0.99); z-index:999; opacity:0; pointer-events:none; transition:opacity 0.35s ease; overflow-y:auto; -webkit-overflow-scrolling:touch; }
        .mobile-menu--open { opacity:1; pointer-events:all; }
        .mobile-menu__inner { display:flex; flex-direction:column; min-height:100%; padding:80px clamp(16px,4vw,24px) calc(2rem + env(safe-area-inset-bottom, 0px)); }
        .mobile-menu__links { list-style:none; }
        .mm-item { border-bottom:1px solid rgba(67,56,202,0.1); opacity:0; transform:translateY(14px); transition:opacity 0.4s,transform 0.4s; }
        .mobile-menu--open .mm-item { opacity:1; transform:none; }
        .mm-link { display:flex; align-items:center; justify-content:space-between; padding:0.9rem 0; color:#0F172A; font-size:1.25rem; font-family:var(--font-syne,'Syne',sans-serif); font-weight:700; text-decoration:none; transition:color 0.2s; background:none; border:none; cursor:pointer; width:100%; }
        .mm-link:hover,.mm-link--open { color:#2563EB; }
        .mm-link--active { color:#2563EB; }
        .mm-chevron { transition:transform 0.3s; flex-shrink:0; }
        .mm-chevron--up { transform:rotate(180deg); }
        .mm-sub-panel { padding-bottom:0.75rem; display:flex; flex-direction:column; gap:1.25rem; }
        .mm-sub-group { display:flex; flex-direction:column; gap:2px; }
        .mm-sub-heading { font-size:0.62rem; font-weight:700; text-transform:uppercase; letter-spacing:0.1em; color:#2563EB; padding:4px 0 6px; }
        .mm-sub-heading--ai { color:#7C3AED; }
        .mm-sub-link { display:block; padding:7px 10px; color:#475569; font-size:0.9rem; text-decoration:none; border-radius:8px; transition:all 0.15s; }
        .mm-sub-link:hover { color:#0F172A; background:rgba(15,23,42,0.03); }
        .mm-sub-link--ai:hover { color:#7C3AED; background:rgba(67,56,202,0.08); }
        .mm-footer { margin-top:auto; padding-top:2rem; display:flex; flex-direction:column; align-items:center; gap:0.875rem; }
        .mm-cta { width:100%; text-align:center; justify-content:center; font-size:1rem; padding:0.875rem; }
        .mm-email { color:#4A4A6A; font-size:0.78rem; text-decoration:none; transition:color 0.2s; }
        .mm-email:hover { color:#2563EB; }
        /* Responsive breakpoints */
        @media (max-width: 1100px) {
          .navbar__links, .navbar__cta { display:none; }
          .navbar__hamburger { display:flex; }
          .navbar__mobile-cta { display:block; margin-left:auto; }
        }
        @media (min-width: 1101px) {
          .mobile-menu { display:none !important; }
        }
        @media (max-width: 480px) {
          .navbar__logo-image { width:158px; }
        }
        @media (max-width: 380px) {
          .navbar__mobile-cta { display:none; }
          .navbar__hamburger { margin-left:auto; }
          .navbar__inner { gap:0.5rem; }
        }
      `}</style>
    </>
  );
}


"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";

const tabs = [
  {
    label: "Digital Marketing",
    links: [
      { label: "SEO Services", href: "/services/seo" },
      { label: "PPC Advertising", href: "/services/ppc" },
      { label: "Social Media Marketing", href: "/services/social-media" },
      { label: "Content Marketing", href: "/services/content-marketing" },
      { label: "Web Design & Dev", href: "/services/web-design" },
      { label: "Email Marketing", href: "/services/seo#email" },
      { label: "Conversion Optimization", href: "/services/ppc#cro" },
      { label: "Brand Strategy", href: "/about" },
      { label: "Video Marketing", href: "/services/social-media#video" },
      { label: "Marketing Automation", href: "/services/seo#automation" },
      { label: "Analytics & Reporting", href: "/services/seo#analytics" },
      { label: "Influencer Marketing", href: "/services/social-media#influencer" },
    ],
  },
  {
    label: "SEO Services",
    links: [
      { label: "Local SEO", href: "/services/seo#local" },
      { label: "Technical SEO", href: "/services/seo#technical" },
      { label: "On-Page SEO", href: "/services/seo#onpage" },
      { label: "Off-Page SEO", href: "/services/seo#offpage" },
      { label: "Link Building", href: "/services/seo#links" },
      { label: "National SEO", href: "/services/seo#national" },
      { label: "E-commerce SEO", href: "/services/seo#ecommerce" },
      { label: "International SEO", href: "/services/seo#international" },
      { label: "Voice Search SEO", href: "/services/seo#voice" },
      { label: "Mobile SEO", href: "/services/seo#mobile" },
      { label: "WordPress SEO", href: "/services/seo#wordpress" },
      { label: "Shopify SEO", href: "/services/seo#shopify" },
      { label: "GMB Optimization", href: "/services/seo#gmb" },
      { label: "Schema Markup", href: "/services/seo#schema" },
      { label: "Core Web Vitals", href: "/services/seo#cwv" },
    ],
  },
  {
    label: "PPC & Ads",
    links: [
      { label: "Google Ads", href: "/services/ppc#google" },
      { label: "Facebook Ads", href: "/services/ppc#facebook" },
      { label: "Instagram Ads", href: "/services/ppc#instagram" },
      { label: "LinkedIn Ads", href: "/services/ppc#linkedin" },
      { label: "YouTube Ads", href: "/services/ppc#youtube" },
      { label: "Twitter/X Ads", href: "/services/ppc#twitter" },
      { label: "Microsoft Ads", href: "/services/ppc#microsoft" },
      { label: "Shopping Campaigns", href: "/services/ppc#shopping" },
      { label: "Display Advertising", href: "/services/ppc#display" },
      { label: "Retargeting & Remarketing", href: "/services/ppc#retargeting" },
      { label: "Programmatic Ads", href: "/services/ppc#programmatic" },
      { label: "App Campaigns", href: "/services/ppc#app" },
    ],
  },
  {
    label: "Social Media",
    links: [
      { label: "Facebook Marketing", href: "/services/social-media#facebook" },
      { label: "Instagram Marketing", href: "/services/social-media#instagram" },
      { label: "LinkedIn Marketing", href: "/services/social-media#linkedin" },
      { label: "Twitter/X Marketing", href: "/services/social-media#twitter" },
      { label: "YouTube Marketing", href: "/services/social-media#youtube" },
      { label: "TikTok Marketing", href: "/services/social-media#tiktok" },
      { label: "Pinterest Marketing", href: "/services/social-media#pinterest" },
      { label: "WhatsApp Marketing", href: "/services/social-media#whatsapp" },
      { label: "Community Management", href: "/services/social-media#community" },
      { label: "Social Media Audit", href: "/services/social-media#audit" },
      { label: "Influencer Campaigns", href: "/services/social-media#influencer" },
      { label: "Snapchat Ads", href: "/services/social-media#snapchat" },
    ],
  },
  {
    label: "Industries",
    links: [
      { label: "E-commerce", href: "/services/seo#ecommerce" },
      { label: "Healthcare", href: "/services/seo#healthcare" },
      { label: "Real Estate", href: "/services/seo#realestate" },
      { label: "Education & EdTech", href: "/services/seo#education" },
      { label: "Finance & Fintech", href: "/services/seo#finance" },
      { label: "SaaS & Tech", href: "/services/seo#saas" },
      { label: "Retail & D2C", href: "/services/seo#retail" },
      { label: "Hospitality & Travel", href: "/services/seo#hospitality" },
      { label: "Automotive", href: "/services/seo#automotive" },
      { label: "Legal & Law Firms", href: "/services/seo#legal" },
      { label: "Manufacturing", href: "/services/seo#manufacturing" },
      { label: "Startups", href: "/services/seo#startups" },
      { label: "Non-Profit", href: "/services/seo#nonprofit" },
      { label: "Fashion & Lifestyle", href: "/services/seo#fashion" },
      { label: "Food & Restaurant", href: "/services/seo#food" },
    ],
  },
  {
    label: "Locations",
    links: [
      { label: "Mumbai", href: "/locations/mumbai" },
      { label: "Delhi", href: "/locations/delhi" },
      { label: "Bangalore", href: "/locations/bangalore" },
      { label: "Hyderabad", href: "/locations/hyderabad" },
      { label: "Chennai", href: "/locations/chennai" },
      { label: "Pune", href: "/locations/pune" },
      { label: "Ahmedabad", href: "/locations/ahmedabad" },
      { label: "Kolkata", href: "/locations/kolkata" },
      { label: "Dubai", href: "/locations/dubai" },
      { label: "London", href: "/locations/london" },
      { label: "New York", href: "/locations/new-york" },
      { label: "Toronto", href: "/locations/toronto" },
      { label: "Sydney", href: "/locations/sydney" },
      { label: "Singapore", href: "/locations/singapore" },
      { label: "Frankfurt", href: "/locations/frankfurt" },
    ],
  },
  {
    label: "Web Design",
    links: [
      { label: "WordPress Development", href: "/services/web-design#wordpress" },
      { label: "Shopify Development", href: "/services/web-design#shopify" },
      { label: "Custom Web Design", href: "/services/web-design#custom" },
      { label: "Landing Page Design", href: "/services/web-design#landing" },
      { label: "UI/UX Design", href: "/services/web-design#uiux" },
      { label: "Responsive Design", href: "/services/web-design#responsive" },
      { label: "WooCommerce", href: "/services/web-design#woo" },
      { label: "Headless CMS", href: "/services/web-design#headless" },
      { label: "Website Audit", href: "/services/web-design#audit" },
      { label: "Speed Optimization", href: "/services/web-design#speed" },
      { label: "Mobile App Design", href: "/services/web-design#app" },
      { label: "E-commerce Development", href: "/services/web-design#ecommerce" },
    ],
  },
];

const HIDDEN_ON = ["/dashboard", "/login", "/forgot-password", "/reset-password"];

export default function QuickLinksSection() {
  const pathname = usePathname();
  const [active, setActive] = useState(0);
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;

  return (
    <section
      style={{
        background: "var(--color-bg-card)",
        borderTop: "1px solid var(--color-border)",
        borderBottom: "1px solid var(--color-border)",
        padding: "40px 0",
      }}
      aria-label="Quick Links Navigation"
    >
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px" }}>

        {/* Header */}
        <div style={{ marginBottom: 24, display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 3,
              height: 20,
              background: "linear-gradient(180deg, #0AFF9D, #7B2FFF)",
              borderRadius: 2,
              flexShrink: 0,
            }}
          />
          <p
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "var(--color-text-secondary)",
            }}
          >
            Quick Navigation
          </p>
        </div>

        {/* Tabs — horizontal scroll on mobile */}
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginBottom: 24,
          }}
        >
          {tabs.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActive(i)}
              style={{
                padding: "7px 16px",
                borderRadius: "var(--radius-sm)",
                border: active === i
                  ? "1px solid rgba(10,255,157,0.5)"
                  : "1px solid var(--color-border)",
                background: active === i
                  ? "rgba(10,255,157,0.08)"
                  : "transparent",
                color: active === i
                  ? "var(--color-primary)"
                  : "var(--color-text-secondary)",
                fontSize: "0.8rem",
                fontWeight: active === i ? 600 : 400,
                fontFamily: "var(--font-body)",
                cursor: "pointer",
                transition: "all var(--transition-fast)",
                whiteSpace: "nowrap",
                letterSpacing: "0.01em",
              }}
              onMouseEnter={(e) => {
                if (active !== i) {
                  (e.currentTarget as HTMLButtonElement).style.borderColor =
                    "rgba(123,47,255,0.5)";
                  (e.currentTarget as HTMLButtonElement).style.color =
                    "var(--color-text-primary)";
                }
              }}
              onMouseLeave={(e) => {
                if (active !== i) {
                  (e.currentTarget as HTMLButtonElement).style.borderColor =
                    "var(--color-border)";
                  (e.currentTarget as HTMLButtonElement).style.color =
                    "var(--color-text-secondary)";
                }
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div
          style={{
            height: 1,
            background:
              "linear-gradient(90deg, rgba(10,255,157,0.3), rgba(123,47,255,0.2), transparent)",
            marginBottom: 20,
          }}
        />

        {/* Links */}
        <div style={{ lineHeight: 2 }}>
          {tabs[active].links.map((link, i) => (
            <span key={link.href} style={{ display: "inline" }}>
              <Link
                href={link.href}
                style={{
                  color: "var(--color-text-secondary)",
                  textDecoration: "none",
                  fontSize: "0.825rem",
                  fontWeight: 400,
                  transition: "color var(--transition-fast)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.color =
                    "var(--color-primary)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.color =
                    "var(--color-text-secondary)";
                }}
              >
                {link.label}
              </Link>
              {i < tabs[active].links.length - 1 && (
                <span
                  style={{
                    color: "rgba(123,47,255,0.4)",
                    margin: "0 10px",
                    fontSize: "0.7rem",
                    userSelect: "none",
                  }}
                >
                  |
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

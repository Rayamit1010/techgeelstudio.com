"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";

type FieldType = "text" | "textarea" | "image" | "email" | "tel" | "url" | "number";

interface PageField {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  rows?: number;
}

interface PageSection {
  title: string;
  icon: string;
  fields: PageField[];
}

interface PageDef {
  slug: string;
  name: string;
  icon: string;
  sections: PageSection[];
}

// ─── Per-page field definitions ───────────────────────────────────────────────
const PAGE_DEFS: PageDef[] = [
  {
    slug: "home",
    name: "Homepage",
    icon: "🏠",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "India's #1 AI-Powered Marketing Agency" },
          { key: "hero_title", label: "Main Heading", type: "text", placeholder: "We Make Brands Rank, Convert & Dominate" },
          { key: "hero_subtitle", label: "Subtitle / Description", type: "textarea", placeholder: "India's smartest AI-powered digital marketing studio…", rows: 3 },
          { key: "hero_cta_primary", label: "Primary CTA Button", type: "text", placeholder: "Get Free Audit" },
          { key: "hero_cta_secondary", label: "Secondary CTA Button", type: "text", placeholder: "View Case Studies" },
          { key: "hero_social_proof", label: "Social Proof Text", type: "text", placeholder: "Trusted by 500+ brands across India" },
        ],
      },
      {
        title: "Stats Bar",
        icon: "📊",
        fields: [
          { key: "stat_brands_value", label: "Stat 1 Value", type: "text", placeholder: "500+" },
          { key: "stat_brands_label", label: "Stat 1 Label", type: "text", placeholder: "Brands Scaled" },
          { key: "stat_traffic_value", label: "Stat 2 Value", type: "text", placeholder: "10M+" },
          { key: "stat_traffic_label", label: "Stat 2 Label", type: "text", placeholder: "Traffic Generated" },
          { key: "stat_retention_value", label: "Stat 3 Value", type: "text", placeholder: "98%" },
          { key: "stat_retention_label", label: "Stat 3 Label", type: "text", placeholder: "Retention Rate" },
          { key: "stat_revenue_value", label: "Stat 4 Value", type: "text", placeholder: "50Cr+" },
          { key: "stat_revenue_label", label: "Stat 4 Label", type: "text", placeholder: "Revenue Driven" },
        ],
      },
      {
        title: "Services Preview",
        icon: "⚙️",
        fields: [
          { key: "services_section_title", label: "Section Title", type: "text", placeholder: "What We Do Best" },
          { key: "services_section_subtitle", label: "Section Subtitle", type: "text", placeholder: "Six core disciplines. One integrated strategy." },
        ],
      },
      {
        title: "Portfolio / Case Studies",
        icon: "📁",
        fields: [
          { key: "portfolio_section_title", label: "Section Title", type: "text", placeholder: "Results That Speak for Themselves" },
          { key: "portfolio_section_subtitle", label: "Section Subtitle", type: "text", placeholder: "Real brands. Real numbers." },
          { key: "portfolio_cta", label: "CTA Button Text", type: "text", placeholder: "View All Case Studies" },
        ],
      },
      {
        title: "Testimonials",
        icon: "⭐",
        fields: [
          { key: "testimonials_section_title", label: "Section Title", type: "text", placeholder: "What Our Clients Say" },
          { key: "testimonials_section_subtitle", label: "Section Subtitle", type: "text", placeholder: "500+ brands trust TechGeekStudio" },
        ],
      },
      {
        title: "Blog Preview",
        icon: "📝",
        fields: [
          { key: "blog_section_title", label: "Section Title", type: "text", placeholder: "Insights from Our AI Lab" },
          { key: "blog_cta", label: "CTA Button Text", type: "text", placeholder: "Read All Articles" },
        ],
      },
    ],
  },
  {
    slug: "about",
    name: "About Page",
    icon: "👥",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "About TechGeekStudio" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "We're the AI-Powered Studio Changing Digital Marketing in India" },
          { key: "hero_subtitle", label: "Hero Subtitle", type: "textarea", rows: 3, placeholder: "Born in 2020, TechGeekStudio combines cutting-edge AI..." },
          { key: "hero_image", label: "Hero / Team Image", type: "image" },
        ],
      },
      {
        title: "Our Story",
        icon: "📖",
        fields: [
          { key: "story_title", label: "Section Title", type: "text", placeholder: "From a Bedroom Studio to India's AI Marketing Leader" },
          { key: "story_text", label: "Story Text", type: "textarea", rows: 5, placeholder: "Founded by..." },
          { key: "story_image", label: "Story Image", type: "image" },
        ],
      },
      {
        title: "Vision & Mission",
        icon: "🎯",
        fields: [
          { key: "vision_title", label: "Vision Title", type: "text", placeholder: "Our Vision" },
          { key: "vision_text", label: "Vision Text", type: "textarea", rows: 3, placeholder: "To democratize AI-powered marketing..." },
          { key: "mission_title", label: "Mission Title", type: "text", placeholder: "Our Mission" },
          { key: "mission_text", label: "Mission Text", type: "textarea", rows: 3, placeholder: "We engineer data-driven growth strategies..." },
        ],
      },
      {
        title: "Core Values",
        icon: "💎",
        fields: [
          { key: "value1_title", label: "Value 1 Title", type: "text", placeholder: "AI-First Thinking" },
          { key: "value1_text", label: "Value 1 Description", type: "textarea", rows: 2, placeholder: "We use AI at every step..." },
          { key: "value2_title", label: "Value 2 Title", type: "text", placeholder: "Radical Transparency" },
          { key: "value2_text", label: "Value 2 Description", type: "textarea", rows: 2, placeholder: "Real-time dashboards..." },
          { key: "value3_title", label: "Value 3 Title", type: "text", placeholder: "Results Over Vanity" },
          { key: "value3_text", label: "Value 3 Description", type: "textarea", rows: 2, placeholder: "We optimize for revenue..." },
        ],
      },
      {
        title: "Team Section",
        icon: "🧑‍💼",
        fields: [
          { key: "team_section_title", label: "Section Title", type: "text", placeholder: "Meet the Minds Behind the Magic" },
          { key: "team_section_subtitle", label: "Section Subtitle", type: "text", placeholder: "Our team of AI specialists, strategists, and creatives" },
        ],
      },
    ],
  },
  {
    slug: "services/seo",
    name: "SEO Services",
    icon: "🔍",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "SEO Services" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Rank #1 on Google with AI-Powered SEO" },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 3, placeholder: "Technical SEO, content strategy, and authority building..." },
          { key: "hero_cta", label: "CTA Button Text", type: "text", placeholder: "Get Free SEO Audit" },
          { key: "hero_image", label: "Hero Image", type: "image" },
        ],
      },
      {
        title: "Service Overview",
        icon: "📋",
        fields: [
          { key: "overview_title", label: "Overview Title", type: "text", placeholder: "What's Included in Our SEO Service" },
          { key: "overview_text", label: "Overview Description", type: "textarea", rows: 4, placeholder: "Our AI-powered SEO service covers..." },
        ],
      },
      {
        title: "Process Steps",
        icon: "⚙️",
        fields: [
          { key: "step1_title", label: "Step 1 Title", type: "text", placeholder: "Technical SEO Audit" },
          { key: "step1_desc", label: "Step 1 Description", type: "textarea", rows: 2, placeholder: "Full crawl of your site..." },
          { key: "step2_title", label: "Step 2 Title", type: "text", placeholder: "Keyword Research & Strategy" },
          { key: "step2_desc", label: "Step 2 Description", type: "textarea", rows: 2, placeholder: "AI-powered keyword clustering..." },
          { key: "step3_title", label: "Step 3 Title", type: "text", placeholder: "On-Page Optimization" },
          { key: "step3_desc", label: "Step 3 Description", type: "textarea", rows: 2, placeholder: "Optimize every page..." },
          { key: "step4_title", label: "Step 4 Title", type: "text", placeholder: "Link Building" },
          { key: "step4_desc", label: "Step 4 Description", type: "textarea", rows: 2, placeholder: "White-hat authority building..." },
        ],
      },
      {
        title: "Results / Stats",
        icon: "📈",
        fields: [
          { key: "result1_value", label: "Result 1 Value", type: "text", placeholder: "+340%" },
          { key: "result1_label", label: "Result 1 Label", type: "text", placeholder: "Average Traffic Increase" },
          { key: "result2_value", label: "Result 2 Value", type: "text", placeholder: "#1" },
          { key: "result2_label", label: "Result 2 Label", type: "text", placeholder: "Average Ranking Position" },
          { key: "result3_value", label: "Result 3 Value", type: "text", placeholder: "6x" },
          { key: "result3_label", label: "Result 3 Label", type: "text", placeholder: "ROI on SEO Spend" },
        ],
      },
    ],
  },
  {
    slug: "services/ppc",
    name: "PPC & Google Ads",
    icon: "💰",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "PPC & Google Ads" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Maximum ROAS with AI-Optimized PPC" },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 3, placeholder: "Data-driven paid campaigns across Google, Meta, and YouTube..." },
          { key: "hero_cta", label: "CTA Button Text", type: "text", placeholder: "Get Free PPC Audit" },
          { key: "hero_image", label: "Hero Image", type: "image" },
        ],
      },
      {
        title: "Process Steps",
        icon: "⚙️",
        fields: [
          { key: "step1_title", label: "Step 1 Title", type: "text", placeholder: "Account Audit & Strategy" },
          { key: "step1_desc", label: "Step 1 Description", type: "textarea", rows: 2 },
          { key: "step2_title", label: "Step 2 Title", type: "text", placeholder: "Campaign Setup & Launch" },
          { key: "step2_desc", label: "Step 2 Description", type: "textarea", rows: 2 },
          { key: "step3_title", label: "Step 3 Title", type: "text", placeholder: "AI Bid Optimization" },
          { key: "step3_desc", label: "Step 3 Description", type: "textarea", rows: 2 },
          { key: "step4_title", label: "Step 4 Title", type: "text", placeholder: "Reporting & Scale" },
          { key: "step4_desc", label: "Step 4 Description", type: "textarea", rows: 2 },
        ],
      },
    ],
  },
  {
    slug: "services/social-media",
    name: "Social Media Marketing",
    icon: "📱",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "Social Media Marketing" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Build Your Brand on Every Platform" },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 3 },
          { key: "hero_cta", label: "CTA Button Text", type: "text", placeholder: "Get Free Social Audit" },
          { key: "hero_image", label: "Hero Image", type: "image" },
        ],
      },
      {
        title: "Service Details",
        icon: "📋",
        fields: [
          { key: "overview_title", label: "Overview Title", type: "text" },
          { key: "overview_text", label: "Overview Description", type: "textarea", rows: 4 },
          { key: "platforms_covered", label: "Platforms Covered", type: "text", placeholder: "Instagram, Facebook, LinkedIn, Twitter/X, YouTube" },
        ],
      },
    ],
  },
  {
    slug: "services/web-design",
    name: "Web Design & Development",
    icon: "💻",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "Web Design & Development" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Websites That Convert, Not Just Look Good" },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 3 },
          { key: "hero_cta", label: "CTA Button Text", type: "text", placeholder: "Get Free Website Audit" },
          { key: "hero_image", label: "Hero Image", type: "image" },
        ],
      },
      {
        title: "Tech Stack",
        icon: "⚙️",
        fields: [
          { key: "tech_stack_title", label: "Tech Stack Title", type: "text", placeholder: "Built with Modern Tech" },
          { key: "tech_stack_desc", label: "Tech Stack Description", type: "textarea", rows: 3 },
        ],
      },
    ],
  },
  {
    slug: "services/content-marketing",
    name: "Content Marketing",
    icon: "✍️",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "Content Marketing" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "AI-Written, Human-Refined Content That Ranks" },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 3 },
          { key: "hero_cta", label: "CTA Button Text", type: "text", placeholder: "Start Content Strategy" },
          { key: "hero_image", label: "Hero Image", type: "image" },
        ],
      },
      {
        title: "Content Types",
        icon: "📋",
        fields: [
          { key: "content_types_title", label: "Section Title", type: "text", placeholder: "Content We Create" },
          { key: "content_types_desc", label: "Description", type: "textarea", rows: 3 },
        ],
      },
    ],
  },
  {
    slug: "portfolio",
    name: "Portfolio",
    icon: "📁",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "Case Studies" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Results That Speak for Themselves" },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 2 },
        ],
      },
      {
        title: "Filter Labels",
        icon: "🏷️",
        fields: [
          { key: "filter_all", label: '"All" Tab Label', type: "text", placeholder: "All Work" },
          { key: "filter_seo", label: '"SEO" Tab Label', type: "text", placeholder: "SEO" },
          { key: "filter_ppc", label: '"PPC" Tab Label', type: "text", placeholder: "PPC" },
          { key: "filter_social", label: '"Social" Tab Label', type: "text", placeholder: "Social Media" },
          { key: "filter_web", label: '"Web" Tab Label', type: "text", placeholder: "Web Design" },
        ],
      },
    ],
  },
  {
    slug: "blog",
    name: "Blog",
    icon: "📝",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "Our Blog" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Insights from Our AI Lab" },
          { key: "hero_subtitle", label: "Subtitle", type: "text", placeholder: "SEO tips, AI updates, and digital marketing strategies" },
        ],
      },
    ],
  },
  {
    slug: "pricing",
    name: "Pricing",
    icon: "💳",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "Pricing" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Transparent Pricing. No Hidden Fees." },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 2, placeholder: "Pick a plan that fits your growth goals." },
        ],
      },
      {
        title: "Pricing Toggle Labels",
        icon: "🔄",
        fields: [
          { key: "billing_monthly_label", label: "Monthly Label", type: "text", placeholder: "Monthly" },
          { key: "billing_annual_label", label: "Annual Label", type: "text", placeholder: "Annual (Save 20%)" },
        ],
      },
    ],
  },
  {
    slug: "contact",
    name: "Contact",
    icon: "📞",
    sections: [
      {
        title: "Hero Section",
        icon: "🚀",
        fields: [
          { key: "hero_badge", label: "Badge Text", type: "text", placeholder: "Contact Us" },
          { key: "hero_title", label: "Page Heading", type: "text", placeholder: "Let's Build Something Amazing Together" },
          { key: "hero_subtitle", label: "Subtitle", type: "textarea", rows: 2, placeholder: "Get a free consultation with our AI marketing experts." },
        ],
      },
      {
        title: "Contact Details",
        icon: "📋",
        fields: [
          { key: "contact_email", label: "Email Address", type: "email", placeholder: "hello@techgeekstudio.com" },
          { key: "contact_phone", label: "Phone Number", type: "tel", placeholder: "+91 XXXXX XXXXX" },
          { key: "contact_whatsapp", label: "WhatsApp Number", type: "tel", placeholder: "+91 XXXXX XXXXX" },
          { key: "contact_address", label: "Office Address", type: "textarea", rows: 3, placeholder: "Full office address..." },
          { key: "contact_hours", label: "Working Hours", type: "text", placeholder: "Mon–Sat: 9 AM – 7 PM IST" },
        ],
      },
      {
        title: "Form Labels",
        icon: "📝",
        fields: [
          { key: "form_heading", label: "Form Heading", type: "text", placeholder: "Send Us a Message" },
          { key: "form_subtext", label: "Form Subtext", type: "text", placeholder: "We typically reply within 2 hours." },
          { key: "form_cta_button", label: "Submit Button Text", type: "text", placeholder: "Send Message →" },
        ],
      },
    ],
  },
];

// ─── Image Upload Component ───────────────────────────────────────────────────
function ImageField({
  value,
  onChange,
  label,
  token,
  backend,
}: {
  value: string;
  onChange: (url: string) => void;
  label: string;
  token: string;
  backend: string;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "pages");
      const res = await fetch(`${backend}/api/dashboard/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      onChange(data.url || data.path || "");
    } catch {
      setError("Upload failed. Check backend.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="img-field">
      <label>{label}</label>
      {value && (
        <div className="img-preview-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="preview" className="img-preview" />
          <button className="img-remove" onClick={() => onChange("")} title="Remove">✕</button>
        </div>
      )}
      <div className="img-upload-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or upload below"
        />
        <button className="btn-upload" onClick={() => inputRef.current?.click()} disabled={uploading}>
          {uploading ? "Uploading…" : "📤 Upload"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
        />
      </div>
      {error && <span className="img-error">{error}</span>}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function PagesEditorPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [activeSlug, setActiveSlug] = useState<string>("home");
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [allContent, setAllContent] = useState<Record<string, Record<string, string>>>({});
  const [metaAll, setMetaAll] = useState<Record<string, { title: string; desc: string }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"" | "saved" | "error">("");

  const activeDef = PAGE_DEFS.find((p) => p.slug === activeSlug)!;
  const editContent = allContent[activeSlug] || {};
  const metaData = metaAll[activeSlug] || { title: "", desc: "" };

  const fetchPages = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/pages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const raw = await res.json();
      const list: { slug: string; content: Record<string, string>; meta_title: string; meta_description: string }[] =
        raw?.data || raw || [];
      const contentMap: Record<string, Record<string, string>> = {};
      const metaMap: Record<string, { title: string; desc: string }> = {};
      for (const p of list) {
        contentMap[p.slug] = p.content || {};
        metaMap[p.slug] = { title: p.meta_title || "", desc: p.meta_description || "" };
      }
      setAllContent(contentMap);
      setMetaAll(metaMap);
    } finally {
      setLoading(false);
    }
  }, [token, BACKEND]);

  useEffect(() => { fetchPages(); }, [fetchPages]);

  const setField = (key: string, val: string) => {
    setAllContent((prev) => ({ ...prev, [activeSlug]: { ...(prev[activeSlug] || {}), [key]: val } }));
  };

  const setMeta = (field: "title" | "desc", val: string) => {
    setMetaAll((prev) => ({ ...prev, [activeSlug]: { ...(prev[activeSlug] || { title: "", desc: "" }), [field]: val } }));
  };

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    setSaveStatus("");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/pages/${activeSlug}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          content: editContent,
          meta_title: metaData.title,
          meta_description: metaData.desc,
        }),
      });
      setSaveStatus(res.ok ? "saved" : "error");
    } catch { setSaveStatus("error"); }
    finally { setSaving(false); setTimeout(() => setSaveStatus(""), 4000); }
  };

  return (
    <div className="dash-page">
      <div className="dash-page__header">
        <div>
          <h1 className="dash-page__title">Page Content Editor</h1>
          <p className="dash-page__subtitle">Edit every section on every page — no coding needed. Changes go live instantly.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {saveStatus === "saved" && <span className="status-saved">✓ Saved</span>}
          {saveStatus === "error" && <span className="status-error">✗ Save failed</span>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "💾 Save Page"}
          </button>
        </div>
      </div>

      <div className="pe-layout">
        {/* ── Page List Sidebar ── */}
        <aside className="pe-sidebar">
          <div className="pe-sidebar__label">Pages</div>
          {PAGE_DEFS.map((p) => (
            <button
              key={p.slug}
              className={`pe-nav-item ${activeSlug === p.slug ? "active" : ""}`}
              onClick={() => { setActiveSlug(p.slug); setOpenSection(null); setSaveStatus(""); }}
            >
              <span className="pe-nav-icon">{p.icon}</span>
              <div>
                <div className="pe-nav-name">{p.name}</div>
                <div className="pe-nav-slug">/{p.slug}</div>
              </div>
            </button>
          ))}
        </aside>

        {/* ── Section Editor ── */}
        <div className="pe-editor">
          {loading ? (
            <div className="pe-loading">{[1,2,3].map((i) => <div key={i} className="section-skeleton" />)}</div>
          ) : (
            <>
              <div className="pe-page-header">
                <span className="pe-page-icon">{activeDef.icon}</span>
                <div>
                  <h2 className="pe-page-title">{activeDef.name}</h2>
                  <span className="pe-page-slug">/{activeDef.slug}</span>
                </div>
              </div>

              {/* Sections */}
              {activeDef.sections.map((sec) => {
                const isOpen = openSection === sec.title;
                return (
                  <div key={sec.title} className="pe-section card">
                    <button
                      className="pe-section__toggle"
                      onClick={() => setOpenSection(isOpen ? null : sec.title)}
                    >
                      <span className="pe-section__title">
                        <span>{sec.icon}</span> {sec.title}
                      </span>
                      <svg
                        width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                        style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    {isOpen && (
                      <div className="pe-section__body">
                        {sec.fields.map((field) => (
                          field.type === "image" ? (
                            <ImageField
                              key={field.key}
                              value={editContent[field.key] || ""}
                              onChange={(url) => setField(field.key, url)}
                              label={field.label}
                              token={token || ""}
                              backend={BACKEND}
                            />
                          ) : field.type === "textarea" ? (
                            <div key={field.key} className="form-group">
                              <label>{field.label}</label>
                              <textarea
                                value={editContent[field.key] || ""}
                                onChange={(e) => setField(field.key, e.target.value)}
                                placeholder={field.placeholder}
                                rows={field.rows || 3}
                              />
                            </div>
                          ) : (
                            <div key={field.key} className="form-group">
                              <label>{field.label}</label>
                              <input
                                type={field.type}
                                value={editContent[field.key] || ""}
                                onChange={(e) => setField(field.key, e.target.value)}
                                placeholder={field.placeholder}
                              />
                            </div>
                          )
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* SEO Meta */}
              <div className="pe-section card">
                <button
                  className="pe-section__toggle"
                  onClick={() => setOpenSection(openSection === "__seo" ? null : "__seo")}
                >
                  <span className="pe-section__title"><span>🔍</span> SEO Meta Tags</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
                    style={{ transform: openSection === "__seo" ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>
                {openSection === "__seo" && (
                  <div className="pe-section__body">
                    <div className="form-group">
                      <label>Meta Title</label>
                      <input
                        value={metaData.title}
                        onChange={(e) => setMeta("title", e.target.value)}
                        placeholder="SEO title (max 60 chars)"
                        maxLength={70}
                      />
                      <span className="char-count" style={{ color: metaData.title.length > 60 ? "#FF3CAC" : "var(--color-text-muted)" }}>
                        {metaData.title.length}/60
                      </span>
                    </div>
                    <div className="form-group">
                      <label>Meta Description</label>
                      <textarea
                        value={metaData.desc}
                        onChange={(e) => setMeta("desc", e.target.value)}
                        placeholder="SEO description (max 160 chars)"
                        rows={3}
                        maxLength={180}
                      />
                      <span className="char-count" style={{ color: metaData.desc.length > 160 ? "#FF3CAC" : "var(--color-text-muted)" }}>
                        {metaData.desc.length}/160
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        .dash-page__header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:2rem;gap:1rem;flex-wrap:wrap}
        .dash-page__title{font-size:1.5rem;font-weight:700}
        .dash-page__subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .pe-layout{display:grid;grid-template-columns:220px 1fr;gap:1.5rem;align-items:start}
        .pe-sidebar{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);padding:0.75rem;position:sticky;top:80px;max-height:calc(100vh - 120px);overflow-y:auto}
        .pe-sidebar__label{font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--color-text-muted);padding:0.5rem 0.75rem;margin-bottom:0.25rem}
        .pe-nav-item{width:100%;display:flex;align-items:center;gap:0.625rem;padding:0.5rem 0.75rem;border-radius:var(--radius-md);border:none;background:transparent;cursor:pointer;transition:background 0.2s;text-align:left}
        .pe-nav-item:hover{background:var(--color-bg)}
        .pe-nav-item.active{background:rgba(10,255,157,0.1);border:1px solid rgba(10,255,157,0.2)}
        .pe-nav-icon{font-size:1rem;flex-shrink:0}
        .pe-nav-name{font-size:0.8rem;font-weight:600;color:var(--color-text-primary)}
        .pe-nav-slug{font-size:0.65rem;color:var(--color-text-muted);font-family:var(--font-mono)}
        .pe-editor{display:flex;flex-direction:column;gap:0.75rem}
        .pe-page-header{display:flex;align-items:center;gap:0.875rem;margin-bottom:0.5rem}
        .pe-page-icon{font-size:2rem}
        .pe-page-title{font-size:1.15rem;font-weight:700;margin-bottom:0.15rem}
        .pe-page-slug{font-size:0.75rem;font-family:var(--font-mono);color:var(--color-text-muted)}
        .pe-section{padding:0;overflow:hidden}
        .pe-section__toggle{width:100%;display:flex;justify-content:space-between;align-items:center;padding:1rem 1.25rem;background:transparent;border:none;cursor:pointer;color:var(--color-text-primary);font-family:var(--font-body)}
        .pe-section__toggle:hover{background:rgba(255,255,255,0.02)}
        .pe-section__title{display:flex;align-items:center;gap:0.5rem;font-weight:600;font-size:0.9rem}
        .pe-section__body{padding:0 1.25rem 1.25rem;display:flex;flex-direction:column;gap:1rem;border-top:1px solid var(--color-border)}
        .form-group{display:flex;flex-direction:column;gap:0.3rem}
        .form-group label{font-size:0.75rem;font-weight:600;color:var(--color-text-secondary)}
        .form-group input,.form-group textarea{padding:0.6rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.875rem;font-family:var(--font-body);outline:none;transition:border-color 0.2s;resize:vertical}
        .form-group input:focus,.form-group textarea:focus{border-color:var(--color-mint)}
        .char-count{font-size:0.7rem;color:var(--color-text-muted);text-align:right}
        .img-field{display:flex;flex-direction:column;gap:0.5rem}
        .img-field>label{font-size:0.75rem;font-weight:600;color:var(--color-text-secondary)}
        .img-preview-wrap{position:relative;width:fit-content}
        .img-preview{max-height:120px;max-width:300px;border-radius:var(--radius-md);border:1px solid var(--color-border);object-fit:cover}
        .img-remove{position:absolute;top:-8px;right:-8px;width:20px;height:20px;border-radius:50%;background:#FF3CAC;border:none;cursor:pointer;font-size:0.6rem;color:#fff;display:flex;align-items:center;justify-content:center}
        .img-upload-row{display:flex;gap:0.5rem;align-items:center}
        .img-upload-row input{flex:1;padding:0.55rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;outline:none;transition:border-color 0.2s}
        .img-upload-row input:focus{border-color:var(--color-mint)}
        .btn-upload{padding:0.55rem 1rem;background:rgba(10,255,157,0.1);border:1px solid rgba(10,255,157,0.3);border-radius:var(--radius-md);cursor:pointer;font-size:0.8rem;font-weight:600;color:var(--color-mint);white-space:nowrap;transition:all 0.2s}
        .btn-upload:hover:not(:disabled){background:rgba(10,255,157,0.2)}
        .btn-upload:disabled{opacity:0.5;cursor:not-allowed}
        .img-error{font-size:0.75rem;color:#FF3CAC}
        .section-skeleton{height:56px;background:var(--color-bg-card);border-radius:var(--radius-lg);animation:shimmer 1.5s infinite;margin-bottom:0.75rem}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        .status-saved{font-size:0.8rem;color:#0AFF9D;font-weight:600}
        .status-error{font-size:0.8rem;color:#FF3CAC;font-weight:600}
        @media(max-width:900px){.pe-layout{grid-template-columns:1fr}.pe-sidebar{position:static;max-height:none;display:flex;flex-wrap:wrap;gap:0.5rem;padding:0.75rem}.pe-nav-item{width:auto;flex-shrink:0}}
      `}</style>
    </div>
  );
}

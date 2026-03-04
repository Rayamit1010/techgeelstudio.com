"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface ApiKeyConfig {
  key: string;
  name: string;
  icon: string;
  category: string;
  description: string;
  placeholder: string;
  docsUrl?: string;
  isMultiField?: boolean;
  subFields?: { key: string; label: string; placeholder: string; type?: string }[];
}

const API_KEYS_CONFIG: ApiKeyConfig[] = [
  // AI
  {
    key: "ANTHROPIC_API_KEY",
    name: "Claude (Anthropic)",
    icon: "🧠",
    category: "AI Providers",
    description: "Used for AI blog generation, SEO strategy auto-pilot, chatbot Alex, and content humanization. Required for Claude provider.",
    placeholder: "sk-ant-api03-••••••••••••••••",
    docsUrl: "https://console.anthropic.com/settings/keys",
  },
  {
    key: "OPENAI_API_KEY",
    name: "OpenAI (GPT-4)",
    icon: "🤖",
    category: "AI Providers",
    description: "Alternative AI provider for content generation. Also used for DALL-E image generation in blog posts.",
    placeholder: "sk-proj-••••••••••••••••",
    docsUrl: "https://platform.openai.com/api-keys",
  },
  // Analytics
  {
    key: "GOOGLE_SEARCH_CONSOLE_SITE",
    name: "Google Search Console",
    icon: "🔍",
    category: "Analytics & SEO",
    description: "Connect your GSC property to pull keyword rankings, impressions, clicks, and position data into the SEO Autopilot dashboard.",
    placeholder: "https://techgeekstudio.in",
    docsUrl: "https://search.google.com/search-console/",
    isMultiField: true,
    subFields: [
      { key: "GOOGLE_SEARCH_CONSOLE_SITE", label: "Site URL", placeholder: "https://techgeekstudio.in" },
      { key: "GOOGLE_CLIENT_ID", label: "OAuth Client ID", placeholder: "xxxx.apps.googleusercontent.com" },
      { key: "GOOGLE_CLIENT_SECRET", label: "OAuth Client Secret", placeholder: "GOCSPX-••••" },
    ],
  },
  {
    key: "GOOGLE_ANALYTICS_ID",
    name: "Google Analytics 4",
    icon: "📊",
    category: "Analytics & SEO",
    description: "Measurement ID for tracking website visitors, sessions, conversions, and revenue attribution.",
    placeholder: "G-XXXXXXXXXX",
    docsUrl: "https://analytics.google.com/",
  },
  // Email
  {
    key: "MAIL_HOST",
    name: "SMTP Email",
    icon: "📧",
    category: "Communication",
    description: "Email server for sending lead notifications, monthly SEO reports, AI strategy alerts, and client messages.",
    placeholder: "smtp.hostinger.com",
    isMultiField: true,
    subFields: [
      { key: "MAIL_HOST", label: "SMTP Host", placeholder: "smtp.hostinger.com" },
      { key: "MAIL_PORT", label: "SMTP Port", placeholder: "587", type: "number" },
      { key: "MAIL_USERNAME", label: "Username / Email", placeholder: "info@techgeekstudio.in" },
      { key: "MAIL_PASSWORD", label: "Password", placeholder: "••••••••", type: "password" },
    ],
  },
  {
    key: "WHATSAPP_TOKEN",
    name: "WhatsApp Business API",
    icon: "💬",
    category: "Communication",
    description: "Send instant WhatsApp messages to new leads, monthly strategy reports, and automated follow-ups via Meta Cloud API.",
    placeholder: "EAAxxxxxxxxxx",
    docsUrl: "https://developers.facebook.com/docs/whatsapp/cloud-api",
    isMultiField: true,
    subFields: [
      { key: "WHATSAPP_TOKEN", label: "Access Token", placeholder: "EAAxxxxxxxxxx", type: "password" },
      { key: "WHATSAPP_PHONE_ID", label: "Phone Number ID", placeholder: "1234567890" },
    ],
  },
  // Media
  {
    key: "UNSPLASH_ACCESS_KEY",
    name: "Unsplash",
    icon: "🖼️",
    category: "Media & Images",
    description: "Free stock images for AI-generated blog posts and page content. The AI automatically picks relevant images.",
    placeholder: "your_unsplash_access_key",
    docsUrl: "https://unsplash.com/developers",
  },
  {
    key: "PEXELS_API_KEY",
    name: "Pexels",
    icon: "📸",
    category: "Media & Images",
    description: "Alternative to Unsplash for high-quality free stock photos and videos used in blog and portfolio.",
    placeholder: "your_pexels_api_key",
    docsUrl: "https://www.pexels.com/api/",
  },
  // Security
  {
    key: "RECAPTCHA_SITE_KEY",
    name: "Google reCAPTCHA v3",
    icon: "🛡️",
    category: "Security",
    description: "Protect contact forms, quote forms, and chatbot from spam bots. Uses invisible v3 scoring.",
    placeholder: "6LcXXXXXXXXXXXXXXXX",
    docsUrl: "https://www.google.com/recaptcha/admin/create",
    isMultiField: true,
    subFields: [
      { key: "RECAPTCHA_SITE_KEY", label: "Site Key (Public)", placeholder: "6LcXXXXXXXXXXXXXXXX" },
      { key: "RECAPTCHA_SECRET_KEY", label: "Secret Key", placeholder: "6LcXXXXXXXXXXXXXXXX", type: "password" },
    ],
  },
];

// Group configs by category
const grouped = API_KEYS_CONFIG.reduce<Record<string, ApiKeyConfig[]>>((acc, item) => {
  if (!acc[item.category]) acc[item.category] = [];
  // avoid duplicate entries from multi-field leading keys
  if (!acc[item.category].find((c) => c.name === item.name)) acc[item.category].push(item);
  return acc;
}, {});

export default function ApiKeysPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"" | "saved" | "error">("");
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});

  // Load existing keys (masked) from backend
  useEffect(() => {
    if (!token) return;
    const fetchKeys = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/dashboard/settings/api-keys`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setValues(data?.keys || data || {});
        }
      } catch {
        // backend may not have this endpoint yet — ok, just show empty inputs
      } finally {
        setLoading(false);
      }
    };
    fetchKeys();
  }, [token, BACKEND]);

  const handleChange = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveStatus("");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/settings/api-keys`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ keys: values }),
      });
      setSaveStatus(res.ok ? "saved" : "error");
    } catch {
      setSaveStatus("error");
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(""), 4000);
    }
  };

  const toggleShow = (key: string) =>
    setShowKeys((prev) => ({ ...prev, [key]: !prev[key] }));

  const isSet = (key: string) => values[key] && values[key].length > 0;

  if (loading) {
    return (
      <div className="dash-page">
        <div className="dash-page__header"><h1 className="dash-page__title">API Keys</h1></div>
        <div style={{ display: "flex", gap: "1rem", flexDirection: "column" }}>
          {[1, 2, 3].map((i) => <div key={i} className="key-skeleton" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="dash-page">
      <div className="dash-page__header">
        <div>
          <h1 className="dash-page__title">API Keys & Integrations</h1>
          <p className="dash-page__subtitle">Manage all external service credentials from one place. Keys are encrypted and stored securely on your server.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {saveStatus === "saved" && <span className="status-saved">✓ All keys saved</span>}
          {saveStatus === "error" && <span className="status-error">✗ Save failed — check backend endpoint</span>}
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : "💾 Save All Keys"}
          </button>
        </div>
      </div>

      {/* Info banner */}
      <div className="keys-info-banner">
        <span>🔐</span>
        <div>
          <strong>Keys are stored in your server .env file</strong> — never exposed to the frontend. Enter each key and click Save All. Existing keys are shown masked for security.
        </div>
      </div>

      <div className="keys-layout">
        {Object.entries(grouped).map(([category, configs]) => (
          <div key={category} className="keys-group">
            <div className="keys-group__title">{category}</div>
            <div className="keys-group__cards">
              {configs.map((config) => (
                <div key={config.name} className="key-card card">
                  <div className="key-card__header">
                    <div className="key-card__identity">
                      <span className="key-card__icon">{config.icon}</span>
                      <div>
                        <div className="key-card__name">{config.name}</div>
                        <div className="key-card__desc">{config.description}</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexShrink: 0 }}>
                      {config.docsUrl && (
                        <a href={config.docsUrl} target="_blank" rel="noopener noreferrer" className="key-docs-link">
                          Get Key ↗
                        </a>
                      )}
                      <span className={`key-status ${isSet(config.isMultiField ? config.subFields![0].key : config.key) ? "set" : "unset"}`}>
                        {isSet(config.isMultiField ? config.subFields![0].key : config.key) ? "✓ Set" : "Not Set"}
                      </span>
                    </div>
                  </div>

                  {config.isMultiField && config.subFields ? (
                    <div className="key-fields-grid">
                      {config.subFields.map((sf) => (
                        <div key={sf.key} className="form-group">
                          <label>{sf.label}</label>
                          <div className="key-input-wrap">
                            <input
                              type={sf.type === "password" && !showKeys[sf.key] ? "password" : "text"}
                              value={values[sf.key] || ""}
                              onChange={(e) => handleChange(sf.key, e.target.value)}
                              placeholder={sf.placeholder}
                            />
                            {sf.type === "password" && (
                              <button className="key-toggle-vis" type="button" onClick={() => toggleShow(sf.key)}>
                                {showKeys[sf.key] ? "🙈" : "👁️"}
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="key-input-wrap" style={{ marginTop: "0.75rem" }}>
                      <input
                        type={!showKeys[config.key] ? "password" : "text"}
                        value={values[config.key] || ""}
                        onChange={(e) => handleChange(config.key, e.target.value)}
                        placeholder={config.placeholder}
                      />
                      <button className="key-toggle-vis" type="button" onClick={() => toggleShow(config.key)}>
                        {showKeys[config.key] ? "🙈" : "👁️"}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .dash-page__header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.5rem;gap:1rem;flex-wrap:wrap}
        .dash-page__title{font-size:1.5rem;font-weight:700}
        .dash-page__subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem;max-width:600px}
        .keys-info-banner{display:flex;align-items:flex-start;gap:0.875rem;padding:1rem 1.25rem;background:rgba(10,255,157,0.05);border:1px solid rgba(10,255,157,0.2);border-radius:var(--radius-lg);margin-bottom:2rem;font-size:0.8rem;color:var(--color-text-secondary);line-height:1.6}
        .keys-info-banner span{font-size:1.25rem;flex-shrink:0;margin-top:0.05rem}
        .keys-info-banner strong{color:var(--color-text-primary);display:block;margin-bottom:0.15rem}
        .keys-layout{display:flex;flex-direction:column;gap:2.5rem}
        .keys-group__title{font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--color-text-muted);margin-bottom:1rem;padding-bottom:0.5rem;border-bottom:1px solid var(--color-border)}
        .keys-group__cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(440px,1fr));gap:1rem}
        .key-card{padding:1.5rem}
        .key-card__header{display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;margin-bottom:0.5rem}
        .key-card__identity{display:flex;align-items:flex-start;gap:0.875rem;flex:1;min-width:0}
        .key-card__icon{font-size:1.5rem;flex-shrink:0;margin-top:0.1rem}
        .key-card__name{font-weight:700;font-size:0.9rem;color:var(--color-text-primary);margin-bottom:0.25rem}
        .key-card__desc{font-size:0.775rem;color:var(--color-text-muted);line-height:1.5}
        .key-docs-link{font-size:0.75rem;font-weight:600;color:var(--color-mint);text-decoration:none;white-space:nowrap;padding:0.25rem 0.6rem;border:1px solid rgba(10,255,157,0.3);border-radius:6px;transition:all 0.2s}
        .key-docs-link:hover{background:rgba(10,255,157,0.1)}
        .key-status{font-size:0.7rem;font-weight:700;padding:0.2rem 0.6rem;border-radius:100px;white-space:nowrap}
        .key-status.set{background:rgba(10,255,157,0.15);color:#0AFF9D;border:1px solid rgba(10,255,157,0.3)}
        .key-status.unset{background:rgba(255,60,172,0.1);color:#FF3CAC;border:1px solid rgba(255,60,172,0.3)}
        .key-fields-grid{display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-top:0.75rem}
        .form-group{display:flex;flex-direction:column;gap:0.3rem}
        .form-group label{font-size:0.7rem;font-weight:600;color:var(--color-text-secondary)}
        .key-input-wrap{position:relative;display:flex;align-items:center}
        .key-input-wrap input{width:100%;padding:0.55rem 2.5rem 0.55rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;font-family:var(--font-mono);outline:none;transition:border-color 0.2s}
        .key-input-wrap input:focus{border-color:var(--color-mint)}
        .key-toggle-vis{position:absolute;right:0.625rem;background:none;border:none;cursor:pointer;font-size:0.875rem;padding:0;line-height:1;opacity:0.6;transition:opacity 0.2s}
        .key-toggle-vis:hover{opacity:1}
        .key-skeleton{height:160px;background:var(--color-bg-card);border-radius:var(--radius-lg);animation:shimmer 1.5s infinite}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        .status-saved{font-size:0.8rem;color:#0AFF9D;font-weight:600}
        .status-error{font-size:0.8rem;color:#FF3CAC;font-weight:600}
        @media(max-width:700px){.keys-group__cards{grid-template-columns:1fr}.key-fields-grid{grid-template-columns:1fr}.dash-page__header{flex-direction:column}}
      `}</style>
    </div>
  );
}

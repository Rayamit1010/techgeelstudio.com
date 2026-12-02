"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

/* ─── Types ─────────────────────────────────────────────────── */
interface Field {
  key: string;
  label: string;
  placeholder: string;
  secret: boolean;
  type?: "text" | "number";
}
interface Integration {
  id: string;
  name: string;
  icon: string;
  desc: string;
  docs?: string;
  fields: Field[];
}
interface Category {
  label: string;
  color: string;
  integrations: Integration[];
}

/* ─── All API categories & integrations ─────────────────────── */
const CATEGORIES: Category[] = [
  {
    label: "🧠 AI Providers",
    color: "#4338CA",
    integrations: [
      {
        id: "anthropic", name: "Claude (Anthropic)", icon: "🧠",
        desc: "Blog generation, chatbot, SEO autopilot, Social Media AI",
        docs: "https://console.anthropic.com/settings/keys",
        fields: [
          { key: "CLAUDE_API_KEY",  label: "API Key",  placeholder: "sk-ant-api03-•••", secret: true },
          { key: "CLAUDE_MODEL",    label: "Model",    placeholder: "claude-opus-4-5",   secret: false },
        ],
      },
      {
        id: "openai", name: "OpenAI (GPT-4)", icon: "🤖",
        desc: "Alternative AI provider; also powers DALL-E image generation",
        docs: "https://platform.openai.com/api-keys",
        fields: [
          { key: "OPENAI_API_KEY", label: "API Key", placeholder: "sk-proj-•••", secret: true },
          { key: "OPENAI_MODEL",   label: "Model",   placeholder: "gpt-4o",       secret: false },
        ],
      },
      {
        id: "gemini", name: "Google Gemini", icon: "💎",
        desc: "Gemini 2.0 Flash & Pro for content and chatbot",
        docs: "https://aistudio.google.com/apikey",
        fields: [
          { key: "GEMINI_API_KEY", label: "API Key", placeholder: "AIzaSy•••",        secret: true },
          { key: "GEMINI_MODEL",   label: "Model",   placeholder: "gemini-2.0-flash", secret: false },
        ],
      },
      {
        id: "grok", name: "Grok (xAI)", icon: "⚡",
        desc: "xAI's Grok models via OpenAI-compatible API",
        docs: "https://console.x.ai/",
        fields: [
          { key: "GROK_API_KEY", label: "API Key", placeholder: "xai-•••", secret: true },
          { key: "GROK_MODEL",   label: "Model",   placeholder: "grok-3",  secret: false },
        ],
      },
      {
        id: "groq", name: "Groq (Fast Inference)", icon: "🚀",
        desc: "Ultra-fast LLM inference — Llama, Mixtral, Gemma",
        docs: "https://console.groq.com/keys",
        fields: [
          { key: "GROQ_API_KEY", label: "API Key", placeholder: "gsk_•••",                       secret: true },
          { key: "GROQ_MODEL",   label: "Model",   placeholder: "llama-3.3-70b-versatile",       secret: false },
        ],
      },
      {
        id: "openrouter", name: "OpenRouter", icon: "🔀",
        desc: "Access 200+ models via a single API (fallback provider)",
        docs: "https://openrouter.ai/keys",
        fields: [
          { key: "OPENROUTER_API_KEY", label: "API Key", placeholder: "sk-or-v1-•••", secret: true },
        ],
      },
    ],
  },
  {
    label: "📱 Social Media",
    color: "#E1306C",
    integrations: [
      {
        id: "instagram", name: "Instagram", icon: "📸",
        desc: "Social Media AI: post images & reels to Instagram Business",
        docs: "https://developers.facebook.com/docs/instagram-api",
        fields: [
          { key: "INSTAGRAM_ACCESS_TOKEN",  label: "Access Token",        placeholder: "EAA•••",       secret: true  },
          { key: "INSTAGRAM_BUSINESS_ID",   label: "Business Account ID", placeholder: "1234567890",   secret: false },
        ],
      },
      {
        id: "facebook", name: "Facebook", icon: "👍",
        desc: "Post to Facebook Pages from Social Media AI",
        docs: "https://developers.facebook.com/tools/access-token/",
        fields: [
          { key: "FACEBOOK_PAGE_ACCESS_TOKEN", label: "Page Access Token", placeholder: "EAA•••",     secret: true  },
          { key: "FACEBOOK_PAGE_ID",           label: "Page ID",           placeholder: "1234567890", secret: false },
        ],
      },
      {
        id: "twitter", name: "Twitter / X", icon: "🐦",
        desc: "Post tweets and threads via Social Media AI",
        docs: "https://developer.twitter.com/en/portal/dashboard",
        fields: [
          { key: "TWITTER_API_KEY",      label: "API Key",              placeholder: "•••", secret: true },
          { key: "TWITTER_API_SECRET",   label: "API Secret",           placeholder: "•••", secret: true },
          { key: "TWITTER_ACCESS_TOKEN", label: "Access Token",         placeholder: "•••", secret: true },
          { key: "TWITTER_ACCESS_SECRET",label: "Access Token Secret",  placeholder: "•••", secret: true },
        ],
      },
      {
        id: "linkedin", name: "LinkedIn", icon: "💼",
        desc: "Share professional posts to LinkedIn Company Page",
        docs: "https://www.linkedin.com/developers/",
        fields: [
          { key: "LINKEDIN_ACCESS_TOKEN", label: "Access Token",    placeholder: "•••",        secret: true  },
          { key: "LINKEDIN_ORG_ID",       label: "Organization ID", placeholder: "1234567890", secret: false },
        ],
      },
      {
        id: "reddit", name: "Reddit", icon: "🤖",
        desc: "Post to subreddits via Social Media AI",
        docs: "https://www.reddit.com/prefs/apps",
        fields: [
          { key: "REDDIT_CLIENT_ID",     label: "Client ID",     placeholder: "•••",        secret: true  },
          { key: "REDDIT_CLIENT_SECRET", label: "Client Secret", placeholder: "•••",        secret: true  },
          { key: "REDDIT_USERNAME",      label: "Username",      placeholder: "u/username", secret: false },
          { key: "REDDIT_PASSWORD",      label: "Password",      placeholder: "•••",        secret: true  },
        ],
      },
      {
        id: "gmb", name: "Google My Business", icon: "📍",
        desc: "Post updates to your GMB listing from Social Media AI",
        docs: "https://console.cloud.google.com/apis/library/mybusinessbusinessinformation.googleapis.com",
        fields: [
          { key: "GMB_LOCATION_ID", label: "Location ID", placeholder: "accounts/xxx/locations/yyy", secret: false },
        ],
      },
      {
        id: "google-places", name: "Google Places Reviews", icon: "📍",
        desc: "Show verified Google reviews and business rating on the website",
        docs: "https://developers.google.com/maps/documentation/places/web-service/place-id",
        fields: [
          { key: "GOOGLE_PLACES_API_KEY", label: "Places API Key", placeholder: "AIzaSy•••", secret: true },
          { key: "GOOGLE_PLACE_ID", label: "Google Place ID", placeholder: "ChIJ•••", secret: false },
        ],
      },
    ],
  },
  {
    label: "💬 WhatsApp",
    color: "#25D366",
    integrations: [
      {
        id: "whatsapp", name: "WhatsApp Business API", icon: "💬",
        desc: "Instant lead alerts, reports & follow-ups via Meta Cloud API",
        docs: "https://developers.facebook.com/docs/whatsapp/cloud-api",
        fields: [
          { key: "WHATSAPP_TOKEN",        label: "Access Token",          placeholder: "EAA•••",           secret: true  },
          { key: "WHATSAPP_PHONE_ID",     label: "Phone Number ID",       placeholder: "1234567890",        secret: false },
          { key: "WHATSAPP_VERIFY_TOKEN", label: "Webhook Verify Token",  placeholder: "my_verify_token",  secret: true  },
          { key: "WHATSAPP_APP_SECRET",   label: "App Secret (signature validation)", placeholder: "•••", secret: true },
        ],
      },
    ],
  },
  {
    label: "📊 Analytics & SEO",
    color: "#2563EB",
    integrations: [
      {
        id: "gsc", name: "Google Search Console", icon: "🔍",
        desc: "Pull keyword rankings, impressions, clicks into SEO Autopilot",
        docs: "https://search.google.com/search-console/",
        fields: [
          { key: "GOOGLE_SEARCH_CONSOLE_SITE", label: "Site URL",            placeholder: "https://techgeekstudio.com",         secret: false },
          { key: "GOOGLE_CLIENT_ID",           label: "OAuth Client ID",     placeholder: "xxxx.apps.googleusercontent.com",    secret: false },
          { key: "GOOGLE_CLIENT_SECRET",       label: "OAuth Client Secret", placeholder: "GOCSPX-•••",                        secret: true  },
          { key: "GSC_REFRESH_TOKEN",          label: "Refresh Token",       placeholder: "1//•••",                            secret: true  },
        ],
      },
      {
        id: "pagespeed", name: "PageSpeed Insights", icon: "⚡",
        desc: "Core Web Vitals & performance scores in SEO dashboard",
        docs: "https://developers.google.com/speed/docs/insights/v5/get-started",
        fields: [
          { key: "PAGESPEED_API_KEY", label: "API Key", placeholder: "AIzaSy•••", secret: true },
        ],
      },
      {
        id: "ga4", name: "Google Analytics 4", icon: "📊",
        desc: "Track visitors, sessions, conversions in Analytics dashboard",
        docs: "https://analytics.google.com/",
        fields: [
          { key: "GOOGLE_ANALYTICS_ID", label: "Measurement ID", placeholder: "G-XXXXXXXXXX", secret: false },
        ],
      },
      {
        id: "semrush", name: "SEMrush", icon: "🎯",
        desc: "Advanced keyword research & competitor analysis in SEO",
        docs: "https://www.semrush.com/api-documentation/",
        fields: [
          { key: "SEMRUSH_API_KEY", label: "API Key", placeholder: "•••", secret: true },
        ],
      },
    ],
  },
  {
    label: "📧 Email",
    color: "#FFB800",
    integrations: [
      {
        id: "smtp", name: "SMTP Email Server", icon: "📧",
        desc: "Send lead notifications, SEO reports, and client messages",
        fields: [
          { key: "MAIL_HOST",         label: "SMTP Host",             placeholder: "smtp.hostinger.com",       secret: false              },
          { key: "MAIL_PORT",         label: "Port",                  placeholder: "587",                      secret: false, type: "number" },
          { key: "MAIL_USERNAME",     label: "Username / Email",      placeholder: "info@techgeekstudio.com",  secret: false              },
          { key: "MAIL_PASSWORD",     label: "Password",              placeholder: "•••",                      secret: true               },
          { key: "MAIL_ENCRYPTION",   label: "Encryption",            placeholder: "tls",                      secret: false              },
          { key: "MAIL_FROM_ADDRESS", label: "From Address",          placeholder: "hello@techgeekstudio.com", secret: false              },
          { key: "ADMIN_EMAIL",       label: "Admin Notifications To",placeholder: "admin@techgeekstudio.com", secret: false              },
          { key: "MAIL_IMAP_HOST",    label: "IMAP Host",              placeholder: "imap.hostinger.com",      secret: false              },
          { key: "MAIL_IMAP_PORT",    label: "IMAP Port",              placeholder: "993",                     secret: false, type: "number" },
          { key: "MAIL_IMAP_USERNAME",label: "IMAP Username / Email",   placeholder: "hello@techgeekstudio.com", secret: false             },
          { key: "MAIL_IMAP_PASSWORD",label: "IMAP Password",           placeholder: "•••",                     secret: true               },
          { key: "MAIL_IMAP_ENCRYPTION", label: "IMAP Encryption",       placeholder: "ssl",                    secret: false              },
        ],
      },
    ],
  },
  {
    label: "💳 Payments",
    color: "#7C3AED",
    integrations: [
      {
        id: "razorpay", name: "Razorpay", icon: "💳",
        desc: "Accept payments on invoices — Indian payment gateway",
        docs: "https://dashboard.razorpay.com/app/keys",
        fields: [
          { key: "RAZORPAY_KEY_ID",         label: "Key ID",         placeholder: "rzp_live_•••", secret: false },
          { key: "RAZORPAY_KEY_SECRET",     label: "Key Secret",     placeholder: "•••",          secret: true  },
          { key: "RAZORPAY_WEBHOOK_SECRET", label: "Webhook Secret", placeholder: "•••",          secret: true  },
        ],
      },
      {
        id: "stripe", name: "Stripe", icon: "💰",
        desc: "Accept international payments on invoices",
        docs: "https://dashboard.stripe.com/apikeys",
        fields: [
          { key: "STRIPE_SECRET_KEY",      label: "Secret Key",      placeholder: "sk_live_•••",  secret: true },
          { key: "STRIPE_WEBHOOK_SECRET",  label: "Webhook Secret",  placeholder: "whsec_•••",    secret: true },
        ],
      },
    ],
  },
  {
    label: "📣 Marketing & Tracking",
    color: "#1877F2",
    integrations: [
      {
        id: "meta-capi", name: "Meta Conversions API", icon: "📣",
        desc: "Server-side Lead & Purchase events to Meta (Facebook/Instagram)",
        docs: "https://www.facebook.com/events_manager2/",
        fields: [
          { key: "META_PIXEL_ID",   label: "Pixel ID",              placeholder: "1234567890", secret: false },
          { key: "META_CAPI_TOKEN", label: "Conversions API Token", placeholder: "•••",        secret: true  },
        ],
      },
    ],
  },
  {
    label: "🛡️ Security & CAPTCHA",
    color: "#00BFFF",
    integrations: [
      {
        id: "turnstile", name: "Cloudflare Turnstile", icon: "🌐",
        desc: "Protect lead forms & chatbot from spam bots",
        docs: "https://dash.cloudflare.com/",
        fields: [
          { key: "CLOUDFLARE_TURNSTILE_SITE_KEY",   label: "Site Key (Public)", placeholder: "0x4AAAAAAA•••", secret: false },
          { key: "CLOUDFLARE_TURNSTILE_SECRET_KEY", label: "Secret Key",        placeholder: "0x4AAAAAAA•••", secret: true  },
        ],
      },
      {
        id: "recaptcha", name: "Google reCAPTCHA v3", icon: "🔒",
        desc: "Invisible bot scoring on public forms",
        docs: "https://www.google.com/recaptcha/admin/create",
        fields: [
          { key: "RECAPTCHA_SITE_KEY",   label: "Site Key (Public)", placeholder: "6Lc•••", secret: false },
          { key: "RECAPTCHA_SECRET_KEY", label: "Secret Key",        placeholder: "6Lc•••", secret: true  },
        ],
      },
    ],
  },
  {
    label: "🖼️ Images & Media",
    color: "#9B59B6",
    integrations: [
      {
        id: "unsplash", name: "Unsplash", icon: "📷",
        desc: "Free stock photos auto-selected for AI blog posts",
        docs: "https://unsplash.com/developers",
        fields: [
          { key: "UNSPLASH_ACCESS_KEY", label: "Access Key", placeholder: "•••", secret: true },
        ],
      },
      {
        id: "pexels", name: "Pexels", icon: "📸",
        desc: "High-quality free photos for blogs & portfolio",
        docs: "https://www.pexels.com/api/",
        fields: [
          { key: "PEXELS_API_KEY", label: "API Key", placeholder: "•••", secret: true },
        ],
      },
      {
        id: "stability", name: "Stability AI (SDXL)", icon: "🎨",
        desc: "Generate featured images for blog posts",
        docs: "https://platform.stability.ai/account/keys",
        fields: [
          { key: "STABILITY_AI_KEY", label: "API Key", placeholder: "sk-•••", secret: true },
        ],
      },
      {
        id: "ideogram", name: "Ideogram AI", icon: "✨",
        desc: "AI image generation with text rendering for social posts",
        docs: "https://ideogram.ai/manage-api",
        fields: [
          { key: "IDEOGRAM_API_KEY", label: "API Key", placeholder: "•••", secret: true },
        ],
      },
    ],
  },
  {
    label: "☁️ Cloud Storage",
    color: "#F39C12",
    integrations: [
      {
        id: "aws", name: "AWS S3 / Compatible", icon: "☁️",
        desc: "Store uploaded images & files — works with any S3-compatible storage",
        docs: "https://aws.amazon.com/s3/",
        fields: [
          { key: "AWS_ACCESS_KEY_ID",     label: "Access Key ID",     placeholder: "AKIA•••",               secret: false },
          { key: "AWS_SECRET_ACCESS_KEY", label: "Secret Access Key", placeholder: "•••",                   secret: true  },
          { key: "AWS_DEFAULT_REGION",    label: "Region",            placeholder: "ap-south-1",             secret: false },
          { key: "AWS_BUCKET",            label: "Bucket Name",       placeholder: "techgeekstudio-media",   secret: false },
          { key: "AWS_URL",               label: "Custom CDN URL",    placeholder: "https://cdn.example.com",secret: false },
        ],
      },
    ],
  },
];

/* ─── Helpers ────────────────────────────────────────────────── */
const isSet = (v: string | undefined) => !!v && v.trim() !== "";
const NEON  = "#2563EB";
const RED   = "#7C3AED";

/* ─── Sub-components ─────────────────────────────────────────── */
function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );
}
function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
    </svg>
  );
}
function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  );
}
function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  );
}

/* ─── IntegrationCard ────────────────────────────────────────── */
function IntegrationCard({
  integration, values, catColor, onSave, onClear,
}: {
  integration: Integration;
  values: Record<string, string>;
  catColor: string;
  onSave: (keys: Record<string, string>) => Promise<boolean>;
  onClear: (keys: string[]) => Promise<void>;
}) {
  const [editing, setEditing]   = useState(false);
  const [editVals, setEditVals] = useState<Record<string, string>>({});
  const [show, setShow]         = useState<Record<string, boolean>>({});
  const [saving, setSaving]     = useState(false);
  const [clearing, setClearing] = useState(false);
  const [saved, setSaved]       = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const anySet = integration.fields.some((f) => isSet(values[f.key]));

  const startEdit = () => {
    // Leave edit inputs empty — user must retype to change a key
    setEditVals({});
    setEditing(true);
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await onSave(editVals);
    setSaving(false);
    if (ok) {
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    await onClear(integration.fields.map((f) => f.key));
    setClearing(false);
    setConfirmClear(false);
  };

  const toggle = (k: string) => setShow((p) => ({ ...p, [k]: !p[k] }));

  return (
    <div style={{
      background: "rgba(15, 23, 42, 0.03)",
      border: `1px solid ${editing ? catColor + "55" : "rgba(15, 23, 42, 0.07)"}`,
      borderRadius: 12,
      padding: "18px 20px",
      transition: "border-color 0.2s",
      display: "flex",
      flexDirection: "column",
      gap: 14,
    }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 22, flexShrink: 0, lineHeight: 1.2 }}>{integration.icon}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#fff", marginBottom: 3 }}>
              {integration.name}
              {saved && (
                <span style={{ marginLeft: 8, color: NEON, fontSize: 12, fontWeight: 600 }}>
                  <CheckIcon /> Saved
                </span>
              )}
            </div>
            <div style={{ fontSize: 12, color: "#666", lineHeight: 1.5 }}>{integration.desc}</div>
          </div>
        </div>

        {/* Badges + buttons */}
        <div style={{ display: "flex", gap: 6, alignItems: "center", flexShrink: 0 }}>
          {/* Status badge */}
          <span style={{
            fontSize: 11, fontWeight: 700, padding: "3px 8px", borderRadius: 100,
            background: anySet ? "rgba(37,99,235,0.12)" : "rgba(124,58,237,0.1)",
            color: anySet ? NEON : RED,
            border: `1px solid ${anySet ? "rgba(37,99,235,0.3)" : "rgba(124,58,237,0.25)"}`,
          }}>
            {anySet ? "✓ Set" : "Not Set"}
          </span>

          {/* Docs link */}
          {integration.docs && (
            <a href={integration.docs} target="_blank" rel="noopener noreferrer" style={{
              fontSize: 11, color: catColor, textDecoration: "none", padding: "3px 8px",
              border: `1px solid ${catColor}44`, borderRadius: 6, whiteSpace: "nowrap",
              transition: "background 0.2s",
            }}>
              Docs ↗
            </a>
          )}

          {/* Edit button */}
          {!editing && (
            <button onClick={startEdit} style={{
              display: "flex", alignItems: "center", gap: 5, padding: "4px 10px",
              background: "rgba(15, 23, 42, 0.06)", border: "1px solid rgba(15, 23, 42, 0.1)",
              borderRadius: 7, color: "#ccc", cursor: "pointer", fontSize: 12, fontWeight: 600,
            }}>
              <EditIcon /> Edit
            </button>
          )}

          {/* Clear button */}
          {!editing && anySet && (
            <>
              {confirmClear ? (
                <div style={{ display: "flex", gap: 4 }}>
                  <button onClick={handleClear} disabled={clearing} style={{
                    padding: "4px 10px", background: "rgba(124,58,237,0.15)",
                    border: "1px solid rgba(124,58,237,0.4)", borderRadius: 7,
                    color: RED, cursor: "pointer", fontSize: 11, fontWeight: 700,
                  }}>
                    {clearing ? "…" : "Confirm"}
                  </button>
                  <button onClick={() => setConfirmClear(false)} style={{
                    padding: "4px 8px", background: "none", border: "1px solid rgba(15, 23, 42, 0.1)",
                    borderRadius: 7, color: "#666", cursor: "pointer", fontSize: 11,
                  }}>×</button>
                </div>
              ) : (
                <button onClick={() => setConfirmClear(true)} title="Clear all keys for this integration" style={{
                  display: "flex", alignItems: "center", padding: "4px 8px",
                  background: "none", border: "1px solid rgba(124,58,237,0.2)",
                  borderRadius: 7, color: "#7C3AED88", cursor: "pointer",
                  transition: "all 0.2s",
                }}>
                  <TrashIcon />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* View mode: show masked values */}
      {!editing && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 16px" }}>
          {integration.fields.map((f) => (
            <div key={f.key} style={{ display: "flex", gap: 6, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "#555" }}>{f.label}:</span>
              <code style={{ fontSize: 11, color: isSet(values[f.key]) ? "#aaa" : "#444" }}>
                {isSet(values[f.key]) ? values[f.key] : "—"}
              </code>
            </div>
          ))}
        </div>
      )}

      {/* Edit mode: show inputs */}
      {editing && (
        <>
          <div style={{
            display: "grid",
            gridTemplateColumns: integration.fields.length === 1 ? "1fr"
              : integration.fields.length <= 2 ? "1fr 1fr"
              : "1fr 1fr",
            gap: "10px 14px",
          }}>
            {integration.fields.map((f) => (
              <div key={f.key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 11, fontWeight: 600, color: "#888" }}>
                  {f.label}
                  {isSet(values[f.key]) && (
                    <span style={{ marginLeft: 6, color: NEON, fontWeight: 400 }}>currently set</span>
                  )}
                </label>
                <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                  <input
                    type={f.secret && !show[f.key] ? "password" : "text"}
                    value={editVals[f.key] ?? ""}
                    onChange={(e) => setEditVals((p) => ({ ...p, [f.key]: e.target.value }))}
                    placeholder={isSet(values[f.key]) ? "Leave blank to keep current" : f.placeholder}
                    style={{
                      width: "100%", padding: f.secret ? "8px 34px 8px 10px" : "8px 10px",
                      background: "rgba(0,0,0,0.3)", border: `1px solid rgba(15, 23, 42, 0.1)`,
                      borderRadius: 8, color: "#e8e8e8", fontSize: 12,
                      fontFamily: "monospace", outline: "none",
                      transition: "border-color 0.2s",
                    }}
                    onFocus={(e) => (e.target.style.borderColor = catColor + "99")}
                    onBlur={(e) => (e.target.style.borderColor = "rgba(15, 23, 42, 0.1)")}
                  />
                  {f.secret && (
                    <button type="button" onClick={() => toggle(f.key)} style={{
                      position: "absolute", right: 8, background: "none", border: "none",
                      cursor: "pointer", color: "#666", display: "flex", alignItems: "center",
                      padding: 0,
                    }}>
                      <EyeIcon open={!!show[f.key]} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Save / Cancel */}
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
            <button onClick={() => setEditing(false)} style={{
              padding: "6px 14px", background: "none", border: "1px solid rgba(15, 23, 42, 0.1)",
              borderRadius: 8, color: "#888", cursor: "pointer", fontSize: 13,
            }}>
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving} style={{
              padding: "6px 18px",
              background: saving ? "rgba(37,99,235,0.15)" : `linear-gradient(135deg, ${catColor}cc, ${catColor}88)`,
              border: `1px solid ${catColor}66`, borderRadius: 8,
              color: "#fff", cursor: saving ? "not-allowed" : "pointer",
              fontSize: 13, fontWeight: 700, transition: "all 0.2s",
            }}>
              {saving ? "Saving…" : "💾 Save"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ─── Add Custom Key form ────────────────────────────────────── */
function AddCustomKey({
  onAdd,
}: { onAdd: (key: string, value: string) => Promise<boolean> }) {
  const [open, setOpen]     = useState(false);
  const [keyName, setKey]   = useState("");
  const [keyValue, setValue] = useState("");
  const [show, setShow]     = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr]       = useState("");

  const save = async () => {
    const k = keyName.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_");
    if (!k) { setErr("Key name required"); return; }
    if (!keyValue.trim()) { setErr("Value required"); return; }
    setSaving(true);
    setErr("");
    const ok = await onAdd(k, keyValue.trim());
    setSaving(false);
    if (ok) { setOpen(false); setKey(""); setValue(""); }
    else setErr("Save failed — key may not be in the allowed list.");
  };

  if (!open) return (
    <button onClick={() => setOpen(true)} style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "10px 20px",
      background: "rgba(15,23,42,0.03)", border: "1px dashed rgba(15, 23, 42, 0.15)",
      borderRadius: 10, color: "#888", cursor: "pointer", fontSize: 13, fontWeight: 600,
      transition: "all 0.2s", width: "fit-content",
    }}>
      <span style={{ fontSize: 18, lineHeight: 1 }}>＋</span> Add Custom Key
    </button>
  );

  return (
    <div style={{
      background: "rgba(15, 23, 42, 0.03)", border: "1px solid rgba(15, 23, 42, 0.1)",
      borderRadius: 12, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12,
    }}>
      <div style={{ fontWeight: 700, fontSize: 14, color: "#ccc" }}>➕ Add Custom Key</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 600, color: "#888" }}>Key Name (ENV format)</label>
          <input
            value={keyName}
            onChange={(e) => setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))}
            placeholder="MY_CUSTOM_KEY"
            style={{
              padding: "8px 10px", background: "rgba(0,0,0,0.3)",
              border: "1px solid rgba(15, 23, 42, 0.1)", borderRadius: 8,
              color: "#e8e8e8", fontSize: 12, fontFamily: "monospace", outline: "none",
            }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <label style={{ fontSize: 11, fontWeight: 600, color: "#888" }}>Value</label>
          <div style={{ position: "relative" }}>
            <input
              type={show ? "text" : "password"}
              value={keyValue}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Enter value…"
              style={{
                width: "100%", padding: "8px 34px 8px 10px",
                background: "rgba(0,0,0,0.3)", border: "1px solid rgba(15, 23, 42, 0.1)",
                borderRadius: 8, color: "#e8e8e8", fontSize: 12,
                fontFamily: "monospace", outline: "none",
              }}
            />
            <button type="button" onClick={() => setShow((s) => !s)} style={{
              position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", color: "#666",
            }}>
              <EyeIcon open={show} />
            </button>
          </div>
        </div>
      </div>
      {err && <p style={{ color: RED, fontSize: 12, margin: 0 }}>{err}</p>}
      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={() => setOpen(false)} style={{
          padding: "6px 14px", background: "none", border: "1px solid rgba(15, 23, 42, 0.1)",
          borderRadius: 8, color: "#888", cursor: "pointer", fontSize: 13,
        }}>Cancel</button>
        <button onClick={save} disabled={saving} style={{
          padding: "6px 18px", background: "rgba(37,99,235,0.15)", border: "1px solid rgba(37,99,235,0.4)",
          borderRadius: 8, color: NEON, cursor: "pointer", fontSize: 13, fontWeight: 700,
        }}>
          {saving ? "Saving…" : "💾 Save Key"}
        </button>
      </div>
    </div>
  );
}

/* ─── Main page ──────────────────────────────────────────────── */
export default function ApiKeysPage() {
  const { token }  = useAuth();
  const BACKEND    = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const headers    = useMemo(
    () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" }),
    [token]
  );

  const [values, setValues]   = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast]     = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const res  = await fetch(`${BACKEND}/api/dashboard/settings/api-keys`, { headers });
      const data = await res.json();
      setValues(data?.keys ?? {});
    } catch { /* silent */ } finally { setLoading(false); }
  }, [BACKEND, headers]);

  useEffect(() => { load(); }, [load]);

  /** Save one or many keys — returns true on success */
  const saveKeys = useCallback(async (keys: Record<string, string>): Promise<boolean> => {
    try {
      const res  = await fetch(`${BACKEND}/api/dashboard/settings/api-keys`, {
        method: "PUT", headers,
        body: JSON.stringify({ keys }),
      });
      const data = await res.json();
      if (res.ok) {
        // Merge updated values into state — keep masked format from backend
        // Re-load from backend so we get fresh masked values
        const fresh = await fetch(`${BACKEND}/api/dashboard/settings/api-keys`, { headers });
        const fd    = await fresh.json();
        setValues(fd?.keys ?? {});
        showToast(data.message ?? "Saved!");
        return true;
      }
      showToast(data.message ?? "Save failed.", false);
      return false;
    } catch {
      showToast("Network error.", false);
      return false;
    }
  }, [BACKEND, headers]);

  /** Clear all keys for an integration */
  const clearKeys = useCallback(async (keys: string[]) => {
    let ok = true;
    for (const k of keys) {
      const res = await fetch(`${BACKEND}/api/dashboard/settings/api-keys/${k}`, {
        method: "DELETE", headers,
      });
      if (!res.ok) ok = false;
    }
    // Re-load
    const fresh = await fetch(`${BACKEND}/api/dashboard/settings/api-keys`, { headers });
    const fd    = await fresh.json();
    setValues(fd?.keys ?? {});
    showToast(ok ? "Keys cleared." : "Some keys could not be cleared.", ok);
  }, [token, BACKEND, headers]);

  if (loading) return (
    <div style={{ padding: "32px", display: "flex", flexDirection: "column", gap: 12 }}>
      {[1,2,3,4].map(i => (
        <div key={i} style={{ height: 100, background: "rgba(15, 23, 42, 0.03)", borderRadius: 12,
          animation: "pulse 1.5s ease-in-out infinite" }} />
      ))}
      <style>{`@keyframes pulse{0%,100%{opacity:.4}50%{opacity:.8}}`}</style>
    </div>
  );

  return (
    <div style={{ padding: "28px 32px", maxWidth: 1200, color: "#e8e8e8" }}>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", top: 20, right: 24, zIndex: 9999,
          padding: "12px 20px", borderRadius: 10,
          background: toast.ok ? "rgba(37,99,235,0.15)" : "rgba(124,58,237,0.15)",
          border: `1px solid ${toast.ok ? "rgba(37,99,235,0.4)" : "rgba(124,58,237,0.4)"}`,
          color: toast.ok ? NEON : RED, fontWeight: 700, fontSize: 13,
          boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
          animation: "slideIn 0.3s ease",
        }}>
          {toast.ok ? "✓" : "✗"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#fff", margin: 0 }}>
          API Keys & Integrations
        </h1>
        <p style={{ color: "#666", fontSize: 13, margin: "6px 0 0", lineHeight: 1.6 }}>
          All external service credentials in one place. Keys are stored in your server{" "}
          <code style={{ color: "#888", background: "rgba(15, 23, 42, 0.06)", padding: "1px 5px", borderRadius: 4 }}>.env</code>
          {" "}file and never sent to the browser in plaintext.{" "}
          <strong style={{ color: "#aaa" }}>Leave a field blank when editing to keep the current value.</strong>
        </p>
      </div>

      {/* Info banner */}
      <div style={{
        display: "flex", gap: 12, padding: "12px 16px",
        background: "rgba(37,99,235,0.04)", border: "1px solid rgba(37,99,235,0.15)",
        borderRadius: 10, marginBottom: 32, fontSize: 12, color: "#666", lineHeight: 1.6,
      }}>
        <span style={{ fontSize: 18 }}>🔐</span>
        <div>
          <strong style={{ color: "#aaa" }}>Edit a card</strong> → fill in the new value → click Save.{" "}
          <strong style={{ color: "#aaa" }}>Trash icon</strong> clears all fields for that integration.{" "}
          Changes take effect immediately — no server restart needed.
        </div>
      </div>

      {/* Categories */}
      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        {CATEGORIES.map((cat) => (
          <section key={cat.label}>
            {/* Category header */}
            <div style={{
              display: "flex", alignItems: "center", gap: 10,
              marginBottom: 14, paddingBottom: 10,
              borderBottom: `1px solid rgba(15, 23, 42, 0.06)`,
            }}>
              <span style={{ fontWeight: 800, fontSize: 13, color: cat.color, letterSpacing: "0.05em" }}>
                {cat.label}
              </span>
              <span style={{ fontSize: 12, color: "#444" }}>
                — {cat.integrations.filter(i => i.fields.some(f => isSet(values[f.key]))).length}
                /{cat.integrations.length} connected
              </span>
            </div>

            {/* Integration cards grid */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(420px, 1fr))",
              gap: 12,
            }}>
              {cat.integrations.map((intg) => (
                <IntegrationCard
                  key={intg.id}
                  integration={intg}
                  values={values}
                  catColor={cat.color}
                  onSave={saveKeys}
                  onClear={clearKeys}
                />
              ))}
            </div>
          </section>
        ))}

        {/* Add custom key section */}
        <section>
          <div style={{
            fontWeight: 800, fontSize: 13, color: "#555", letterSpacing: "0.05em",
            marginBottom: 14, paddingBottom: 10, borderBottom: "1px solid rgba(15, 23, 42, 0.06)",
          }}>
            ⚙️ CUSTOM KEYS
          </div>
          <AddCustomKey onAdd={async (k, v) => saveKeys({ [k]: v })} />
        </section>
      </div>

      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateY(-8px); } to { opacity:1; transform:translateY(0); } }
        @media (max-width: 680px) {
          div[style*="grid-template-columns: repeat(auto-fill"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

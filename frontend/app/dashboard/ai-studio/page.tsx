"use client";
import { useState, useCallback, useEffect } from "react";
import DOMPurify from "isomorphic-dompurify";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
const HISTORY_KEY = "tgs_ai_studio_history";
const MAX_HISTORY = 20;

interface HistoryItem {
  id: string;
  tool: Tool;
  label: string;
  output: string;
  ts: number;
}

type Tool = "blog-writer" | "meta-generator" | "social-captions" | "email-writer" | "ad-copy";

const TOOL_ICONS: Record<Tool, React.ReactNode> = {
  "blog-writer": (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
    </svg>
  ),
  "meta-generator": (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  "social-captions": (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M21 2H3v16h5v4l4-4h9V2z"/>
    </svg>
  ),
  "email-writer": (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
  "ad-copy": (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  ),
};

const TOOLS: { id: Tool; title: string; desc: string; color: string }[] = [
  { id: "blog-writer", title: "AI Blog Writer", desc: "Full SEO blog posts from a keyword", color: "#0AFF9D" },
  { id: "meta-generator", title: "Meta Tag Generator", desc: "Title + description for any page", color: "#7B2FFF" },
  { id: "social-captions", title: "Social Captions", desc: "Instagram, LinkedIn, Twitter copy", color: "#FF3CAC" },
  { id: "email-writer", title: "Email Copywriter", desc: "Cold outreach & nurture sequences", color: "#FFB800" },
  { id: "ad-copy", title: "Ad Copy Generator", desc: "Google Ads & Facebook ad copy", color: "#0AFF9D" },
];

export default function AIStudioPage() {
  const { token } = useAuth() as { token: string };
  const [activeTool, setActiveTool] = useState<Tool>("blog-writer");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3500); };

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [tone, setTone] = useState("professional");
  const [wordCount, setWordCount] = useState(800);
  const [pageUrl, setPageUrl] = useState("");
  const [pageTitle, setPageTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [emailType, setEmailType] = useState("cold-outreach");
  const [service, setService] = useState("");
  const [adPlatform, setAdPlatform] = useState("google");
  const [adProduct, setAdProduct] = useState("");

  const activeMeta = TOOLS.find(t => t.id === activeTool)!;

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) setHistory(JSON.parse(saved));
    } catch { /* ignore */ }
  }, []);

  const saveToHistory = useCallback((tool: Tool, label: string, out: string) => {
    const item: HistoryItem = { id: `${Date.now()}`, tool, label, output: out, ts: Date.now() };
    setHistory(prev => {
      const next = [item, ...prev].slice(0, MAX_HISTORY);
      try { localStorage.setItem(HISTORY_KEY, JSON.stringify(next)); } catch { /* full */ }
      return next;
    });
  }, []);

  const callAI = useCallback(async (prompt: string, systemHint: string) => {
    setLoading(true);
    setError("");
    setOutput("");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/blogs/generate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, system_hint: systemHint, mode: "studio" }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.message || `API error ${res.status}`);
      }
      const data = await res.json();
      const result = data.content || data.html_content || data.result || "No output generated.";
      setOutput(result);
      saveToHistory(activeTool, keyword || topic || adProduct || service || pageTitle || "Generation", result);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      setOutput(getExampleOutput(activeTool, keyword || topic || adProduct));
    } finally {
      setLoading(false);
    }
  }, [token, activeTool, keyword, topic, adProduct, service, pageTitle, saveToHistory]);

  const handleGenerate = () => {
    switch (activeTool) {
      case "blog-writer":
        if (!keyword.trim()) { setError("Please enter a keyword"); return; }
        callAI(
          `Write a comprehensive ${wordCount}-word SEO blog post about "${keyword}" targeting Indian businesses. Use ${tone} tone. Include: H2 headings, bullet points, real stats, a call-to-action. Format in HTML.`,
          "You are an expert SEO content writer for TechGeekStudio, India's AI digital marketing agency."
        );
        break;
      case "meta-generator":
        if (!pageTitle.trim() && !keyword.trim()) { setError("Enter a page title or keyword"); return; }
        callAI(
          `Generate SEO meta tags for:\nPage Title/Topic: ${pageTitle || keyword}\nURL: ${pageUrl || "techgeekstudio.com"}\n\nProvide:\n1. SEO Title (55-60 chars)\n2. Meta Description (150-160 chars)\n3. 5 focus keywords\n4. OG Title & Description\nFormat clearly with labels.`,
          "You are an expert SEO specialist. Generate precise, compelling meta tags."
        );
        break;
      case "social-captions":
        if (!topic.trim()) { setError("Enter a topic or blog URL"); return; }
        callAI(
          `Create social media captions for: "${topic}"\n\nGenerate:\n1. Instagram caption (engaging, 3-5 hashtags, emoji-rich)\n2. LinkedIn post (professional, B2B angle, 150 words)\n3. Twitter/X thread (5 tweets, punchy)\n4. Facebook post (conversational, 100 words)`,
          "You are a social media expert for TechGeekStudio. Create viral, engaging content with strong CTAs."
        );
        break;
      case "email-writer":
        if (!service.trim()) { setError("Enter the service to promote"); return; }
        callAI(
          `Write a ${emailType} email for TechGeekStudio promoting: ${service}\n\nInclude:\n- Subject line (A/B test: 2 options)\n- Preview text\n- Email body (personalised, value-focused)\n- Clear CTA\n- PS line\n\nTone: ${tone}. Length: 200-300 words.`,
          "You are an expert email copywriter. Write high-converting emails that feel personal, not salesy."
        );
        break;
      case "ad-copy":
        if (!adProduct.trim()) { setError("Enter the product/service to advertise"); return; }
        callAI(
          `Generate ${adPlatform} ad copy for: ${adProduct} (TechGeekStudio)\n\nProvide:\n${adPlatform === "google" ? "- 3 Headlines (30 chars each)\n- 2 Descriptions (90 chars each)\n- Display URL path" : "- Primary Text (125 chars)\n- Headline (40 chars)\n- Description (30 chars)\n- Call to Action options"}\n\nFocus on ROI and Indian market.`,
          "You are a PPC expert. Write compelling ad copy that maximises CTR and conversions."
        );
        break;
    }
  };

  const handleCopy = () => {
    try {
      navigator.clipboard.writeText(output.replace(/<[^>]*>/g, ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  const handleSaveToBlog = async () => {
    if (!output || activeTool !== "blog-writer") return;
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/blogs`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ title: keyword, content: output, status: "draft", meta_title: keyword }),
      });
      if (res.ok) showToast("Saved to Blog drafts — go to Blog Manager to edit and publish.");
      else showToast("Failed to save draft", false);
    } catch { showToast("Network error — draft not saved", false); }
  };

  function timeAgo(ts: number): string {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="studio-page">
      {toast && (
        <div style={{ position:"fixed",bottom:"1.5rem",right:"1.5rem",zIndex:9000,padding:"0.75rem 1.25rem",borderRadius:10,fontSize:"0.82rem",fontWeight:600,backdropFilter:"blur(8px)",border:`1px solid ${toast.ok?"rgba(10,255,157,0.4)":"rgba(255,60,172,0.4)"}`,background:toast.ok?"rgba(10,255,157,0.15)":"rgba(255,60,172,0.15)",color:toast.ok?"#0AFF9D":"#FF3CAC",animation:"fadeUp .2s ease" }}>
          {toast.msg}
        </div>
      )}
      <div className="studio-header">
        <div>
          <h1 className="page-title">AI Content Studio</h1>
          <p className="page-subtitle">Generate SEO content, meta tags, social captions, emails, and ad copy with AI</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {history.length > 0 && (
            <button
              className={`studio-history-btn${showHistory ? " active" : ""}`}
              onClick={() => setShowHistory(v => !v)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              History ({history.length})
            </button>
          )}
        </div>
      </div>

      {/* API key notice */}
      <div className="studio-notice">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        <span>
          <strong>AI API key required</strong> — Add your Claude, OpenAI, Gemini, or Grok API key in{" "}
          <a href="/dashboard/api-keys">Settings &rarr; API Keys</a> to generate real content.
        </span>
      </div>

      {/* History Panel */}
      {showHistory && history.length > 0 && (
        <div className="studio-history-panel">
          <div className="studio-history-header">
            <span>Recent Generations</span>
            <button onClick={() => { setHistory([]); try { localStorage.removeItem(HISTORY_KEY); } catch { /* ok */ } }} className="studio-history-clear">
              Clear all
            </button>
          </div>
          <div className="studio-history-list">
            {history.map(item => {
              const toolMeta = TOOLS.find(t => t.id === item.tool);
              return (
                <div key={item.id} className="studio-history-item" onClick={() => { setActiveTool(item.tool); setOutput(item.output); setError(""); setShowHistory(false); }}>
                  <div className="studio-history-item-icon" style={{ background: `${toolMeta?.color || "#7B2FFF"}15`, color: toolMeta?.color || "#7B2FFF" }}>
                    {TOOL_ICONS[item.tool]}
                  </div>
                  <div className="studio-history-item-body">
                    <div className="studio-history-item-label">{item.label}</div>
                    <div className="studio-history-item-meta">{toolMeta?.title} · {timeAgo(item.ts)}</div>
                  </div>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0, color: "var(--color-text-muted)" }}><polyline points="9 18 15 12 9 6"/></svg>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="studio-layout">
        {/* Tool Selector */}
        <div className="studio-tools">
          {TOOLS.map(t => (
            <button
              key={t.id}
              className={`studio-tool-btn${activeTool === t.id ? " active" : ""}`}
              style={activeTool === t.id ? { "--tc": t.color } as React.CSSProperties : {}}
              onClick={() => { setActiveTool(t.id); setOutput(""); setError(""); }}
            >
              <div className="studio-tool-icon" style={{ color: activeTool === t.id ? t.color : "var(--color-text-muted)", background: activeTool === t.id ? `${t.color}15` : "var(--color-bg)" }}>
                {TOOL_ICONS[t.id]}
              </div>
              <div className="studio-tool-body">
                <div className="studio-tool-title">{t.title}</div>
                <div className="studio-tool-desc">{t.desc}</div>
              </div>
              {activeTool === t.id && (
                <div className="studio-tool-active-dot" style={{ background: t.color }} />
              )}
            </button>
          ))}
        </div>

        {/* Input + Output */}
        <div className="studio-main">
          {/* Input Card */}
          <div className="studio-card">
            <div className="studio-card-header">
              <div className="studio-card-icon" style={{ background: `${activeMeta.color}15`, color: activeMeta.color }}>
                {TOOL_ICONS[activeTool]}
              </div>
              <div>
                <h3 className="studio-card-title">{activeMeta.title}</h3>
                <p className="studio-card-sub">{activeMeta.desc}</p>
              </div>
            </div>

            {/* Fields */}
            <div className="studio-fields">
              {activeTool === "blog-writer" && (
                <>
                  <div className="studio-field">
                    <label>Target Keyword <span className="req">*</span></label>
                    <input className="studio-input" placeholder="e.g. SEO services for startups in Mumbai" value={keyword} onChange={e => setKeyword(e.target.value)} />
                  </div>
                  <div className="studio-field-row">
                    <div className="studio-field">
                      <label>Tone</label>
                      <select className="studio-input" value={tone} onChange={e => setTone(e.target.value)}>
                        {["professional", "conversational", "authoritative", "friendly", "persuasive"].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="studio-field">
                      <label>Word Count</label>
                      <select className="studio-input" value={wordCount} onChange={e => setWordCount(Number(e.target.value))}>
                        {[500, 800, 1200, 2000].map(n => <option key={n} value={n}>{n} words</option>)}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {activeTool === "meta-generator" && (
                <>
                  <div className="studio-field">
                    <label>Page Title / Topic <span className="req">*</span></label>
                    <input className="studio-input" placeholder="e.g. SEO Services in Delhi" value={pageTitle} onChange={e => setPageTitle(e.target.value)} />
                  </div>
                  <div className="studio-field-row">
                    <div className="studio-field">
                      <label>Page URL</label>
                      <input className="studio-input" placeholder="techgeekstudio.com/seo" value={pageUrl} onChange={e => setPageUrl(e.target.value)} />
                    </div>
                    <div className="studio-field">
                      <label>Focus Keyword</label>
                      <input className="studio-input" placeholder="best SEO agency India" value={keyword} onChange={e => setKeyword(e.target.value)} />
                    </div>
                  </div>
                </>
              )}

              {activeTool === "social-captions" && (
                <>
                  <div className="studio-field">
                    <label>Topic or Blog URL <span className="req">*</span></label>
                    <input className="studio-input" placeholder="e.g. 5 reasons your SEO is not working" value={topic} onChange={e => setTopic(e.target.value)} />
                  </div>
                  <div className="studio-field">
                    <label>Tone</label>
                    <select className="studio-input" value={tone} onChange={e => setTone(e.target.value)}>
                      {["professional", "conversational", "fun", "educational", "inspirational"].map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                </>
              )}

              {activeTool === "email-writer" && (
                <>
                  <div className="studio-field">
                    <label>Service to Promote <span className="req">*</span></label>
                    <input className="studio-input" placeholder="e.g. SEO + Google Ads for e-commerce" value={service} onChange={e => setService(e.target.value)} />
                  </div>
                  <div className="studio-field-row">
                    <div className="studio-field">
                      <label>Email Type</label>
                      <select className="studio-input" value={emailType} onChange={e => setEmailType(e.target.value)}>
                        {[["cold-outreach","Cold Outreach"],["follow-up","Follow-Up"],["nurture","Nurture"],["proposal","Proposal"],["welcome","Welcome"]].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </div>
                    <div className="studio-field">
                      <label>Tone</label>
                      <select className="studio-input" value={tone} onChange={e => setTone(e.target.value)}>
                        {["professional", "friendly", "direct", "value-focused"].map(t => <option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                </>
              )}

              {activeTool === "ad-copy" && (
                <>
                  <div className="studio-field">
                    <label>Product / Service <span className="req">*</span></label>
                    <input className="studio-input" placeholder="e.g. SEO for SaaS companies" value={adProduct} onChange={e => setAdProduct(e.target.value)} />
                  </div>
                  <div className="studio-field">
                    <label>Platform</label>
                    <div className="platform-btns">
                      {[["google", "Google Ads"], ["facebook", "Facebook / Instagram"], ["linkedin", "LinkedIn Ads"]].map(([v, l]) => (
                        <button
                          key={v}
                          className={`platform-btn${adPlatform === v ? " active" : ""}`}
                          onClick={() => setAdPlatform(v)}
                          style={adPlatform === v ? { borderColor: activeMeta.color, color: activeMeta.color, background: `${activeMeta.color}12` } : {}}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {error && <div className="studio-error">{error}</div>}

            <button
              className="studio-generate-btn"
              onClick={handleGenerate}
              disabled={loading}
              style={{ "--gc": activeMeta.color } as React.CSSProperties}
            >
              {loading ? (
                <><div className="studio-spin" /> Generating...</>
              ) : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                  Generate {activeMeta.title}
                </>
              )}
            </button>
          </div>

          {/* Output Card */}
          {(output || error) && (
            <div className="studio-card">
              <div className="studio-output-header">
                <h3 className="studio-card-title" style={{ margin: 0 }}>Generated Output</h3>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button className="studio-action-btn" onClick={handleCopy}>
                    {copied ? (
                      <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Copied!</>
                    ) : (
                      <><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy</>
                    )}
                  </button>
                  {activeTool === "blog-writer" && output && (
                    <button className="studio-action-btn save" onClick={handleSaveToBlog}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>
                      Save to Blogs
                    </button>
                  )}
                </div>
              </div>
              <div
                className="studio-output"
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(output.startsWith("<") ? output : output.replace(/\n/g, "<br>")) }}
              />
            </div>
          )}
        </div>
      </div>

      <style>{`
        .studio-page{max-width:1200px;margin:0 auto}
        .studio-header{margin-bottom:1.25rem;display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;flex-wrap:wrap}
        .page-title{font-size:1.5rem;font-weight:700}
        .page-subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .studio-history-btn{display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.875rem;border-radius:var(--radius-md);font-size:0.78rem;font-weight:600;cursor:pointer;border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);transition:all 0.2s}
        .studio-history-btn:hover,.studio-history-btn.active{border-color:var(--color-mint);color:var(--color-mint);background:rgba(10,255,157,.06)}
        .studio-history-panel{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);margin-bottom:1.25rem;overflow:hidden;animation:fadeDown .2s ease}
        @keyframes fadeDown{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}
        .studio-history-header{display:flex;align-items:center;justify-content:space-between;padding:0.875rem 1.25rem;border-bottom:1px solid var(--color-border);font-size:0.82rem;font-weight:700;color:var(--color-text-primary)}
        .studio-history-clear{background:transparent;border:none;cursor:pointer;font-size:0.75rem;color:var(--color-text-muted);transition:color .2s}
        .studio-history-clear:hover{color:#ff6060}
        .studio-history-list{display:flex;flex-direction:column;max-height:280px;overflow-y:auto}
        .studio-history-item{display:flex;align-items:center;gap:0.75rem;padding:0.625rem 1.25rem;cursor:pointer;transition:background .15s;border-bottom:1px solid var(--color-border)}
        .studio-history-item:last-child{border-bottom:none}
        .studio-history-item:hover{background:rgba(255,255,255,.03)}
        .studio-history-item-icon{width:30px;height:30px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .studio-history-item-body{flex:1;min-width:0}
        .studio-history-item-label{font-size:0.82rem;font-weight:600;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .studio-history-item-meta{font-size:0.68rem;color:var(--color-text-muted);margin-top:1px}
        .studio-notice{display:flex;align-items:flex-start;gap:0.75rem;padding:0.875rem 1.125rem;background:rgba(255,184,0,0.06);border:1px solid rgba(255,184,0,0.2);border-radius:var(--radius-md);margin-bottom:1.5rem;font-size:0.82rem;color:var(--color-text-secondary);line-height:1.5}
        .studio-notice svg{color:#FFB800;flex-shrink:0;margin-top:2px}
        .studio-notice strong{color:#FFB800}
        .studio-notice a{color:var(--color-mint);font-weight:600;text-decoration:none}
        .studio-layout{display:grid;grid-template-columns:260px 1fr;gap:1.5rem;align-items:start}
        .studio-tools{display:flex;flex-direction:column;gap:0.5rem}
        .studio-tool-btn{display:flex;align-items:center;gap:0.75rem;padding:0.875rem 0.875rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);cursor:pointer;text-align:left;transition:all 0.2s;width:100%;position:relative}
        .studio-tool-btn:hover{border-color:rgba(123,47,255,0.35);background:rgba(123,47,255,0.03)}
        .studio-tool-btn.active{border-color:var(--tc,var(--color-mint));background:rgba(255,255,255,0.02)}
        .studio-tool-icon{width:36px;height:36px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:all 0.2s}
        .studio-tool-body{flex:1;min-width:0;text-align:left}
        .studio-tool-title{font-size:0.82rem;font-weight:700;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .studio-tool-desc{font-size:0.7rem;color:var(--color-text-muted);margin-top:0.15rem;line-height:1.4}
        .studio-tool-active-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
        .studio-main{display:flex;flex-direction:column;gap:1.25rem}
        .studio-card{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);padding:1.5rem}
        .studio-card-header{display:flex;align-items:flex-start;gap:0.875rem;margin-bottom:1.5rem}
        .studio-card-icon{width:42px;height:42px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .studio-card-title{font-size:1rem;font-weight:700;color:var(--color-text-primary);margin:0 0 0.2rem}
        .studio-card-sub{font-size:0.78rem;color:var(--color-text-muted);margin:0}
        .studio-fields{display:flex;flex-direction:column;gap:1rem;margin-bottom:1.25rem}
        .studio-field-row{display:grid;grid-template-columns:1fr 1fr;gap:0.875rem}
        .studio-field{display:flex;flex-direction:column;gap:0.4rem}
        .studio-field label{font-size:0.78rem;font-weight:600;color:var(--color-text-primary)}
        .req{color:#FF3CAC;font-size:0.75rem}
        .studio-input{background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.625rem 0.875rem;color:var(--color-text-primary);font-size:0.875rem;outline:none;transition:border-color 0.2s;width:100%;box-sizing:border-box;font-family:inherit}
        .studio-input:focus{border-color:rgba(123,47,255,0.5)}
        .platform-btns{display:flex;gap:0.4rem;flex-wrap:wrap}
        .platform-btn{padding:0.4rem 0.75rem;border-radius:var(--radius-md);border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);font-size:0.78rem;cursor:pointer;transition:all 0.2s;font-weight:500}
        .platform-btn.active{font-weight:700}
        .studio-error{background:rgba(255,184,0,0.08);border:1px solid rgba(255,184,0,0.2);border-radius:var(--radius-md);padding:0.6rem 0.875rem;color:#FFB800;font-size:0.8rem;margin-bottom:1rem}
        .studio-generate-btn{width:100%;background:linear-gradient(135deg,#7B2FFF,var(--gc,#0AFF9D));color:#fff;border:none;padding:0.875rem;border-radius:var(--radius-md);font-weight:700;font-size:0.9rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:0.5rem;transition:opacity 0.2s,transform 0.15s}
        .studio-generate-btn:hover:not(:disabled){opacity:0.9;transform:translateY(-1px)}
        .studio-generate-btn:disabled{opacity:0.6;cursor:not-allowed;transform:none}
        .studio-spin{width:15px;height:15px;border:2px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.7s linear infinite;flex-shrink:0}
        @keyframes spin{to{transform:rotate(360deg)}}
        .studio-output-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem;gap:1rem}
        .studio-action-btn{display:flex;align-items:center;gap:0.35rem;padding:0.4rem 0.875rem;border-radius:var(--radius-md);font-size:0.78rem;font-weight:600;cursor:pointer;border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);transition:all 0.2s}
        .studio-action-btn:hover{border-color:var(--color-mint);color:var(--color-mint);background:rgba(10,255,157,0.06)}
        .studio-action-btn.save{color:#7B2FFF;border-color:rgba(123,47,255,0.3)}
        .studio-action-btn.save:hover{background:rgba(123,47,255,0.08);border-color:#7B2FFF}
        .studio-output{font-size:0.875rem;color:var(--color-text-secondary);line-height:1.8;white-space:pre-wrap;max-height:520px;overflow-y:auto;padding-right:0.5rem}
        .studio-output::-webkit-scrollbar{width:3px}
        .studio-output::-webkit-scrollbar-thumb{background:rgba(123,47,255,0.3);border-radius:3px}
        .studio-output h1,.studio-output h2,.studio-output h3{color:var(--color-text-primary);margin:0.875rem 0 0.4rem}
        .studio-output strong{color:var(--color-mint)}
        @media(max-width:900px){.studio-layout{grid-template-columns:1fr}.studio-tools{flex-direction:row;overflow-x:auto;padding-bottom:0.25rem}.studio-tool-btn{min-width:180px}}
        @media(max-width:600px){.studio-field-row{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}

function getExampleOutput(tool: Tool, hint: string): string {
  const examples: Record<Tool, string> = {
    "blog-writer": `<h2>Example: ${hint || "Digital Marketing"}</h2><p><strong>Note:</strong> Connect your AI API key in Settings to generate real content.</p><h3>Introduction</h3><p>Digital marketing has transformed how businesses grow in India...</p>`,
    "meta-generator": `SEO Title: ${hint || "Digital Marketing Services"} | TechGeekStudio\n\nMeta Description: India's AI-powered digital marketing agency. SEO, Google Ads, web design & AI automation. 500+ brands scaled. Get a free audit today!\n\nFocus Keywords:\n1. ${hint || "digital marketing agency India"}\n2. SEO services India\n3. Google Ads management\n4. AI marketing automation\n5. web design India\n\nConnect AI API in Settings to generate real meta tags.`,
    "social-captions": `Instagram:\n${hint || "Your topic"} - what every brand needs in 2026!\nComment "AUDIT" for a FREE SEO review!\n#DigitalMarketing #SEO #TechGeekStudio\n\nConnect your AI API key for full captions.`,
    "email-writer": `Subject A: Quick question about your digital marketing\nSubject B: We grew a business like yours by 340%\n\nHi {Name},\n\nI noticed ${hint || "your business"} and thought TechGeekStudio might be a fit.\n\nWe help Indian brands grow with AI-powered SEO & Google Ads.\n\nWould you be open to a quick call?\n\nConnect AI API for full email sequences.`,
    "ad-copy": `GOOGLE ADS:\nHeadline 1: ${hint || "Digital Marketing"} That Works\nHeadline 2: 500+ Brands Scaled in India\nHeadline 3: Free Audit - Results in 90 Days\n\nDescription 1: India's AI-powered agency. SEO, Google Ads, web design. Results guaranteed.\n\nConnect AI API in Settings for real ad copy.`,
  };
  return examples[tool] || "Connect your AI API key in Settings to generate content.";
}

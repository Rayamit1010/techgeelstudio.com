"use client";
import { useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

type Tool = "blog-writer" | "meta-generator" | "social-captions" | "email-writer" | "ad-copy";

const TOOLS: { id: Tool; icon: string; title: string; desc: string }[] = [
  { id: "blog-writer",     icon: "✍️", title: "AI Blog Writer",       desc: "Generate full SEO-optimised blog posts from a keyword" },
  { id: "meta-generator",  icon: "🔍", title: "Meta Tag Generator",    desc: "Generate title + description for any page or keyword" },
  { id: "social-captions", icon: "📱", title: "Social Captions",       desc: "Get Instagram, LinkedIn, Twitter captions from a blog URL or topic" },
  { id: "email-writer",    icon: "📧", title: "Email Copy Writer",      desc: "Write cold outreach, follow-up, or nurture email sequences" },
  { id: "ad-copy",         icon: "📣", title: "Ad Copy Generator",      desc: "Generate Google Ads headlines, descriptions, and Facebook ad copy" },
];

export default function AIStudioPage() {
  const { token } = useAuth() as { token: string };
  const [activeTool, setActiveTool] = useState<Tool>("blog-writer");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  // Form fields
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
      setOutput(data.content || data.html_content || data.result || "No output generated. Check API configuration.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
      // Provide example output so the UI isn't empty
      setOutput(getExampleOutput(activeTool, keyword || topic || adProduct));
    } finally {
      setLoading(false);
    }
  }, [token, activeTool, keyword, topic, adProduct]);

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
          `Generate SEO meta tags for:\nPage Title/Topic: ${pageTitle || keyword}\nURL: ${pageUrl || "techgeekstudio.in"}\n\nProvide:\n1. SEO Title (55-60 chars)\n2. Meta Description (150-160 chars)\n3. 5 focus keywords\n4. OG Title & Description\nFormat clearly with labels.`,
          "You are an expert SEO specialist. Generate precise, compelling meta tags optimised for Indian search queries."
        );
        break;
      case "social-captions":
        if (!topic.trim()) { setError("Enter a topic or blog URL"); return; }
        callAI(
          `Create social media captions for: "${topic}"\n\nGenerate:\n1. Instagram caption (engaging, 3-5 hashtags, emoji-rich)\n2. LinkedIn post (professional, B2B angle, 150 words)\n3. Twitter/X thread (5 tweets, punchy)\n4. Facebook post (conversational, 100 words)\n\nAll should promote TechGeekStudio's digital marketing services.`,
          "You are a social media expert for TechGeekStudio. Create viral, engaging content with strong CTAs."
        );
        break;
      case "email-writer":
        if (!service.trim()) { setError("Enter the service to promote"); return; }
        callAI(
          `Write a ${emailType} email for TechGeekStudio promoting: ${service}\n\nInclude:\n- Subject line (A/B test: 2 options)\n- Preview text\n- Email body (personalised, value-focused, no spam)\n- Clear CTA\n- PS line\n\nTone: ${tone}. Length: 200-300 words.`,
          "You are an expert email copywriter. Write high-converting emails that feel personal, not salesy."
        );
        break;
      case "ad-copy":
        if (!adProduct.trim()) { setError("Enter the product/service to advertise"); return; }
        callAI(
          `Generate ${adPlatform} ad copy for: ${adProduct} (TechGeekStudio)\n\nProvide:\n${adPlatform === "google" ? "- 3 Headlines (30 chars each)\n- 2 Descriptions (90 chars each)\n- Display URL path" : "- Primary Text (125 chars)\n- Headline (40 chars)\n- Description (30 chars)\n- Call to Action button options"}\n\nFocus on ROI, results, and Indian market. Include power words.`,
          "You are a PPC expert. Write compelling ad copy that maximises CTR and conversions for Indian businesses."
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
        body: JSON.stringify({
          title: keyword,
          content: output,
          status: "draft",
          meta_title: keyword,
        }),
      });
      if (res.ok) alert("Saved to Blog drafts! Go to Blog Manager to edit and publish.");
      else alert("Failed to save");
    } catch { alert("Network error"); }
  };

  return (
    <div className="studio-page">
      <div className="studio-header">
        <div>
          <h1 className="studio-title">AI Content Studio</h1>
          <p className="studio-sub">Generate SEO content, meta tags, social captions, emails, and ad copy with AI</p>
        </div>
      </div>

      <div className="studio-layout">
        {/* Tool selector */}
        <div className="studio-tools">
          {TOOLS.map(t => (
            <button
              key={t.id}
              className={`studio-tool-btn ${activeTool === t.id ? "active" : ""}`}
              onClick={() => { setActiveTool(t.id); setOutput(""); setError(""); }}
            >
              <span className="studio-tool-icon">{t.icon}</span>
              <div>
                <div className="studio-tool-title">{t.title}</div>
                <div className="studio-tool-desc">{t.desc}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Input + output */}
        <div className="studio-main">
          <div className="studio-input-card">
            <h3 className="studio-card-title">{TOOLS.find(t => t.id === activeTool)?.title}</h3>

            {activeTool === "blog-writer" && (
              <div className="studio-fields">
                <div className="studio-field"><label>Target Keyword *</label><input className="studio-input" placeholder="e.g. SEO services for startups in Mumbai" value={keyword} onChange={e => setKeyword(e.target.value)} /></div>
                <div className="studio-field"><label>Tone</label>
                  <select className="studio-input" value={tone} onChange={e => setTone(e.target.value)}>
                    {["professional","conversational","authoritative","friendly","persuasive"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="studio-field"><label>Word Count</label>
                  <select className="studio-input" value={wordCount} onChange={e => setWordCount(Number(e.target.value))}>
                    {[500,800,1200,2000].map(n => <option key={n} value={n}>{n} words</option>)}
                  </select>
                </div>
              </div>
            )}

            {activeTool === "meta-generator" && (
              <div className="studio-fields">
                <div className="studio-field"><label>Page Title / Topic *</label><input className="studio-input" placeholder="e.g. SEO Services in Delhi" value={pageTitle} onChange={e => setPageTitle(e.target.value)} /></div>
                <div className="studio-field"><label>Page URL (optional)</label><input className="studio-input" placeholder="e.g. techgeekstudio.in/services/seo" value={pageUrl} onChange={e => setPageUrl(e.target.value)} /></div>
                <div className="studio-field"><label>Focus Keyword (optional)</label><input className="studio-input" placeholder="e.g. best SEO agency India" value={keyword} onChange={e => setKeyword(e.target.value)} /></div>
              </div>
            )}

            {activeTool === "social-captions" && (
              <div className="studio-fields">
                <div className="studio-field"><label>Topic or Blog URL *</label><input className="studio-input" placeholder="e.g. 5 reasons why your SEO isn't working" value={topic} onChange={e => setTopic(e.target.value)} /></div>
                <div className="studio-field"><label>Tone</label>
                  <select className="studio-input" value={tone} onChange={e => setTone(e.target.value)}>
                    {["professional","conversational","fun","educational","inspirational"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            )}

            {activeTool === "email-writer" && (
              <div className="studio-fields">
                <div className="studio-field"><label>Service to Promote *</label><input className="studio-input" placeholder="e.g. SEO + Google Ads for e-commerce brands" value={service} onChange={e => setService(e.target.value)} /></div>
                <div className="studio-field"><label>Email Type</label>
                  <select className="studio-input" value={emailType} onChange={e => setEmailType(e.target.value)}>
                    {[["cold-outreach","Cold Outreach"],["follow-up","Follow-Up"],["nurture","Nurture (Educational)"],["proposal","Proposal Send"],["welcome","Welcome Email"]].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
                <div className="studio-field"><label>Tone</label>
                  <select className="studio-input" value={tone} onChange={e => setTone(e.target.value)}>
                    {["professional","friendly","direct","value-focused"].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            )}

            {activeTool === "ad-copy" && (
              <div className="studio-fields">
                <div className="studio-field"><label>Product / Service *</label><input className="studio-input" placeholder="e.g. SEO for SaaS companies" value={adProduct} onChange={e => setAdProduct(e.target.value)} /></div>
                <div className="studio-field"><label>Platform</label>
                  <select className="studio-input" value={adPlatform} onChange={e => setAdPlatform(e.target.value)}>
                    {[["google","Google Ads"],["facebook","Facebook/Instagram"],["linkedin","LinkedIn Ads"]].map(([v,l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              </div>
            )}

            <button className="studio-generate-btn" onClick={handleGenerate} disabled={loading}>
              {loading ? <><span className="studio-spin" /> Generating…</> : `✨ Generate ${TOOLS.find(t => t.id === activeTool)?.title}`}
            </button>
          </div>

          {/* Output */}
          {(output || error) && (
            <div className="studio-output-card">
              <div className="studio-output-header">
                <h3 className="studio-card-title">Output</h3>
                <div className="studio-output-actions">
                  <button className="studio-copy-btn" onClick={handleCopy}>{copied ? "✅ Copied!" : "📋 Copy"}</button>
                  {activeTool === "blog-writer" && output && !error && (
                    <button className="studio-save-btn" onClick={handleSaveToBlog}>💾 Save to Blogs</button>
                  )}
                </div>
              </div>
              {error && <div className="studio-error">⚠️ {error} — showing example output below</div>}
              <div
                className="studio-output"
                dangerouslySetInnerHTML={{ __html: output.startsWith("<") ? output : output.replace(/\n/g, "<br>") }}
              />
            </div>
          )}
        </div>
      </div>

      <style>{`
        .studio-page{max-width:1200px;margin:0 auto;}
        .studio-header{margin-bottom:1.5rem;}
        .studio-title{font-size:1.6rem;font-weight:800;color:#F0F0FF;margin:0 0 4px;}
        .studio-sub{color:var(--color-text-muted);font-size:.9rem;margin:0;}
        .studio-layout{display:grid;grid-template-columns:280px 1fr;gap:1.5rem;align-items:start;}
        .studio-tools{display:flex;flex-direction:column;gap:.5rem;}
        .studio-tool-btn{display:flex;align-items:flex-start;gap:.75rem;padding:.875rem 1rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:12px;cursor:pointer;text-align:left;transition:all .2s;width:100%;}
        .studio-tool-btn:hover{border-color:rgba(123,47,255,.4);}
        .studio-tool-btn.active{border-color:#7B2FFF;background:rgba(123,47,255,.1);}
        .studio-tool-icon{font-size:1.3rem;flex-shrink:0;margin-top:1px;}
        .studio-tool-title{font-size:.875rem;font-weight:700;color:#F0F0FF;}
        .studio-tool-desc{font-size:.72rem;color:var(--color-text-muted);margin-top:2px;line-height:1.4;}
        .studio-main{display:flex;flex-direction:column;gap:1.25rem;}
        .studio-input-card,.studio-output-card{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:14px;padding:1.5rem;}
        .studio-card-title{font-size:1rem;font-weight:700;color:#F0F0FF;margin:0 0 1.25rem;}
        .studio-fields{display:flex;flex-direction:column;gap:1rem;margin-bottom:1.25rem;}
        .studio-field{display:flex;flex-direction:column;gap:.4rem;}
        .studio-field label{font-size:.78rem;font-weight:600;color:#F0F0FF;}
        .studio-input{background:var(--color-bg);border:1px solid var(--color-border);border-radius:10px;padding:.65rem 1rem;color:#F0F0FF;font-size:.875rem;outline:none;transition:border .2s;width:100%;box-sizing:border-box;}
        .studio-input:focus{border-color:rgba(123,47,255,.5);}
        .studio-generate-btn{width:100%;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;border:none;padding:.9rem;border-radius:10px;font-weight:700;font-size:.95rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:.5rem;transition:opacity .2s;}
        .studio-generate-btn:disabled{opacity:.6;cursor:not-allowed;}
        .studio-spin{width:16px;height:16px;border:2px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:spin .7s linear infinite;}
        @keyframes spin{to{transform:rotate(360deg)}}
        .studio-output-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;}
        .studio-output-actions{display:flex;gap:.5rem;}
        .studio-copy-btn,.studio-save-btn{padding:.4rem .875rem;border-radius:8px;font-size:.78rem;font-weight:600;cursor:pointer;border:1px solid var(--color-border);background:transparent;color:var(--color-text-muted);transition:all .2s;}
        .studio-copy-btn:hover{background:rgba(10,255,157,.1);color:#0AFF9D;border-color:#0AFF9D;}
        .studio-save-btn{color:#7B2FFF;border-color:rgba(123,47,255,.3);}
        .studio-save-btn:hover{background:rgba(123,47,255,.1);}
        .studio-error{background:rgba(255,180,0,.1);border:1px solid rgba(255,180,0,.2);border-radius:8px;padding:.6rem 1rem;color:#FFB400;font-size:.8rem;margin-bottom:1rem;}
        .studio-output{font-size:.875rem;color:#D0D0E8;line-height:1.8;white-space:pre-wrap;max-height:500px;overflow-y:auto;padding-right:.5rem;}
        .studio-output h1,.studio-output h2,.studio-output h3{color:#F0F0FF;margin:.75rem 0 .4rem;}
        .studio-output strong{color:#0AFF9D;}
        .studio-output::-webkit-scrollbar{width:3px;}
        .studio-output::-webkit-scrollbar-thumb{background:rgba(123,47,255,.3);border-radius:3px;}
        @media(max-width:900px){.studio-layout{grid-template-columns:1fr;}.studio-tools{flex-direction:row;overflow-x:auto;}.studio-tool-btn{min-width:200px;}}
      `}</style>
    </div>
  );
}

function getExampleOutput(tool: Tool, hint: string): string {
  const examples: Record<Tool, string> = {
    "blog-writer": `<h2>Example Blog: ${hint || "Digital Marketing"}</h2><p><strong>Note:</strong> This is example output. Connect your AI API key in Settings → API Keys to generate real content.</p><h3>Introduction</h3><p>Digital marketing has transformed how businesses grow in India...</p>`,
    "meta-generator": `SEO Title: ${hint || "Digital Marketing Services"} | TechGeekStudio (58 chars)\n\nMeta Description: India's AI-powered digital marketing agency. SEO, Google Ads, web design & custom AI automation. 500+ brands scaled. Get a free audit today! (157 chars)\n\nFocus Keywords:\n1. ${hint || "digital marketing agency India"}\n2. SEO services India\n3. Google Ads management\n4. AI marketing automation\n5. web design Mumbai\n\n⚠️ Connect AI API in Settings to generate real meta tags.`,
    "social-captions": `📸 Instagram:\n${hint || "Your topic"} — what every brand needs to know in 2026! 🚀\nWe've helped 500+ businesses grow with AI-powered marketing.\nComment "AUDIT" for a FREE SEO review! 👇\n#DigitalMarketing #SEO #TechGeekStudio\n\n💼 LinkedIn:\n[Example LinkedIn post would go here — connect AI API in Settings]\n\n⚠️ Connect your AI API key to generate real captions.`,
    "email-writer": `Subject A: Quick question about your digital marketing, {Name}\nSubject B: We grew a business like yours by 340% — here's how\n\nHi {Name},\n\nI noticed ${hint || "your business"} and thought TechGeekStudio might be a great fit.\n\nWe've helped 500+ Indian brands grow revenue through AI-powered SEO, Google Ads, and custom automation.\n\nWould you be open to a 20-minute call?\n\n[Connect AI API for full email sequences]`,
    "ad-copy": `GOOGLE ADS (Example):\nHeadline 1: ${hint || "Digital Marketing"} That Works\nHeadline 2: 500+ Brands Scaled in India\nHeadline 3: Free Audit — See Results in 90 Days\n\nDescription 1: India's AI-powered agency. SEO, Google Ads, web design. Results guaranteed.\nDescription 2: Trusted by 500+ brands. Avg 4.2× ROAS. Book your free strategy call today.\n\n⚠️ Connect AI API in Settings → API Keys for real ad copy.`,
  };
  return examples[tool] || "Connect your AI API key in Settings to generate content.";
}

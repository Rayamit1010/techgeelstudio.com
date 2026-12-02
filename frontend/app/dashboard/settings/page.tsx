"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function SettingsPage() {
  const { user, token, updateUser } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  // AI Settings
  const [aiProvider, setAiProvider] = useState("claude");
  const [claudeKey, setClaudeKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [grokKey, setGrokKey] = useState("");
  const [groqKey, setGroqKey] = useState("");
  const [openrouterKey, setOpenrouterKey] = useState("");
  const [litellmKey, setLitellmKey] = useState("");
  const [claudeModel, setClaudeModel] = useState("claude-sonnet-4-6");
  const [openaiModel, setOpenaiModel] = useState("gpt-4o");
  const [geminiModel, setGeminiModel] = useState("gemini-2.0-flash");
  const [grokModel, setGrokModel] = useState("grok-3");
  const [groqModel, setGroqModel] = useState("openai/gpt-oss-120b");
  const [openrouterModel, setOpenrouterModel] = useState("openai/gpt-4o");
  const [litellmModel, setLitellmModel] = useState("techgeek-reasoning");
  const [savingAi, setSavingAi] = useState(false);
  const [aiSaveStatus, setAiSaveStatus] = useState<"" | "saved" | "error">("");

  // Profile Settings
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<"" | "saved" | "error" | "mismatch">("");
  const [profileMsg, setProfileMsg] = useState("");

  // Load AI settings from backend on mount
  useEffect(() => {
    if (!token) return;
    const loadSettings = async () => {
      try {
        const res = await fetch(`${BACKEND}/api/dashboard/settings/ai`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.ai_provider) setAiProvider(data.ai_provider);
          if (data.claude_model) setClaudeModel(data.claude_model);
          if (data.openai_model) setOpenaiModel(data.openai_model);
          if (data.gemini_model) setGeminiModel(data.gemini_model);
          if (data.grok_model) setGrokModel(data.grok_model);
          if (data.groq_model) setGroqModel(data.groq_model);
          if (data.openrouter_model) setOpenrouterModel(data.openrouter_model);
          if (data.litellm_model) setLitellmModel(data.litellm_model);
          // Keys are masked — don't prefill for security
        }
      } catch { /* ignore */ }
    };
    loadSettings();
  }, [token, BACKEND]);

  // Sync profile fields when user loads
  useEffect(() => {
    // Auth state arrives asynchronously; these controlled fields must mirror
    // it once, while remaining editable after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) { setName(user.name || ""); setEmail(user.email || ""); }
  }, [user]);

  const handleSaveAi = async () => {
    setSavingAi(true);
    setAiSaveStatus("");
    try {
      const body: Record<string, string> = {
        ai_provider: aiProvider,
        claude_model: claudeModel,
        openai_model: openaiModel,
        gemini_model: geminiModel,
        grok_model: grokModel,
        groq_model: groqModel,
        openrouter_model: openrouterModel,
        litellm_model: litellmModel,
      };
      if (claudeKey.trim()) body.claude_api_key = claudeKey;
      if (openaiKey.trim()) body.openai_api_key = openaiKey;
      if (geminiKey.trim()) body.gemini_api_key = geminiKey;
      if (grokKey.trim()) body.grok_api_key = grokKey;
      if (groqKey.trim()) body.groq_api_key = groqKey;
      if (openrouterKey.trim()) body.openrouter_api_key = openrouterKey;
      if (litellmKey.trim()) body.litellm_api_key = litellmKey;

      const res = await fetch(`${BACKEND}/api/dashboard/settings/ai`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setAiSaveStatus(res.ok ? "saved" : "error");
    } catch { setAiSaveStatus("error"); }
    finally {
      setSavingAi(false);
      setTimeout(() => setAiSaveStatus(""), 4000);
    }
  };

  const handleSaveProfile = async () => {
    // Validate passwords match
    if (newPassword && newPassword !== confirmPassword) {
      setProfileStatus("mismatch");
      setProfileMsg("New passwords do not match.");
      return;
    }
    setSavingProfile(true);
    setProfileStatus("");
    setProfileMsg("");
    try {
      const body: Record<string, string> = { name, email };
      if (currentPassword && newPassword) {
        body.current_password = currentPassword;
        body.new_password = newPassword;
      }
      // Try both common endpoints — Laravel Sanctum typically uses /api/user or /api/auth/me
      const res = await fetch(`${BACKEND}/api/auth/profile`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        // Try fallback endpoint
        const res2 = await fetch(`${BACKEND}/api/auth/me`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res2.ok) { setProfileStatus("error"); setProfileMsg("Update failed. Check backend connection."); return; }
        const data2 = await res2.json();
        if (data2?.user) updateUser(data2.user);
      } else {
        const data = await res.json();
        if (data?.user) updateUser(data.user);
      }
      setProfileStatus("saved");
      setProfileMsg("Profile updated successfully.");
      setCurrentPassword(""); setNewPassword(""); setConfirmPassword("");
    } catch { setProfileStatus("error"); setProfileMsg("Update failed. Check your connection."); }
    finally { setSavingProfile(false); setTimeout(() => { setProfileStatus(""); setProfileMsg(""); }, 4000); }
  };

  return (
    <div className="dash-page">
      <div className="dash-page__header">
        <div>
          <h1 className="dash-page__title">Settings</h1>
          <p className="dash-page__subtitle">AI configuration, profile settings, and system information</p>
        </div>
      </div>

      <div className="settings-layout">

        {/* ── AI Provider Settings ── */}
        <div className="settings-card card">
          <div className="settings-card__header">
            <div>
              <h3>🤖 AI Provider Configuration</h3>
              <p>Switch between LiteLLM, Claude, OpenAI, Gemini, Grok, GroqCloud, or OpenRouter. Manage models and API keys. For full key management, visit the <a href="/dashboard/api-keys" style={{ color: "var(--color-mint)" }}>API Keys page</a>.</p>
            </div>
          </div>

          <div className="ai-provider-toggle">
            <div className="provider-label">Active AI Provider</div>
            <div className="provider-options">
              <button className={`provider-btn ${aiProvider === "claude" ? "active claude" : ""}`} onClick={() => setAiProvider("claude")}>
                <div className="provider-logo">🧠</div>
                <div>
                  <div className="provider-name">Claude (Anthropic)</div>
                  <div className="provider-sub">claude-sonnet-4-6, claude-opus-4-6</div>
                </div>
                {aiProvider === "claude" && <span className="provider-active-badge">Active</span>}
              </button>
              <button className={`provider-btn ${aiProvider === "openai" ? "active openai" : ""}`} onClick={() => setAiProvider("openai")}>
                <div className="provider-logo">🤖</div>
                <div>
                  <div className="provider-name">OpenAI</div>
                  <div className="provider-sub">gpt-4o, gpt-4-turbo, gpt-3.5-turbo</div>
                </div>
                {aiProvider === "openai" && <span className="provider-active-badge openai">Active</span>}
              </button>
              <button className={`provider-btn ${aiProvider === "gemini" ? "active gemini" : ""}`} onClick={() => setAiProvider("gemini")}>
                <div className="provider-logo">💎</div>
                <div>
                  <div className="provider-name">Google Gemini</div>
                  <div className="provider-sub">gemini-2.0-flash, gemini-2.0-pro</div>
                </div>
                {aiProvider === "gemini" && <span className="provider-active-badge gemini">Active</span>}
              </button>
              <button className={`provider-btn ${aiProvider === "grok" ? "active grok" : ""}`} onClick={() => setAiProvider("grok")}>
                <div className="provider-logo">⚡</div>
                <div>
                  <div className="provider-name">Grok (xAI)</div>
                  <div className="provider-sub">grok-3, grok-3-mini</div>
                </div>
                {aiProvider === "grok" && <span className="provider-active-badge grok">Active</span>}
              </button>
              <button className={`provider-btn ${aiProvider === "groq" ? "active groq" : ""}`} onClick={() => setAiProvider("groq")}>
                <div className="provider-logo">⚡</div>
                <div>
                  <div className="provider-name">GroqCloud</div>
                  <div className="provider-sub">GPT OSS 120B, GPT OSS 20B · Fast</div>
                </div>
                {aiProvider === "groq" && <span className="provider-active-badge groq">Active</span>}
              </button>
              <button className={`provider-btn ${aiProvider === "openrouter" ? "active openrouter" : ""}`} onClick={() => setAiProvider("openrouter")}>
                <div className="provider-logo">🔀</div>
                <div>
                  <div className="provider-name">OpenRouter</div>
                  <div className="provider-sub">GPT-4o, Claude, Gemini, Llama & more</div>
                </div>
                {aiProvider === "openrouter" && <span className="provider-active-badge openrouter">Active</span>}
              </button>
              <button className={`provider-btn ${aiProvider === "litellm" ? "active litellm" : ""}`} onClick={() => setAiProvider("litellm")}>
                <div className="provider-logo">🧭</div>
                <div>
                  <div className="provider-name">LiteLLM Gateway</div>
                  <div className="provider-sub">DeepSeek V4 Pro + controlled fallbacks</div>
                </div>
                {aiProvider === "litellm" && <span className="provider-active-badge litellm">Active</span>}
              </button>
            </div>
          </div>

          <div className="settings-fields">
            <div className="settings-section">
              <h4 className={aiProvider !== "claude" ? "section-dim" : ""}>Claude / Anthropic</h4>
              <div className="form-row-2">
                <div className="form-group">
                  <label>API Key (leave blank to keep existing)</label>
                  <input type="password" value={claudeKey} onChange={(e) => setClaudeKey(e.target.value)}
                    placeholder="sk-ant-api03-•••• (blank = keep current)" disabled={aiProvider !== "claude"} />
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <select value={claudeModel} onChange={(e) => setClaudeModel(e.target.value)} disabled={aiProvider !== "claude"}>
                    <option value="claude-sonnet-4-6">claude-sonnet-4-6 (Recommended)</option>
                    <option value="claude-opus-4-6">claude-opus-4-6 (Most Capable)</option>
                    <option value="claude-haiku-4-5-20251001">claude-haiku-4-5 (Fast & Cheap)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="settings-section">
              <h4 className={aiProvider !== "openai" ? "section-dim" : ""}>OpenAI</h4>
              <div className="form-row-2">
                <div className="form-group">
                  <label>API Key (leave blank to keep existing)</label>
                  <input type="password" value={openaiKey} onChange={(e) => setOpenaiKey(e.target.value)}
                    placeholder="sk-proj-•••• (blank = keep current)" disabled={aiProvider !== "openai"} />
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <select value={openaiModel} onChange={(e) => setOpenaiModel(e.target.value)} disabled={aiProvider !== "openai"}>
                    <option value="gpt-4o">gpt-4o (Recommended)</option>
                    <option value="gpt-4-turbo">gpt-4-turbo</option>
                    <option value="gpt-3.5-turbo">gpt-3.5-turbo (Fast)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="settings-section">
              <h4 className={aiProvider !== "gemini" ? "section-dim" : ""}>Google Gemini</h4>
              <div className="form-row-2">
                <div className="form-group">
                  <label>API Key (leave blank to keep existing)</label>
                  <input type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder="AIza•••• (blank = keep current)" disabled={aiProvider !== "gemini"} />
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <select value={geminiModel} onChange={(e) => setGeminiModel(e.target.value)} disabled={aiProvider !== "gemini"}>
                    <option value="gemini-2.0-flash">gemini-2.0-flash (Recommended)</option>
                    <option value="gemini-2.0-pro">gemini-2.0-pro (Most Capable)</option>
                    <option value="gemini-1.5-flash">gemini-1.5-flash (Legacy)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="settings-section">
              <h4 className={aiProvider !== "grok" ? "section-dim" : ""}>Grok (xAI)</h4>
              <div className="form-row-2">
                <div className="form-group">
                  <label>API Key (leave blank to keep existing)</label>
                  <input type="password" value={grokKey} onChange={(e) => setGrokKey(e.target.value)}
                    placeholder="xai-•••• (blank = keep current)" disabled={aiProvider !== "grok"} />
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <select value={grokModel} onChange={(e) => setGrokModel(e.target.value)} disabled={aiProvider !== "grok"}>
                    <option value="grok-3">grok-3 (Recommended)</option>
                    <option value="grok-3-mini">grok-3-mini (Fast)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="settings-section">
              <h4 className={aiProvider !== "groq" ? "section-dim" : ""}>GroqCloud</h4>
              <div className="form-row-2">
                <div className="form-group">
                  <label>API Key (leave blank to keep existing)</label>
                  <input type="password" value={groqKey} onChange={(e) => setGroqKey(e.target.value)}
                    placeholder="gsk_•••• (blank = keep current)" disabled={aiProvider !== "groq"} />
                </div>
                <div className="form-group">
                  <label>Model</label>
                  <select value={groqModel} onChange={(e) => setGroqModel(e.target.value)} disabled={aiProvider !== "groq"}>
                    <option value="openai/gpt-oss-120b">GPT OSS 120B (Recommended)</option>
                    <option value="openai/gpt-oss-20b">GPT OSS 20B (Fast)</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="settings-section">
              <h4 className={aiProvider !== "openrouter" ? "section-dim" : ""}>OpenRouter</h4>
              <div className="form-row-2">
                <div className="form-group">
                  <label>API Key (leave blank to keep existing)</label>
                  <input type="password" value={openrouterKey} onChange={(e) => setOpenrouterKey(e.target.value)}
                    placeholder="sk-or-v1-•••• (blank = keep current)" disabled={aiProvider !== "openrouter"} />
                </div>
                <div className="form-group">
                  <label>Model (any OpenRouter model ID)</label>
                  <select value={openrouterModel} onChange={(e) => setOpenrouterModel(e.target.value)} disabled={aiProvider !== "openrouter"}>
                    <option value="openai/gpt-4o">openai/gpt-4o (Recommended)</option>
                    <option value="anthropic/claude-sonnet-4-5">anthropic/claude-sonnet-4-5</option>
                    <option value="google/gemini-2.0-flash-exp:free">google/gemini-2.0-flash-exp (Free)</option>
                    <option value="meta-llama/llama-3.3-70b-instruct:free">meta-llama/llama-3.3-70b-instruct (Free)</option>
                    <option value="mistralai/mistral-7b-instruct:free">mistralai/mistral-7b-instruct (Free)</option>
                    <option value="deepseek/deepseek-chat">deepseek/deepseek-chat</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="settings-section">
              <h4 className={aiProvider !== "litellm" ? "section-dim" : ""}>LiteLLM Gateway</h4>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Gateway key (leave blank to keep existing)</label>
                  <input type="password" value={litellmKey} onChange={(e) => setLitellmKey(e.target.value)}
                    placeholder="sk-tgs-•••• (blank = keep current)" disabled={aiProvider !== "litellm"} />
                </div>
                <div className="form-group">
                  <label>Model alias</label>
                  <input value={litellmModel} onChange={(e) => setLitellmModel(e.target.value)}
                    placeholder="techgeek-reasoning" disabled={aiProvider !== "litellm"} />
                </div>
              </div>
              <p className="form-help">Staging only until the gateway health check and contract tests pass.</p>
            </div>
          </div>

          <div className="settings-footer">
            {aiSaveStatus === "saved" && <span className="status-saved">✓ AI settings saved</span>}
            {aiSaveStatus === "error" && <span className="status-error">✗ Save failed — check backend</span>}
            <button className="btn btn-primary" onClick={handleSaveAi} disabled={savingAi}>{savingAi ? "Saving…" : "Save AI Settings"}</button>
          </div>

          <div className="info-box">
            <strong>💡 Tip:</strong> You can also change the provider in your server <code>.env</code>: <code>AI_PROVIDER=litellm</code> | <code>claude</code> | <code>openai</code> | <code>gemini</code> | <code>grok</code> | <code>openrouter</code>. Keep LiteLLM disabled until staging verification passes.
          </div>
        </div>

        {/* ── Profile Settings ── */}
        <div className="settings-card card">
          <div className="settings-card__header">
            <h3>👤 Profile Settings</h3>
            <p>Update your admin account name, email, and password.</p>
          </div>
          <div className="settings-fields">
            <div className="form-row-2">
              <div className="form-group">
                <label>Full Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@domain.com" />
              </div>
            </div>
            <div className="settings-section">
              <h4>Change Password <span style={{ fontWeight: 400, color: "var(--color-text-muted)", fontSize: "0.8rem" }}>(leave blank to keep current)</span></h4>
              <div className="form-row-3">
                <div className="form-group">
                  <label>Current Password</label>
                  <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} placeholder="Current password" />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 8 characters" />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repeat new password" />
                </div>
              </div>
            </div>
          </div>
          <div className="settings-footer">
            {profileStatus === "saved" && <span className="status-saved">✓ {profileMsg}</span>}
            {profileStatus === "error" && <span className="status-error">✗ {profileMsg}</span>}
            {profileStatus === "mismatch" && <span className="status-error">✗ {profileMsg}</span>}
            <button className="btn btn-primary" onClick={handleSaveProfile} disabled={savingProfile}>{savingProfile ? "Saving…" : "Save Profile"}</button>
          </div>
        </div>

        {/* ── System Info ── */}
        <div className="settings-card card">
          <div className="settings-card__header">
            <h3>⚙️ System Information</h3>
          </div>
          <div className="sysinfo-grid">
            {[
              { label: "Frontend", value: "Next.js 16 (App Router + Turbopack)" },
              { label: "Backend", value: "Laravel 11 (PHP 8.2+)" },
              { label: "Database", value: "MySQL 8.0" },
              { label: "Auth", value: "Laravel Sanctum (Bearer Token)" },
              { label: "Deployment", value: "Hostinger PHP + Vercel (Next.js)" },
              { label: "AI Stack", value: `LiteLLM / DeepSeek / Claude / OpenAI / Gemini / Grok / GroqCloud / OpenRouter (${aiProvider} active)` },
              // Never render credentials into a public static bundle. The
              // previous value was compiled into every deployed JS asset.
              { label: "Admin Login", value: "Managed by secure authentication" },
            ].map(({ label, value }) => (
              <div key={label} className="sysinfo-item">
                <span className="sysinfo-label">{label}</span>
                <span className="sysinfo-value">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .dash-page__header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:2rem;gap:1rem;flex-wrap:wrap}
        .dash-page__title{font-size:1.5rem;font-weight:700}
        .dash-page__subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .settings-layout{display:flex;flex-direction:column;gap:1.5rem;max-width:900px}
        .settings-card{padding:2rem}
        .settings-card__header{margin-bottom:1.5rem}
        .settings-card__header h3{font-size:1.1rem;font-weight:700;margin-bottom:0.4rem}
        .settings-card__header p{font-size:0.875rem;color:var(--color-text-secondary)}
        .ai-provider-toggle{margin-bottom:1.5rem}
        .provider-label{font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted);margin-bottom:0.75rem}
        .provider-options{display:grid;grid-template-columns:1fr 1fr;gap:0.75rem}
        .provider-btn{display:flex;align-items:center;gap:1rem;padding:1.25rem;background:var(--color-bg);border:2px solid var(--color-border);border-radius:var(--radius-lg);cursor:pointer;text-align:left;transition:all 0.2s;position:relative;color:var(--color-text-primary)}
        .provider-btn:hover{border-color:var(--color-border-glow)}
        .provider-btn.active.claude{border-color:#CC785C;background:rgba(204,120,92,0.05)}
        .provider-btn.active.openai{border-color:#19C37D;background:rgba(25,195,125,0.05)}
        .provider-logo{font-size:1.5rem;flex-shrink:0}
        .provider-name{font-weight:700;font-size:0.9rem;color:var(--color-text-primary)}
        .provider-sub{font-size:0.7rem;color:var(--color-text-muted);margin-top:0.15rem}
        .provider-active-badge{position:absolute;top:0.5rem;right:0.75rem;font-size:0.65rem;font-weight:700;background:#2563EB;color:#000;padding:0.15rem 0.5rem;border-radius:100px}
        .provider-active-badge.openai{background:#19C37D}
        .provider-btn.active.gemini{border-color:#4285F4;background:rgba(66,133,244,0.05)}
        .provider-active-badge.gemini{background:#4285F4}
        .provider-btn.active.grok{border-color:#FF6B35;background:rgba(255,107,53,0.05)}
        .provider-active-badge.grok{background:#FF6B35}
        .provider-btn.active.openrouter{border-color:#4338CA;background:rgba(67,56,202,0.05)}
        .provider-active-badge.openrouter{background:#4338CA}
        .provider-btn.active.litellm{border-color:#0EA5E9;background:rgba(14,165,233,0.05)}
        .provider-active-badge.litellm{background:#0EA5E9}
        .settings-fields{display:flex;flex-direction:column;gap:1.5rem}
        .settings-section h4{font-weight:700;font-size:0.9rem;margin-bottom:1rem;color:var(--color-text-primary)}
        .settings-section h4.section-dim{opacity:0.4}
        .form-row-2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        .form-row-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1rem}
        .form-group{display:flex;flex-direction:column;gap:0.35rem}
        .form-group label{font-size:0.75rem;font-weight:600;color:var(--color-text-secondary)}
        .form-group input,.form-group select{padding:0.6rem 0.875rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.875rem;font-family:var(--font-body);outline:none;transition:border-color 0.2s}
        .form-group input:focus,.form-group select:focus{border-color:var(--color-mint)}
        .form-group input:disabled,.form-group select:disabled{opacity:0.4;cursor:not-allowed}
        .settings-footer{display:flex;justify-content:flex-end;align-items:center;gap:1rem;padding-top:1.5rem;border-top:1px solid var(--color-border);margin-top:1.5rem}
        .status-saved{font-size:0.8rem;color:#2563EB;font-weight:600}
        .status-error{font-size:0.8rem;color:#7C3AED;font-weight:600}
        .info-box{margin-top:1.25rem;padding:1rem 1.25rem;background:rgba(37,99,235,0.05);border:1px solid rgba(37,99,235,0.2);border-radius:var(--radius-md);font-size:0.8rem;color:var(--color-text-secondary);line-height:1.6}
        .info-box code{background:var(--color-bg-card);padding:0.1em 0.4em;border-radius:4px;font-family:var(--font-mono);font-size:0.85em;color:#2563EB}
        .sysinfo-grid{display:grid;grid-template-columns:1fr;gap:0}
        .sysinfo-item{display:flex;justify-content:space-between;align-items:center;padding:0.625rem 0;border-bottom:1px solid var(--color-border)}
        .sysinfo-item:last-child{border-bottom:none}
        .sysinfo-label{font-size:0.8rem;color:var(--color-text-muted)}
        .sysinfo-value{font-size:0.8rem;font-weight:600;color:var(--color-text-primary);font-family:var(--font-mono)}
        @media(max-width:700px){.provider-options{grid-template-columns:1fr}.form-row-2{grid-template-columns:1fr}.form-row-3{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}

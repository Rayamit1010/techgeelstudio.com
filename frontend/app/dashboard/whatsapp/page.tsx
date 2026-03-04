"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";
const WA_NUMBER = "919354223369";
const WA_PREFILL = encodeURIComponent("Hi TechGeekStudio! 👋 I visited your website and I'm interested in your digital marketing / AI services. Can you help me?");

interface WAStatus {
  configured: boolean;
  phone_id_masked: string | null;
  leads_via_whatsapp: number;
  new_leads_today: number;
}

interface Lead {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  service_interest: string | null;
  status: string;
  created_at: string;
  source_type: string;
}

export default function WhatsAppDashboard() {
  const { token } = useAuth() as { token: string };
  const [status, setStatus] = useState<WAStatus | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendTo, setSendTo] = useState("");
  const [sendMsg, setSendMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ ok: boolean; msg: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "send" | "setup">("overview");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [statusRes, leadsRes] = await Promise.all([
        fetch(`${BACKEND}/api/dashboard/whatsapp/status`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BACKEND}/api/dashboard/leads?limit=50`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (statusRes.ok) setStatus(await statusRes.json());
      if (leadsRes.ok) {
        const data = await leadsRes.json();
        const all: Lead[] = data.data ?? data ?? [];
        setLeads(all.filter(l => l.source_type === "whatsapp" || l.phone));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const handleSend = async () => {
    if (!sendTo.trim() || !sendMsg.trim()) return;
    setSending(true);
    setSendResult(null);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/whatsapp/send`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ to: sendTo.replace(/[^0-9]/g, ""), message: sendMsg }),
      });
      const data = await res.json();
      setSendResult({ ok: res.ok && data.success, msg: data.message });
      if (res.ok && data.success) { setSendTo(""); setSendMsg(""); }
    } catch {
      setSendResult({ ok: false, msg: "Network error — check API configuration" });
    } finally {
      setSending(false);
    }
  };

  const SETUP_STEPS = [
    { n: 1, title: "Create Meta Business Account", desc: "Go to business.facebook.com and create a verified Business account.", link: "https://business.facebook.com", cta: "Open Meta Business →" },
    { n: 2, title: "Set up WhatsApp Business API", desc: "In Meta Developer Console, create an App → Add WhatsApp product → Get your Phone Number ID and temporary access token.", link: "https://developers.facebook.com/apps", cta: "Meta Developers →" },
    { n: 3, title: "Add to Backend .env", desc: "Add these to B:/Techgeekstudio/backend/.env:", code: "WHATSAPP_TOKEN=your_access_token_here\nWHATSAPP_PHONE_ID=your_phone_number_id\nWHATSAPP_VERIFY_TOKEN=tgs_webhook_2026" },
    { n: 4, title: "Configure Webhook URL", desc: "In Meta, set webhook URL to:", code: `${BACKEND.replace("localhost:8000", "yourdomain.com")}/api/whatsapp/webhook\n\nVerify Token: tgs_webhook_2026\n\nSubscribe to: messages, messaging_postbacks` },
    { n: 5, title: "Verify & Go Live", desc: "Click 'Verify and Save' in Meta. Then submit your app for review to send messages to any number (free tier: 1000 conversations/month)." },
  ];

  return (
    <div className="wa-page">
      <div className="wa-header">
        <div>
          <h1 className="wa-title">WhatsApp Automation</h1>
          <p className="wa-sub">Manage WhatsApp leads, send messages, and configure Meta Business API</p>
        </div>
        <a href={`https://wa.me/${WA_NUMBER}?text=${WA_PREFILL}`} target="_blank" rel="noopener noreferrer" className="wa-test-btn">
          💬 Test Your Widget
        </a>
      </div>

      {/* Status cards */}
      {status && (
        <div className="wa-stats">
          <div className={`wa-stat-card ${status.configured ? "configured" : "not-configured"}`}>
            <div className="wa-stat-icon">{status.configured ? "✅" : "⚠️"}</div>
            <div>
              <div className="wa-stat-label">API Status</div>
              <div className="wa-stat-value">{status.configured ? "Connected" : "Not Configured"}</div>
              {status.phone_id_masked && <div className="wa-stat-sub">ID: {status.phone_id_masked}</div>}
            </div>
          </div>
          <div className="wa-stat-card">
            <div className="wa-stat-icon">👥</div>
            <div>
              <div className="wa-stat-label">WA Leads Total</div>
              <div className="wa-stat-value">{status.leads_via_whatsapp}</div>
            </div>
          </div>
          <div className="wa-stat-card">
            <div className="wa-stat-icon">📅</div>
            <div>
              <div className="wa-stat-label">New Today</div>
              <div className="wa-stat-value">{status.new_leads_today}</div>
            </div>
          </div>
          <div className="wa-stat-card">
            <div className="wa-stat-icon">📞</div>
            <div>
              <div className="wa-stat-label">Business Number</div>
              <div className="wa-stat-value">+91 93542 23369</div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="wa-tabs">
        {(["overview", "send", "setup"] as const).map(t => (
          <button key={t} className={`wa-tab ${activeTab === t ? "active" : ""}`} onClick={() => setActiveTab(t)}>
            {t === "overview" ? "📊 Leads" : t === "send" ? "📤 Send Message" : "⚙️ Setup Guide"}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {activeTab === "overview" && (
        <div className="wa-panel">
          <h3 className="wa-panel-title">WhatsApp Leads ({leads.length})</h3>
          {loading ? (
            <div className="wa-loading">Loading leads…</div>
          ) : leads.length === 0 ? (
            <div className="wa-empty">No WhatsApp leads yet. Once leads contact you via WhatsApp, they&apos;ll appear here automatically.</div>
          ) : (
            <div className="wa-leads-table">
              <div className="wa-leads-head">
                <span>Name</span><span>Phone</span><span>Service Interest</span><span>Status</span><span>Actions</span>
              </div>
              {leads.map(lead => (
                <div key={lead.id} className="wa-lead-row">
                  <span className="wa-lead-name">{lead.name || "—"}</span>
                  <span>{lead.phone || "—"}</span>
                  <span className="wa-lead-service">{lead.service_interest || "—"}</span>
                  <span><span className={`status-badge status-${lead.status}`}>{lead.status}</span></span>
                  <span className="wa-lead-actions">
                    {lead.phone && (
                      <a href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="wa-action-btn">
                        💬 Chat
                      </a>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Send tab */}
      {activeTab === "send" && (
        <div className="wa-panel">
          <h3 className="wa-panel-title">Send WhatsApp Message</h3>
          {!status?.configured && (
            <div className="wa-notice">⚠️ WhatsApp API is not configured. Messages will be logged but not sent. Follow the Setup Guide to connect.</div>
          )}
          <div className="wa-form">
            <div className="wa-field">
              <label>Phone Number (with country code)</label>
              <input
                className="wa-input"
                placeholder="e.g. 919354223369"
                value={sendTo}
                onChange={e => setSendTo(e.target.value)}
              />
            </div>
            <div className="wa-field">
              <label>Message</label>
              <textarea
                className="wa-textarea"
                placeholder="Type your WhatsApp message…"
                value={sendMsg}
                onChange={e => setSendMsg(e.target.value)}
                rows={5}
                maxLength={4096}
              />
              <div className="wa-char-count">{sendMsg.length}/4096</div>
            </div>
            {sendResult && (
              <div className={`wa-result ${sendResult.ok ? "ok" : "err"}`}>{sendResult.ok ? "✅" : "❌"} {sendResult.msg}</div>
            )}
            <button className="wa-send-btn" onClick={handleSend} disabled={sending || !sendTo.trim() || !sendMsg.trim()}>
              {sending ? "Sending…" : "Send Message →"}
            </button>
          </div>
        </div>
      )}

      {/* Setup tab */}
      {activeTab === "setup" && (
        <div className="wa-panel">
          <h3 className="wa-panel-title">WhatsApp Cloud API Setup Guide</h3>
          <p style={{ color: "var(--color-text-muted)", fontSize: ".9rem", marginBottom: "1.5rem" }}>
            Follow these steps to connect your +91 93542 23369 number to the Meta WhatsApp Cloud API (free — 1,000 conversations/month).
          </p>
          <div className="setup-steps">
            {SETUP_STEPS.map(s => (
              <div key={s.n} className="setup-step">
                <div className="setup-step-n">{s.n}</div>
                <div className="setup-step-body">
                  <h4 className="setup-step-title">{s.title}</h4>
                  <p className="setup-step-desc">{s.desc}</p>
                  {s.code && <pre className="setup-code">{s.code}</pre>}
                  {s.link && <a href={s.link} target="_blank" rel="noopener noreferrer" className="setup-link">{s.cta}</a>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        .wa-page{max-width:1100px;margin:0 auto;}
        .wa-header{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;margin-bottom:1.5rem;flex-wrap:wrap;}
        .wa-title{font-size:1.6rem;font-weight:800;color:#F0F0FF;margin:0 0 4px;}
        .wa-sub{color:var(--color-text-muted);font-size:.9rem;margin:0;}
        .wa-test-btn{display:flex;align-items:center;gap:6px;background:#25D366;color:#fff;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:600;font-size:.85rem;white-space:nowrap;}
        .wa-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;margin-bottom:1.5rem;}
        .wa-stat-card{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:12px;padding:1.25rem;display:flex;align-items:center;gap:1rem;}
        .wa-stat-card.configured{border-color:rgba(10,255,157,.3);}
        .wa-stat-card.not-configured{border-color:rgba(255,180,0,.3);}
        .wa-stat-icon{font-size:1.5rem;}
        .wa-stat-label{font-size:.72rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:.05em;}
        .wa-stat-value{font-size:1.2rem;font-weight:700;color:#F0F0FF;}
        .wa-stat-sub{font-size:.7rem;color:var(--color-text-muted);margin-top:2px;}
        .wa-tabs{display:flex;gap:.5rem;margin-bottom:1.5rem;border-bottom:1px solid var(--color-border);padding-bottom:.5rem;}
        .wa-tab{background:transparent;border:none;color:var(--color-text-muted);font-size:.875rem;padding:.5rem 1rem;border-radius:8px;cursor:pointer;transition:all .2s;}
        .wa-tab.active,.wa-tab:hover{background:rgba(10,255,157,.1);color:#0AFF9D;}
        .wa-panel{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:14px;padding:1.5rem;}
        .wa-panel-title{font-size:1.1rem;font-weight:700;color:#F0F0FF;margin:0 0 1.25rem;}
        .wa-loading,.wa-empty{text-align:center;color:var(--color-text-muted);padding:3rem 1rem;}
        .wa-notice{background:rgba(255,180,0,.1);border:1px solid rgba(255,180,0,.2);border-radius:8px;padding:.75rem 1rem;color:#FFB400;font-size:.85rem;margin-bottom:1.25rem;}
        .wa-leads-table{display:flex;flex-direction:column;gap:.5rem;}
        .wa-leads-head{display:grid;grid-template-columns:1.5fr 1fr 1.5fr 1fr .8fr;gap:.5rem;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--color-text-muted);padding:0 .75rem .5rem;border-bottom:1px solid var(--color-border);}
        .wa-lead-row{display:grid;grid-template-columns:1.5fr 1fr 1.5fr 1fr .8fr;gap:.5rem;align-items:center;padding:.6rem .75rem;border-radius:8px;font-size:.85rem;color:#C0C0D0;}
        .wa-lead-row:hover{background:rgba(255,255,255,.03);}
        .wa-lead-name{font-weight:600;color:#F0F0FF;}
        .wa-lead-service{color:var(--color-text-muted);font-size:.8rem;}
        .wa-lead-actions{display:flex;gap:.5rem;}
        .wa-action-btn{padding:4px 10px;border-radius:6px;background:rgba(37,211,102,.1);color:#25D366;border:1px solid rgba(37,211,102,.2);text-decoration:none;font-size:.75rem;}
        .status-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:20px;font-size:.72rem;font-weight:600;}
        .status-new{background:rgba(10,255,157,.1);color:#0AFF9D;}
        .status-contacted{background:rgba(123,47,255,.1);color:#9B6FFF;}
        .status-qualified{background:rgba(255,200,0,.1);color:#FFD700;}
        .status-converted{background:rgba(0,200,100,.1);color:#00C864;}
        .status-lost{background:rgba(255,60,60,.1);color:#ff6060;}
        .wa-form{display:flex;flex-direction:column;gap:1.25rem;max-width:600px;}
        .wa-field{display:flex;flex-direction:column;gap:.5rem;}
        .wa-field label{font-size:.8rem;font-weight:600;color:#F0F0FF;}
        .wa-input,.wa-textarea{background:var(--color-bg);border:1px solid var(--color-border);border-radius:10px;padding:.75rem 1rem;color:#F0F0FF;font-size:.9rem;outline:none;transition:border .2s;width:100%;box-sizing:border-box;}
        .wa-input:focus,.wa-textarea:focus{border-color:rgba(10,255,157,.5);}
        .wa-textarea{resize:vertical;font-family:inherit;}
        .wa-char-count{font-size:.7rem;color:var(--color-text-muted);text-align:right;}
        .wa-result{padding:.75rem 1rem;border-radius:8px;font-size:.85rem;}
        .wa-result.ok{background:rgba(10,255,157,.1);color:#0AFF9D;border:1px solid rgba(10,255,157,.2);}
        .wa-result.err{background:rgba(255,60,60,.1);color:#ff8080;border:1px solid rgba(255,60,60,.2);}
        .wa-send-btn{background:linear-gradient(135deg,#25D366,#1da851);color:#fff;border:none;padding:.8rem 1.5rem;border-radius:10px;font-weight:700;font-size:.9rem;cursor:pointer;transition:opacity .2s;}
        .wa-send-btn:disabled{opacity:.5;cursor:not-allowed;}
        .setup-steps{display:flex;flex-direction:column;gap:1.25rem;}
        .setup-step{display:flex;gap:1.25rem;padding:1.25rem;background:var(--color-bg);border-radius:12px;border:1px solid var(--color-border);}
        .setup-step-n{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#7B2FFF,#0AFF9D);display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;flex-shrink:0;font-size:.9rem;}
        .setup-step-body{flex:1;}
        .setup-step-title{font-size:.95rem;font-weight:700;color:#F0F0FF;margin:0 0 .5rem;}
        .setup-step-desc{font-size:.85rem;color:var(--color-text-muted);margin:0 0 .75rem;line-height:1.6;}
        .setup-code{background:rgba(0,0,0,.4);border:1px solid rgba(123,47,255,.2);border-radius:8px;padding:1rem;font-family:'JetBrains Mono',monospace;font-size:.8rem;color:#0AFF9D;white-space:pre-wrap;margin:0 0 .75rem;word-break:break-all;}
        .setup-link{display:inline-flex;align-items:center;gap:4px;color:#7B2FFF;font-size:.85rem;text-decoration:none;font-weight:600;}
        .setup-link:hover{text-decoration:underline;}
        @media(max-width:700px){.wa-leads-head,.wa-lead-row{grid-template-columns:1fr 1fr;}
          .wa-leads-head span:nth-child(n+3),.wa-lead-row span:nth-child(n+3){display:none;}}
      `}</style>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

type Agent = {
  agent_key: string;
  name: string;
  description: string;
  department: string | null;
  enabled: boolean;
  autonomy: string;
  last_status: string | null;
  last_summary: string | null;
  capabilities: string[];
  next_run_in: string;
};

export default function EmailAccountsAgentPage() {
  const { token } = useAuth() as { token: string | null };
  const backend = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [agent, setAgent] = useState<Agent | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await fetch(`${backend}/api/dashboard/agents/email_accounts`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || "Email Accounts Agent could not load.");
      setAgent(payload.data);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Email Accounts Agent could not load.");
    } finally {
      setLoading(false);
    }
  }, [backend, token]);

  useEffect(() => { void load(); }, [load]);

  return (
    <main className="mail-agent-page">
      <header className="mail-agent-hero">
        <div>
          <p className="mail-agent-kicker">AUTOMATION · DEVOPS</p>
          <h1>Email Accounts Agent</h1>
          <p>Manage reviewed email drafts and transport readiness from one controlled workspace.</p>
        </div>
        <div className="mail-agent-actions">
          <a href="/dashboard/automation" className="mail-agent-secondary">Open Control Panel</a>
          <button onClick={() => void load()} className="mail-agent-primary">Refresh status</button>
        </div>
      </header>

      {error && <div className="mail-agent-alert" role="alert">{error}</div>}
      {loading && !agent ? <div className="mail-agent-card">Loading agent status…</div> : agent && (
        <>
          <section className="mail-agent-grid" aria-label="Agent status">
            <div className="mail-agent-card"><span>Status</span><strong className={agent.enabled ? "good" : "muted"}>{agent.enabled ? "Enabled" : "Disabled"}</strong><small>{agent.last_status || "Not run yet"}</small></div>
            <div className="mail-agent-card"><span>Autonomy</span><strong>Level {agent.autonomy}</strong><small>Outbound actions remain reviewable</small></div>
            <div className="mail-agent-card"><span>Next scheduled check</span><strong>{agent.next_run_in}</strong><small>Configured identity and transport inventory</small></div>
          </section>

          <section className="mail-agent-layout">
            <article className="mail-agent-card mail-agent-card--main">
              <div className="mail-agent-card-head"><div><h2>What this agent can do</h2><p>{agent.description}</p></div><span className="mail-agent-badge">Human review required</span></div>
              <div className="mail-agent-capabilities">{agent.capabilities.map((capability) => <span key={capability}>{capability}</span>)}</div>
              <div className="mail-agent-note"><strong>Safety boundary</strong><p>Credentials stay server-side. The agent does not expose inbox contents. Sending and destructive actions are routed through the authenticated Control Panel and are recorded for review.</p></div>
            </article>
            <aside className="mail-agent-card"><h2>Latest run</h2><p className="mail-agent-summary">{agent.last_summary || "No run has been recorded yet."}</p><a href="/dashboard/agents" className="mail-agent-link">View all agents →</a></aside>
          </section>
        </>
      )}

      <style>{`
        .mail-agent-page{max-width:1180px;margin:0 auto;padding:clamp(1rem,3vw,2.5rem);color:var(--color-text-primary)}
        .mail-agent-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:1.5rem;margin-bottom:1.5rem;padding:clamp(1.2rem,3vw,2rem);border-radius:20px;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fff;box-shadow:0 16px 40px rgba(15,23,42,.16)}
        .mail-agent-kicker{margin:0 0 .5rem;color:#a5b4fc;font-size:.7rem;font-weight:800;letter-spacing:.12em}.mail-agent-hero h1{margin:0;font-size:clamp(1.65rem,4vw,2.4rem);letter-spacing:-.03em}.mail-agent-hero p:not(.mail-agent-kicker){margin:.65rem 0 0;color:#cbd5e1;max-width:600px;line-height:1.5}
        .mail-agent-actions{display:flex;gap:.6rem;flex-wrap:wrap}.mail-agent-actions a,.mail-agent-actions button{font:inherit;font-size:.8rem;font-weight:700;border-radius:10px;padding:.65rem .9rem;cursor:pointer;text-decoration:none}.mail-agent-primary{border:0;background:#818cf8;color:#fff}.mail-agent-secondary{border:1px solid #64748b;color:#fff;background:transparent}
        .mail-agent-alert{padding:.8rem 1rem;margin-bottom:1rem;border:1px solid #fecaca;border-radius:10px;background:#fef2f2;color:#991b1b}.mail-agent-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.9rem;margin-bottom:.9rem}.mail-agent-card{padding:1.1rem;border:1px solid var(--color-border);border-radius:16px;background:var(--color-bg-card);box-shadow:0 6px 18px rgba(15,23,42,.04)}.mail-agent-card span{display:block;color:var(--color-text-muted);font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}.mail-agent-card strong{display:block;margin:.45rem 0 .25rem;font-size:1.2rem}.mail-agent-card small{color:var(--color-text-muted)}.good{color:#047857}.muted{color:var(--color-text-muted)}
        .mail-agent-layout{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);gap:.9rem}.mail-agent-card--main{min-height:230px}.mail-agent-card h2{margin:0;font-size:1rem}.mail-agent-card p{color:var(--color-text-muted);line-height:1.55}.mail-agent-card-head{display:flex;justify-content:space-between;gap:1rem;align-items:flex-start}.mail-agent-badge{color:#92400e!important;background:#fef3c7;border-radius:999px;padding:.3rem .6rem;font-size:.66rem!important;text-transform:none!important;white-space:nowrap}.mail-agent-capabilities{display:flex;flex-wrap:wrap;gap:.5rem;margin:1.3rem 0}.mail-agent-capabilities span{padding:.45rem .65rem;border:1px solid #c7d2fe;border-radius:8px;background:#eef2ff;color:#3730a3;font-size:.76rem;font-weight:700}.mail-agent-note{padding:.8rem 1rem;border-left:3px solid #818cf8;background:rgba(129,140,248,.08)}.mail-agent-note p{margin:.3rem 0 0;font-size:.82rem}.mail-agent-summary{min-height:80px}.mail-agent-link{font-size:.82rem;font-weight:700;color:#4f46e5;text-decoration:none}@media(max-width:720px){.mail-agent-hero{align-items:flex-start;flex-direction:column}.mail-agent-actions{width:100%}.mail-agent-actions a,.mail-agent-actions button{flex:1;text-align:center}.mail-agent-grid,.mail-agent-layout{grid-template-columns:1fr}.mail-agent-card-head{flex-direction:column}}
      `}</style>
    </main>
  );
}

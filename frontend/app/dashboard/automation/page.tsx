"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types (mirror AutomationController::overview) ───────────────────────────

interface Draft {
  id: number;
  status?: "pending" | "sending";
  agent_key: string;
  agent_name: string;
  channel: "email" | "whatsapp";
  to: string[];
  cc: string[] | null;
  bcc?: string[] | null;
  subject: string;
  preview: string;
  html_body: string | null;
  text_body: string | null;
  has_attachments: boolean;
  attempts: number;
  send_error: string | null;
  created_at: string;
}

interface Decision {
  id: number;
  objective: string;
  department: string;
  assigned_agent: string | null;
  status: string;
  priority: number;
  risk: string;
  can_approve: boolean;
  inputs: Record<string, unknown> | null;
  error: string | null;
  duplicate_events: number;
  created_at: string;
}

interface CallerUsage {
  key: string;
  name: string;
  is_agent: boolean;
  calls: number;
  cache_hits: number;
  failures: number;
  tokens: number;
  cost_usd: number;
}

interface ProviderUsage {
  provider: string;
  calls: number;
  ok: number;
  paused_for: string | null;
  reason: string | null;
}

interface FleetAgent {
  agent_key: string;
  name: string;
  department: string | null;
  schedule: string;
  enabled: boolean;
  paused: { at: string; after_failures: number; last_error: string } | null;
  fail_streak: number;
  autonomy: string | null;
  last_run_at: string | null;
  last_status: string | null;
  last_summary: string | null;
  next_run_in: string;
}

interface Overview {
  generated_at: string;
  fleet: { halted: boolean; total: number; enabled: number; paused: number; failing: number };
  needs_you: { drafts: Draft[]; tasks: Decision[] };
  ai: {
    window_days: number;
    today_usd: number;
    month_usd: number;
    daily_cap: number;
    monthly_cap: number;
    calls_today: number;
    by_caller: CallerUsage[];
    providers: ProviderUsage[];
  };
  agents: FleetAgent[];
}

type Tone = "ok" | "warn" | "bad" | "off";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function ago(iso: string | null): string {
  if (!iso) return "never";
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (mins < 48 * 60) return `${Math.round(mins / 60)}h ago`;
  return `${Math.round(mins / 1440)}d ago`;
}

/** Two decimals normally; four for the sub-cent amounts AI calls actually cost, so they do not all read "$0.00". */
const usd = (n: number) => (n === 0 || n >= 1 ? `$${n.toFixed(2)}` : n < 0.01 ? `$${n.toFixed(4)}` : `$${n.toFixed(3)}`);
const num = (n: number) => n.toLocaleString("en-IN");

function agentState(a: FleetAgent): { label: string; tone: Tone } {
  if (a.paused) return { label: `Paused after ${a.paused.after_failures} failures`, tone: "bad" };
  if (!a.enabled) return { label: "Off", tone: "off" };
  if (a.fail_streak >= 3) return { label: `Failing ×${a.fail_streak}`, tone: "bad" };
  if (a.last_status === "failed") return { label: "Last run failed", tone: "warn" };
  if (!a.last_run_at) return { label: "Not run yet", tone: "warn" };
  return { label: "Working", tone: "ok" };
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default function AutomationPage() {
  const { token } = useAuth() as { token: string | null };
  const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [openDraft, setOpenDraft] = useState<number | null>(null);
  const [editingDraft, setEditingDraft] = useState<number | null>(null);
  const [newDraftOpen, setNewDraftOpen] = useState(false);
  const [draftForm, setDraftForm] = useState({ to: "", subject: "", text_body: "" });
  const [agentFilter, setAgentFilter] = useState<"attention" | "all">("attention");
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" };

  const notify = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  const load = useCallback(async () => {
    if (!token) return;
    return fetch(`${B}/api/dashboard/automation`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    }).then(res => {
      if (!res.ok) throw new Error(`The control panel could not load (HTTP ${res.status}).`);
      return res.json();
    }).then(payload => {
      setData(payload);
      setError(null);
    }).catch(e => {
      setError(e instanceof Error ? e.message : "The control panel could not load.");
    });
  }, [B, token]);

  useEffect(() => {
    load();
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, [load]);

  /** Send an action, show the server's own message, then re-read the real state. */
  const act = async (key: string, url: string, method: "POST" | "PATCH" | "DELETE" = "POST", body?: object) => {
    setBusy(key);
    try {
      const res = await fetch(`${B}${url}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
      const json = await res.json().catch(() => ({}));
      notify(json.message || (res.ok ? "Done" : `Failed (HTTP ${res.status}) — nothing was changed.`), res.ok);
    } catch {
      notify("Network error — nothing was changed.", false);
    } finally {
      setBusy(null);
      load();
    }
  };

  if (error && !data) {
    return (
      <div className="auto-page">
        <div className="auto-error" role="alert">
          {error} <button className="auto-btn" onClick={load}>Retry</button>
        </div>
        <Styles />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="auto-page">
        <p className="auto-muted">Loading the control panel…</p>
        <Styles />
      </div>
    );
  }

  const { fleet, needs_you, ai, agents } = data;
  const waiting = needs_you.drafts.length + needs_you.tasks.length;
  const attentionAgents = agents.filter((a) => {
    const tone = agentState(a).tone;
    return tone === "bad" || tone === "warn";
  });
  const shownAgents = agentFilter === "attention" ? attentionAgents : agents;
  const maxTokens = Math.max(1, ...ai.by_caller.map((c) => c.tokens));

  return (
    <div className="auto-page">
      <header className="auto-head">
        <div>
          <h1 className="auto-title">Automation</h1>
          <p className="auto-muted">
            What needs your decision, what AI is costing, and whether every agent is working. Refreshes every minute.
          </p>
        </div>
        <div className="auto-actions">
          <button className="auto-btn auto-btn--primary" onClick={() => setNewDraftOpen(!newDraftOpen)}>
            {newDraftOpen ? "Close draft form" : "New email draft"}
          </button>
          <button className="auto-btn" onClick={load}>Refresh</button>
        </div>
      </header>

      {error && <div className="auto-error" role="alert">{error} Showing the last loaded data.</div>}

      {fleet.halted && (
        <div className="auto-error" role="alert">
          The whole fleet is halted (AGENTS_ENABLED=false on the server). No agent will run until that is changed.
        </div>
      )}

      <section className="auto-tiles" aria-label="Summary">
        <div className={`auto-tile${waiting ? " auto-tile--alert" : ""}`}>
          <span className="auto-tile__num">{waiting}</span>
          <span className="auto-tile__label">Waiting for you</span>
        </div>
        <div className="auto-tile">
          <span className="auto-tile__num">{usd(ai.today_usd)}</span>
          <span className="auto-tile__label">AI today · cap {usd(ai.daily_cap)} · {num(ai.calls_today)} calls</span>
        </div>
        <div className="auto-tile">
          <span className="auto-tile__num">{usd(ai.month_usd)}</span>
          <span className="auto-tile__label">AI this month · cap {usd(ai.monthly_cap)}</span>
        </div>
        <div className={`auto-tile${fleet.paused + fleet.failing ? " auto-tile--alert" : ""}`}>
          <span className="auto-tile__num">{fleet.enabled}/{fleet.total}</span>
          <span className="auto-tile__label">Agents on · {fleet.paused} paused · {fleet.failing} failing</span>
        </div>
      </section>

      {/* ── Waiting for you ─────────────────────────────────────── */}
      <section className="auto-section">
        <h2 className="auto-h2">Waiting for you</h2>

        {newDraftOpen && (
          <article className="auto-card auto-card--compose">
            <div className="auto-card__top"><span className="auto-pill auto-pill--warn">New email draft</span></div>
            <div className="auto-compose-grid">
              <label>To<input value={draftForm.to} onChange={(e) => setDraftForm({ ...draftForm, to: e.target.value })} placeholder="person@example.com, another@example.com" /></label>
              <label>Subject<input value={draftForm.subject} onChange={(e) => setDraftForm({ ...draftForm, subject: e.target.value })} /></label>
              <label className="auto-compose-wide">Message<textarea rows={6} value={draftForm.text_body} onChange={(e) => setDraftForm({ ...draftForm, text_body: e.target.value })} /></label>
            </div>
            <div className="auto-actions">
              <button className="auto-btn auto-btn--primary" disabled={busy !== null} onClick={() => {
                const to = draftForm.to.split(",").map((v) => v.trim()).filter(Boolean);
                if (!to.length || !draftForm.subject.trim() || !draftForm.text_body.trim()) {
                  notify("Add at least one recipient, a subject, and a message.", false); return;
                }
                act("new-draft", "/api/dashboard/automation/drafts", "POST", { to, subject: draftForm.subject, text_body: draftForm.text_body });
                setDraftForm({ to: "", subject: "", text_body: "" }); setNewDraftOpen(false);
              }}>Save draft</button>
              <button className="auto-btn" onClick={() => setNewDraftOpen(false)}>Cancel</button>
            </div>
          </article>
        )}

        {waiting === 0 && (
          <p className="auto-empty">
            Nothing is waiting for you. Customer emails the agents write, and anything they escalate, will appear here.
          </p>
        )}

        {needs_you.drafts.map((d) => (
          <article key={`d${d.id}`} className="auto-card">
            <div className="auto-card__top">
              <span className="auto-pill auto-pill--warn">{d.channel === "whatsapp" ? "WhatsApp draft" : "Email draft"}</span>
              <span className="auto-muted">
                {d.agent_name} · {ago(d.created_at)}{d.attempts > 1 ? ` · written ${d.attempts}×` : ""}
              </span>
            </div>
            <h3 className="auto-card__title">{d.channel === "whatsapp" ? `WhatsApp to +${d.to[0]}` : d.subject}</h3>
            {d.channel !== "whatsapp" && (
              <p className="auto-muted">To {d.to.join(", ")}{d.cc?.length ? ` · cc ${d.cc.join(", ")}` : ""}{d.bcc?.length ? ` · bcc ${d.bcc.join(", ")}` : ""}</p>
            )}
            {editingDraft === d.id ? (
              <div className="auto-compose-grid">
                <label>Subject<input defaultValue={d.subject} id={`subject-${d.id}`} /></label>
                <label className="auto-compose-wide">Message<textarea rows={8} defaultValue={d.text_body || d.html_body || ""} id={`body-${d.id}`} /></label>
              </div>
            ) : openDraft === d.id ? (
              d.html_body ? (
                <iframe className="auto-frame" title={`Draft: ${d.subject}`} sandbox="" srcDoc={d.html_body} />
              ) : (
                <pre className="auto-pre">{d.text_body}</pre>
              )
            ) : (
              <p className="auto-preview">{d.preview}</p>
            )}
            {d.status === "sending" && <p className="auto-bad">Submission is in progress or its outcome needs verification. Check delivery before retrying.</p>}
            {d.send_error && <p className="auto-bad">Last send failed: {d.send_error}</p>}
            {d.has_attachments && (
              <p className="auto-bad">This draft had attachments, which are not kept here. Send it from the record it was written for.</p>
            )}
            <div className="auto-actions">
              <button className="auto-btn" onClick={() => setOpenDraft(openDraft === d.id ? null : d.id)}>
                {openDraft === d.id ? "Hide email" : "Read full email"}
              </button>
              {d.channel === "email" && <button className="auto-btn" disabled={busy !== null || d.status === "sending"} onClick={() => setEditingDraft(editingDraft === d.id ? null : d.id)}>{editingDraft === d.id ? "Cancel edit" : "Edit"}</button>}
              {editingDraft === d.id && <button className="auto-btn auto-btn--primary" disabled={busy !== null || d.status === "sending"} onClick={() => {
                const subject = (document.getElementById(`subject-${d.id}`) as HTMLInputElement)?.value || "";
                const text_body = (document.getElementById(`body-${d.id}`) as HTMLTextAreaElement)?.value || "";
                act(`edit${d.id}`, `/api/dashboard/automation/drafts/${d.id}`, "PATCH", { subject, text_body });
                setEditingDraft(null);
              }}>Save changes</button>}
              <button
                className="auto-btn auto-btn--primary"
                disabled={busy !== null || d.has_attachments || d.status === "sending"}
                onClick={() => {
                  if (window.confirm(`Send "${d.subject}" to ${d.to.join(", ")}?`)) {
                    act(`d${d.id}`, `/api/dashboard/automation/drafts/${d.id}/send`);
                  }
                }}
              >
                {busy === `d${d.id}` ? "Sending…" : "Send"}
              </button>
              <button
                className="auto-btn"
                disabled={busy !== null || d.status === "sending"}
                onClick={() => act(`d${d.id}`, `/api/dashboard/automation/drafts/${d.id}/discard`)}
              >
                Discard
              </button>
              <button className="auto-btn" disabled={busy !== null || d.status === "sending"} onClick={() => {
                if (window.confirm(`Delete this draft for ${d.to.join(", ")}?`)) act(`delete${d.id}`, `/api/dashboard/automation/drafts/${d.id}`, "DELETE");
              }}>Delete</button>
            </div>
          </article>
        ))}

        {needs_you.tasks.map((t) => (
          <article key={`t${t.id}`} className="auto-card">
            <div className="auto-card__top">
              <span className={`auto-pill ${t.risk === "high" || t.priority <= 1 ? "auto-pill--bad" : "auto-pill--warn"}`}>
                {t.can_approve ? "Approval request" : t.status === "ESCALATED" ? "Escalated" : "Needs a person"}
              </span>
              <span className="auto-muted">
                {t.department}{t.assigned_agent ? ` · ${t.assigned_agent}` : ""} · {ago(t.created_at)}
                {t.duplicate_events > 0 ? ` · raised ${t.duplicate_events + 1}×` : ""}
              </span>
            </div>
            <h3 className="auto-card__title">{t.objective.replace(/^ESCALATE:\s*/, "")}</h3>
            {t.error && <p className="auto-preview">{t.error}</p>}
            {t.inputs && Object.keys(t.inputs).length > 0 && (
              <dl className="auto-dl">
                {Object.entries(t.inputs).slice(0, 6).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k.replace(/_/g, " ")}</dt>
                    <dd>{typeof v === "string" ? v : JSON.stringify(v)}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="auto-actions">
              {t.can_approve && (
                <button
                  className="auto-btn auto-btn--primary"
                  disabled={busy !== null}
                  onClick={() => act(`t${t.id}`, `/api/dashboard/automation/tasks/${t.id}/approve`)}
                >
                  Approve
                </button>
              )}
              <button
                className="auto-btn"
                disabled={busy !== null}
                onClick={() => {
                  const note = window.prompt("What did you do? This is kept as the record.");
                  if (note !== null) act(`t${t.id}`, `/api/dashboard/automation/tasks/${t.id}/resolve`, "POST", { note });
                }}
              >
                Mark resolved
              </button>
              <button
                className="auto-btn"
                disabled={busy !== null}
                onClick={() => act(`t${t.id}`, `/api/dashboard/automation/tasks/${t.id}/dismiss`)}
              >
                Dismiss
              </button>
            </div>
          </article>
        ))}
      </section>

      {/* ── AI use ──────────────────────────────────────────────── */}
      <section className="auto-section">
        <h2 className="auto-h2">AI use · last {ai.window_days} days</h2>

        <div className="auto-providers">
          {ai.providers.map((p) => (
            <span
              key={p.provider}
              className={`auto-pill ${p.paused_for ? "auto-pill--bad" : p.ok === 0 ? "auto-pill--warn" : "auto-pill--ok"}`}
              title={p.reason ?? undefined}
            >
              {p.provider}: {p.ok}/{p.calls} ok{p.paused_for ? ` · paused ${p.paused_for}` : ""}
            </span>
          ))}
        </div>

        <div className="auto-scroll">
          <table className="auto-table">
            <thead>
              <tr>
                <th>Used by</th>
                <th className="num">Calls</th>
                <th className="num">Tokens</th>
                <th className="num">Est. cost</th>
                <th className="num">Cache hits</th>
                <th className="num">Failed</th>
              </tr>
            </thead>
            <tbody>
              {ai.by_caller.length === 0 && (
                <tr><td colSpan={6} className="auto-muted">No AI calls in this window.</td></tr>
              )}
              {ai.by_caller.map((c) => (
                <tr key={c.key}>
                  <td>
                    <div>{c.name}</div>
                    <div className="auto-bar" aria-hidden="true">
                      <span style={{ width: `${(c.tokens / maxTokens) * 100}%` }} />
                    </div>
                  </td>
                  <td className="num">{num(c.calls)}</td>
                  <td className="num">{num(c.tokens)}</td>
                  <td className="num">{usd(c.cost_usd)}</td>
                  <td className="num">{c.cache_hits ? num(c.cache_hits) : "–"}</td>
                  <td className={`num${c.failures ? " auto-bad" : ""}`}>{c.failures || "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="auto-muted auto-note">
          Costs are estimates from a price table. Groq&apos;s free tier bills nothing; its limit is requests per day, not dollars.
        </p>
      </section>

      {/* ── Agents ──────────────────────────────────────────────── */}
      <section className="auto-section">
        <div className="auto-row">
          <h2 className="auto-h2">Agents</h2>
          <div className="auto-seg" role="group" aria-label="Which agents to show">
            <button className={agentFilter === "attention" ? "on" : ""} onClick={() => setAgentFilter("attention")}>
              Need attention ({attentionAgents.length})
            </button>
            <button className={agentFilter === "all" ? "on" : ""} onClick={() => setAgentFilter("all")}>
              All ({agents.length})
            </button>
          </div>
        </div>

        {shownAgents.length === 0 ? (
          <p className="auto-empty">Every enabled agent succeeded on its last run.</p>
        ) : (
          <div className="auto-scroll">
            <table className="auto-table">
              <thead>
                <tr><th>Agent</th><th>State</th><th>Last run</th><th>What it last did</th><th>On</th></tr>
              </thead>
              <tbody>
                {shownAgents.map((a) => {
                  const s = agentState(a);
                  return (
                    <tr key={a.agent_key}>
                      <td>
                        <div className="auto-strong">{a.name}</div>
                        <div className="auto-muted">
                          {a.department ?? "—"}{a.autonomy === "B" ? " · customer emails need approval" : ""}
                        </div>
                      </td>
                      <td><span className={`auto-pill auto-pill--${s.tone}`}>{s.label}</span></td>
                      <td className="auto-nowrap">
                        {ago(a.last_run_at)}
                        <div className="auto-muted">next {a.next_run_in}</div>
                      </td>
                      <td className="auto-summary" title={a.paused?.last_error ?? a.last_summary ?? ""}>
                        {a.paused ? `Paused: ${a.paused.last_error}` : a.last_summary ?? "—"}
                      </td>
                      <td>
                        <label className="auto-switch" title={a.enabled ? "Turn off" : "Turn on"}>
                          <input
                            type="checkbox"
                            checked={a.enabled}
                            disabled={busy !== null}
                            onChange={() => act(`toggle-${a.agent_key}`, `/api/dashboard/agents/${a.agent_key}/toggle`, "PATCH")}
                            aria-label={`${a.enabled ? "Turn off" : "Turn on"} ${a.name}`}
                          />
                          <span />
                        </label>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {toast && (
        <div className={`auto-toast${toast.ok ? "" : " auto-toast--bad"}`} role="status">{toast.msg}</div>
      )}
      <Styles />
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      .auto-page { display: flex; flex-direction: column; gap: 1.5rem; max-width: 1100px; }
      .auto-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; }
      .auto-title { font-size: 1.75rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 0.35rem; }
      .auto-h2 { font-size: 1.05rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
      .auto-muted { color: var(--color-text-muted); font-size: 0.8rem; margin: 0; }
      .auto-strong { font-weight: 600; color: var(--color-text-primary); }
      .auto-note { margin-top: 0.5rem; }
      .auto-bad { color: #B91C1C; font-size: 0.8rem; margin: 0; }
      .auto-nowrap { white-space: nowrap; }
      .auto-row { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; }

      .auto-tiles { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.75rem; }
      @media (max-width: 1100px) { .auto-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
      .auto-tile { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1rem 1.1rem; display: flex; flex-direction: column; gap: 0.3rem; }
      .auto-tile--alert { border-color: #F59E0B; box-shadow: inset 3px 0 0 #F59E0B; }
      .auto-tile__num { font-size: 1.5rem; font-weight: 800; color: var(--color-text-primary); font-variant-numeric: tabular-nums; }
      .auto-tile__label { font-size: 0.72rem; color: var(--color-text-muted); letter-spacing: 0.02em; }

      .auto-section { display: flex; flex-direction: column; gap: 0.75rem; }
      .auto-empty { color: var(--color-text-muted); font-size: 0.85rem; background: var(--color-bg-card); border: 1px dashed var(--color-border); border-radius: 12px; padding: 1rem; margin: 0; }
      .auto-error { background: #FEF2F2; color: #991B1B; border: 1px solid #FCA5A5; border-radius: 10px; padding: 0.8rem 1rem; font-size: 0.85rem; display: flex; gap: 1rem; align-items: center; }

      .auto-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1rem 1.1rem; display: flex; flex-direction: column; gap: 0.45rem; }
      .auto-card--compose { border-color: var(--color-mint); }
      .auto-compose-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.7rem; }
      .auto-compose-grid label { display: flex; flex-direction: column; gap: 0.3rem; color: var(--color-text-muted); font-size: 0.72rem; font-weight: 700; }
      .auto-compose-grid input, .auto-compose-grid textarea { font: inherit; font-size: 0.82rem; color: var(--color-text-primary); background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 7px; padding: 0.55rem 0.65rem; width: 100%; box-sizing: border-box; }
      .auto-compose-grid textarea { resize: vertical; line-height: 1.45; }
      .auto-compose-wide { grid-column: 1 / -1; }
      @media (max-width: 680px) { .auto-compose-grid { grid-template-columns: 1fr; } .auto-compose-wide { grid-column: auto; } }
      .auto-card__top { display: flex; gap: 0.6rem; align-items: center; flex-wrap: wrap; }
      .auto-card__title { font-size: 0.95rem; font-weight: 700; color: var(--color-text-primary); margin: 0; text-wrap: balance; }
      .auto-preview { font-size: 0.82rem; color: var(--color-text-secondary); margin: 0; line-height: 1.5; max-width: 75ch; }
      .auto-frame { width: 100%; height: 360px; border: 1px solid var(--color-border); border-radius: 8px; background: #fff; }
      .auto-pre { white-space: pre-wrap; font-size: 0.8rem; background: var(--color-bg); border-radius: 8px; padding: 0.75rem; margin: 0; max-height: 360px; overflow: auto; }
      .auto-dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 0.35rem 1rem; margin: 0; }
      .auto-dl dt { font-size: 0.66rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); }
      .auto-dl dd { margin: 0; font-size: 0.8rem; color: var(--color-text-primary); overflow-wrap: anywhere; }
      .auto-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 0.25rem; }

      .auto-btn { font: inherit; font-size: 0.8rem; font-weight: 600; padding: 0.45rem 0.9rem; border-radius: 8px; border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); cursor: pointer; }
      .auto-btn:hover:not(:disabled) { border-color: var(--color-mint); color: var(--color-mint); }
      .auto-btn:focus-visible { outline: 2px solid var(--color-mint); outline-offset: 2px; }
      .auto-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      .auto-btn--primary { background: var(--color-mint); border-color: var(--color-mint); color: #fff; }
      .auto-btn--primary:hover:not(:disabled) { color: #fff; filter: brightness(1.08); }

      .auto-pill { display: inline-block; font-size: 0.68rem; font-weight: 700; padding: 0.18rem 0.55rem; border-radius: 100px; white-space: nowrap; }
      .auto-pill--ok { background: #ECFDF5; color: #047857; }
      .auto-pill--warn { background: #FFFBEB; color: #B45309; }
      .auto-pill--bad { background: #FEF2F2; color: #B91C1C; }
      .auto-pill--off { background: rgba(15,23,42,0.06); color: var(--color-text-muted); }
      .auto-providers { display: flex; gap: 0.4rem; flex-wrap: wrap; }

      .auto-scroll { overflow-x: auto; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; }
      .auto-table { width: 100%; border-collapse: collapse; font-size: 0.8rem; }
      .auto-table th { text-align: left; font-size: 0.66rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); padding: 0.6rem 0.9rem; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
      .auto-table td { padding: 0.6rem 0.9rem; border-bottom: 1px solid rgba(15,23,42,0.06); vertical-align: top; color: var(--color-text-primary); }
      .auto-table tr:last-child td { border-bottom: 0; }
      .auto-table .num { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .auto-summary { max-width: 380px; color: var(--color-text-secondary); }
      .auto-bar { height: 3px; background: rgba(15,23,42,0.06); border-radius: 3px; margin-top: 0.3rem; max-width: 220px; }
      .auto-bar span { display: block; height: 100%; background: var(--color-mint); border-radius: 3px; }

      .auto-seg { display: inline-flex; border: 1px solid var(--color-border); border-radius: 8px; overflow: hidden; }
      .auto-seg button { font: inherit; font-size: 0.75rem; padding: 0.35rem 0.75rem; background: var(--color-bg-card); border: 0; color: var(--color-text-muted); cursor: pointer; }
      .auto-seg button.on { background: var(--color-mint); color: #fff; }

      .auto-switch { position: relative; display: inline-block; width: 36px; height: 20px; }
      .auto-switch input { position: absolute; opacity: 0; width: 100%; height: 100%; margin: 0; cursor: pointer; z-index: 1; }
      .auto-switch span { position: absolute; inset: 0; background: rgba(15,23,42,0.18); border-radius: 20px; transition: background 0.15s; }
      .auto-switch span::after { content: ""; position: absolute; top: 2px; left: 2px; width: 16px; height: 16px; background: #fff; border-radius: 50%; transition: transform 0.15s; }
      .auto-switch input:checked + span { background: var(--color-mint); }
      .auto-switch input:checked + span::after { transform: translateX(16px); }
      .auto-switch input:focus-visible + span { outline: 2px solid var(--color-mint); outline-offset: 2px; }
      .auto-switch input:disabled + span { opacity: 0.5; }

      .auto-toast { position: fixed; bottom: 1.5rem; right: 1.5rem; background: #0F172A; color: #fff; padding: 0.7rem 1rem; border-radius: 10px; font-size: 0.82rem; max-width: 420px; z-index: 50; }
      .auto-toast--bad { background: #991B1B; }
      @media (max-width: 960px) { .auto-toast { left: 1rem; right: 1rem; bottom: 88px; max-width: none; } }

      @media (prefers-reduced-motion: reduce) { .auto-switch span, .auto-switch span::after { transition: none; } }
    `}</style>
  );
}

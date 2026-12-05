"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types ───────────────────────────────────────────────────────────────────

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface Conversation {
  id: number;
  session_id: string;
  page_url: string | null;
  messages: ChatMessage[];
  lead_captured: boolean;
  lead_id: number | null;
  started_at: string | null;
  last_message_at: string | null;
}

interface PaginatedResponse {
  data: Conversation[];
  current_page: number;
  last_page: number;
  total: number;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function timeAgo(iso: string | null) {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function shortSession(id: string) {
  return id.length > 12 ? `…${id.slice(-8)}` : id;
}

function shortUrl(url: string | null) {
  if (!url) return "—";
  try {
    const u = new URL(url);
    return u.pathname === "/" ? u.hostname : u.pathname;
  } catch {
    return url.replace(/^https?:\/\/[^/]+/, "").slice(0, 32) || "/";
  }
}

// ─── Conversation Transcript Panel ───────────────────────────────────────────

function TranscriptPanel({
  conv, onClose,
}: { conv: Conversation; onClose: () => void }) {
  const msgs = Array.isArray(conv.messages) ? conv.messages : [];
  return (
    <div className="cb-panel card">
      <div className="cb-panel-head">
        <div>
          <div className="cb-panel-title">Conversation #{conv.id}</div>
          <div className="cb-panel-sub">
            <span title={conv.session_id}>{shortSession(conv.session_id)}</span>
            {conv.page_url && <><span className="cb-dot">·</span><span title={conv.page_url}>{shortUrl(conv.page_url)}</span></>}
          </div>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          {conv.lead_captured && (
            <span className="cb-lead-badge">Lead Captured</span>
          )}
          <button className="cb-close-btn" onClick={onClose} title="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>
      </div>

      <div className="cb-transcript">
        {msgs.length === 0 ? (
          <p className="cb-no-msgs">No messages recorded.</p>
        ) : (
          msgs.map((m, i) => (
            <div key={i} className={`cb-msg cb-msg-${m.role}`}>
              <span className="cb-msg-role">{m.role === "user" ? "👤 Visitor" : "🤖 AI"}</span>
              <p className="cb-msg-text">{m.content}</p>
            </div>
          ))
        )}
      </div>

      <div className="cb-panel-foot">
        <span>Started: {timeAgo(conv.started_at)}</span>
        <span>Last active: {timeAgo(conv.last_message_at)}</span>
        <span>{msgs.length} messages</span>
        {conv.lead_id && (
          <a href={`/dashboard/leads/${conv.lead_id}`} className="cb-lead-link">View Lead →</a>
        )}
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ChatbotInboxPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [convs, setConvs] = useState<Conversation[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Conversation | null>(null);

  const [listError, setListError] = useState(false);
  const [detailError, setDetailError] = useState(false);
  const [reload, setReload] = useState(0);
  const [crmEnquiries, setCrmEnquiries] = useState<number | null>(null);

  const fetchConvs = useCallback(async (p: number, signal: AbortSignal, active: () => boolean) => {
    if (!token) return;
    setLoading(true);
    setListError(false);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/chatbot/conversations?page=${p}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        signal, cache: "no-store",
      });
      if (!res.ok) throw new Error("Conversation list unavailable");
      const json: PaginatedResponse = await res.json();
      if (!Array.isArray(json.data) || typeof json.total !== "number") throw new Error("Invalid response");
      if (active()) {
        setConvs(json.data);
        setTotal(json.total);
        setLastPage(json.last_page ?? 1);
      }
    } catch {
      if (active()) {
        setConvs([]);
        setTotal(null);
        setLastPage(1);
        setListError(true);
      }
    } finally { if (active()) setLoading(false); }
  }, [token, BACKEND]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    let active = true;
    const start = window.setTimeout(() => { void fetchConvs(page, controller.signal, () => active).finally(() => clearTimeout(timer)); }, 0);
    return () => { active = false; window.clearTimeout(start); clearTimeout(timer); controller.abort(); };
  }, [fetchConvs, page, reload]);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    fetch(`${BACKEND}/api/dashboard/analytics/chatbot?days=30`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: controller.signal, cache: "no-store",
    }).then(async res => {
      if (!res.ok) throw new Error("CRM count unavailable");
      const { data } = await res.json();
      if (!controller.signal.aborted) setCrmEnquiries(typeof data?.crm_enquiries === "number" ? data.crm_enquiries : null);
    }).catch(() => { if (!controller.signal.aborted) setCrmEnquiries(null); }).finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); controller.abort(); };
  }, [BACKEND, token, reload]);

  const openConv = async (conv: Conversation) => {
    if (!token) return;
    setDetailError(false);
    if (!conv.messages || conv.messages.length === 0) {
      try {
        const res = await fetch(`${BACKEND}/api/dashboard/chatbot/conversations/${conv.id}`, {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Conversation unavailable");
        const full: Conversation = await res.json();
        if (full.id !== conv.id) throw new Error("Invalid conversation");
        setSelected(full);
        return;
      } catch { setDetailError(true); }
    }
    setSelected(conv);
  };

  return (
    <div className="dash-page cb-root">
      <div className="cb-header">
        <div>
          <h1 className="page-title">Chatbot Inbox</h1>
          <p className="page-subtitle">{total === null ? "Server-logged conversation total unavailable" : `${total} server-logged conversations · all time`}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="cb-stats">
        {[
          { label: "Total Conversations", value: total ?? "—", color: "#0F172A", bg: "rgba(15,23,42,0.03)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
          { label: "Chatbot CRM Enquiries (30 days)", value: crmEnquiries ?? "—", color: "#2563EB", bg: "rgba(37,99,235,0.1)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> },
          { label: "Legacy capture flags (this page)", value: listError || loading ? "—" : convs.filter(c => c.lead_captured).length, color: "#4338CA", bg: "rgba(67,56,202,0.1)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
          { label: "Avg. Messages / Session (this page)", value: convs.length > 0 ? (convs.reduce((s, c) => s + (c.messages?.length ?? 0), 0) / convs.length).toFixed(1) : "—", color: "#FFB800", bg: "rgba(255,184,0,0.1)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg> },
        ].map(s => (
          <div key={s.label} className="cb-stat-card card">
            <div className="cb-stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div>
              <div className="cb-stat-val" style={{ color: s.color }}>{s.value}</div>
              <div className="cb-stat-lbl">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {detailError && <p role="alert">Conversation details could not be loaded.</p>}
      <div className="cb-layout">
        {/* Table */}
        <div className="cb-table-wrap card">
          <table className="cb-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Session</th>
                <th>Page</th>
                <th>Messages</th>
                <th>Legacy capture flag</th>
                <th>Started</th>
                <th>Last Active</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 10 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 7 }).map((_, j) => <td key={j}><div className="cb-skel" /></td>)}</tr>
                ))
              ) : listError ? (
                <tr><td colSpan={7}><div className="cb-empty" role="alert"><p>Conversations are unavailable.</p><button type="button" className="btn btn-outline" onClick={() => setReload(r => r + 1)}>Retry</button></div></td></tr>
              ) : convs.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="cb-empty">
                      <span style={{ fontSize: "2rem", opacity: 0.3 }}>💬</span>
                      <p>No conversations yet</p>
                      <p style={{ fontSize: "0.78rem", opacity: 0.5 }}>Conversations from the public chatbot widget will appear here once visitors start chatting.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                convs.map(c => (
                  <tr
                    key={c.id}
                    className={`cb-row${selected?.id === c.id ? " cb-row-sel" : ""}`}
                    onClick={() => openConv(c)}
                  >
                    <td className="cb-id-cell">{c.id}</td>
                    <td><span className="cb-session-chip" title={c.session_id}>{shortSession(c.session_id)}</span></td>
                    <td className="cb-url-cell" title={c.page_url ?? ""}>{shortUrl(c.page_url)}</td>
                    <td className="cb-count-cell">{c.messages?.length ?? 0}</td>
                    <td>
                      {c.lead_captured
                        ? <span className="cb-yes-badge">✓ Yes</span>
                        : <span className="cb-no-badge">—</span>}
                    </td>
                    <td className="cb-time-cell">{timeAgo(c.started_at)}</td>
                    <td className="cb-time-cell">{timeAgo(c.last_message_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="cb-pagination">
              <button className="cb-pg-btn" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
              <span className="cb-pg-info">Page {page} of {lastPage}</span>
              <button className="cb-pg-btn" onClick={() => setPage(p => Math.min(lastPage, p + 1))} disabled={page === lastPage}>Next →</button>
            </div>
          )}
        </div>

        {/* Transcript panel */}
        {selected && (
          <TranscriptPanel conv={selected} onClose={() => setSelected(null)} />
        )}
      </div>

      <style>{`
        .cb-root{padding-bottom:2rem}
        .cb-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.75rem;gap:1rem}
        .page-title{font-size:1.5rem;font-weight:700}
        .page-subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .cb-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem}
        .cb-stat-card{padding:1.125rem 1.25rem;display:flex;align-items:center;gap:0.875rem;transition:border-color 0.2s,transform 0.2s}
        .cb-stat-card:hover{border-color:var(--color-border-glow);transform:translateY(-1px)}
        .cb-stat-icon{width:36px;height:36px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .cb-stat-val{font-family:var(--font-display);font-size:1.75rem;font-weight:800;line-height:1}
        .cb-stat-lbl{font-size:0.68rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-top:0.15rem}
        .cb-layout{display:flex;gap:1.5rem;align-items:flex-start}
        .cb-table-wrap{flex:1;min-width:0;overflow-x:auto;padding:0}
        .cb-table{width:100%;border-collapse:collapse;font-size:0.875rem}
        .cb-table th{padding:0.875rem 1rem;text-align:left;font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap}
        .cb-table td{padding:0.7rem 1rem;border-bottom:1px solid var(--color-border);vertical-align:middle}
        .cb-table tr:last-child td{border-bottom:none}
        .cb-row{cursor:pointer;transition:background 0.15s}
        .cb-row:hover td{background:rgba(15, 23, 42, 0.02)}
        .cb-row-sel td{background:rgba(67,56,202,0.06)!important}
        .cb-id-cell{color:var(--color-text-muted);font-size:0.75rem;width:40px}
        .cb-session-chip{font-family:var(--font-mono);font-size:0.72rem;background:rgba(67,56,202,0.1);padding:0.15rem 0.5rem;border-radius:4px;color:#9B6FFF}
        .cb-url-cell{color:var(--color-text-muted);font-size:0.78rem;max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .cb-count-cell{font-family:var(--font-mono);font-size:0.8rem;font-weight:700;color:var(--color-text-primary);text-align:center}
        .cb-time-cell{color:var(--color-text-muted);font-size:0.75rem;white-space:nowrap}
        .cb-yes-badge{font-size:0.68rem;font-weight:700;color:#2563EB;background:rgba(37,99,235,0.1);padding:0.18rem 0.5rem;border-radius:100px}
        .cb-no-badge{font-size:0.68rem;color:var(--color-text-muted)}
        .cb-skel{height:12px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s infinite}
        .cb-empty{display:flex;flex-direction:column;align-items:center;gap:0.4rem;padding:3.5rem 2rem;color:var(--color-text-secondary);text-align:center}
        .cb-empty p{margin:0;font-size:0.85rem}
        .cb-pagination{display:flex;align-items:center;gap:1rem;justify-content:center;padding:1rem;border-top:1px solid var(--color-border)}
        .cb-pg-btn{padding:0.4rem 0.875rem;border-radius:var(--radius-md);border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:0.78rem;font-weight:600;transition:all 0.2s}
        .cb-pg-btn:hover:not(:disabled){border-color:var(--color-mint);color:var(--color-mint)}
        .cb-pg-btn:disabled{opacity:0.35;cursor:not-allowed}
        .cb-pg-info{font-size:0.78rem;color:var(--color-text-muted)}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}

        /* Panel */
        .cb-panel{width:360px;min-width:360px;display:flex;flex-direction:column;max-height:calc(100vh - 160px);position:sticky;top:80px;padding:0;overflow:hidden}
        .cb-panel-head{display:flex;justify-content:space-between;align-items:flex-start;padding:1.25rem;border-bottom:1px solid var(--color-border);gap:0.75rem}
        .cb-panel-title{font-weight:700;font-size:0.95rem;color:var(--color-text-primary)}
        .cb-panel-sub{font-size:0.72rem;color:var(--color-text-muted);margin-top:0.25rem;display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap}
        .cb-dot{opacity:0.4}
        .cb-lead-badge{font-size:0.65rem;font-weight:800;color:#2563EB;background:rgba(37,99,235,0.12);padding:0.18rem 0.55rem;border-radius:100px;white-space:nowrap}
        .cb-close-btn{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);padding:0.2rem;display:flex;align-items:center;border-radius:var(--radius-sm);transition:color 0.15s;flex-shrink:0}
        .cb-close-btn:hover{color:var(--color-text-primary)}
        .cb-transcript{flex:1;overflow-y:auto;padding:1rem;display:flex;flex-direction:column;gap:0.75rem}
        .cb-transcript::-webkit-scrollbar{width:3px}
        .cb-transcript::-webkit-scrollbar-thumb{background:var(--color-border);border-radius:2px}
        .cb-no-msgs{text-align:center;color:var(--color-text-muted);font-size:0.8rem;margin:2rem 0}
        .cb-msg{display:flex;flex-direction:column;gap:0.3rem}
        .cb-msg-user{align-items:flex-end}
        .cb-msg-assistant{align-items:flex-start}
        .cb-msg-role{font-size:0.65rem;font-weight:700;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.06em}
        .cb-msg-text{font-size:0.8rem;line-height:1.55;padding:0.6rem 0.875rem;border-radius:12px;max-width:90%;margin:0}
        .cb-msg-user .cb-msg-text{background:rgba(67,56,202,0.18);color:var(--color-text-primary);border-bottom-right-radius:3px}
        .cb-msg-assistant .cb-msg-text{background:rgba(37,99,235,0.08);color:var(--color-text-primary);border-bottom-left-radius:3px;border:1px solid rgba(37,99,235,0.12)}
        .cb-panel-foot{display:flex;align-items:center;gap:1rem;flex-wrap:wrap;padding:0.75rem 1.25rem;border-top:1px solid var(--color-border);font-size:0.68rem;color:var(--color-text-muted)}
        .cb-lead-link{color:var(--color-mint);font-weight:700;text-decoration:none;margin-left:auto}
        .cb-lead-link:hover{text-decoration:underline}
        @media(max-width:1100px){.cb-panel{width:310px;min-width:310px}}
        @media(max-width:900px){.cb-panel{display:none}}
        @media(max-width:700px){.cb-stats{grid-template-columns:1fr 1fr}}
        @media(max-width:480px){.cb-stats{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}

"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interest: string | null;
  budget_range: string | null;
  message: string | null;
  source_type: string;
  status: "new" | "contacted" | "qualified" | "converted" | "lost";
  notes: string | null;
  created_at: string;
}

const STATUS_COLORS: Record<string, string> = {
  new: "#0AFF9D",
  contacted: "#7B2FFF",
  qualified: "#FFB800",
  converted: "#0AFF9D",
  lost: "#666",
};

const STATUS_BG: Record<string, string> = {
  new: "rgba(10,255,157,0.12)",
  contacted: "rgba(123,47,255,0.12)",
  qualified: "rgba(255,184,0,0.12)",
  converted: "rgba(10,255,157,0.12)",
  lost: "rgba(102,102,102,0.12)",
};

const SOURCE_LABELS: Record<string, string> = {
  contact_form: "Contact Form",
  chatbot: "Chatbot",
  audit_form: "Audit Form",
  whatsapp: "WhatsApp",
  referral: "Referral",
};

const STATUS_OPTIONS = ["new", "contacted", "qualified", "converted", "lost"] as const;

export default function LeadsPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Lead | null>(null);
  const [notes, setNotes] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);
      const res = await fetch(`${BACKEND}/api/dashboard/leads?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setLeads(data?.data || data || []);
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, search, BACKEND]);

  useEffect(() => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    searchTimeout.current = setTimeout(fetchLeads, 350);
    return () => { if (searchTimeout.current) clearTimeout(searchTimeout.current); };
  }, [fetchLeads]);

  const handleStatusChange = async (lead: Lead, newStatus: string) => {
    await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    const updated = { ...lead, status: newStatus as Lead["status"] };
    setLeads((prev) => prev.map((l) => (l.id === lead.id ? updated : l)));
    if (selected?.id === lead.id) setSelected(updated);
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    try {
      await fetch(`${BACKEND}/api/dashboard/leads/${selected.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const updated = { ...selected, notes };
      setLeads((prev) => prev.map((l) => (l.id === selected.id ? updated : l)));
      setSelected(updated);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 2500);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async (lead: Lead) => {
    if (!confirm(`Delete lead from ${lead.name}? This cannot be undone.`)) return;
    setDeletingId(lead.id);
    try {
      await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setLeads((prev) => prev.filter((l) => l.id !== lead.id));
      if (selected?.id === lead.id) setSelected(null);
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportCsv = async () => {
    const res = await fetch(`${BACKEND}/api/dashboard/leads/export`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openLead = (lead: Lead) => {
    setSelected(lead);
    setNotes(lead.notes || "");
    setNotesSaved(false);
  };

  const stats = {
    total: leads.length,
    new: leads.filter((l) => l.status === "new").length,
    qualified: leads.filter((l) => l.status === "qualified").length,
    converted: leads.filter((l) => l.status === "converted").length,
    convRate: leads.length > 0 ? Math.round((leads.filter((l) => l.status === "converted").length / leads.length) * 100) : 0,
  };

  return (
    <div className="dash-page">
      <div className="lcrm-header">
        <div>
          <h1 className="dash-page__title">Leads &amp; CRM</h1>
          <p className="dash-page__subtitle">{stats.total} total leads — {stats.convRate}% conversion rate</p>
        </div>
        <button className="btn btn-outline" onClick={handleExportCsv}>⬇ Export CSV</button>
      </div>

      {/* Stats */}
      <div className="lcrm-stats">
        {[
          { label: "Total Leads", value: stats.total, color: "var(--color-text-primary)", icon: "👥" },
          { label: "New", value: stats.new, color: "#0AFF9D", icon: "🆕" },
          { label: "Qualified", value: stats.qualified, color: "#FFB800", icon: "⭐" },
          { label: "Converted", value: stats.converted, color: "#7B2FFF", icon: "🏆" },
        ].map((s) => (
          <div key={s.label} className="lcrm-stat card">
            <div className="lcrm-stat__icon">{s.icon}</div>
            <div className="lcrm-stat__val" style={{ color: s.color }}>{s.value}</div>
            <div className="lcrm-stat__lbl">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters & Search */}
      <div className="lcrm-controls">
        <div className="lcrm-filters">
          {(["all", ...STATUS_OPTIONS] as string[]).map((s) => (
            <button
              key={s}
              className={`filter-btn ${statusFilter === s ? "active" : ""}`}
              onClick={() => setStatusFilter(s)}
              style={statusFilter === s && s !== "all" ? { background: STATUS_COLORS[s], color: "#000", borderColor: STATUS_COLORS[s] } : {}}
            >
              {s === "all" ? "All Leads" : s.charAt(0).toUpperCase() + s.slice(1)}
              {s !== "all" && (
                <span className="filter-count">
                  {leads.filter((l) => l.status === s).length}
                </span>
              )}
            </button>
          ))}
        </div>
        <div className="dash-search">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Search name, email, company…" value={search} onChange={(e) => setSearch(e.target.value)} />
          {search && <button className="clear-search" onClick={() => setSearch("")}>✕</button>}
        </div>
      </div>

      <div className="leads-layout">
        {/* Table */}
        <div className="dash-table-wrap" style={{ flex: 1, minWidth: 0 }}>
          <table className="dash-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Service Interest</th>
                <th>Budget</th>
                <th>Source</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 7 }).map((_, j) => <td key={j}><div className="tbl-skel" /></td>)}</tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-cell">
                    <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📭</div>
                    No leads found. Submit a contact form to see leads here.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr
                    key={lead.id}
                    className={`lead-row ${selected?.id === lead.id ? "row-selected" : ""}`}
                    onClick={() => openLead(lead)}
                  >
                    <td>
                      <div className="lead-name">{lead.name}</div>
                      <div className="lead-email">{lead.email}</div>
                      {lead.company && <div className="lead-company">{lead.company}</div>}
                    </td>
                    <td className="muted-cell">{lead.service_interest || "—"}</td>
                    <td className="muted-cell">{lead.budget_range || "—"}</td>
                    <td>
                      <span className="src-badge">{SOURCE_LABELS[lead.source_type] || lead.source_type}</span>
                    </td>
                    <td>
                      <span
                        className="status-pill"
                        style={{ color: STATUS_COLORS[lead.status], background: STATUS_BG[lead.status] }}
                      >
                        {lead.status}
                      </span>
                    </td>
                    <td className="muted-cell" style={{ whiteSpace: "nowrap" }}>
                      {new Date(lead.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <button
                        className="del-btn"
                        onClick={() => handleDelete(lead)}
                        disabled={deletingId === lead.id}
                        title="Delete lead"
                      >
                        {deletingId === lead.id ? "…" : "✕"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="lead-panel card">
            <div className="panel-header">
              <div>
                <div className="panel-name">{selected.name}</div>
                <span className="src-badge">{SOURCE_LABELS[selected.source_type] || selected.source_type}</span>
              </div>
              <button className="panel-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div className="panel-body">
              {/* Quick actions */}
              <div className="panel-actions">
                <a href={`mailto:${selected.email}`} className="qact-btn email">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  Email
                </a>
                {selected.phone && (
                  <a href={`tel:${selected.phone}`} className="qact-btn phone">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                    Call
                  </a>
                )}
                {selected.phone && (
                  <a href={`https://wa.me/${selected.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="qact-btn whatsapp">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                    WhatsApp
                  </a>
                )}
              </div>

              {/* Info rows */}
              <div className="info-rows">
                {[
                  { label: "Email", value: selected.email },
                  { label: "Phone", value: selected.phone || "—" },
                  { label: "Company", value: selected.company || "—" },
                  { label: "Service", value: selected.service_interest || "—" },
                  { label: "Budget", value: selected.budget_range || "—" },
                  { label: "Joined", value: new Date(selected.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) },
                ].map(({ label, value }) => (
                  <div key={label} className="info-row">
                    <span className="info-lbl">{label}</span>
                    <span className="info-val" title={value}>{value}</span>
                  </div>
                ))}
              </div>

              {/* Message */}
              {selected.message && (
                <div className="panel-section">
                  <div className="panel-section__title">Message</div>
                  <p className="panel-message">{selected.message}</p>
                </div>
              )}

              {/* Status */}
              <div className="panel-section">
                <div className="panel-section__title">Pipeline Status</div>
                <div className="status-grid">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      className={`status-opt ${selected.status === s ? "active" : ""}`}
                      style={selected.status === s ? { background: STATUS_BG[s], borderColor: STATUS_COLORS[s], color: STATUS_COLORS[s] } : {}}
                      onClick={() => handleStatusChange(selected, s)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="panel-section">
                <div className="panel-section__title">Internal Notes</div>
                <textarea
                  className="notes-area"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this lead, next steps, meeting details…"
                  rows={4}
                />
                <button
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "0.5rem", fontSize: "0.8rem", padding: "0.5rem" }}
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                >
                  {savingNotes ? "Saving…" : notesSaved ? "✓ Saved!" : "Save Notes"}
                </button>
              </div>

              {/* Delete */}
              <button
                className="delete-lead-btn"
                onClick={() => handleDelete(selected)}
                disabled={deletingId === selected.id}
              >
                {deletingId === selected.id ? "Deleting…" : "🗑 Delete Lead"}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .lcrm-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:2rem;gap:1rem;flex-wrap:wrap}
        .dash-page__title{font-size:1.5rem;font-weight:700}
        .dash-page__subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .lcrm-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem}
        .lcrm-stat{padding:1.25rem;text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.25rem}
        .lcrm-stat__icon{font-size:1.5rem}
        .lcrm-stat__val{font-family:var(--font-display);font-size:2rem;font-weight:800;line-height:1}
        .lcrm-stat__lbl{font-size:0.7rem;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:0.06em}
        .lcrm-controls{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.25rem;flex-wrap:wrap}
        .lcrm-filters{display:flex;gap:0.4rem;flex-wrap:wrap}
        .filter-btn{display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.875rem;border-radius:100px;border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:0.78rem;transition:all 0.2s}
        .filter-btn.active{background:var(--color-mint);color:#000;border-color:var(--color-mint);font-weight:700}
        .filter-count{background:rgba(255,255,255,0.15);border-radius:100px;padding:0 5px;font-size:0.7rem;min-width:18px;text-align:center}
        .dash-search{display:flex;align-items:center;gap:0.5rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.5rem 0.875rem}
        .dash-search input{background:transparent;border:none;outline:none;color:var(--color-text-primary);font-size:0.8rem;width:220px}
        .clear-search{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);font-size:0.75rem;padding:0;line-height:1}
        .leads-layout{display:flex;gap:1.5rem;align-items:flex-start}
        .dash-table-wrap{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow-x:auto}
        .dash-table{width:100%;border-collapse:collapse;font-size:0.875rem}
        .dash-table th{padding:0.875rem 1rem;text-align:left;font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap}
        .dash-table td{padding:0.75rem 1rem;border-bottom:1px solid var(--color-border);vertical-align:middle}
        .dash-table tr:last-child td{border-bottom:none}
        .lead-row{cursor:pointer;transition:background 0.15s}
        .lead-row:hover td{background:rgba(255,255,255,0.02)}
        .row-selected td{background:rgba(10,255,157,0.04)!important}
        .lead-name{font-weight:600;color:var(--color-text-primary);font-size:0.875rem}
        .lead-email{font-size:0.75rem;color:var(--color-text-muted);margin-top:0.1rem}
        .lead-company{font-size:0.7rem;color:var(--color-text-muted);margin-top:0.05rem;opacity:0.7}
        .muted-cell{color:var(--color-text-muted);font-size:0.8rem}
        .src-badge{font-size:0.68rem;background:rgba(123,47,255,0.1);border:1px solid rgba(123,47,255,0.2);padding:0.15rem 0.5rem;border-radius:100px;color:#9B6FFF;white-space:nowrap}
        .status-pill{font-size:0.7rem;font-weight:700;padding:0.2rem 0.6rem;border-radius:100px;text-transform:capitalize;white-space:nowrap}
        .tbl-skel{height:13px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s infinite}
        .del-btn{width:24px;height:24px;border-radius:4px;border:1px solid var(--color-border);background:transparent;cursor:pointer;color:var(--color-text-muted);font-size:0.7rem;display:flex;align-items:center;justify-content:center;transition:all 0.15s}
        .del-btn:hover{border-color:#FF3CAC;color:#FF3CAC;background:rgba(255,60,172,0.08)}
        .empty-cell{text-align:center;padding:4rem;color:var(--color-text-secondary);font-size:0.875rem}

        /* Panel */
        .lead-panel{width:320px;min-width:320px;padding:0;position:sticky;top:80px;max-height:calc(100vh - 120px);overflow:hidden;display:flex;flex-direction:column}
        .panel-header{display:flex;justify-content:space-between;align-items:flex-start;padding:1.25rem 1.25rem 1rem;border-bottom:1px solid var(--color-border)}
        .panel-name{font-weight:700;font-size:1rem;margin-bottom:0.4rem}
        .panel-close{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);font-size:1rem;padding:0}
        .panel-body{flex:1;overflow-y:auto;padding:1.25rem;display:flex;flex-direction:column;gap:1rem}
        .panel-actions{display:flex;gap:0.5rem;flex-wrap:wrap}
        .qact-btn{display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.75rem;border-radius:var(--radius-md);border:1px solid var(--color-border);background:var(--color-bg);color:var(--color-text-secondary);font-size:0.75rem;font-weight:600;text-decoration:none;cursor:pointer;transition:all 0.2s}
        .qact-btn.email:hover{border-color:#0AFF9D;color:#0AFF9D}
        .qact-btn.phone:hover{border-color:#7B2FFF;color:#7B2FFF}
        .qact-btn.whatsapp:hover{border-color:#25D366;color:#25D366}
        .info-rows{display:flex;flex-direction:column;gap:0}
        .info-row{display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0;border-bottom:1px solid var(--color-border)}
        .info-row:last-child{border-bottom:none}
        .info-lbl{font-size:0.72rem;color:var(--color-text-muted);flex-shrink:0}
        .info-val{font-size:0.78rem;color:var(--color-text-primary);font-weight:500;text-align:right;max-width:60%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .panel-section{display:flex;flex-direction:column;gap:0.5rem}
        .panel-section__title{font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted)}
        .panel-message{font-size:0.8rem;color:var(--color-text-secondary);line-height:1.6;background:var(--color-bg);padding:0.75rem;border-radius:var(--radius-md);border:1px solid var(--color-border)}
        .status-grid{display:grid;grid-template-columns:1fr 1fr;gap:0.4rem}
        .status-opt{padding:0.4rem 0.5rem;border-radius:var(--radius-sm);border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:0.75rem;font-weight:600;text-transform:capitalize;transition:all 0.2s;text-align:center}
        .status-opt:hover{border-color:var(--color-border-glow)}
        .notes-area{width:100%;padding:0.6rem 0.75rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;resize:vertical;outline:none;font-family:var(--font-body);line-height:1.5}
        .notes-area:focus{border-color:var(--color-mint)}
        .delete-lead-btn{width:100%;padding:0.6rem;border-radius:var(--radius-md);border:1px solid rgba(255,60,172,0.3);background:transparent;color:#FF3CAC;cursor:pointer;font-size:0.8rem;font-weight:600;transition:all 0.2s;margin-top:0.5rem}
        .delete-lead-btn:hover{background:rgba(255,60,172,0.08);border-color:#FF3CAC}

        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        @media(max-width:1200px){.lead-panel{width:280px;min-width:280px}}
        @media(max-width:1000px){.lead-panel{display:none}}
        @media(max-width:700px){.lcrm-stats{grid-template-columns:1fr 1fr}.leads-layout{flex-direction:column}}
      `}</style>
    </div>
  );
}

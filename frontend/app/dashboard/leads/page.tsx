"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import MetaPilotPanel from "@/components/dashboard/MetaPilotPanel";

interface Lead {
  id: number;
  is_test?: boolean;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interest: string | null;
  budget_range: string | null;
  message: string | null;
  source_type: string;
  status: "new" | "contacted" | "qualified" | "meeting_booked" | "proposal_sent" | "negotiation" | "won" | "lost";
  website?: string | null;
  goal?: string | null;
  channel?: string | null;
  utm_campaign?: string | null;
  first_landing_page?: string | null;
  deal_value?: string | number | null;
  notes: string | null;
  score: number;
  priority: "urgent" | "high" | "normal" | "low";
  created_at: string;
}

const PRIORITY_COLOR: Record<string, string> = {
  urgent: "#7C3AED", high: "#FFB800", normal: "#4338CA", low: "#555577",
};

const STATUS_COLORS: Record<string, string> = {
  new: "#2563EB", contacted: "#4338CA", qualified: "#B45309", meeting_booked: "#0E7490",
  proposal_sent: "#7C3AED", negotiation: "#C2410C", won: "#047857", converted: "#047857", lost: "#666",
};
const STATUS_BG: Record<string, string> = {
  new: "rgba(37,99,235,0.12)", contacted: "rgba(67,56,202,0.12)", qualified: "rgba(180,83,9,0.12)",
  meeting_booked: "rgba(14,116,144,0.12)", proposal_sent: "rgba(124,58,237,0.12)", negotiation: "rgba(194,65,12,0.12)",
  won: "rgba(4,120,87,0.12)", converted: "rgba(4,120,87,0.12)", lost: "rgba(102,102,102,0.12)",
};
const statusLabel = (s: string) => s.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
const SOURCE_LABELS: Record<string, string> = {
  contact_form: "Contact Form", chatbot: "Chatbot", audit_form: "Audit Form",
  whatsapp: "WhatsApp", referral: "Referral",
};
type CrmSummary = { total: number; conversion_rate: number; by_status: Record<string, number> };
const STATUS_OPTIONS = ["new", "contacted", "qualified", "meeting_booked", "proposal_sent", "negotiation", "won", "lost"] as const;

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
  const [savingTest, setSavingTest] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Lead | null>(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<{ total: number; current_page: number; last_page: number } | null>(null);
  const [summary, setSummary] = useState<CrmSummary | null>(null);
  const [listError, setListError] = useState(false);
  const leadRequest = useRef<AbortController | null>(null);
  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3500); };

  const fetchSummary = useCallback(async (signal?: AbortSignal) => {
    if (!token) return;
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/stats`, { headers: { Authorization: `Bearer ${token}` }, signal });
      if (!res.ok) throw new Error("Lead stats unavailable");
      const data = await res.json();
      if (typeof data.total !== "number" || typeof data.conversion_rate !== "number" || !data.by_status) throw new Error("Invalid lead stats");
      if (!signal?.aborted) setSummary(data);
    } catch { if (!signal?.aborted) setSummary(null); }
  }, [BACKEND, token]);

  const fetchLeads = useCallback(async () => {
    if (!token) return;
    leadRequest.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    leadRequest.current = controller;
    setLoading(true);
    setListError(false);
    try {
      const params = new URLSearchParams({ limit: "50", page: String(page) });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);
      const res = await fetch(`${BACKEND}/api/dashboard/leads?${params}`, {
        headers: { Authorization: `Bearer ${token}` }, signal,
      });
      if (!res.ok) throw new Error("Unable to load CRM records");
      const data = await res.json();
      if (!Array.isArray(data?.data) || ![data.total, data.current_page, data.last_page].every(Number.isInteger)) throw new Error("Invalid lead list");
      if (!signal.aborted && data.current_page > data.last_page) { setPage(data.last_page); return; }
      if (!signal.aborted) {
        setLeads(data.data);
        setPagination({ current_page: data.current_page, last_page: data.last_page, total: data.total });
      }
    } catch {
      if (!signal.aborted) { setListError(true); setPagination(null); }
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [token, statusFilter, search, page, BACKEND]);

  useEffect(() => {
    const timeout = setTimeout(() => { void fetchLeads(); }, 350);
    return () => { clearTimeout(timeout); leadRequest.current?.abort(); };
  }, [fetchLeads]);
  useEffect(() => {
    const controller = new AbortController();
    const start = window.setTimeout(() => { void fetchSummary(controller.signal); }, 0);
    return () => { window.clearTimeout(start); controller.abort(); };
  }, [fetchSummary]);

  const handleStatusChange = async (lead: Lead, newStatus: string) => {
    // Only move the UI once the server has actually accepted it. This used to
    // update local state unconditionally, so an expired token (401) showed the
    // new status while the database kept the old one — and the operator had no
    // way to tell.
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error(String(res.status));

      const saved: Lead = await res.json();
      const updated = { ...lead, ...saved };
      setLeads(prev => prev.map(l => l.id === lead.id ? updated : l));
      if (selected?.id === lead.id) setSelected(updated);
      void fetchSummary();
      if (statusFilter !== "all") void fetchLeads();
    } catch {
      showToast("Couldn't update status — please try again", false);
    }
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSavingNotes(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${selected.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      // Never show "saved" for something that was not saved.
      if (!res.ok) {
        showToast("Couldn't save notes — please try again", false);
        return;
      }

      const updated = { ...selected, notes };
      setLeads(prev => prev.map(l => l.id === selected.id ? updated : l));
      setSelected(updated);
      setNotesSaved(true);
      setTimeout(() => setNotesSaved(false), 2500);
    } catch {
      showToast("Couldn't save notes — please try again", false);
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = (lead: Lead) => { setConfirmDelete(lead); };

  const confirmDeleteLead = async () => {
    if (!confirmDelete) return;
    const lead = confirmDelete;
    setConfirmDelete(null);
    setDeletingId(lead.id);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      // A lead that is still in the database must not vanish from the list.
      if (!res.ok) {
        showToast(`Couldn't delete ${lead.name} — please try again`, false);
        return;
      }

      void fetchSummary();
      setLeads(prev => prev.filter(l => l.id !== lead.id));
      if (selected?.id === lead.id) setSelected(null);
      showToast(`${lead.name} deleted`);
    } catch {
      showToast(`Couldn't delete ${lead.name} — please try again`, false);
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

  const setTestRecord = async (lead: Lead, isTest: boolean) => {
    setSavingTest(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/leads/${lead.id}`, {
        method: "PUT", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ is_test: isTest }),
      });
      if (!res.ok) throw new Error("Save failed");
      const updated: Lead = await res.json();
      setLeads(previous => previous.map(item => item.id === updated.id ? updated : item));
      setSelected(previous => previous?.id === updated.id ? updated : previous);
      void fetchSummary();
      showToast(isTest ? "Test record excluded from automations and reports" : "Record restored as a prospect");
    } catch {
      showToast("Couldn't update test status — please retry", false);
    } finally {
      setSavingTest(false);
    }
  };

  const stats = {
    total: summary?.total ?? "—",
    new: summary?.by_status.new ?? "—",
    qualified: summary?.by_status.qualified ?? "—",
    converted: summary?.by_status.won ?? "—",
    convRate: summary ? `${summary.conversion_rate}%` : "—",
  };

  return (
    <div className="dash-page">
      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed",bottom:"1.5rem",right:"1.5rem",zIndex:9000,padding:"0.75rem 1.25rem",borderRadius:10,fontSize:"0.82rem",fontWeight:600,backdropFilter:"blur(8px)",border:`1px solid ${toast.ok?"rgba(37,99,235,0.4)":"rgba(124,58,237,0.4)"}`,background:toast.ok?"rgba(37,99,235,0.15)":"rgba(124,58,237,0.15)",color:toast.ok?"#2563EB":"#7C3AED",animation:"lcFadeUp .2s ease" }}>
          {toast.msg}
        </div>
      )}

      {/* Confirm delete dialog */}
      {confirmDelete && (
        <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,0.7)",zIndex:2000,display:"flex",alignItems:"center",justifyContent:"center",padding:"1rem" }} onClick={() => setConfirmDelete(null)}>
          <div style={{ background:"var(--color-bg-card)",border:"1px solid rgba(124,58,237,0.3)",borderRadius:"var(--radius-xl)",padding:"2rem",maxWidth:420,width:"100%",textAlign:"center",display:"flex",flexDirection:"column",gap:"1rem" }} onClick={e => e.stopPropagation()}>
            <div style={{ width:48,height:48,borderRadius:"50%",background:"rgba(124,58,237,0.1)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/></svg>
            </div>
            <div>
              <div style={{ fontWeight:700,fontSize:"1rem",marginBottom:"0.4rem" }}>Delete this lead?</div>
              <div style={{ fontSize:"0.82rem",color:"var(--color-text-muted)",lineHeight:1.5 }}>
                <strong style={{ color:"var(--color-text-primary)" }}>{confirmDelete.name}</strong> ({confirmDelete.email}) will be permanently removed. This cannot be undone.
              </div>
            </div>
            <div style={{ display:"flex",gap:"0.6rem",justifyContent:"center" }}>
              <button className="btn btn-outline" style={{ fontSize:"0.85rem" }} onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button style={{ padding:"0.5rem 1.25rem",borderRadius:"var(--radius-md)",border:"none",background:"#7C3AED",color:"#fff",fontWeight:700,fontSize:"0.85rem",cursor:"pointer" }} onClick={confirmDeleteLead}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <div className="lcrm-header">
        <div>
          <h1 className="page-title">Leads &amp; CRM</h1>
          <p className="page-subtitle">{summary ? `${stats.total} prospects · ${stats.convRate} overall conversion rate` : "Overall lead totals unavailable"}</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <span className="page-subtitle" title="Import will return once a validated review step is available.">CSV import unavailable</span>
          <button className="btn btn-outline" onClick={handleExportCsv} style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 14 12 9 7 14"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            Export CSV
          </button>
        </div>
      </div>

      <MetaPilotPanel backend={BACKEND} token={token} />

      {/* Stat Cards */}
      <div className="lcrm-stats">
        {[
          { label: "Total Leads", value: stats.total, color: "var(--color-text-primary)", bg: "var(--color-bg)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
          { label: "New Leads", value: stats.new, color: "#2563EB", bg: "rgba(37,99,235,0.1)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg> },
          { label: "Qualified", value: stats.qualified, color: "#FFB800", bg: "rgba(255,184,0,0.1)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> },
          { label: "Converted", value: stats.converted, color: "#4338CA", bg: "rgba(67,56,202,0.1)",
            icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
        ].map(s => (
          <div key={s.label} className="lcrm-stat-card card">
            <div className="lcrm-stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div>
              <div className="lcrm-stat-val" style={{ color: s.color }}>{s.value}</div>
              <div className="lcrm-stat-lbl">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="lcrm-controls">
        <div className="lcrm-filters">
          {(["all", ...STATUS_OPTIONS] as string[]).map(s => (
            <button
              key={s}
              className={`filter-btn ${statusFilter === s ? "active" : ""}`}
              onClick={() => { setPage(1); setStatusFilter(s); }}
              style={statusFilter === s && s !== "all"
                ? { background: STATUS_COLORS[s], color: s === "lost" ? "#fff" : "#000", borderColor: STATUS_COLORS[s] }
                : {}}
            >
              {s === "all" ? "All Leads" : statusLabel(s)}
              {s !== "all" && <span className="filter-count">{summary?.by_status[s] ?? "—"}</span>}
            </button>
          ))}
        </div>
        <div className="dash-search">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Search name, email, company..." value={search} onChange={e => { setPage(1); setSearch(e.target.value); }} />
          {search && <button className="search-clear" onClick={() => { setPage(1); setSearch(""); }}>x</button>}
        </div>
      </div>

      <div className="leads-layout">
        {/* Table */}
        <div className="lcrm-table-wrap" style={{ flex: 1, minWidth: 0 }}>
          <table className="lcrm-table">
            <thead>
              <tr>
                <th>Lead</th>
                <th>Service Interest</th>
                <th>Budget</th>
                <th>Source</th>
                <th>Score</th>
                <th>Status</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 8 }).map((_, j) => <td key={j}><div className="tbl-skel" /></td>)}</tr>
                ))
              ) : listError ? (
                <tr><td colSpan={8}><div role="status">CRM records unavailable. <button type="button" onClick={() => { void fetchLeads(); void fetchSummary(); }}>Retry</button></div></td></tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <div className="leads-empty">
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{ opacity: 0.25 }}>
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                        <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                      </svg>
                      <p style={{ fontWeight: 600, fontSize: "0.95rem", marginTop: "0.5rem" }}>No leads found</p>
                      <p style={{ color: "var(--color-text-muted)", fontSize: "0.82rem", marginTop: "0.25rem" }}>
                        {search || statusFilter !== "all" ? "Try different search or filter." : "Submit a contact form to see leads here."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                leads.map(lead => (
                  <tr
                    key={lead.id}
                    className={`lead-row${selected?.id === lead.id ? " row-selected" : ""}`}
                    onClick={() => openLead(lead)}
                  >
                    <td>
                      <div className="lead-name">{lead.name}</div>
                      {lead.is_test && <span className="src-badge">Test record</span>}
                      <div className="lead-email">{lead.email}</div>
                      {lead.company && <div className="lead-company">{lead.company}</div>}
                    </td>
                    <td className="muted-cell">{lead.service_interest || "General"}</td>
                    <td className="muted-cell">{lead.budget_range || "Not specified"}</td>
                    <td><span className="src-badge" title={lead.channel ? `Channel: ${lead.channel.replace(/_/g, " ")}` : undefined}>{SOURCE_LABELS[lead.source_type] || lead.source_type}</span></td>
                    <td onClick={e => e.stopPropagation()}>
                      <span className="score-chip" style={{ color: PRIORITY_COLOR[lead.priority ?? "normal"] }}>
                        {lead.score ?? 0}
                      </span>
                    </td>
                    <td>
                      <span className="status-pill" style={{ color: STATUS_COLORS[lead.status], background: STATUS_BG[lead.status] }}>
                        <span className="status-dot-xs" style={{ background: STATUS_COLORS[lead.status] }} />
                        {statusLabel(lead.status)}
                      </span>
                    </td>
                    <td className="muted-cell" style={{ whiteSpace: "nowrap" }}>
                      {new Date(lead.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                    </td>
                    <td onClick={e => e.stopPropagation()} style={{ display: "flex", gap: "0.3rem", alignItems: "center" }}>
                      <Link href={`/dashboard/leads/${lead.id}`} className="view-btn" title="View full detail" onClick={e => e.stopPropagation()}>
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                      </Link>
                      <button className="del-btn" onClick={() => handleDelete(lead)} disabled={deletingId === lead.id} title="Delete lead">
                        {deletingId === lead.id
                          ? <div className="mini-spin" />
                          : <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {pagination && !loading && !listError && (
            <nav aria-label="CRM page navigation" style={{ display: "flex", gap: "1rem", alignItems: "center", padding: "1rem" }}>
              <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(p => Math.max(1, p - 1))}>Previous</button>
              <span>Page {pagination.current_page} of {pagination.last_page} · {pagination.total} matching records</span>
              <button type="button" className="btn btn-outline" disabled={page >= pagination.last_page} onClick={() => setPage(p => p + 1)}>Next</button>
            </nav>
          )}
        </div>

        {/* Detail Panel */}
        {selected && (
          <div className="lead-panel card">
            <div className="panel-header">
              <div>
                <div className="panel-name">{selected.name}</div>
                <span className="src-badge">{SOURCE_LABELS[selected.source_type] || selected.source_type}</span>
              </div>
              <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                <Link href={`/dashboard/leads/${selected.id}`} className="panel-view-btn" title="Open full CRM view">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                  Full CRM
                </Link>
                <button className="panel-close" onClick={() => setSelected(null)} title="Close">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                </button>
              </div>
            </div>

            <div className="panel-body">
              <div className="panel-actions">
                <a href={`mailto:${selected.email}`} className="qact-btn email">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
                  Email
                </a>
                {selected.phone && (
                  <>
                    <a href={`tel:${selected.phone}`} className="qact-btn phone">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.35 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.6a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
                      Call
                    </a>
                    <a href={`https://wa.me/${selected.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="qact-btn whatsapp">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>
                      WhatsApp
                    </a>
                  </>
                )}
              </div>

              <div className="info-rows">
                {[
                  { label: "Email", value: selected.email },
                  { label: "Phone", value: selected.phone || "Not provided" },
                  { label: "Company", value: selected.company || "Not provided" },
                  { label: "Service", value: selected.service_interest || "General" },
                  { label: "Budget", value: selected.budget_range || "Not specified" },
                  { label: "Website", value: selected.website || "Not provided" },
                  { label: "Goal", value: selected.goal || "Not specified" },
                  { label: "Channel", value: (selected.channel || "unknown").replace(/_/g, " ") + (selected.utm_campaign ? ` · ${selected.utm_campaign}` : "") },
                  { label: "First landing", value: selected.first_landing_page || "Unknown" },
                  { label: "Joined", value: new Date(selected.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) },
                ].map(({ label, value }) => (
                  <div key={label} className="info-row">
                    <span className="info-lbl">{label}</span>
                    <span className="info-val" title={value}>{value}</span>
                  </div>
                ))}
              </div>

              {selected.message && (
                <div className="panel-section">
                  <div className="panel-section__title">Message</div>
                  <p className="panel-message">{selected.message}</p>
                </div>
              )}

              <div className="panel-section">
                <div className="panel-section__title">Pipeline Status</div>
                <div className="status-options">
                  {STATUS_OPTIONS.map(s => (
                    <button
                      key={s}
                      className={`status-opt${selected.status === s ? " active" : ""}`}
                      style={selected.status === s ? { background: STATUS_BG[s], borderColor: STATUS_COLORS[s], color: STATUS_COLORS[s] } : {}}
                      onClick={() => handleStatusChange(selected, s)}
                    >
                      {statusLabel(s)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="panel-section">
                <div className="panel-section__title">Internal Notes</div>
                <label style={{ fontSize: "0.8rem" }}>
                  <input type="checkbox" checked={!!selected.is_test} disabled={savingTest}
                    onChange={event => setTestRecord(selected, event.target.checked)} />
                  {" "}Test record — exclude from automations and reports
                </label>
                <textarea
                  className="notes-area"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Add notes, next steps, meeting details..."
                  rows={4}
                />
                <button
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: "0.5rem", fontSize: "0.8rem", padding: "0.5rem" }}
                  onClick={handleSaveNotes}
                  disabled={savingNotes}
                >
                  {savingNotes ? "Saving..." : notesSaved ? "Saved!" : "Save Notes"}
                </button>
              </div>

              <button className="delete-lead-btn" onClick={() => handleDelete(selected)} disabled={deletingId === selected.id}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                {deletingId === selected.id ? "Deleting..." : "Delete Lead"}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .lcrm-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.75rem;gap:1rem;flex-wrap:wrap}
        .page-title{font-size:1.5rem;font-weight:700}
        .page-subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .lcrm-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem}
        .lcrm-stat-card{padding:1.125rem 1.25rem;display:flex;align-items:center;gap:0.875rem;transition:border-color 0.2s,transform 0.2s}
        .lcrm-stat-card:hover{border-color:var(--color-border-glow);transform:translateY(-1px)}
        .lcrm-stat-icon{width:36px;height:36px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .lcrm-stat-val{font-family:var(--font-display);font-size:1.75rem;font-weight:800;line-height:1}
        .lcrm-stat-lbl{font-size:0.7rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-top:0.15rem}
        .lcrm-controls{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.25rem;flex-wrap:wrap}
        .lcrm-filters{display:flex;gap:0.4rem;flex-wrap:wrap}
        .filter-btn{display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.875rem;border-radius:100px;border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:0.78rem;font-weight:500;transition:all 0.2s}
        .filter-btn.active{background:var(--color-mint);color:#000;border-color:var(--color-mint);font-weight:700}
        .filter-count{background:rgba(15, 23, 42, 0.15);border-radius:100px;padding:0 6px;font-size:0.68rem;min-width:18px;text-align:center;font-weight:700}
        .dash-search{display:flex;align-items:center;gap:0.5rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.5rem 0.875rem;transition:border-color 0.2s}
        .dash-search:focus-within{border-color:var(--color-mint)}
        .dash-search svg{color:var(--color-text-muted);flex-shrink:0}
        .dash-search input{background:transparent;border:none;outline:none;color:var(--color-text-primary);font-size:0.8rem;width:220px}
        .search-clear{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);font-size:0.72rem;padding:0}
        .leads-layout{display:flex;gap:1.5rem;align-items:flex-start}
        .lcrm-table-wrap{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow-x:auto}
        .lcrm-table{width:100%;border-collapse:collapse;font-size:0.875rem}
        .lcrm-table th{padding:0.875rem 1rem;text-align:left;font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap}
        .lcrm-table td{padding:0.75rem 1rem;border-bottom:1px solid var(--color-border);vertical-align:middle}
        .lcrm-table tr:last-child td{border-bottom:none}
        .lead-row{cursor:pointer;transition:background 0.15s}
        .lead-row:hover td{background:rgba(15, 23, 42, 0.02)}
        .row-selected td{background:rgba(37,99,235,0.04)!important}
        .lead-name{font-weight:600;color:var(--color-text-primary);font-size:0.875rem}
        .lead-email{font-size:0.75rem;color:var(--color-text-muted);margin-top:0.1rem}
        .lead-company{font-size:0.7rem;color:var(--color-text-muted);margin-top:0.05rem;opacity:0.7}
        .muted-cell{color:var(--color-text-muted);font-size:0.8rem}
        .src-badge{font-size:0.68rem;background:rgba(67,56,202,0.08);border:1px solid rgba(67,56,202,0.2);padding:0.15rem 0.5rem;border-radius:100px;color:#9B6FFF;white-space:nowrap}
        .status-pill{display:inline-flex;align-items:center;gap:0.3rem;font-size:0.7rem;font-weight:700;padding:0.2rem 0.55rem;border-radius:100px;text-transform:capitalize;white-space:nowrap}
        .status-dot-xs{width:5px;height:5px;border-radius:50%;flex-shrink:0}
        .tbl-skel{height:13px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s infinite}
        .score-chip{font-family:var(--font-mono);font-size:0.78rem;font-weight:800}
        .view-btn{width:26px;height:26px;border-radius:4px;border:1px solid var(--color-border);background:transparent;cursor:pointer;color:var(--color-text-muted);display:flex;align-items:center;justify-content:center;transition:all 0.15s;text-decoration:none}
        .view-btn:hover{border-color:var(--color-mint);color:var(--color-mint);background:rgba(37,99,235,0.08)}
        .del-btn{width:26px;height:26px;border-radius:4px;border:1px solid var(--color-border);background:transparent;cursor:pointer;color:var(--color-text-muted);display:flex;align-items:center;justify-content:center;transition:all 0.15s}
        .del-btn:hover{border-color:#7C3AED;color:#7C3AED;background:rgba(124,58,237,0.08)}
        .del-btn:disabled{opacity:0.4;cursor:not-allowed}
        .mini-spin{width:10px;height:10px;border:2px solid rgba(15, 23, 42, 0.2);border-top-color:currentColor;border-radius:50%;animation:spin 0.6s linear infinite}
        .leads-empty{display:flex;flex-direction:column;align-items:center;gap:0.25rem;padding:4rem 2rem;color:var(--color-text-secondary);text-align:center}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes lcFadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        .lead-panel{width:310px;min-width:310px;padding:0;position:sticky;top:80px;max-height:calc(100vh - 120px);overflow:hidden;display:flex;flex-direction:column}
        .panel-header{display:flex;justify-content:space-between;align-items:flex-start;padding:1.25rem 1.25rem 1rem;border-bottom:1px solid var(--color-border)}
        .panel-name{font-weight:700;font-size:1rem;margin-bottom:0.4rem;color:var(--color-text-primary)}
        .panel-close{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);padding:0.2rem;display:flex;align-items:center;border-radius:var(--radius-sm);transition:color 0.15s}
        .panel-close:hover{color:var(--color-text-primary)}
        .panel-view-btn{display:inline-flex;align-items:center;gap:0.3rem;font-size:0.68rem;font-weight:700;color:var(--color-mint);text-decoration:none;padding:0.2rem 0.5rem;border-radius:var(--radius-sm);border:1px solid rgba(37,99,235,0.25);transition:all 0.15s}
        .panel-view-btn:hover{background:rgba(37,99,235,0.08)}
        .panel-body{flex:1;overflow-y:auto;padding:1.25rem;display:flex;flex-direction:column;gap:1rem}
        .panel-body::-webkit-scrollbar{width:3px}
        .panel-body::-webkit-scrollbar-thumb{background:var(--color-border);border-radius:2px}
        .panel-actions{display:flex;gap:0.5rem;flex-wrap:wrap}
        .qact-btn{display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.75rem;border-radius:var(--radius-md);border:1px solid var(--color-border);background:var(--color-bg);color:var(--color-text-secondary);font-size:0.75rem;font-weight:600;text-decoration:none;cursor:pointer;transition:all 0.2s}
        .qact-btn.email:hover{border-color:#2563EB;color:#2563EB;background:rgba(37,99,235,0.05)}
        .qact-btn.phone:hover{border-color:#4338CA;color:#4338CA;background:rgba(67,56,202,0.05)}
        .qact-btn.whatsapp:hover{border-color:#25D366;color:#25D366;background:rgba(37,211,102,0.05)}
        .info-rows{display:flex;flex-direction:column}
        .info-row{display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0;border-bottom:1px solid var(--color-border)}
        .info-row:last-child{border-bottom:none}
        .info-lbl{font-size:0.72rem;color:var(--color-text-muted);flex-shrink:0}
        .info-val{font-size:0.78rem;color:var(--color-text-primary);font-weight:500;text-align:right;max-width:65%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .panel-section{display:flex;flex-direction:column;gap:0.5rem}
        .panel-section__title{font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--color-text-muted)}
        .panel-message{font-size:0.8rem;color:var(--color-text-secondary);line-height:1.6;background:var(--color-bg);padding:0.75rem;border-radius:var(--radius-md);border:1px solid var(--color-border);margin:0}
        .status-options{display:grid;grid-template-columns:1fr 1fr;gap:0.35rem}
        .status-opt{padding:0.4rem 0.5rem;border-radius:var(--radius-sm);border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:0.75rem;font-weight:600;text-transform:capitalize;transition:all 0.2s;text-align:center}
        .status-opt:hover{border-color:var(--color-border-glow)}
        .status-opt.active{font-weight:700}
        .notes-area{width:100%;padding:0.6rem 0.75rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;resize:vertical;outline:none;font-family:inherit;line-height:1.5;box-sizing:border-box;transition:border-color 0.2s}
        .notes-area:focus{border-color:var(--color-mint)}
        .delete-lead-btn{width:100%;padding:0.6rem;border-radius:var(--radius-md);border:1px solid rgba(124,58,237,0.25);background:transparent;color:#7C3AED;cursor:pointer;font-size:0.8rem;font-weight:600;transition:all 0.2s;display:flex;align-items:center;justify-content:center;gap:0.4rem}
        .delete-lead-btn:hover{background:rgba(124,58,237,0.08);border-color:#7C3AED}
        .delete-lead-btn:disabled{opacity:0.4;cursor:not-allowed}
        @media(max-width:1200px){.lead-panel{width:280px;min-width:280px}}
        @media(max-width:1000px){.lead-panel{display:none}}
        @media(max-width:700px){.lcrm-stats{grid-template-columns:1fr 1fr}.leads-layout{flex-direction:column}}
        @media(max-width:480px){.lcrm-stats{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}


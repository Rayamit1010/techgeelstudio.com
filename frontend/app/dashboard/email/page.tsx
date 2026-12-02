"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types ───────────────────────────────────────────────────────────────────

type CampaignStatus = "draft" | "scheduled" | "queued" | "sending" | "sent" | "cancelled";
type Segment = "all" | "chatbot" | "contact_form" | "newsletter" | "qualified" | "converted";

interface Campaign {
  id: number;
  name: string;
  subject: string;
  html_body: string;
  text_body: string | null;
  status: CampaignStatus;
  segment: Segment;
  sent_count: number;
  open_count: number;
  click_count: number;
  scheduled_at: string | null;
  sent_at: string | null;
  created_at: string;
}

interface EmailStats {
  total_campaigns: number;
  sent_campaigns: number;
  draft_campaigns: number;
  total_sent: number;
  total_leads: number;
}

interface CampaignReport {
  sent: number;
  opens_total: number;
  opens_unique: number;
  clicks_total: number;
  clicks_unique: number;
  open_rate: number;
  click_rate: number;
  links: { url: string; clicks: number; unique_clicks: number }[];
}

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_COLOR: Record<CampaignStatus, string> = {
  draft: "#666688", scheduled: "#4338CA", queued: "#FFB800",
  sending: "#2563EB", sent: "#2563EB", cancelled: "#7C3AED",
};
const STATUS_BG: Record<CampaignStatus, string> = {
  draft: "rgba(102,102,136,0.1)", scheduled: "rgba(67,56,202,0.12)",
  queued: "rgba(255,184,0,0.12)", sending: "rgba(37,99,235,0.12)",
  sent: "rgba(37,99,235,0.08)", cancelled: "rgba(124,58,237,0.12)",
};
const SEGMENT_LABELS: Record<Segment, string> = {
  all: "All Leads", chatbot: "Chatbot Leads", contact_form: "Contact Form",
  newsletter: "Newsletter Subscribers",
  qualified: "Qualified Leads", converted: "Won Clients",
};
const SEGMENTS: Segment[] = ["all", "chatbot", "contact_form", "newsletter", "qualified", "converted"];

function fmtDate(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function fmtDatetime(iso: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

// ─── Campaign Form Modal ──────────────────────────────────────────────────────

function CampaignModal({
  initial, onSave, onClose,
}: {
  initial?: Partial<Campaign>;
  onSave: (data: Partial<Campaign>) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [subject, setSubject] = useState(initial?.subject ?? "");
  const [segment, setSegment] = useState<Segment>(initial?.segment ?? "all");
  const [body, setBody] = useState(initial?.html_body ?? "");
  const [scheduledAt, setScheduledAt] = useState(
    initial?.scheduled_at ? initial.scheduled_at.slice(0, 16) : ""
  );
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"compose" | "preview">("compose");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !subject.trim() || !body.trim()) return;
    setSaving(true);
    await onSave({ name, subject, html_body: body, segment, scheduled_at: scheduledAt || null });
    setSaving(false);
  };

  return (
    <div className="em-overlay" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="em-modal card">
        <div className="em-modal-head">
          <h2 className="em-modal-title">{initial?.id ? "Edit Campaign" : "New Email Campaign"}</h2>
          <button className="em-close-btn" onClick={onClose}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="em-modal-body">
          <div className="em-field">
            <label className="em-label">Campaign Name</label>
            <input className="em-input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. May Newsletter" required />
          </div>
          <div className="em-field">
            <label className="em-label">Email Subject</label>
            <input className="em-input" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Subject line" required />
          </div>
          <div className="em-row">
            <div className="em-field">
              <label className="em-label">Audience Segment</label>
              <select className="em-select" value={segment} onChange={e => setSegment(e.target.value as Segment)}>
                {SEGMENTS.map(s => <option key={s} value={s}>{SEGMENT_LABELS[s]}</option>)}
              </select>
            </div>
            <div className="em-field">
              <label className="em-label">Schedule (optional)</label>
              <input className="em-input" type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} />
            </div>
          </div>

          <div className="em-field">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <label className="em-label" style={{ marginBottom: 0 }}>Email Body (HTML)</label>
              <div className="em-tab-toggle">
                <button type="button" className={`em-tab${tab === "compose" ? " active" : ""}`} onClick={() => setTab("compose")}>Compose</button>
                <button type="button" className={`em-tab${tab === "preview" ? " active" : ""}`} onClick={() => setTab("preview")}>Preview</button>
              </div>
            </div>
            {tab === "compose" ? (
              <textarea
                className="em-textarea"
                value={body}
                onChange={e => setBody(e.target.value)}
                placeholder="<html>...</html> or plain HTML body"
                rows={10}
                required
              />
            ) : (
              <div className="em-preview-frame" dangerouslySetInnerHTML={{ __html: body }} />
            )}
          </div>

          <div className="em-modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : initial?.id ? "Update Campaign" : "Create Campaign"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Campaign Detail Panel ────────────────────────────────────────────────────

function CampaignPanel({
  campaign, onClose, onDispatch, onEdit, onDelete, backend, token,
}: {
  campaign: Campaign;
  onClose: () => void;
  onDispatch: () => void;
  onEdit: () => void;
  onDelete: () => void;
  backend: string;
  token: string | null;
}) {
  const canDispatch = ["draft", "scheduled"].includes(campaign.status);
  const [report, setReport] = useState<CampaignReport | null>(null);

  // A report only exists once the campaign has actually sent. Derive that rather
  // than clearing state inside the effect: a synchronous setState in an effect
  // body triggers cascading renders (react-hooks/set-state-in-effect).
  const hasReport = !!token && campaign.sent_count > 0;

  useEffect(() => {
    if (!hasReport) return;
    let cancelled = false;
    fetch(`${backend}/api/dashboard/email/${campaign.id}/report`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => (r.ok ? r.json() : null))
      .then(d => { if (!cancelled) setReport(d); })
      .catch(() => { if (!cancelled) setReport(null); });
    // Ignore an in-flight response if the user switches campaigns first.
    return () => { cancelled = true; };
  }, [campaign.id, campaign.sent_count, backend, token, hasReport]);

  return (
    <div className="em-detail card">
      <div className="em-detail-head">
        <div>
          <div className="em-detail-name">{campaign.name}</div>
          <span className="em-status-pill" style={{ color: STATUS_COLOR[campaign.status], background: STATUS_BG[campaign.status] }}>
            {campaign.status}
          </span>
        </div>
        <button className="em-close-btn" onClick={onClose}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div className="em-detail-body">
        <div className="em-detail-rows">
          {[
            { label: "Subject", value: campaign.subject },
            { label: "Segment", value: SEGMENT_LABELS[campaign.segment] },
            { label: "Created", value: fmtDate(campaign.created_at) },
            { label: "Scheduled", value: fmtDatetime(campaign.scheduled_at) },
            { label: "Sent At", value: fmtDatetime(campaign.sent_at) },
          ].map(r => (
            <div key={r.label} className="em-detail-row">
              <span className="em-detail-lbl">{r.label}</span>
              <span className="em-detail-val">{r.value}</span>
            </div>
          ))}
        </div>

        {/* Metrics */}
        <div className="em-metrics">
          {[
            { label: "Emails Sent", value: campaign.sent_count, color: "#2563EB" },
            { label: "Opens", value: campaign.open_count, color: "#4338CA" },
            { label: "Clicks", value: campaign.click_count, color: "#7C3AED" },
          ].map(m => (
            <div key={m.label} className="em-metric-box">
              <div className="em-metric-val" style={{ color: m.color }}>{m.value}</div>
              <div className="em-metric-lbl">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Engagement report (once sent) */}
        {hasReport && report && (
          <div className="em-detail-section">
            <div className="em-detail-section-title">Engagement</div>
            <div className="em-metrics">
              <div className="em-metric-box"><div className="em-metric-val" style={{ color: "#4338CA" }}>{report.opens_unique}</div><div className="em-metric-lbl">Unique Opens</div></div>
              <div className="em-metric-box"><div className="em-metric-val" style={{ color: "#4338CA" }}>{report.open_rate}%</div><div className="em-metric-lbl">Open Rate</div></div>
              <div className="em-metric-box"><div className="em-metric-val" style={{ color: "#7C3AED" }}>{report.clicks_unique}</div><div className="em-metric-lbl">Unique Clicks</div></div>
              <div className="em-metric-box"><div className="em-metric-val" style={{ color: "#7C3AED" }}>{report.click_rate}%</div><div className="em-metric-lbl">Click Rate</div></div>
            </div>
            {report.links.length > 0 && (
              <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                {report.links.map((l, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", fontSize: "0.78rem", padding: "0.45rem 0.65rem", background: "rgba(15, 23, 42, 0.03)", borderRadius: 6 }}>
                    <span style={{ color: "var(--color-text-secondary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.url}</span>
                    <span style={{ color: "var(--color-text-muted)", whiteSpace: "nowrap" }}>{l.clicks} clicks · {l.unique_clicks} uniq</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Body preview */}
        <div className="em-detail-section">
          <div className="em-detail-section-title">Email Body</div>
          <div className="em-body-preview" dangerouslySetInnerHTML={{ __html: campaign.html_body }} />
        </div>

        {/* Actions */}
        <div className="em-detail-actions">
          {canDispatch && (
            <button className="btn btn-primary" style={{ fontSize: "0.8rem", padding: "0.5rem 1rem" }} onClick={onDispatch}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
              Send Campaign
            </button>
          )}
          {["draft", "scheduled"].includes(campaign.status) && (
            <button className="btn btn-outline" style={{ fontSize: "0.8rem", padding: "0.5rem 1rem" }} onClick={onEdit}>
              Edit
            </button>
          )}
          <button className="em-del-btn" onClick={onDelete}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function EmailCampaignsPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [stats, setStats] = useState<EmailStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Campaign | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [campaignQuery, setCampaignQuery] = useState("");
  const [campaignStatus, setCampaignStatus] = useState<CampaignStatus | "all">("all");

  const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [camRes, stRes] = await Promise.allSettled([
        fetch(`${BACKEND}/api/dashboard/email`, { headers: authHeaders }).then(r => r.json()),
        fetch(`${BACKEND}/api/dashboard/email/stats`, { headers: authHeaders }).then(r => r.json()),
      ]);
      if (camRes.status === "fulfilled") {
        const d = camRes.value;
        setCampaigns(d?.data ?? d ?? []);
      }
      if (stRes.status === "fulfilled") setStats(stRes.value);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, BACKEND]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filteredCampaigns = campaigns.filter(campaign => {
    const query = campaignQuery.trim().toLowerCase();
    const matchesQuery = !query || [campaign.name, campaign.subject, SEGMENT_LABELS[campaign.segment]]
      .some(value => value.toLowerCase().includes(query));
    const matchesStatus = campaignStatus === "all" || campaign.status === campaignStatus;
    return matchesQuery && matchesStatus;
  });

  const handleCreate = async (data: Partial<Campaign>) => {
    const res = await fetch(`${BACKEND}/api/dashboard/email`, {
      method: "POST", headers: authHeaders, body: JSON.stringify(data),
    });
    if (!res.ok) { showToast("Failed to create campaign", false); return; }
    setShowModal(false);
    showToast("Campaign created!");
    fetchAll();
  };

  const handleUpdate = async (data: Partial<Campaign>) => {
    if (!editing) return;
    const res = await fetch(`${BACKEND}/api/dashboard/email/${editing.id}`, {
      method: "PUT", headers: authHeaders, body: JSON.stringify(data),
    });
    if (!res.ok) { showToast("Failed to update campaign", false); return; }
    setEditing(null);
    showToast("Campaign updated!");
    fetchAll();
  };

  const handleDispatch = async (campaign: Campaign) => {
    if (!confirm(`Send "${campaign.name}" to ${SEGMENT_LABELS[campaign.segment]}? This cannot be undone.`)) return;
    const res = await fetch(`${BACKEND}/api/dashboard/email/${campaign.id}/send`, {
      method: "POST", headers: authHeaders,
    });
    const json = await res.json();
    if (!res.ok && res.status !== 202) { showToast(json.message ?? "Dispatch failed", false); return; }
    showToast(json.message ?? "Campaign queued!");
    setSelected(null);
    fetchAll();
  };

  const handleDelete = async (campaign: Campaign) => {
    if (!confirm(`Delete "${campaign.name}"? This cannot be undone.`)) return;
    const res = await fetch(`${BACKEND}/api/dashboard/email/${campaign.id}`, {
      method: "DELETE", headers: authHeaders,
    });
    if (!res.ok) {
      showToast("Couldn't delete that campaign", false);
      fetchAll();
      return;
    }
    setSelected(null);
    showToast("Campaign deleted");
    fetchAll();
  };

  return (
    <div className="dash-page em-root">
      {toast && <div className={`em-toast${toast.ok ? "" : " em-toast-err"}`}>{toast.msg}</div>}

      <div className="em-header">
        <div>
          <h1 className="page-title">Email Campaigns</h1>
          <p className="page-subtitle">Broadcast emails to segmented lead lists</p>
        </div>
        <button className="btn btn-primary" style={{ display: "flex", gap: "0.4rem", alignItems: "center", fontSize: "0.85rem" }} onClick={() => setShowModal(true)}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Campaign
        </button>
      </div>

      {/* Stats */}
      <div className="em-stats">
        {[
          { label: "Total Campaigns", value: stats?.total_campaigns ?? "—", color: "#0F172A", bg: "rgba(15,23,42,0.03)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> },
          { label: "Sent Campaigns", value: stats?.sent_campaigns ?? "—", color: "#2563EB", bg: "rgba(37,99,235,0.1)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="20 6 9 17 4 12"/></svg> },
          { label: "Total Emails Sent", value: stats?.total_sent?.toLocaleString() ?? "—", color: "#4338CA", bg: "rgba(67,56,202,0.1)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> },
          { label: "Total Leads in DB", value: stats?.total_leads?.toLocaleString() ?? "—", color: "#FFB800", bg: "rgba(255,184,0,0.1)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> },
        ].map(s => (
          <div key={s.label} className="em-stat-card card">
            <div className="em-stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div>
              <div className="em-stat-val" style={{ color: s.color }}>{s.value}</div>
              <div className="em-stat-lbl">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="em-toolbar" aria-label="Filter campaigns">
        <label className="em-search">
          <span className="em-sr-only">Search campaigns</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
          <input value={campaignQuery} onChange={e => setCampaignQuery(e.target.value)} placeholder="Search campaigns, subjects, or segments" />
        </label>
        <label className="em-filter">
          <span className="em-sr-only">Filter campaign status</span>
          <select value={campaignStatus} onChange={e => setCampaignStatus(e.target.value as CampaignStatus | "all")}>
            <option value="all">All statuses</option>
            {(["draft", "scheduled", "queued", "sending", "sent", "cancelled"] as CampaignStatus[]).map(status => (
              <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>
            ))}
          </select>
        </label>
        {(campaignQuery || campaignStatus !== "all") && (
          <>
            <span className="em-filter-count">Showing {filteredCampaigns.length} of {campaigns.length}</span>
            <button type="button" className="em-clear-filter" onClick={() => { setCampaignQuery(""); setCampaignStatus("all"); }}>Reset</button>
          </>
        )}
      </div>

      <div className="em-layout">
        {/* Campaign List */}
        <div className="em-table-wrap card">
          <table className="em-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Segment</th>
                <th>Status</th>
                <th>Sent</th>
                <th>Scheduled / Sent</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>{Array.from({ length: 5 }).map((_, j) => <td key={j}><div className="em-skel" /></td>)}</tr>
                ))
              ) : filteredCampaigns.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="em-empty">
                      <span style={{ fontSize: "2rem", opacity: 0.3 }}>📧</span>
                      <p>{campaigns.length === 0 ? "No campaigns yet" : "No campaigns match these filters"}</p>
                      <p style={{ fontSize: "0.78rem", opacity: 0.5 }}>{campaigns.length === 0 ? "Create your first email campaign to get started." : "Try a broader search or reset the status filter."}</p>
                      {campaigns.length > 0 && <button type="button" className="em-clear-filter" onClick={() => { setCampaignQuery(""); setCampaignStatus("all"); }}>Reset filters</button>}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCampaigns.map(c => (
                  <tr
                    key={c.id}
                    className={`em-row${selected?.id === c.id ? " em-row-sel" : ""}`}
                    onClick={() => setSelected(prev => prev?.id === c.id ? null : c)}
                    onKeyDown={e => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelected(prev => prev?.id === c.id ? null : c);
                      }
                    }}
                    tabIndex={0}
                    aria-selected={selected?.id === c.id}
                  >
                    <td>
                      <div className="em-camp-name">{c.name}</div>
                      <div className="em-camp-subject">{c.subject}</div>
                    </td>
                    <td>
                      <span className="em-seg-badge">{SEGMENT_LABELS[c.segment]}</span>
                    </td>
                    <td>
                      <span className="em-status-pill" style={{ color: STATUS_COLOR[c.status], background: STATUS_BG[c.status] }}>
                        {c.status}
                      </span>
                    </td>
                    <td className="em-num-cell">{c.sent_count > 0 ? c.sent_count.toLocaleString() : "—"}</td>
                    <td className="em-date-cell">
                      {c.sent_at ? fmtDatetime(c.sent_at) : c.scheduled_at ? `📅 ${fmtDatetime(c.scheduled_at)}` : fmtDate(c.created_at)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Detail Panel */}
        {selected && !editing && (
          <CampaignPanel
            campaign={selected}
            backend={BACKEND}
            token={token}
            onClose={() => setSelected(null)}
            onDispatch={() => handleDispatch(selected)}
            onEdit={() => setEditing(selected)}
            onDelete={() => handleDelete(selected)}
          />
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showModal || editing) && (
        <CampaignModal
          initial={editing ?? undefined}
          onSave={editing ? handleUpdate : handleCreate}
          onClose={() => { setShowModal(false); setEditing(null); }}
        />
      )}

      <style>{`
        .em-root{position:relative;padding-bottom:2rem}
        .em-toast{position:fixed;bottom:2rem;right:2rem;background:#2563EB;color:#000;font-weight:700;font-size:0.8rem;padding:0.6rem 1.2rem;border-radius:var(--radius-md);z-index:9999;animation:fadeUp 0.2s ease}
        .em-toast-err{background:#7C3AED;color:#fff}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

        .em-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.75rem;gap:1rem;flex-wrap:wrap}
        .page-title{font-size:1.5rem;font-weight:700}
        .page-subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .em-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.5rem}
        .em-stat-card{padding:1.125rem 1.25rem;display:flex;align-items:center;gap:0.875rem;transition:border-color 0.2s,transform 0.2s}
        .em-stat-card:hover{border-color:var(--color-border-glow);transform:translateY(-1px)}
        .em-stat-icon{width:36px;height:36px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .em-stat-val{font-family:var(--font-display);font-size:1.75rem;font-weight:800;line-height:1}
        .em-stat-lbl{font-size:0.68rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-top:0.15rem}

        .em-toolbar{display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:1rem}
        .em-search{display:flex;align-items:center;gap:0.55rem;flex:1 1 280px;min-width:220px;color:var(--color-text-muted);background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:9px;padding:0.55rem 0.75rem}
        .em-search input{border:0;outline:0;background:transparent;color:var(--color-text-primary);width:100%;font-size:0.8rem}
        .em-search:focus-within{border-color:rgba(37,99,235,0.55);box-shadow:0 0 0 3px rgba(37,99,235,0.08)}
        .em-filter select{appearance:auto;border:1px solid var(--color-border);border-radius:9px;background:var(--color-bg-card);color:var(--color-text-secondary);padding:0.58rem 0.7rem;font-size:0.78rem}
        .em-filter-count{color:var(--color-text-muted);font-size:0.72rem}
        .em-clear-filter{border:0;background:transparent;color:#2563EB;cursor:pointer;font-size:0.75rem;font-weight:700;padding:0.25rem 0.35rem}
        .em-clear-filter:hover{text-decoration:underline}
        .em-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}

        .em-layout{display:flex;gap:1.5rem;align-items:flex-start}
        .em-table-wrap{flex:1;min-width:0;overflow-x:auto;padding:0}
        .em-table{width:100%;border-collapse:collapse;font-size:0.875rem}
        .em-table th{padding:0.875rem 1rem;text-align:left;font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap}
        .em-table td{padding:0.8rem 1rem;border-bottom:1px solid var(--color-border);vertical-align:middle}
        .em-table tr:last-child td{border-bottom:none}
        .em-row{cursor:pointer;transition:background 0.15s}
        .em-row:focus-visible{outline:3px solid rgba(37,99,235,0.35);outline-offset:-3px}
        .em-row:hover td{background:rgba(15, 23, 42, 0.02)}
        .em-row-sel td{background:rgba(67,56,202,0.06)!important}
        .em-camp-name{font-weight:600;color:var(--color-text-primary);font-size:0.88rem}
        .em-camp-subject{font-size:0.73rem;color:var(--color-text-muted);margin-top:0.1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:260px}
        .em-seg-badge{font-size:0.68rem;background:rgba(67,56,202,0.08);border:1px solid rgba(67,56,202,0.2);padding:0.15rem 0.5rem;border-radius:100px;color:#9B6FFF;white-space:nowrap}
        .em-status-pill{display:inline-flex;align-items:center;font-size:0.7rem;font-weight:700;padding:0.2rem 0.55rem;border-radius:100px;text-transform:capitalize;white-space:nowrap}
        .em-num-cell{font-family:var(--font-mono);font-size:0.8rem;font-weight:700;color:var(--color-text-primary)}
        .em-date-cell{font-size:0.75rem;color:var(--color-text-muted);white-space:nowrap}
        .em-skel{height:12px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s infinite}
        .em-empty{display:flex;flex-direction:column;align-items:center;gap:0.4rem;padding:3.5rem 2rem;color:var(--color-text-secondary);text-align:center}
        .em-empty p{margin:0;font-size:0.85rem}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}

        /* Detail panel */
        .em-detail{width:340px;min-width:340px;display:flex;flex-direction:column;max-height:calc(100vh-160px);position:sticky;top:80px;padding:0;overflow:hidden}
        .em-detail-head{display:flex;justify-content:space-between;align-items:flex-start;padding:1.25rem;border-bottom:1px solid var(--color-border);gap:0.75rem}
        .em-detail-name{font-weight:700;font-size:0.95rem;color:var(--color-text-primary);margin-bottom:0.4rem}
        .em-close-btn{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);padding:0.2rem;display:flex;align-items:center;border-radius:var(--radius-sm);transition:color 0.15s;flex-shrink:0}
        .em-close-btn:hover{color:var(--color-text-primary)}
        .em-detail-body{flex:1;overflow-y:auto;padding:1.25rem;display:flex;flex-direction:column;gap:1rem}
        .em-detail-body::-webkit-scrollbar{width:3px}
        .em-detail-body::-webkit-scrollbar-thumb{background:var(--color-border);border-radius:2px}
        .em-detail-rows{display:flex;flex-direction:column}
        .em-detail-row{display:flex;justify-content:space-between;align-items:center;padding:0.45rem 0;border-bottom:1px solid var(--color-border)}
        .em-detail-row:last-child{border-bottom:none}
        .em-detail-lbl{font-size:0.72rem;color:var(--color-text-muted);flex-shrink:0;width:90px}
        .em-detail-val{font-size:0.78rem;color:var(--color-text-primary);font-weight:500;text-align:right;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .em-metrics{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.75rem}
        .em-metric-box{background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.75rem;text-align:center}
        .em-metric-val{font-family:var(--font-display);font-size:1.35rem;font-weight:800;line-height:1}
        .em-metric-lbl{font-size:0.62rem;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted);margin-top:0.2rem}
        .em-detail-section{display:flex;flex-direction:column;gap:0.4rem}
        .em-detail-section-title{font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:var(--color-text-muted)}
        .em-body-preview{font-size:0.7rem;color:var(--color-text-secondary);background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.75rem;max-height:180px;overflow-y:auto;line-height:1.5}
        .em-body-preview::-webkit-scrollbar{width:3px}
        .em-detail-actions{display:flex;gap:0.5rem;flex-wrap:wrap;padding-top:0.25rem}
        .em-del-btn{display:inline-flex;align-items:center;gap:0.35rem;padding:0.5rem 0.875rem;border-radius:var(--radius-md);border:1px solid rgba(124,58,237,0.25);background:transparent;color:#7C3AED;cursor:pointer;font-size:0.78rem;font-weight:600;transition:all 0.2s}
        .em-del-btn:hover{background:rgba(124,58,237,0.08);border-color:#7C3AED}

        /* Modal */
        .em-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);backdrop-filter:blur(4px);z-index:500;display:flex;align-items:center;justify-content:center;padding:1rem}
        .em-modal{width:100%;max-width:680px;max-height:90vh;overflow-y:auto;padding:0}
        .em-modal::-webkit-scrollbar{width:4px}
        .em-modal::-webkit-scrollbar-thumb{background:var(--color-border);border-radius:2px}
        .em-modal-head{display:flex;justify-content:space-between;align-items:center;padding:1.5rem 1.75rem 1.25rem;border-bottom:1px solid var(--color-border);position:sticky;top:0;background:var(--color-bg-card);z-index:1}
        .em-modal-title{font-size:1.1rem;font-weight:700;margin:0}
        .em-modal-body{padding:1.5rem 1.75rem;display:flex;flex-direction:column;gap:1.1rem}
        .em-field{display:flex;flex-direction:column;gap:0.4rem}
        .em-label{font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-muted)}
        .em-input{padding:0.55rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.85rem;outline:none;transition:border-color 0.2s;font-family:inherit}
        .em-input:focus{border-color:var(--color-mint)}
        .em-select{padding:0.55rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.85rem;outline:none;cursor:pointer;transition:border-color 0.2s}
        .em-select:focus{border-color:var(--color-mint)}
        .em-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        .em-textarea{padding:0.65rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.8rem;resize:vertical;outline:none;font-family:var(--font-mono);line-height:1.5;transition:border-color 0.2s;box-sizing:border-box;width:100%}
        .em-textarea:focus{border-color:var(--color-mint)}
        .em-tab-toggle{display:flex;gap:0;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);overflow:hidden}
        .em-tab{padding:0.3rem 0.75rem;border:none;background:transparent;color:var(--color-text-muted);cursor:pointer;font-size:0.72rem;font-weight:600;transition:all 0.15s}
        .em-tab.active{background:var(--color-mint);color:#000}
        .em-preview-frame{background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:1rem;min-height:200px;font-size:0.8rem;color:var(--color-text-secondary);overflow:auto;max-height:320px}
        .em-modal-actions{display:flex;justify-content:flex-end;gap:0.75rem;padding-top:0.5rem;border-top:1px solid var(--color-border)}

        @media(max-width:1100px){.em-detail{width:300px;min-width:300px}}
        @media(max-width:900px){.em-detail{display:none}}
        @media(max-width:700px){.em-stats{grid-template-columns:1fr 1fr}.em-layout{flex-direction:column}.em-row{grid-template-columns:1fr}}
        @media(max-width:480px){.em-stats{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}

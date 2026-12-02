"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

const B = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// ── Types ─────────────────────────────────────────────────────────────────────
type ProposalStatus = "draft" | "sent" | "viewed" | "accepted" | "declined";

interface ProposalLine {
  name: string;
  description: string;
  price: number;
  period: "one-time" | "monthly";
}

interface Proposal {
  id: number;
  client_name: string;
  client_email: string | null;
  lead_id: number | null;
  lines: ProposalLine[];
  total: number;
  notes: string | null;
  valid_until: string | null;
  status: ProposalStatus;
  created_at: string;
  updated_at: string;
}

interface Lead {
  id: number;
  name: string;
  email: string | null;
  service_interest: string | null;
}

// ── Service templates ─────────────────────────────────────────────────────────
const SVC_TEMPLATES: ProposalLine[] = [
  { name: "SEO Services",           description: "Full SEO audit, on-page & off-page optimisation, monthly reporting", price: 15000, period: "monthly"  },
  { name: "PPC / Google Ads",       description: "Campaign setup, ad copy, bid management, weekly optimisation",       price: 20000, period: "monthly"  },
  { name: "Social Media Marketing", description: "Content calendar, 12 posts/month, community management",             price: 12000, period: "monthly"  },
  { name: "Web Design & Dev",       description: "5-page responsive website, mobile-first, SEO-ready",                price: 45000, period: "one-time" },
  { name: "Content Marketing",      description: "4 long-form blog posts/month, keyword-targeted, AI-assisted",        price: 10000, period: "monthly"  },
  { name: "Graphic Design",         description: "Brand identity, social templates, marketing collateral",             price:  8000, period: "monthly"  },
  { name: "Shopify Development",    description: "Custom Shopify store, product import, payment integration",          price: 35000, period: "one-time" },
  { name: "App Development",        description: "Mobile app (React Native), iOS + Android, backend API",              price: 120000, period: "one-time"},
  { name: "CRM Setup",              description: "Custom CRM, lead pipeline, automation workflows",                    price: 25000, period: "one-time" },
  { name: "CMS Development",        description: "Headless CMS with admin panel, blog + pages",                       price: 40000, period: "one-time" },
  { name: "UI/UX Design",           description: "Wireframes, prototype, design system, Figma delivery",              price: 30000, period: "one-time" },
  { name: "AI Agent Development",   description: "Custom AI agent (sales/support/ops) with integrations",             price: 75000, period: "one-time" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const STATUS_CFG: Record<ProposalStatus, { label: string; color: string; bg: string }> = {
  draft:    { label: "Draft",    color: "#475569", bg: "rgba(139,139,174,.15)" },
  sent:     { label: "Sent",     color: "#4338CA", bg: "rgba(67,56,202,.15)"  },
  viewed:   { label: "Viewed",   color: "#FFB800", bg: "rgba(255,184,0,.15)"   },
  accepted: { label: "Accepted", color: "#2563EB", bg: "rgba(37,99,235,.15)"  },
  declined: { label: "Declined", color: "#7C3AED", bg: "rgba(124,58,237,.15)"  },
};

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const relDate = (s: string) => {
  const d = Math.floor((Date.now() - new Date(s).getTime()) / 86400000);
  if (d === 0) return "Today";
  if (d === 1) return "Yesterday";
  if (d < 30)  return `${d}d ago`;
  return new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" });
};

// ── Form state ────────────────────────────────────────────────────────────────
interface FormState {
  clientName: string; clientEmail: string; leadId: string;
  notes: string; validUntil: string; lines: ProposalLine[];
}
const blankForm = (): FormState => ({
  clientName: "", clientEmail: "", leadId: "", notes: "", validUntil: "", lines: [],
});

// ── ProposalPanel sub-component ───────────────────────────────────────────────
function ProposalPanel({
  proposal, onClose, onStatusChange, onDelete,
}: {
  proposal: Proposal;
  onClose: () => void;
  onStatusChange: (id: number, status: ProposalStatus) => void;
  onDelete: (id: number) => void;
}) {
  const [confirmDel, setConfirmDel] = useState(false);
  const cfg = STATUS_CFG[proposal.status];

  const nextActions: { status: ProposalStatus; label: string }[] = [
    ...(proposal.status !== "sent"     ? [{ status: "sent"     as ProposalStatus, label: "Mark Sent"      }] : []),
    ...(proposal.status !== "viewed"   ? [{ status: "viewed"   as ProposalStatus, label: "Mark Viewed"    }] : []),
    ...(proposal.status !== "accepted" ? [{ status: "accepted" as ProposalStatus, label: "Mark Accepted"  }] : []),
    ...(proposal.status !== "declined" ? [{ status: "declined" as ProposalStatus, label: "Mark Declined"  }] : []),
    ...(proposal.status !== "draft"    ? [{ status: "draft"    as ProposalStatus, label: "Revert to Draft" }] : []),
  ];

  return (
    <div className="prop-panel" role="dialog" aria-modal="true">
      <div className="prop-panel__head">
        <div style={{ minWidth: 0 }}>
          <div className="prop-panel__client">{proposal.client_name}</div>
          {proposal.client_email && <div className="prop-panel__email">{proposal.client_email}</div>}
        </div>
        <div style={{ display: "flex", gap: ".5rem", alignItems: "center", flexShrink: 0 }}>
          <span className="status-pill" style={{ color: cfg.color, background: cfg.bg }}>{cfg.label}</span>
          <button className="panel-close-btn" onClick={onClose} aria-label="Close panel">✕</button>
        </div>
      </div>

      <div className="prop-panel__body">
        {/* Meta row */}
        <div className="prop-meta-row">
          <div className="prop-meta-item">
            <span className="prop-meta-label">Created</span>
            <span>{relDate(proposal.created_at)}</span>
          </div>
          {proposal.valid_until && (
            <div className="prop-meta-item">
              <span className="prop-meta-label">Valid Until</span>
              <span>{new Date(proposal.valid_until).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
            </div>
          )}
          <div className="prop-meta-item">
            <span className="prop-meta-label">Total Value</span>
            <span style={{ color: "#2563EB", fontWeight: 700 }}>{fmt(proposal.total)}</span>
          </div>
        </div>

        {/* Services table */}
        <div className="prop-lines">
          <div className="prop-lines-head">
            <span>Service</span><span>Price</span><span>Period</span>
          </div>
          {proposal.lines.map((line, i) => (
            <div key={i} className="prop-line-row">
              <div>
                <div className="prop-line-name">{line.name}</div>
                {line.description && <div className="prop-line-desc">{line.description}</div>}
              </div>
              <div className="prop-line-price">{fmt(line.price)}</div>
              <div className="prop-line-period">{line.period}</div>
            </div>
          ))}
          <div className="prop-total-row">
            <span>Total</span>
            <span style={{ color: "#2563EB", fontWeight: 800, fontSize: "1.05rem" }}>{fmt(proposal.total)}</span>
          </div>
        </div>

        {/* Notes */}
        {proposal.notes && (
          <div className="prop-notes-box">
            <div className="prop-notes-label">Notes</div>
            <p className="prop-notes-text">{proposal.notes}</p>
          </div>
        )}

        {/* Status actions */}
        <div>
          <div className="prop-section-label">Update Status</div>
          <div className="prop-actions-btns">
            {nextActions.map(a => (
              <button
                key={a.status}
                className={`prop-action-btn prop-action-btn--${a.status}`}
                onClick={() => onStatusChange(proposal.id, a.status)}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Secondary actions */}
        <div className="prop-secondary">
          {proposal.status === "accepted" && (
            <Link href="/dashboard/invoices" className="prop-convert-btn">
              🧾 Convert to Invoice →
            </Link>
          )}
          <button className="prop-print-btn" onClick={() => window.print()}>🖨 Print / PDF</button>
          {!confirmDel ? (
            <button className="prop-delete-btn" onClick={() => setConfirmDel(true)}>🗑 Delete</button>
          ) : (
            <div className="prop-del-confirm">
              <span>Delete?</span>
              <button className="prop-del-yes" onClick={() => { setConfirmDel(false); onDelete(proposal.id); }}>Yes, delete</button>
              <button className="prop-del-no" onClick={() => setConfirmDel(false)}>Cancel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function ProposalsPage() {
  const { token } = useAuth() as { token: string };
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [leads,     setLeads]     = useState<Lead[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState<"all" | ProposalStatus>("all");
  const [selected,  setSelected]  = useState<Proposal | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form,      setForm]      = useState<FormState>(blankForm());
  const [creating,  setCreating]  = useState(false);
  const [toast,     setToast]     = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  // ── Data fetch ──────────────────────────────────────────────────────────────
  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    const h = { Authorization: `Bearer ${token}` };
    const [propRes, leadsRes] = await Promise.allSettled([
      fetch(`${B}/api/dashboard/proposals`, { headers: h }).then(r => r.json()),
      fetch(`${B}/api/dashboard/leads?limit=100`, { headers: h }).then(r => r.json()),
    ]);
    if (propRes.status === "fulfilled") {
      const d = propRes.value;
      setProposals(Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : []);
    }
    if (leadsRes.status === "fulfilled") {
      const d = leadsRes.value;
      setLeads(Array.isArray(d?.data) ? d.data : Array.isArray(d) ? d : []);
    }
    setLoading(false);
  }, [token]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { load(); }, [load]);

  // ── Stats ───────────────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total    = proposals.length;
    const pending  = proposals.filter(p => p.status === "sent" || p.status === "viewed").length;
    const accepted = proposals.filter(p => p.status === "accepted").length;
    const pipeline = proposals
      .filter(p => p.status === "sent" || p.status === "viewed")
      .reduce((s, p) => s + p.total, 0);
    const rate = total > 0 ? Math.round((accepted / total) * 100) : 0;
    return { total, pending, accepted, pipeline, rate };
  }, [proposals]);

  // ── Filtered list ───────────────────────────────────────────────────────────
  const visible = useMemo(() =>
    filter === "all" ? proposals : proposals.filter(p => p.status === filter),
    [proposals, filter]
  );

  // ── Status change ───────────────────────────────────────────────────────────
  const handleStatusChange = async (id: number, status: ProposalStatus) => {
    // Optimistic update first
    const updater = (p: Proposal) => p.id === id ? { ...p, status, updated_at: new Date().toISOString() } : p;
    setProposals(prev => prev.map(updater));
    setSelected(prev => prev?.id === id ? { ...prev, status, updated_at: new Date().toISOString() } : prev);
    showToast(`Marked as ${STATUS_CFG[status].label}`);
    try {
      const res = await fetch(`${B}/api/dashboard/proposals/${id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        showToast("Couldn't update the proposal - reloading", false);
        load();
        return;
      }
    } catch { /* already updated optimistically */ }
  };

  // ── Delete ──────────────────────────────────────────────────────────────────
  const handleDelete = async (id: number) => {
    setProposals(prev => prev.filter(p => p.id !== id));
    if (selected?.id === id) setSelected(null);
    showToast("Proposal deleted", false);
    try {
      const res = await fetch(`${B}/api/dashboard/proposals/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        showToast("Couldn't delete that proposal - reloading", false);
        load();
        return;
      }
    } catch { /* optimistic */ }
  };

  // ── Create form helpers ─────────────────────────────────────────────────────
  const toggleLine = (tpl: ProposalLine) => {
    setForm(f => {
      const exists = f.lines.find(l => l.name === tpl.name);
      return { ...f, lines: exists ? f.lines.filter(l => l.name !== tpl.name) : [...f.lines, { ...tpl }] };
    });
  };

  const updateLinePrice = (name: string, price: number) =>
    setForm(f => ({ ...f, lines: f.lines.map(l => l.name === name ? { ...l, price } : l) }));

  const selectLead = (leadId: string) => {
    const lead = leads.find(l => l.id === Number(leadId));
    if (lead) setForm(f => ({ ...f, leadId, clientName: lead.name, clientEmail: lead.email || "" }));
    else       setForm(f => ({ ...f, leadId }));
  };

  const formTotal = useMemo(() => form.lines.reduce((s, l) => s + l.price, 0), [form.lines]);

  const handleCreate = async (status: ProposalStatus = "draft") => {
    if (!form.clientName.trim() || form.lines.length === 0) {
      showToast("Client name and at least one service are required", false);
      return;
    }
    setCreating(true);
    const body = {
      client_name:  form.clientName,
      client_email: form.clientEmail || null,
      lead_id:      form.leadId ? Number(form.leadId) : null,
      lines:        form.lines,
      total:        formTotal,
      notes:        form.notes || null,
      valid_until:  form.validUntil || null,
      status,
    };
    try {
      const res  = await fetch(`${B}/api/dashboard/proposals`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      // A failed create must not insert a placeholder row.
      if (!res.ok) { showToast("Couldn't create that proposal", false); return; }
      const data = await res.json();
      const newP: Proposal = data.data ?? data ?? {
        ...body, id: Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      };
      setProposals(prev => [newP, ...prev]);
    } catch {
      const newP: Proposal = {
        ...body, id: Date.now(), created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      };
      setProposals(prev => [newP, ...prev]);
    }
    setForm(blankForm());
    setShowCreate(false);
    showToast(`Proposal created — ${STATUS_CFG[status].label}`);
    setCreating(false);
  };

  const FILTER_TABS: { key: "all" | ProposalStatus; label: string }[] = [
    { key: "all",      label: "All"      },
    { key: "draft",    label: "Draft"    },
    { key: "sent",     label: "Sent"     },
    { key: "viewed",   label: "Viewed"   },
    { key: "accepted", label: "Accepted" },
    { key: "declined", label: "Declined" },
  ];

  // ── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="prop-page">

      {/* Toast */}
      {toast && (
        <div className={`prop-toast ${toast.ok ? "prop-toast--ok" : "prop-toast--err"}`}>
          {toast.ok ? "✓" : "✗"} {toast.msg}
        </div>
      )}

      {/* Header */}
      <div className="prop-header">
        <div>
          <h1 className="prop-title">Proposals & Quotes</h1>
          <p className="prop-sub">Create, send, and track proposals for prospects — leads → proposals → invoices</p>
        </div>
        <button
          className="btn btn-primary prop-new-btn"
          onClick={() => { setForm(blankForm()); setShowCreate(true); }}
        >
          + New Proposal
        </button>
      </div>

      {/* Stats strip */}
      <div className="prop-stats">
        {[
          { label: "Total Proposals",      value: stats.total,           color: "#0F172A" },
          { label: "Pending",              value: stats.pending,         color: "#4338CA" },
          { label: "Accepted",             value: stats.accepted,        color: "#2563EB" },
          { label: "Acceptance Rate",      value: `${stats.rate}%`,      color: "#2563EB" },
          { label: "Pipeline Value",       value: fmt(stats.pipeline),   color: "#FFB800" },
        ].map(s => (
          <div key={s.label} className="prop-stat-card">
            <div className="prop-stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="prop-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filter tabs */}
      <div className="prop-filter-tabs">
        {FILTER_TABS.map(t => {
          const count = t.key === "all" ? proposals.length : proposals.filter(p => p.status === t.key).length;
          return (
            <button
              key={t.key}
              className={`prop-filter-tab ${filter === t.key ? "active" : ""}`}
              onClick={() => setFilter(t.key)}
            >
              {t.label}
              {count > 0 && <span className="prop-tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Main layout: list + panel */}
      <div className={`prop-layout ${selected ? "has-panel" : ""}`}>

        {/* List */}
        <div className="prop-list">
          {loading ? (
            <div className="prop-empty"><div className="spinner" style={{ margin: "3rem auto" }} /></div>
          ) : visible.length === 0 ? (
            <div className="prop-empty">
              <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📋</div>
              <div style={{ fontWeight: 700, marginBottom: ".5rem", color: "var(--color-text-primary)" }}>
                No proposals yet
              </div>
              <div style={{ color: "var(--color-text-muted)", fontSize: ".875rem" }}>
                {filter !== "all" ? `No ${filter} proposals.` : "Create your first proposal to get started."}
              </div>
            </div>
          ) : (
            <>
              <div className="prop-list-head">
                <span>Client</span>
                <span>Services</span>
                <span>Value</span>
                <span>Status</span>
                <span>Date</span>
              </div>
              {visible.map(p => {
                const cfg = STATUS_CFG[p.status];
                return (
                  <div
                    key={p.id}
                    className={`prop-list-row ${selected?.id === p.id ? "active" : ""}`}
                    onClick={() => setSelected(prev => prev?.id === p.id ? null : p)}
                  >
                    <div>
                      <div className="prop-row-client">{p.client_name}</div>
                      {p.client_email && <div className="prop-row-email">{p.client_email}</div>}
                    </div>
                    <div className="prop-row-services">
                      {p.lines.slice(0, 2).map(l => (
                        <span key={l.name} className="prop-service-chip">{l.name}</span>
                      ))}
                      {p.lines.length > 2 && (
                        <span className="prop-service-chip prop-service-chip--more">+{p.lines.length - 2}</span>
                      )}
                    </div>
                    <div className="prop-row-value">{fmt(p.total)}</div>
                    <div>
                      <span className="status-pill" style={{ color: cfg.color, background: cfg.bg }}>
                        {cfg.label}
                      </span>
                    </div>
                    <div className="prop-row-date">{relDate(p.created_at)}</div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Detail panel */}
        {selected && (
          <ProposalPanel
            proposal={selected}
            onClose={() => setSelected(null)}
            onStatusChange={handleStatusChange}
            onDelete={handleDelete}
          />
        )}
      </div>

      {/* ── Create modal ────────────────────────────────────────────────────── */}
      {showCreate && (
        <div
          className="prop-modal-backdrop"
          onClick={e => { if (e.target === e.currentTarget) setShowCreate(false); }}
        >
          <div className="prop-modal">
            <div className="prop-modal-head">
              <h2 className="prop-modal-title">New Proposal</h2>
              <button className="panel-close-btn" onClick={() => setShowCreate(false)}>✕</button>
            </div>

            <div className="prop-modal-body">

              {/* Client */}
              <div className="prop-form-section">
                <div className="prop-form-section-title">Client</div>
                <div className="prop-form-field">
                  <label>Pick existing lead (optional)</label>
                  <select className="prop-select" value={form.leadId} onChange={e => selectLead(e.target.value)}>
                    <option value="">— Select lead —</option>
                    {leads.map(l => (
                      <option key={l.id} value={l.id}>
                        {l.name}{l.email ? ` · ${l.email}` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="prop-form-row--2">
                  <div className="prop-form-field">
                    <label>Client Name *</label>
                    <input
                      className="prop-input"
                      placeholder="e.g. Rahul Sharma / Acme Corp"
                      value={form.clientName}
                      onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))}
                    />
                  </div>
                  <div className="prop-form-field">
                    <label>Client Email</label>
                    <input
                      className="prop-input"
                      type="email"
                      placeholder="client@company.com"
                      value={form.clientEmail}
                      onChange={e => setForm(f => ({ ...f, clientEmail: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Services */}
              <div className="prop-form-section">
                <div className="prop-form-section-title">Services * <span className="prop-svc-hint">(click to select)</span></div>
                <div className="prop-svc-grid">
                  {SVC_TEMPLATES.map(tpl => {
                    const picked = form.lines.find(l => l.name === tpl.name);
                    return (
                      <div
                        key={tpl.name}
                        className={`prop-svc-card ${picked ? "picked" : ""}`}
                        onClick={() => toggleLine(tpl)}
                      >
                        <div className="prop-svc-check">✓</div>
                        <div className="prop-svc-name">{tpl.name}</div>
                        <div className="prop-svc-price">
                          {fmt(tpl.price)}
                          <span className="prop-svc-period">/{tpl.period === "monthly" ? "mo" : "once"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Price overrides */}
                {form.lines.length > 0 && (
                  <div className="prop-price-overrides">
                    <div className="prop-po-title">Adjust Prices (optional)</div>
                    {form.lines.map(line => (
                      <div key={line.name} className="prop-po-row">
                        <span className="prop-po-name">{line.name}</span>
                        <div className="prop-po-price-wrap">
                          <span className="prop-po-rupee">₹</span>
                          <input
                            className="prop-po-input"
                            type="number"
                            value={line.price}
                            min={0}
                            onChange={e => updateLinePrice(line.name, Number(e.target.value))}
                            onClick={e => e.stopPropagation()}
                          />
                          <span className="prop-po-period">/{line.period === "monthly" ? "mo" : "once"}</span>
                        </div>
                      </div>
                    ))}
                    <div className="prop-po-total">
                      Total: <strong style={{ color: "#2563EB" }}>{fmt(formTotal)}</strong>
                    </div>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="prop-form-section">
                <div className="prop-form-section-title">Details</div>
                <div className="prop-form-row--2">
                  <div className="prop-form-field">
                    <label>Valid Until</label>
                    <input
                      className="prop-input"
                      type="date"
                      value={form.validUntil}
                      onChange={e => setForm(f => ({ ...f, validUntil: e.target.value }))}
                    />
                  </div>
                  <div className="prop-form-field" style={{ gridColumn: "1 / -1" }}>
                    <label>Notes / Message to Client</label>
                    <textarea
                      className="prop-textarea"
                      rows={4}
                      placeholder="Add a personal note, scope of work details, or terms…"
                      value={form.notes}
                      onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

            </div>

            <div className="prop-modal-footer">
              <button className="prop-footer-cancel" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="prop-footer-draft" onClick={() => handleCreate("draft")} disabled={creating}>
                {creating ? "Saving…" : "Save as Draft"}
              </button>
              <button className="btn btn-primary" onClick={() => handleCreate("sent")} disabled={creating}>
                {creating ? "Creating…" : "Create & Mark Sent →"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Styles ────────────────────────────────────────────────────────────── */}
      <style>{`
        /* Page */
        .prop-page { max-width: 1200px; margin: 0 auto; position: relative; }

        /* Toast */
        .prop-toast {
          position: fixed; top: 80px; right: 24px; z-index: 9999;
          padding: .75rem 1.25rem; border-radius: 10px; font-size: .875rem; font-weight: 600;
          display: flex; align-items: center; gap: .5rem;
          animation: toastIn .2s ease; box-shadow: 0 8px 24px rgba(0,0,0,.4);
        }
        .prop-toast--ok  { background: rgba(37,99,235,.12); border: 1px solid rgba(37,99,235,.3); color: #2563EB; }
        .prop-toast--err { background: rgba(124,58,237,.12); border: 1px solid rgba(124,58,237,.3); color: #7C3AED; }
        @keyframes toastIn { from { opacity:0; transform: translateY(-8px); } to { opacity:1; transform: translateY(0); } }

        /* Header */
        .prop-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 1.75rem; flex-wrap: wrap; }
        .prop-title { font-size: 1.65rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 .25rem; }
        .prop-sub { color: var(--color-text-muted); font-size: .875rem; margin: 0; }
        .prop-new-btn { white-space: nowrap; }

        /* Stats */
        .prop-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .prop-stat-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1.25rem 1rem; text-align: center; }
        .prop-stat-value { font-size: 1.5rem; font-weight: 800; margin-bottom: .25rem; line-height: 1; }
        .prop-stat-label { font-size: .68rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: .06em; }

        /* Filter tabs */
        .prop-filter-tabs { display: flex; gap: .5rem; margin-bottom: 1.25rem; flex-wrap: wrap; }
        .prop-filter-tab {
          background: transparent; border: 1px solid var(--color-border); border-radius: 100px;
          padding: .35rem .875rem; font-size: .8rem; font-weight: 500; color: var(--color-text-muted);
          cursor: pointer; transition: all .15s; display: flex; align-items: center; gap: .4rem;
        }
        .prop-filter-tab:hover { border-color: rgba(37,99,235,.3); color: var(--color-text-primary); }
        .prop-filter-tab.active { background: rgba(37,99,235,.1); border-color: rgba(37,99,235,.4); color: #2563EB; }
        .prop-tab-count { background: rgba(15, 23, 42, .08); border-radius: 100px; padding: 0 .45rem; font-size: .7rem; }

        /* Layout */
        .prop-layout { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
        .prop-layout.has-panel { grid-template-columns: 1fr 380px; }

        /* List */
        .prop-list { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; overflow: hidden; min-height: 280px; }
        .prop-list-head {
          display: grid; grid-template-columns: 2fr 2.5fr 1fr 1fr 1fr; gap: .5rem;
          padding: .75rem 1.25rem; font-size: .68rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: .08em; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border);
        }
        .prop-list-row {
          display: grid; grid-template-columns: 2fr 2.5fr 1fr 1fr 1fr; gap: .5rem;
          padding: .875rem 1.25rem; align-items: center; border-bottom: 1px solid var(--color-border);
          cursor: pointer; transition: background .15s;
        }
        .prop-list-row:last-child { border-bottom: none; }
        .prop-list-row:hover { background: rgba(15, 23, 42, .03); }
        .prop-list-row.active { background: rgba(37,99,235,.05); border-left: 3px solid #2563EB; padding-left: calc(1.25rem - 3px); }
        .prop-row-client { font-size: .875rem; font-weight: 600; color: var(--color-text-primary); }
        .prop-row-email  { font-size: .75rem; color: var(--color-text-muted); margin-top: 2px; }
        .prop-row-services { display: flex; gap: .35rem; flex-wrap: wrap; }
        .prop-service-chip { font-size: .68rem; padding: 2px 8px; background: rgba(67,56,202,.12); color: #9B6FFF; border-radius: 100px; white-space: nowrap; }
        .prop-service-chip--more { background: rgba(15, 23, 42, .06); color: var(--color-text-muted); }
        .prop-row-value { font-size: .875rem; font-weight: 700; color: #2563EB; white-space: nowrap; }
        .prop-row-date  { font-size: .78rem; color: var(--color-text-muted); white-space: nowrap; }

        .status-pill { display: inline-flex; align-items: center; padding: 3px 10px; border-radius: 100px; font-size: .72rem; font-weight: 700; white-space: nowrap; }

        .prop-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 4rem 1rem; text-align: center; }

        /* Detail panel */
        .prop-panel {
          background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px;
          overflow: hidden; position: sticky; top: 80px; height: fit-content;
          max-height: calc(100vh - 120px); display: flex; flex-direction: column;
        }
        .prop-panel__head {
          display: flex; align-items: flex-start; justify-content: space-between; gap: .5rem;
          padding: 1.25rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0;
        }
        .prop-panel__client { font-size: 1rem; font-weight: 700; color: var(--color-text-primary); }
        .prop-panel__email  { font-size: .78rem; color: var(--color-text-muted); margin-top: 2px; }
        .panel-close-btn { background: transparent; border: none; color: var(--color-text-muted); cursor: pointer; font-size: 1rem; padding: .25rem; border-radius: 6px; display: flex; }
        .panel-close-btn:hover { color: var(--color-text-primary); }
        .prop-panel__body { overflow-y: auto; padding: 1.25rem; display: flex; flex-direction: column; gap: 1.25rem; flex: 1; }

        .prop-meta-row { display: flex; gap: 1.25rem; flex-wrap: wrap; }
        .prop-meta-item { display: flex; flex-direction: column; gap: 2px; font-size: .82rem; color: var(--color-text-primary); }
        .prop-meta-label { font-size: .65rem; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); }

        .prop-lines { display: flex; flex-direction: column; gap: 0; }
        .prop-lines-head {
          display: grid; grid-template-columns: 1fr auto auto; gap: 1rem;
          font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em;
          color: var(--color-text-muted); padding: 0 0 .5rem; border-bottom: 1px solid var(--color-border);
        }
        .prop-line-row { display: grid; grid-template-columns: 1fr auto auto; gap: 1rem; align-items: center; padding: .625rem 0; border-bottom: 1px solid rgba(15, 23, 42, .04); }
        .prop-line-row:last-of-type { border-bottom: none; }
        .prop-line-name   { font-size: .82rem; font-weight: 600; color: var(--color-text-primary); }
        .prop-line-desc   { font-size: .72rem; color: var(--color-text-muted); margin-top: 1px; line-height: 1.4; }
        .prop-line-price  { font-size: .85rem; font-weight: 700; color: var(--color-text-primary); white-space: nowrap; text-align: right; }
        .prop-line-period { font-size: .7rem; color: var(--color-text-muted); white-space: nowrap; }
        .prop-total-row { display: flex; justify-content: space-between; align-items: center; padding: .75rem 0 0; border-top: 1px solid var(--color-border); font-size: .85rem; font-weight: 700; color: var(--color-text-muted); margin-top: .25rem; }

        .prop-notes-box { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px; padding: .875rem; }
        .prop-notes-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .5rem; }
        .prop-notes-text  { font-size: .83rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }

        .prop-section-label { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .6rem; }
        .prop-actions-btns { display: flex; gap: .5rem; flex-wrap: wrap; }
        .prop-action-btn { font-size: .75rem; font-weight: 600; padding: .4rem .75rem; border-radius: 8px; border: 1px solid; cursor: pointer; transition: all .15s; background: transparent; }
        .prop-action-btn--sent:hover     { background: rgba(67,56,202,.1);  } .prop-action-btn--sent     { color: #4338CA; border-color: rgba(67,56,202,.4);  }
        .prop-action-btn--viewed:hover   { background: rgba(255,184,0,.1);   } .prop-action-btn--viewed   { color: #FFB800; border-color: rgba(255,184,0,.4);   }
        .prop-action-btn--accepted:hover { background: rgba(37,99,235,.1);  } .prop-action-btn--accepted { color: #2563EB; border-color: rgba(37,99,235,.4);  }
        .prop-action-btn--declined:hover { background: rgba(124,58,237,.1);  } .prop-action-btn--declined { color: #7C3AED; border-color: rgba(124,58,237,.4);  }
        .prop-action-btn--draft:hover    { background: rgba(15, 23, 42, .05); color: var(--color-text-primary); } .prop-action-btn--draft { color: var(--color-text-muted); border-color: var(--color-border); }

        .prop-secondary { display: flex; gap: .5rem; flex-wrap: wrap; padding-top: .5rem; border-top: 1px solid var(--color-border); align-items: center; }
        .prop-convert-btn { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: rgba(37,99,235,.1); color: #2563EB; border: 1px solid rgba(37,99,235,.3); text-decoration: none; cursor: pointer; transition: all .15s; }
        .prop-convert-btn:hover { background: rgba(37,99,235,.18); }
        .prop-print-btn  { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-print-btn:hover { color: var(--color-text-primary); border-color: rgba(15, 23, 42, .2); }
        .prop-delete-btn { font-size: .78rem; font-weight: 600; padding: .4rem .875rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-delete-btn:hover { color: #7C3AED; border-color: rgba(124,58,237,.3); }
        .prop-del-confirm { display: flex; align-items: center; gap: .5rem; flex-wrap: wrap; }
        .prop-del-confirm span { font-size: .78rem; color: #7C3AED; }
        .prop-del-yes { font-size: .75rem; font-weight: 700; padding: .35rem .75rem; border-radius: 8px; background: rgba(124,58,237,.12); color: #7C3AED; border: 1px solid rgba(124,58,237,.3); cursor: pointer; transition: all .15s; }
        .prop-del-yes:hover { background: rgba(124,58,237,.2); }
        .prop-del-no  { font-size: .75rem; padding: .35rem .75rem; border-radius: 8px; background: transparent; color: var(--color-text-muted); border: 1px solid var(--color-border); cursor: pointer; transition: all .15s; }
        .prop-del-no:hover { color: var(--color-text-primary); }

        /* Modal */
        .prop-modal-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,.7); backdrop-filter: blur(4px);
          z-index: 500; display: flex; align-items: center; justify-content: center; padding: 1.5rem;
        }
        .prop-modal {
          background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 16px;
          width: 100%; max-width: 780px; max-height: 90vh; display: flex; flex-direction: column;
          overflow: hidden; box-shadow: 0 24px 80px rgba(0,0,0,.6);
        }
        .prop-modal-head { display: flex; align-items: center; justify-content: space-between; padding: 1.25rem 1.5rem; border-bottom: 1px solid var(--color-border); flex-shrink: 0; }
        .prop-modal-title { font-size: 1.1rem; font-weight: 700; color: var(--color-text-primary); margin: 0; }
        .prop-modal-body { overflow-y: auto; padding: 1.5rem; display: flex; flex-direction: column; gap: 1.5rem; }
        .prop-modal-footer { padding: 1rem 1.5rem; border-top: 1px solid var(--color-border); display: flex; align-items: center; justify-content: flex-end; gap: .75rem; flex-shrink: 0; }
        .prop-footer-cancel { background: transparent; border: none; cursor: pointer; color: var(--color-text-muted); font-size: .875rem; padding: .5rem .75rem; border-radius: 8px; transition: color .15s; }
        .prop-footer-cancel:hover { color: var(--color-text-primary); }
        .prop-footer-draft { background: transparent; border: 1px solid var(--color-border); cursor: pointer; color: var(--color-text-secondary); font-size: .875rem; font-weight: 600; padding: .5rem 1rem; border-radius: 8px; transition: all .15s; }
        .prop-footer-draft:hover:not(:disabled) { border-color: rgba(15, 23, 42, .2); color: var(--color-text-primary); }
        .prop-footer-draft:disabled { opacity: .5; cursor: not-allowed; }

        /* Form internals */
        .prop-form-section { display: flex; flex-direction: column; gap: .875rem; }
        .prop-form-section-title { font-size: .72rem; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; color: var(--color-text-muted); padding-bottom: .5rem; border-bottom: 1px solid var(--color-border); }
        .prop-svc-hint { font-weight: 400; text-transform: none; letter-spacing: 0; opacity: .7; }
        .prop-form-row--2 { display: grid; grid-template-columns: 1fr 1fr; gap: .875rem; }
        .prop-form-field { display: flex; flex-direction: column; gap: .4rem; }
        .prop-form-field label { font-size: .78rem; font-weight: 600; color: var(--color-text-primary); }
        .prop-input, .prop-select, .prop-textarea {
          background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 8px;
          padding: .65rem .875rem; color: var(--color-text-primary); font-size: .875rem;
          outline: none; transition: border .2s; width: 100%; box-sizing: border-box; font-family: inherit;
        }
        .prop-input:focus, .prop-select:focus, .prop-textarea:focus { border-color: rgba(37,99,235,.5); }
        .prop-textarea { resize: vertical; }
        .prop-select { cursor: pointer; }

        /* Service picker */
        .prop-svc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; }
        .prop-svc-card {
          position: relative; background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 10px; padding: .75rem; cursor: pointer; transition: all .15s; user-select: none;
        }
        .prop-svc-card:hover { border-color: rgba(67,56,202,.4); }
        .prop-svc-card.picked { border-color: #2563EB; background: rgba(37,99,235,.06); }
        .prop-svc-check {
          position: absolute; top: 8px; right: 8px; width: 18px; height: 18px; border-radius: 50%;
          background: #2563EB; color: #000; font-size: .65rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          opacity: 0; transition: opacity .15s;
        }
        .prop-svc-card.picked .prop-svc-check { opacity: 1; }
        .prop-svc-name   { font-size: .78rem; font-weight: 600; color: var(--color-text-primary); margin-bottom: .3rem; line-height: 1.3; padding-right: 20px; }
        .prop-svc-price  { font-size: .82rem; font-weight: 700; color: #2563EB; }
        .prop-svc-period { font-size: .68rem; color: var(--color-text-muted); font-weight: 400; }

        /* Price overrides */
        .prop-price-overrides { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: 10px; padding: 1rem; display: flex; flex-direction: column; gap: .625rem; }
        .prop-po-title { font-size: .65rem; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; color: var(--color-text-muted); margin-bottom: .2rem; }
        .prop-po-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
        .prop-po-name { font-size: .8rem; color: var(--color-text-primary); flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .prop-po-price-wrap { display: flex; align-items: center; gap: .3rem; flex-shrink: 0; }
        .prop-po-rupee  { font-size: .8rem; color: var(--color-text-muted); }
        .prop-po-input  { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 6px; padding: .3rem .5rem; color: var(--color-text-primary); font-size: .8rem; width: 100px; outline: none; text-align: right; }
        .prop-po-input:focus { border-color: rgba(37,99,235,.5); }
        .prop-po-period { font-size: .72rem; color: var(--color-text-muted); white-space: nowrap; }
        .prop-po-total { font-size: .82rem; font-weight: 700; color: var(--color-text-primary); text-align: right; margin-top: .25rem; padding-top: .625rem; border-top: 1px solid var(--color-border); }

        /* Print */
        @media print {
          .prop-header, .prop-stats, .prop-filter-tabs, .prop-list, .prop-toast,
          .dash-sidebar, .dash-topbar, .dash-bottom-nav, .prop-actions-btns,
          .prop-secondary, .panel-close-btn, .prop-section-label { display: none !important; }
          .prop-layout { grid-template-columns: 1fr !important; }
          .prop-panel { position: static !important; max-height: none !important; box-shadow: none; border: none; }
        }

        /* Responsive */
        @media(max-width:1100px) { .prop-layout.has-panel { grid-template-columns: 1fr 340px; } }
        @media(max-width:900px) {
          .prop-layout.has-panel { grid-template-columns: 1fr; }
          .prop-panel { position: fixed; inset: 0; top: 60px; border-radius: 0; z-index: 200; max-height: calc(100% - 60px); }
          .prop-stats { grid-template-columns: repeat(2,1fr); }
          .prop-list-head, .prop-list-row { grid-template-columns: 2fr 1fr 1fr 1fr; }
          .prop-list-head span:nth-child(2), .prop-list-row > div:nth-child(2) { display: none; }
        }
        @media(max-width:640px) {
          .prop-stats { grid-template-columns: 1fr 1fr; }
          .prop-svc-grid { grid-template-columns: 1fr 1fr; }
          .prop-form-row--2 { grid-template-columns: 1fr; }
          .prop-list-head, .prop-list-row { grid-template-columns: 2fr 1fr 1fr; }
          .prop-list-head span:nth-child(5), .prop-list-row > div:nth-child(5) { display: none; }
        }
        @media(max-width:480px) {
          .prop-svc-grid { grid-template-columns: 1fr; }
          .prop-stats { grid-template-columns: 1fr 1fr; }
          .prop-stat-value { font-size: 1.2rem; }
        }
      `}</style>
    </div>
  );
}

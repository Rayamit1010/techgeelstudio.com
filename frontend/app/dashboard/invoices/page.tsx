"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

interface InvoiceItem { description: string; qty: number; rate: number; amount: number; }
interface Invoice {
  id: number; invoice_number: string; client_name: string; client_email: string;
  client_phone?: string; client_company?: string; items: InvoiceItem[];
  subtotal: number; tax_percent: number; tax_amount: number; discount: number; total: number;
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  notes?: string; due_date?: string; sent_at?: string; paid_at?: string; created_at: string;
}
interface Stats { total_invoiced: number; paid_amount: number; pending_amount: number; overdue_count: number; total_count: number; }

const STATUS_COLOR: Record<string, string> = { draft: "#475569", sent: "#9B6FFF", paid: "#2563EB", overdue: "#ff6060", cancelled: "#666" };
const STATUS_BG: Record<string, string> = { draft: "rgba(139,139,174,.15)", sent: "rgba(67,56,202,.15)", paid: "rgba(37,99,235,.15)", overdue: "rgba(255,96,96,.15)", cancelled: "rgba(102,102,102,.12)" };

function fmt(n: number): string { return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function fmtDate(d?: string) { return d ? new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : null; }

// Payment status timeline
function StatusTimeline({ invoice }: { invoice: Invoice }) {
  const steps = [
    { key: "draft", label: "Draft", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>, date: fmtDate(invoice.created_at) },
    { key: "sent", label: "Sent", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>, date: fmtDate(invoice.sent_at) },
    { key: "paid", label: "Paid", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>, date: fmtDate(invoice.paid_at) },
  ];
  if (invoice.status === "cancelled") {
    steps.push({ key: "cancelled", label: "Cancelled", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>, date: null });
  }
  if (invoice.status === "overdue") {
    steps[2] = { key: "overdue", label: "Overdue", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>, date: null };
  }

  const statusOrder = ["draft", "sent", "paid", "overdue", "cancelled"];
  const currentIdx = statusOrder.indexOf(invoice.status);

  return (
    <div className="inv-timeline">
      {steps.map((step, i) => {
        const isPast = statusOrder.indexOf(step.key) <= currentIdx;
        const isCurrent = step.key === invoice.status;
        return (
          <div key={step.key} className={`inv-tl-step${isPast ? " past" : ""}${isCurrent ? " current" : ""}`}>
            {i > 0 && <div className={`inv-tl-line${isPast ? " filled" : ""}`} />}
            <div className="inv-tl-dot" style={isCurrent ? { background: STATUS_COLOR[step.key], borderColor: STATUS_COLOR[step.key] } : isPast ? { borderColor: "var(--color-mint)", background: "rgba(37,99,235,0.2)" } : {}}>
              {isCurrent ? step.icon : isPast ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg> : step.icon}
            </div>
            <div className="inv-tl-info">
              <span className="inv-tl-label">{step.label}</span>
              {step.date && <span className="inv-tl-date">{step.date}</span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function InvoicesPage() {
  const { token } = useAuth() as { token: string };
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Invoice | null>(null);
  const [creating, setCreating] = useState(false);
  const [filterStatus, setFilterStatus] = useState("");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3500); };

  const [form, setForm] = useState({
    client_name: "", client_email: "", client_phone: "", client_company: "",
    notes: "", due_date: "", tax_percent: 18, discount: 0,
    items: [{ description: "", qty: 1, rate: 0, amount: 0 }],
  });

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (filterStatus) params.set("status", filterStatus);
      if (search) params.set("search", search);
      const [invRes, statsRes] = await Promise.all([
        fetch(`${BACKEND}/api/dashboard/invoices?${params}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BACKEND}/api/dashboard/invoices/stats`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (invRes.ok) { const d = await invRes.json(); setInvoices(d.data ?? []); }
      if (statsRes.ok) setStats(await statsRes.json());
    } catch (e) { console.error(e); } finally { setLoading(false); }
  }, [token, filterStatus, search]);

  useEffect(() => { load(); }, [load]);

  const recalc = (items: InvoiceItem[], taxPct: number, discount: number) => {
    const sub = items.reduce((a, i) => a + i.qty * i.rate, 0);
    const tax = sub * taxPct / 100;
    return { subtotal: sub, tax_amount: tax, total: sub + tax - discount };
  };

  const updateItem = (idx: number, field: keyof InvoiceItem, value: string | number) => {
    const items = form.items.map((item, i) => {
      if (i !== idx) return item;
      const updated = { ...item, [field]: field === "description" ? value : Number(value) };
      updated.amount = updated.qty * updated.rate;
      return updated;
    });
    setForm((f) => ({ ...f, items }));
  };

  const handleCreate = async () => {
    setActionLoading("create");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/invoices`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setCreating(false); load();
        setForm({ client_name: "", client_email: "", client_phone: "", client_company: "", notes: "", due_date: "", tax_percent: 18, discount: 0, items: [{ description: "", qty: 1, rate: 0, amount: 0 }] });
        showToast("Invoice created successfully");
      } else { showToast("Failed to create invoice", false); }
    } catch { showToast("Network error — invoice not saved", false); } finally { setActionLoading(null); }
  };

  const handleAction = async (inv: Invoice, action: "send" | "paid" | "overdue" | "delete") => {
    setActionLoading(`${action}-${inv.id}`);
    try {
      if (action === "send") {
        const res = await fetch(`${BACKEND}/api/dashboard/invoices/${inv.id}/send`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
        const d = await res.json(); showToast(d.message || "Invoice sent", res.ok);
      } else if (action === "delete") {
        if (!confirm(`Delete invoice ${inv.invoice_number}?`)) return;
        // The "send" branch above already checks res.ok; these two did not,
        // so a rejected delete or status change was silent. load() re-fetches
        // below so the UI self-corrects, but the operator was never told the
        // action failed - they just saw it not take.
        const resD = await fetch(`${BACKEND}/api/dashboard/invoices/${inv.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
        if (!resD.ok) { showToast(`Couldn't delete ${inv.invoice_number}`, false); return; }
        if (selected?.id === inv.id) setSelected(null);
      } else {
        const resU = await fetch(`${BACKEND}/api/dashboard/invoices/${inv.id}`, { method: "PUT", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ status: action }) });
        if (!resU.ok) { showToast(`Couldn't mark invoice as ${action}`, false); return; }
      }
      load();
    } catch { showToast("Action failed", false); } finally { setActionLoading(null); }
  };

  const totals = recalc(form.items, form.tax_percent, form.discount);

  const paidPct = stats && stats.total_invoiced > 0 ? Math.round((stats.paid_amount / stats.total_invoiced) * 100) : 0;

  return (
    <div className="inv-page">
      {toast && (
        <div style={{ position:"fixed",bottom:"1.5rem",right:"1.5rem",zIndex:9000,padding:"0.75rem 1.25rem",borderRadius:10,fontSize:"0.82rem",fontWeight:600,backdropFilter:"blur(8px)",border:`1px solid ${toast.ok?"rgba(37,99,235,0.4)":"rgba(124,58,237,0.4)"}`,background:toast.ok?"rgba(37,99,235,0.15)":"rgba(124,58,237,0.15)",color:toast.ok?"#2563EB":"#7C3AED",animation:"fadeUp .2s ease" }}>
          {toast.msg}
        </div>
      )}
      <div className="inv-header">
        <div>
          <h1 className="inv-title">Invoices</h1>
          <p className="inv-sub">Create, send, and track client invoices</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)} style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Invoice
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="inv-stats-grid">
          <div className="inv-stat-card card">
            <div className="inv-stat-icon" style={{ background: "rgba(37,99,235,0.12)", color: "#2563EB" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <div>
              <div className="inv-stat-label">Total Invoiced</div>
              <div className="inv-stat-value">{fmt(stats.total_invoiced)}</div>
            </div>
          </div>
          <div className="inv-stat-card card">
            <div className="inv-stat-icon" style={{ background: "rgba(37,99,235,0.12)", color: "#2563EB" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div>
              <div className="inv-stat-label">Paid</div>
              <div className="inv-stat-value" style={{ color: "#2563EB" }}>{fmt(stats.paid_amount)}</div>
              <div className="inv-stat-progress">
                <div style={{ width: `${paidPct}%`, background: "#2563EB" }} />
              </div>
              <div className="inv-stat-pct">{paidPct}% collected</div>
            </div>
          </div>
          <div className="inv-stat-card card">
            <div className="inv-stat-icon" style={{ background: "rgba(255,184,0,0.12)", color: "#FFB800" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div>
              <div className="inv-stat-label">Pending</div>
              <div className="inv-stat-value" style={{ color: "#FFB800" }}>{fmt(stats.pending_amount)}</div>
            </div>
          </div>
          <div className="inv-stat-card card">
            <div className="inv-stat-icon" style={{ background: stats.overdue_count > 0 ? "rgba(255,96,96,0.12)" : "rgba(102,102,102,0.1)", color: stats.overdue_count > 0 ? "#ff6060" : "var(--color-text-muted)" }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            </div>
            <div>
              <div className="inv-stat-label">Overdue</div>
              <div className="inv-stat-value" style={{ color: stats.overdue_count > 0 ? "#ff6060" : "inherit" }}>{stats.overdue_count} invoice{stats.overdue_count !== 1 ? "s" : ""}</div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="inv-filters">
        <div className="dash-search" style={{ flex: 1, minWidth: 200 }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Search invoices, clients…" value={search} onChange={(e) => setSearch(e.target.value)} />
          {search && <button className="clear-search" onClick={() => setSearch("")}>✕</button>}
        </div>
        <div className="inv-status-filters">
          {["", "draft", "sent", "paid", "overdue", "cancelled"].map((s) => (
            <button
              key={s}
              className={`filter-btn${filterStatus === s ? " active" : ""}`}
              onClick={() => setFilterStatus(s)}
              style={filterStatus === s && s ? { background: STATUS_COLOR[s], color: "#000", borderColor: STATUS_COLOR[s] } : {}}
            >
              {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="dash-table-wrap">
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--color-text-muted)" }}>Loading invoices…</div>
        ) : invoices.length === 0 ? (
          <div style={{ padding: "4rem", textAlign: "center", color: "var(--color-text-muted)" }}>
            <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>🧾</div>
            No invoices yet. Create your first invoice!
          </div>
        ) : (
          <table className="dash-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Client</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className={`inv-row${selected?.id === inv.id ? " row-selected" : ""}`} onClick={() => setSelected(inv)}>
                  <td>
                    <span className="inv-num">{inv.invoice_number}</span>
                    <div style={{ fontSize: "0.68rem", color: "var(--color-text-muted)", marginTop: "0.1rem" }}>
                      {fmtDate(inv.created_at)}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: "0.875rem", color: "var(--color-text-primary)" }}>{inv.client_name}</div>
                    {inv.client_company && <div style={{ fontSize: "0.72rem", color: "var(--color-text-muted)" }}>{inv.client_company}</div>}
                  </td>
                  <td>
                    <span style={{ fontWeight: 700, color: "#2563EB", fontSize: "0.9rem" }}>{fmt(inv.total)}</span>
                  </td>
                  <td>
                    <span className="inv-status-pill" style={{ color: STATUS_COLOR[inv.status], background: STATUS_BG[inv.status] }}>
                      {inv.status}
                    </span>
                  </td>
                  <td style={{ fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
                    {inv.due_date ? (
                      <span style={{ color: inv.status === "overdue" ? "#ff6060" : "inherit" }}>
                        {fmtDate(inv.due_date)}
                      </span>
                    ) : "—"}
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <div className="inv-row-actions">
                      {inv.status === "draft" && (
                        <button className="table-action-btn" title="Send to client" disabled={!!actionLoading} onClick={() => handleAction(inv, "send")}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                        </button>
                      )}
                      {["draft", "sent"].includes(inv.status) && (
                        <button className="table-action-btn" title="Mark paid" disabled={!!actionLoading} onClick={() => handleAction(inv, "paid")} style={{ color: "#2563EB", borderColor: "rgba(37,99,235,0.3)" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                        </button>
                      )}
                      <a
                        className="table-action-btn"
                        href={`${BACKEND}/api/dashboard/invoices/${inv.id}/pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Download PDF"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      </a>
                      <button className="table-action-btn danger" title="Delete" disabled={!!actionLoading} onClick={() => handleAction(inv, "delete")}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="inv-overlay" onClick={() => setSelected(null)}>
          <div className="inv-panel card" onClick={(e) => e.stopPropagation()}>
            <div className="inv-panel-header">
              <div>
                <h3 className="inv-panel-num">{selected.invoice_number}</h3>
                <span className="inv-status-pill" style={{ color: STATUS_COLOR[selected.status], background: STATUS_BG[selected.status] }}>
                  {selected.status}
                </span>
              </div>
              <button className="panel-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            {/* Client info */}
            <div className="inv-panel-client">
              <div className="inv-panel-client-name">{selected.client_name}</div>
              {selected.client_company && <div className="inv-panel-client-co">{selected.client_company}</div>}
              <div className="inv-panel-client-contact">
                <a href={`mailto:${selected.client_email}`}>{selected.client_email}</a>
                {selected.client_phone && <span> · {selected.client_phone}</span>}
              </div>
            </div>

            {/* Status timeline */}
            <div className="inv-panel-section">
              <div className="inv-panel-section-title">Payment Timeline</div>
              <StatusTimeline invoice={selected} />
            </div>

            {/* Items */}
            <div className="inv-panel-section">
              <div className="inv-panel-section-title">Line Items</div>
              <table className="inv-items-table">
                <thead>
                  <tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>
                </thead>
                <tbody>
                  {selected.items.map((item, i) => (
                    <tr key={i}>
                      <td>{item.description}</td>
                      <td>{item.qty}</td>
                      <td>{fmt(item.rate)}</td>
                      <td style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{fmt(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="inv-panel-totals">
              <div className="inv-total-row"><span>Subtotal</span><span>{fmt(selected.subtotal)}</span></div>
              <div className="inv-total-row"><span>GST ({selected.tax_percent}%)</span><span>{fmt(selected.tax_amount)}</span></div>
              {selected.discount > 0 && <div className="inv-total-row"><span>Discount</span><span style={{ color: "#ff6060" }}>-{fmt(selected.discount)}</span></div>}
              <div className="inv-total-row inv-total-final"><span>Total</span><span>{fmt(selected.total)}</span></div>
            </div>

            {/* Actions */}
            <div className="inv-panel-actions">
              <a
                className="inv-act-primary"
                href={`${BACKEND}/api/dashboard/invoices/${selected.id}/pdf`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download PDF
              </a>
              {selected.status === "draft" && (
                <button className="inv-act-secondary" onClick={() => handleAction(selected, "send")} disabled={!!actionLoading}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
                  Send to Client
                </button>
              )}
              {["draft", "sent"].includes(selected.status) && (
                <button className="inv-act-paid" onClick={() => handleAction(selected, "paid")} disabled={!!actionLoading}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                  Mark Paid
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create modal */}
      {creating && (
        <div className="inv-overlay" onClick={() => setCreating(false)}>
          <div className="inv-create-modal" onClick={(e) => e.stopPropagation()}>
            <div className="inv-panel-header" style={{ marginBottom: "1.5rem" }}>
              <h3 className="inv-panel-num">New Invoice</h3>
              <button className="panel-close" onClick={() => setCreating(false)}>✕</button>
            </div>

            <div className="inv-create-grid">
              {([["client_name", "Client Name *"], ["client_email", "Client Email *"], ["client_phone", "Phone"], ["client_company", "Company"]] as [string, string][]).map(([k, l]) => (
                <div key={k} className="inv-field">
                  <label>{l}</label>
                  <input className="inv-input" value={(form as Record<string, unknown>)[k] as string} onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} placeholder={l.replace(" *", "")} />
                </div>
              ))}
            </div>

            <div className="inv-items-section">
              <div className="inv-items-head">
                <span>Description</span><span>Qty</span><span>Rate (₹)</span><span>Amount</span><span></span>
              </div>
              {form.items.map((item, i) => (
                <div key={i} className="inv-item-row">
                  <input className="inv-input" placeholder="Description" value={item.description} onChange={(e) => updateItem(i, "description", e.target.value)} />
                  <input className="inv-input" type="number" min="0.01" step="0.01" value={item.qty} onChange={(e) => updateItem(i, "qty", e.target.value)} />
                  <input className="inv-input" type="number" min="0" value={item.rate} onChange={(e) => updateItem(i, "rate", e.target.value)} />
                  <span className="inv-amt">{fmt(item.qty * item.rate)}</span>
                  <button className="inv-rm-item" onClick={() => setForm((f) => ({ ...f, items: f.items.filter((_, j) => j !== i) }))}>✕</button>
                </div>
              ))}
              <button className="inv-add-item" onClick={() => setForm((f) => ({ ...f, items: [...f.items, { description: "", qty: 1, rate: 0, amount: 0 }] }))}>
                + Add Line Item
              </button>
            </div>

            <div className="inv-create-bottom">
              <div className="inv-create-extras">
                <div className="inv-field"><label>GST %</label><input className="inv-input" type="number" value={form.tax_percent} onChange={(e) => setForm((f) => ({ ...f, tax_percent: Number(e.target.value) }))} /></div>
                <div className="inv-field"><label>Discount (₹)</label><input className="inv-input" type="number" value={form.discount} onChange={(e) => setForm((f) => ({ ...f, discount: Number(e.target.value) }))} /></div>
                <div className="inv-field"><label>Due Date</label><input className="inv-input" type="date" value={form.due_date} onChange={(e) => setForm((f) => ({ ...f, due_date: e.target.value }))} /></div>
                <div className="inv-field"><label>Notes</label><textarea className="inv-input" rows={2} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} placeholder="Optional notes…" style={{ resize: "vertical" }} /></div>
              </div>
              <div className="inv-preview-totals">
                <div className="inv-preview-totals-title">Summary</div>
                <div className="inv-total-row"><span>Subtotal</span><span>{fmt(totals.subtotal)}</span></div>
                <div className="inv-total-row"><span>GST ({form.tax_percent}%)</span><span>{fmt(totals.tax_amount)}</span></div>
                {form.discount > 0 && <div className="inv-total-row"><span>Discount</span><span style={{ color: "#ff6060" }}>-{fmt(form.discount)}</span></div>}
                <div className="inv-total-row inv-total-final"><span>Total</span><span>{fmt(totals.total)}</span></div>
              </div>
            </div>

            <div className="inv-create-actions">
              <button className="btn btn-outline" onClick={() => setCreating(false)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={handleCreate}
                disabled={!!actionLoading || !form.client_name || !form.client_email || form.items.length === 0}
              >
                {actionLoading === "create" ? "Creating…" : "Create Invoice →"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .inv-page { max-width: 1100px; }
        .inv-header { display:flex; align-items:flex-start; justify-content:space-between; gap:1rem; margin-bottom:1.75rem; flex-wrap:wrap; }
        .inv-title { font-size:1.5rem; font-weight:700; color:var(--color-text-primary); margin:0 0 4px; }
        .inv-sub { color:var(--color-text-muted); font-size:.875rem; margin:0; }

        /* Stats */
        .inv-stats-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:1rem; margin-bottom:1.5rem; }
        .inv-stat-card { padding:1.25rem; display:flex; align-items:center; gap:0.875rem; }
        .inv-stat-icon { width:44px; height:44px; border-radius:var(--radius-md); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .inv-stat-label { font-size:0.7rem; color:var(--color-text-muted); text-transform:uppercase; letter-spacing:0.06em; }
        .inv-stat-value { font-size:1.05rem; font-weight:800; color:var(--color-text-primary); margin-top:0.15rem; font-family:var(--font-display); }
        .inv-stat-progress { height:3px; background:var(--color-bg); border-radius:2px; overflow:hidden; margin-top:0.4rem; }
        .inv-stat-progress > div { height:100%; border-radius:2px; }
        .inv-stat-pct { font-size:0.65rem; color:var(--color-text-muted); margin-top:0.2rem; }

        /* Filters */
        .inv-filters { display:flex; gap:0.75rem; margin-bottom:1.25rem; flex-wrap:wrap; align-items:center; }
        .dash-search { display:flex; align-items:center; gap:0.5rem; background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:0.45rem 0.875rem; }
        .dash-search input { background:transparent; border:none; outline:none; color:var(--color-text-primary); font-size:0.8rem; flex:1; min-width:120px; }
        .clear-search { background:transparent; border:none; cursor:pointer; color:var(--color-text-muted); font-size:0.75rem; padding:0; }
        .inv-status-filters { display:flex; gap:0.4rem; flex-wrap:wrap; }
        .filter-btn { display:flex; align-items:center; gap:0.35rem; padding:0.375rem 0.75rem; border-radius:100px; border:1px solid var(--color-border); background:transparent; color:var(--color-text-secondary); cursor:pointer; font-size:0.78rem; transition:all 0.15s; }
        .filter-btn:hover { border-color:var(--color-border-glow); }
        .filter-btn.active { font-weight:700; }

        /* Table */
        .dash-table-wrap { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-lg); overflow-x:auto; margin-bottom:1.5rem; }
        .dash-table { width:100%; border-collapse:collapse; font-size:0.875rem; }
        .dash-table th { padding:0.75rem 1rem; text-align:left; font-size:0.67rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--color-text-muted); border-bottom:1px solid var(--color-border); }
        .dash-table td { padding:0.75rem 1rem; border-bottom:1px solid var(--color-border); vertical-align:middle; }
        .dash-table tr:last-child td { border-bottom:none; }
        .inv-row { cursor:pointer; transition:background 0.1s; }
        .inv-row:hover td { background:rgba(15, 23, 42, 0.02); }
        .inv-row.row-selected td { background:rgba(67,56,202,0.05) !important; }
        .inv-num { font-weight:700; color:#9B6FFF; font-family:var(--font-mono,monospace); }
        .inv-status-pill { font-size:0.7rem; font-weight:700; padding:0.2rem 0.6rem; border-radius:100px; text-transform:capitalize; white-space:nowrap; display:inline-block; }
        .inv-row-actions { display:flex; gap:0.35rem; }
        .table-action-btn { width:28px; height:28px; border-radius:var(--radius-sm); border:1px solid var(--color-border); background:transparent; cursor:pointer; color:var(--color-text-secondary); display:flex; align-items:center; justify-content:center; text-decoration:none; transition:all 0.15s; flex-shrink:0; }
        .table-action-btn:hover { border-color:var(--color-mint); color:var(--color-mint); background:rgba(37,99,235,0.08); }
        .table-action-btn.danger:hover { border-color:#7C3AED; color:#7C3AED; background:rgba(124,58,237,0.08); }
        .table-action-btn:disabled { opacity:0.4; cursor:not-allowed; }

        /* Overlay & Panel */
        .inv-overlay { position:fixed; inset:0; background:rgba(0,0,0,0.6); z-index:200; display:flex; align-items:center; justify-content:flex-end; backdrop-filter:blur(3px); }
        .inv-panel { width:420px; max-width:100vw; height:100vh; border-radius:0; padding:0; display:flex; flex-direction:column; overflow-y:auto; animation:slideInRight 0.25s ease; }
        @keyframes slideInRight { from { transform:translateX(60px); opacity:0; } to { transform:translateX(0); opacity:1; } }
        .inv-panel-header { display:flex; align-items:flex-start; justify-content:space-between; padding:1.5rem 1.5rem 1rem; border-bottom:1px solid var(--color-border); }
        .inv-panel-num { font-size:1.1rem; font-weight:700; color:var(--color-text-primary); margin:0 0 0.4rem; font-family:var(--font-mono,monospace); }
        .panel-close { background:transparent; border:none; cursor:pointer; color:var(--color-text-muted); font-size:1.1rem; padding:0; }
        .inv-panel-client { padding:1rem 1.5rem; border-bottom:1px solid var(--color-border); }
        .inv-panel-client-name { font-size:1rem; font-weight:700; color:var(--color-text-primary); }
        .inv-panel-client-co { font-size:0.78rem; color:var(--color-text-muted); margin-top:0.1rem; }
        .inv-panel-client-contact { font-size:0.78rem; color:var(--color-text-secondary); margin-top:0.4rem; }
        .inv-panel-client-contact a { color:var(--color-mint); text-decoration:none; }
        .inv-panel-section { padding:1.25rem 1.5rem; border-bottom:1px solid var(--color-border); }
        .inv-panel-section-title { font-size:0.68rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--color-text-muted); margin-bottom:0.875rem; }

        /* Timeline */
        .inv-timeline { display:flex; flex-direction:column; gap:0; }
        .inv-tl-step { display:flex; align-items:flex-start; gap:0.875rem; position:relative; }
        .inv-tl-line { width:2px; background:var(--color-border); height:28px; margin-left:14px; margin-bottom:4px; }
        .inv-tl-line.filled { background:var(--color-mint); }
        .inv-tl-dot { width:28px; height:28px; border-radius:50%; border:2px solid var(--color-border); background:var(--color-bg); display:flex; align-items:center; justify-content:center; flex-shrink:0; color:var(--color-text-muted); }
        .inv-tl-step.current .inv-tl-dot { border-width:2px; }
        .inv-tl-info { padding-bottom:0.875rem; }
        .inv-tl-label { font-size:0.8rem; font-weight:600; color:var(--color-text-primary); display:block; }
        .inv-tl-date { font-size:0.7rem; color:var(--color-text-muted); display:block; margin-top:0.1rem; }

        /* Items table */
        .inv-items-table { width:100%; border-collapse:collapse; font-size:0.82rem; }
        .inv-items-table th { font-size:0.65rem; font-weight:700; text-transform:uppercase; color:var(--color-text-muted); padding:0.375rem 0.5rem; border-bottom:1px solid var(--color-border); text-align:left; }
        .inv-items-table td { padding:0.5rem; color:var(--color-text-secondary); border-bottom:1px solid var(--color-border); font-size:0.8rem; }
        .inv-items-table tr:last-child td { border-bottom:none; }

        .inv-panel-totals { padding:1rem 1.5rem; border-bottom:1px solid var(--color-border); display:flex; flex-direction:column; gap:0.35rem; }
        .inv-total-row { display:flex; justify-content:space-between; font-size:0.82rem; color:var(--color-text-secondary); }
        .inv-total-final { font-weight:800; color:#2563EB; font-size:1rem; padding-top:0.5rem; border-top:1px solid var(--color-border); margin-top:0.25rem; }

        .inv-panel-actions { padding:1.25rem 1.5rem; display:flex; flex-direction:column; gap:0.6rem; }
        .inv-act-primary,.inv-act-secondary,.inv-act-paid { display:flex; align-items:center; justify-content:center; gap:0.5rem; padding:0.7rem 1rem; border-radius:var(--radius-md); font-size:0.82rem; font-weight:700; cursor:pointer; text-decoration:none; transition:all 0.15s; border:none; }
        .inv-act-primary { background:rgba(67,56,202,0.1); border:1px solid rgba(67,56,202,0.3); color:#9B6FFF; }
        .inv-act-primary:hover { background:rgba(67,56,202,0.2); }
        .inv-act-secondary { background:rgba(37,99,235,0.08); border:1px solid rgba(37,99,235,0.25); color:#2563EB; }
        .inv-act-secondary:hover { background:rgba(37,99,235,0.15); }
        .inv-act-secondary:disabled,.inv-act-paid:disabled { opacity:0.5; cursor:not-allowed; }
        .inv-act-paid { background:rgba(37,99,235,0.15); border:1px solid rgba(37,99,235,0.4); color:#2563EB; }
        .inv-act-paid:hover { background:rgba(37,99,235,0.25); }

        /* Create modal */
        .inv-create-modal { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-lg); width:100%; max-width:700px; max-height:92vh; overflow-y:auto; padding:1.5rem; animation:fadeDown 0.2s ease; }
        @keyframes fadeDown { from { opacity:0; transform:translateY(-12px); } to { opacity:1; transform:translateY(0); } }
        .inv-create-grid { display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-bottom:1.25rem; }
        .inv-field { display:flex; flex-direction:column; gap:0.35rem; }
        .inv-field label { font-size:0.75rem; font-weight:600; color:var(--color-text-primary); }
        .inv-input { background:var(--color-bg); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:0.6rem 0.875rem; color:var(--color-text-primary); font-size:0.875rem; outline:none; width:100%; box-sizing:border-box; transition:border-color 0.15s; font-family:inherit; }
        .inv-input:focus { border-color:rgba(67,56,202,0.5); }
        .inv-items-section { margin-bottom:1.25rem; }
        .inv-items-head { display:grid; grid-template-columns:2fr 0.6fr 1fr 1fr 0.3fr; gap:0.5rem; font-size:0.67rem; font-weight:700; text-transform:uppercase; color:var(--color-text-muted); padding-bottom:0.4rem; border-bottom:1px solid var(--color-border); margin-bottom:0.5rem; }
        .inv-item-row { display:grid; grid-template-columns:2fr 0.6fr 1fr 1fr 0.3fr; gap:0.5rem; align-items:center; margin-bottom:0.5rem; }
        .inv-amt { font-weight:700; color:#2563EB; font-size:0.85rem; }
        .inv-rm-item { background:transparent; border:1px solid rgba(255,96,96,0.2); color:#ff6060; border-radius:var(--radius-sm); padding:4px 8px; cursor:pointer; font-size:0.8rem; transition:all 0.15s; }
        .inv-rm-item:hover { background:rgba(255,96,96,0.08); border-color:#ff6060; }
        .inv-add-item { background:rgba(67,56,202,0.08); border:1px solid rgba(67,56,202,0.2); color:#9B6FFF; border-radius:var(--radius-md); padding:0.45rem 1rem; cursor:pointer; font-size:0.8rem; font-weight:600; transition:all 0.15s; }
        .inv-add-item:hover { background:rgba(67,56,202,0.15); }
        .inv-create-bottom { display:grid; grid-template-columns:1fr 1fr; gap:1.5rem; margin-bottom:1.25rem; }
        .inv-create-extras { display:flex; flex-direction:column; gap:0.75rem; }
        .inv-preview-totals { background:var(--color-bg); border-radius:var(--radius-md); padding:1rem; display:flex; flex-direction:column; gap:0.35rem; }
        .inv-preview-totals-title { font-size:0.68rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--color-text-muted); margin-bottom:0.5rem; }
        .inv-create-actions { display:flex; justify-content:flex-end; gap:0.75rem; padding-top:0.5rem; border-top:1px solid var(--color-border); }

        @media(max-width:800px) { .inv-stats-grid { grid-template-columns:1fr 1fr; } .inv-create-grid,.inv-create-bottom { grid-template-columns:1fr; } }
        @media(max-width:500px) { .inv-stats-grid { grid-template-columns:1fr; } }
      `}</style>
    </div>
  );
}

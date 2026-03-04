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

const STATUS_COLORS: Record<string, string> = {
  draft: "rgba(139,139,174,.2)", sent: "rgba(123,47,255,.2)", paid: "rgba(10,255,157,.2)",
  overdue: "rgba(255,60,60,.2)", cancelled: "rgba(100,100,120,.2)",
};
const STATUS_TEXT: Record<string, string> = {
  draft: "#8B8BAE", sent: "#9B6FFF", paid: "#0AFF9D", overdue: "#ff6060", cancelled: "#6B6B8A",
};

function fmt(n: number): string { return "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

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
    setForm(f => ({ ...f, items }));
  };

  const handleCreate = async () => {
    setActionLoading("create");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/invoices`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) { setCreating(false); load(); setForm({ client_name: "", client_email: "", client_phone: "", client_company: "", notes: "", due_date: "", tax_percent: 18, discount: 0, items: [{ description: "", qty: 1, rate: 0, amount: 0 }] }); }
      else { alert("Failed to create invoice"); }
    } catch { alert("Network error"); } finally { setActionLoading(null); }
  };

  const handleAction = async (inv: Invoice, action: "send" | "paid" | "overdue" | "delete") => {
    setActionLoading(`${action}-${inv.id}`);
    try {
      if (action === "send") {
        const res = await fetch(`${BACKEND}/api/dashboard/invoices/${inv.id}/send`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
        const d = await res.json(); alert(d.message);
      } else if (action === "delete") {
        if (!confirm(`Delete invoice ${inv.invoice_number}?`)) return;
        await fetch(`${BACKEND}/api/dashboard/invoices/${inv.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
        if (selected?.id === inv.id) setSelected(null);
      } else {
        await fetch(`${BACKEND}/api/dashboard/invoices/${inv.id}`, { method: "PUT", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ status: action }) });
      }
      load();
    } catch { alert("Action failed"); } finally { setActionLoading(null); }
  };

  const totals = recalc(form.items, form.tax_percent, form.discount);

  return (
    <div className="inv-page">
      <div className="inv-header">
        <div>
          <h1 className="inv-title">Invoices</h1>
          <p className="inv-sub">Create, send, and track client invoices</p>
        </div>
        <button className="inv-create-btn" onClick={() => setCreating(true)}>+ New Invoice</button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="inv-stats">
          {[
            { label: "Total Invoiced", value: fmt(stats.total_invoiced), icon: "📊" },
            { label: "Paid", value: fmt(stats.paid_amount), icon: "✅", green: true },
            { label: "Pending", value: fmt(stats.pending_amount), icon: "⏳" },
            { label: "Overdue", value: String(stats.overdue_count), icon: "⚠️", red: stats.overdue_count > 0 },
          ].map(s => (
            <div key={s.label} className={`inv-stat ${s.green ? "green" : s.red ? "red" : ""}`}>
              <span className="inv-stat-icon">{s.icon}</span>
              <div>
                <div className="inv-stat-label">{s.label}</div>
                <div className="inv-stat-value">{s.value}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filters */}
      <div className="inv-filters">
        <input className="inv-search" placeholder="Search invoices…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="inv-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {["draft", "sent", "paid", "overdue", "cancelled"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="inv-table-wrap">
        {loading ? (
          <div className="inv-empty">Loading invoices…</div>
        ) : invoices.length === 0 ? (
          <div className="inv-empty">No invoices yet. Create your first invoice above!</div>
        ) : (
          <table className="inv-table">
            <thead>
              <tr><th>Invoice #</th><th>Client</th><th>Amount</th><th>Status</th><th>Due</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {invoices.map(inv => (
                <tr key={inv.id} className={selected?.id === inv.id ? "selected-row" : ""}>
                  <td className="inv-num" onClick={() => setSelected(inv)}>{inv.invoice_number}</td>
                  <td onClick={() => setSelected(inv)}>
                    <div className="inv-client-name">{inv.client_name}</div>
                    {inv.client_company && <div className="inv-client-co">{inv.client_company}</div>}
                  </td>
                  <td className="inv-amount">{fmt(inv.total)}</td>
                  <td><span className="inv-status" style={{ background: STATUS_COLORS[inv.status], color: STATUS_TEXT[inv.status] }}>{inv.status}</span></td>
                  <td className="inv-due">{inv.due_date ? new Date(inv.due_date).toLocaleDateString("en-IN") : "—"}</td>
                  <td className="inv-actions">
                    {inv.status === "draft" && (
                      <button className="inv-act-btn" disabled={!!actionLoading} onClick={() => handleAction(inv, "send")} title="Send via email">📤</button>
                    )}
                    {["draft", "sent"].includes(inv.status) && (
                      <button className="inv-act-btn green" disabled={!!actionLoading} onClick={() => handleAction(inv, "paid")} title="Mark paid">✅</button>
                    )}
                    {inv.status === "sent" && (
                      <button className="inv-act-btn red" disabled={!!actionLoading} onClick={() => handleAction(inv, "overdue")} title="Mark overdue">⚠️</button>
                    )}
                    <button className="inv-act-btn red" disabled={!!actionLoading} onClick={() => handleAction(inv, "delete")} title="Delete">🗑️</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail panel */}
      {selected && (
        <div className="inv-detail-overlay" onClick={() => setSelected(null)}>
          <div className="inv-detail" onClick={e => e.stopPropagation()}>
            <div className="inv-detail-header">
              <div>
                <h3>{selected.invoice_number}</h3>
                <span className="inv-status" style={{ background: STATUS_COLORS[selected.status], color: STATUS_TEXT[selected.status] }}>{selected.status}</span>
              </div>
              <button className="inv-close" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="inv-detail-client">
              <strong>{selected.client_name}</strong>
              {selected.client_company && <span> · {selected.client_company}</span>}
              <div>{selected.client_email}</div>
              {selected.client_phone && <div>{selected.client_phone}</div>}
            </div>
            <table className="inv-items-table">
              <thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
              <tbody>
                {selected.items.map((item, i) => (
                  <tr key={i}>
                    <td>{item.description}</td>
                    <td>{item.qty}</td>
                    <td>{fmt(item.rate)}</td>
                    <td>{fmt(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="inv-totals">
              <div className="inv-total-row"><span>Subtotal</span><span>{fmt(selected.subtotal)}</span></div>
              <div className="inv-total-row"><span>GST ({selected.tax_percent}%)</span><span>{fmt(selected.tax_amount)}</span></div>
              {selected.discount > 0 && <div className="inv-total-row"><span>Discount</span><span>-{fmt(selected.discount)}</span></div>}
              <div className="inv-total-row total"><span>Total</span><span>{fmt(selected.total)}</span></div>
            </div>
          </div>
        </div>
      )}

      {/* Create modal */}
      {creating && (
        <div className="inv-detail-overlay" onClick={() => setCreating(false)}>
          <div className="inv-create-modal" onClick={e => e.stopPropagation()}>
            <div className="inv-detail-header">
              <h3>New Invoice</h3>
              <button className="inv-close" onClick={() => setCreating(false)}>✕</button>
            </div>
            <div className="inv-create-grid">
              {[["client_name","Client Name *"],["client_email","Client Email *"],["client_phone","Phone"],["client_company","Company"]].map(([k,l]) => (
                <div key={k} className="inv-field">
                  <label>{l}</label>
                  <input className="inv-input" value={(form as Record<string, unknown>)[k] as string} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} />
                </div>
              ))}
            </div>
            <div className="inv-items-section">
              <div className="inv-items-head">
                <span>Description</span><span>Qty</span><span>Rate (₹)</span><span>Amount</span><span></span>
              </div>
              {form.items.map((item, i) => (
                <div key={i} className="inv-item-row">
                  <input className="inv-input" placeholder="Description" value={item.description} onChange={e => updateItem(i, "description", e.target.value)} />
                  <input className="inv-input" type="number" min="0.01" step="0.01" value={item.qty} onChange={e => updateItem(i, "qty", e.target.value)} />
                  <input className="inv-input" type="number" min="0" value={item.rate} onChange={e => updateItem(i, "rate", e.target.value)} />
                  <span className="inv-amt">{fmt(item.qty * item.rate)}</span>
                  <button className="inv-rm-item" onClick={() => setForm(f => ({ ...f, items: f.items.filter((_, j) => j !== i) }))}>✕</button>
                </div>
              ))}
              <button className="inv-add-item" onClick={() => setForm(f => ({ ...f, items: [...f.items, { description: "", qty: 1, rate: 0, amount: 0 }] }))}>+ Add Item</button>
            </div>
            <div className="inv-create-bottom">
              <div className="inv-create-extras">
                <div className="inv-field"><label>GST %</label><input className="inv-input" type="number" value={form.tax_percent} onChange={e => setForm(f => ({ ...f, tax_percent: Number(e.target.value) }))} /></div>
                <div className="inv-field"><label>Discount (₹)</label><input className="inv-input" type="number" value={form.discount} onChange={e => setForm(f => ({ ...f, discount: Number(e.target.value) }))} /></div>
                <div className="inv-field"><label>Due Date</label><input className="inv-input" type="date" value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} /></div>
              </div>
              <div className="inv-preview-totals">
                <div className="inv-total-row"><span>Subtotal</span><span>{fmt(totals.subtotal)}</span></div>
                <div className="inv-total-row"><span>GST ({form.tax_percent}%)</span><span>{fmt(totals.tax_amount)}</span></div>
                {form.discount > 0 && <div className="inv-total-row"><span>Discount</span><span>-{fmt(form.discount)}</span></div>}
                <div className="inv-total-row total"><span>Total</span><span>{fmt(totals.total)}</span></div>
              </div>
            </div>
            <div className="inv-create-actions">
              <button className="inv-cancel-btn" onClick={() => setCreating(false)}>Cancel</button>
              <button className="inv-save-btn" onClick={handleCreate} disabled={!!actionLoading || !form.client_name || !form.client_email || form.items.length === 0}>
                {actionLoading === "create" ? "Creating…" : "Create Invoice →"}
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .inv-page{max-width:1100px;margin:0 auto;}
        .inv-header{display:flex;align-items:flex-start;justify-content:space-between;gap:1rem;margin-bottom:1.5rem;flex-wrap:wrap;}
        .inv-title{font-size:1.6rem;font-weight:800;color:#F0F0FF;margin:0 0 4px;}
        .inv-sub{color:var(--color-text-muted);font-size:.9rem;margin:0;}
        .inv-create-btn{background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;border:none;padding:10px 20px;border-radius:10px;font-weight:700;cursor:pointer;white-space:nowrap;}
        .inv-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem;margin-bottom:1.5rem;}
        .inv-stat{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:12px;padding:1.1rem 1.25rem;display:flex;align-items:center;gap:.75rem;}
        .inv-stat.green{border-color:rgba(10,255,157,.25);}
        .inv-stat.red{border-color:rgba(255,60,60,.25);}
        .inv-stat-icon{font-size:1.4rem;}
        .inv-stat-label{font-size:.7rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:.06em;}
        .inv-stat-value{font-size:1.1rem;font-weight:700;color:#F0F0FF;}
        .inv-filters{display:flex;gap:.75rem;margin-bottom:1.25rem;flex-wrap:wrap;}
        .inv-search{flex:1;min-width:200px;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:10px;padding:.6rem 1rem;color:#F0F0FF;font-size:.875rem;outline:none;}
        .inv-select{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:10px;padding:.6rem 1rem;color:#F0F0FF;font-size:.875rem;outline:none;}
        .inv-table-wrap{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:14px;overflow:hidden;}
        .inv-empty{text-align:center;color:var(--color-text-muted);padding:3rem 1rem;}
        .inv-table{width:100%;border-collapse:collapse;}
        .inv-table th{padding:.75rem 1rem;text-align:left;font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);}
        .inv-table td{padding:.75rem 1rem;border-bottom:1px solid rgba(255,255,255,.03);font-size:.875rem;color:#C0C0D0;vertical-align:middle;}
        .inv-table tr:hover td{background:rgba(255,255,255,.02);}
        .selected-row td{background:rgba(123,47,255,.05);}
        .inv-num{color:#7B2FFF;font-weight:700;cursor:pointer;}
        .inv-num:hover{text-decoration:underline;}
        .inv-client-name{font-weight:600;color:#F0F0FF;cursor:pointer;}
        .inv-client-co{font-size:.75rem;color:var(--color-text-muted);}
        .inv-amount{font-weight:700;color:#0AFF9D;}
        .inv-status{padding:3px 10px;border-radius:20px;font-size:.72rem;font-weight:600;}
        .inv-due{font-size:.8rem;}
        .inv-actions{display:flex;gap:.4rem;}
        .inv-act-btn{background:transparent;border:1px solid var(--color-border);border-radius:6px;padding:4px 8px;cursor:pointer;font-size:.85rem;transition:background .2s;}
        .inv-act-btn:hover{background:rgba(255,255,255,.05);}
        .inv-act-btn.green:hover{background:rgba(10,255,157,.1);}
        .inv-act-btn.red:hover{background:rgba(255,60,60,.1);}
        .inv-act-btn:disabled{opacity:.4;cursor:not-allowed;}
        /* Detail/Create overlays */
        .inv-detail-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1rem;}
        .inv-detail,.inv-create-modal{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:16px;width:100%;max-width:640px;max-height:90vh;overflow-y:auto;padding:1.5rem;}
        .inv-create-modal{max-width:720px;}
        .inv-detail-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:1.25rem;}
        .inv-detail-header h3{font-size:1.1rem;font-weight:700;color:#F0F0FF;margin:0 0 6px;}
        .inv-close{background:transparent;border:none;color:var(--color-text-muted);font-size:1.1rem;cursor:pointer;padding:4px;}
        .inv-detail-client{font-size:.875rem;color:#C0C0D0;margin-bottom:1.25rem;line-height:1.7;}
        .inv-items-table{width:100%;border-collapse:collapse;margin-bottom:1.25rem;}
        .inv-items-table th{font-size:.72rem;font-weight:700;text-transform:uppercase;color:var(--color-text-muted);padding:.5rem;border-bottom:1px solid var(--color-border);text-align:left;}
        .inv-items-table td{padding:.5rem;font-size:.85rem;color:#C0C0D0;border-bottom:1px solid rgba(255,255,255,.03);}
        .inv-totals{display:flex;flex-direction:column;gap:.4rem;border-top:1px solid var(--color-border);padding-top:1rem;}
        .inv-total-row{display:flex;justify-content:space-between;font-size:.875rem;color:#C0C0D0;}
        .inv-total-row.total{font-weight:700;color:#0AFF9D;font-size:1rem;}
        /* Create form */
        .inv-create-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.25rem;}
        .inv-field{display:flex;flex-direction:column;gap:.4rem;}
        .inv-field label{font-size:.75rem;font-weight:600;color:#F0F0FF;}
        .inv-input{background:var(--color-bg);border:1px solid var(--color-border);border-radius:8px;padding:.6rem .875rem;color:#F0F0FF;font-size:.875rem;outline:none;width:100%;box-sizing:border-box;}
        .inv-input:focus{border-color:rgba(123,47,255,.5);}
        .inv-items-section{margin-bottom:1.25rem;}
        .inv-items-head{display:grid;grid-template-columns:2fr .6fr 1fr 1fr .3fr;gap:.5rem;font-size:.7rem;font-weight:700;text-transform:uppercase;color:var(--color-text-muted);margin-bottom:.5rem;}
        .inv-item-row{display:grid;grid-template-columns:2fr .6fr 1fr 1fr .3fr;gap:.5rem;align-items:center;margin-bottom:.5rem;}
        .inv-amt{font-weight:700;color:#0AFF9D;font-size:.85rem;}
        .inv-rm-item{background:transparent;border:1px solid rgba(255,60,60,.2);color:#ff6060;border-radius:6px;padding:4px 8px;cursor:pointer;font-size:.8rem;}
        .inv-add-item{background:rgba(123,47,255,.1);border:1px solid rgba(123,47,255,.2);color:#7B2FFF;border-radius:8px;padding:.5rem 1rem;cursor:pointer;font-size:.8rem;font-weight:600;}
        .inv-create-bottom{display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;margin-bottom:1.25rem;}
        .inv-create-extras{display:flex;flex-direction:column;gap:.75rem;}
        .inv-preview-totals{display:flex;flex-direction:column;gap:.4rem;background:var(--color-bg);border-radius:10px;padding:1rem;}
        .inv-create-actions{display:flex;justify-content:flex-end;gap:.75rem;}
        .inv-cancel-btn{background:transparent;border:1px solid var(--color-border);color:var(--color-text-muted);padding:.7rem 1.25rem;border-radius:8px;cursor:pointer;}
        .inv-save-btn{background:linear-gradient(135deg,#7B2FFF,#0AFF9D);color:#fff;border:none;padding:.7rem 1.5rem;border-radius:8px;font-weight:700;cursor:pointer;}
        .inv-save-btn:disabled{opacity:.5;cursor:not-allowed;}
        @media(max-width:640px){.inv-create-grid,.inv-create-bottom{grid-template-columns:1fr;}.inv-table th:nth-child(n+5),.inv-table td:nth-child(n+5){display:none;}}
      `}</style>
    </div>
  );
}

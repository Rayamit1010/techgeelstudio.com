"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useClientAuth } from "@/contexts/ClientAuthContext";

interface Item { description: string; qty: number; rate: number; amount: number }
interface Invoice {
  id: number; invoice_number: string; items: Item[] | string;
  subtotal: number; tax_percent: number; tax_amount: number; discount: number;
  total: number; currency: string; status: string; payment_link: string | null;
  due_date: string | null; paid_at: string | null; notes: string | null; created_at: string;
}

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
const STATUS_COLOR: Record<string, string> = { paid: "#2563EB", sent: "#4338CA", overdue: "#7C3AED", draft: "#8888AA", cancelled: "#666" };

function money(v: number, c = "INR") { return (c === "INR" ? "₹" : c + " ") + (v ?? 0).toLocaleString(); }
function fmtDate(d: string | null) { if (!d) return "—"; const dt = new Date(d); return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString(undefined, { dateStyle: "medium" }); }
function parseItems(items: Item[] | string): Item[] {
  if (Array.isArray(items)) return items;
  try { const p = JSON.parse(items); return Array.isArray(p) ? p : []; } catch { return []; }
}

export default function PortalInvoices() {
  const { token, loading: authLoading, isAuthenticated } = useClientAuth();
  const router = useRouter();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace("/portal/login");
  }, [authLoading, isAuthenticated, router]);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/client/invoices`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setInvoices(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { if (token) load(); }, [token, load]);

  return (
    <div>
      <h1 className="cp-h1">Invoices</h1>
      <p className="cp-lead">All your invoices with TechGeekStudio.</p>

      {authLoading || loading ? <p className="cp-muted">Loading…</p>
        : !invoices.length ? <p className="cp-muted">You don&apos;t have any invoices yet.</p>
        : (
          <div className="iv-list">
            {invoices.map((iv) => {
              const items = parseItems(iv.items);
              const isOpen = open === iv.id;
              const payable = iv.payment_link && ["sent", "overdue"].includes(iv.status);
              return (
                <div key={iv.id} className="iv-card">
                  <button className="iv-head" onClick={() => setOpen(isOpen ? null : iv.id)} aria-expanded={isOpen}>
                    <div className="iv-head-main">
                      <span className="iv-num">{iv.invoice_number}</span>
                      <span className="iv-date">{fmtDate(iv.created_at)}{iv.due_date ? ` · due ${fmtDate(iv.due_date)}` : ""}</span>
                    </div>
                    <div className="iv-head-right">
                      <span className="iv-total">{money(iv.total, iv.currency)}</span>
                      <span className="iv-badge" style={{ color: STATUS_COLOR[iv.status] || "#8888AA" }}>{iv.status}</span>
                      <span className="iv-caret">{isOpen ? "−" : "+"}</span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="iv-body">
                      {items.length > 0 && (
                        <table className="iv-items">
                          <thead><tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
                          <tbody>
                            {items.map((it, i) => (
                              <tr key={i}>
                                <td>{it.description}</td>
                                <td>{it.qty}</td>
                                <td>{money(it.rate, iv.currency)}</td>
                                <td>{money(it.amount, iv.currency)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                      <div className="iv-totals">
                        <span>Subtotal: {money(iv.subtotal, iv.currency)}</span>
                        {iv.discount > 0 && <span>Discount: −{money(iv.discount, iv.currency)}</span>}
                        <span>Tax ({iv.tax_percent}%): {money(iv.tax_amount, iv.currency)}</span>
                        <span className="iv-grand">Total: {money(iv.total, iv.currency)}</span>
                      </div>
                      {iv.notes && <p className="iv-notes">{iv.notes}</p>}
                      {payable && <a href={iv.payment_link!} target="_blank" rel="noopener noreferrer" className="iv-pay">Pay this invoice →</a>}
                      {iv.status === "paid" && iv.paid_at && <p className="iv-paid">✓ Paid on {fmtDate(iv.paid_at)}</p>}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      <style>{`
        .cp-h1 { font-size: clamp(1.6rem, 4vw, 2.2rem); margin: 0 0 0.4rem; }
        .cp-lead { color: var(--color-text-secondary, #8888AA); margin: 0 0 2rem; }
        .cp-muted { color: var(--color-text-secondary, #8888AA); font-size: 0.9rem; }
        .iv-list { display: grid; gap: 0.75rem; }
        .iv-card { background: var(--color-bg-card, rgba(255,255,255,0.03)); border: 1px solid var(--color-border, rgba(255,255,255,0.08)); border-radius: 12px; overflow: hidden; }
        .iv-head { width: 100%; display: flex; justify-content: space-between; align-items: center; gap: 1rem; padding: 1rem 1.25rem; background: transparent; border: none; color: var(--color-text-primary, #0F172A); cursor: pointer; text-align: left; flex-wrap: wrap; }
        .iv-head-main { display: flex; flex-direction: column; gap: 0.2rem; }
        .iv-num { font-weight: 700; font-family: var(--font-mono, monospace); font-size: 0.9rem; }
        .iv-date { font-size: 0.78rem; color: var(--color-text-muted, #666); }
        .iv-head-right { display: flex; align-items: center; gap: 1rem; }
        .iv-total { font-weight: 700; }
        .iv-badge { font-size: 0.75rem; font-weight: 700; text-transform: capitalize; }
        .iv-caret { color: #2563EB; font-weight: 800; width: 14px; text-align: center; }
        .iv-body { padding: 0 1.25rem 1.25rem; border-top: 1px solid var(--color-border, rgba(255,255,255,0.06)); }
        .iv-items { width: 100%; border-collapse: collapse; font-size: 0.82rem; margin: 1rem 0; }
        .iv-items th { text-align: left; padding: 0.5rem 0.5rem; color: var(--color-text-muted, #666); font-weight: 600; font-size: 0.7rem; text-transform: uppercase; }
        .iv-items td { padding: 0.5rem 0.5rem; border-top: 1px solid var(--color-border, rgba(255,255,255,0.06)); }
        .iv-totals { display: flex; flex-direction: column; align-items: flex-end; gap: 0.25rem; font-size: 0.82rem; color: var(--color-text-secondary, #8888AA); }
        .iv-grand { color: var(--color-text-primary, #0F172A); font-weight: 700; font-size: 0.95rem; margin-top: 0.25rem; }
        .iv-notes { font-size: 0.8rem; color: var(--color-text-secondary, #8888AA); margin: 1rem 0 0; font-style: italic; }
        .iv-pay { display: inline-block; margin-top: 1rem; background: linear-gradient(135deg, #4338CA, #2563EB); color: #fff; text-decoration: none; padding: 0.6rem 1.25rem; border-radius: 8px; font-weight: 700; font-size: 0.85rem; }
        .iv-paid { color: #2563EB; font-size: 0.85rem; font-weight: 600; margin: 1rem 0 0; }
      `}</style>
    </div>
  );
}

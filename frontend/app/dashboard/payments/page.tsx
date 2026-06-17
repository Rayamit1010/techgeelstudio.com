"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface Payment {
  id: number;
  provider: string;
  provider_payment_id: string | null;
  amount: number; // smallest unit (paise/cents)
  currency: string;
  status: "created" | "paid" | "failed" | "refunded";
  package: string | null;
  description: string | null;
  customer_name: string | null;
  customer_email: string | null;
  customer_phone: string | null;
  paid_at: string | null;
  created_at: string;
}

const CURRENCY_SYMBOL: Record<string, string> = {
  INR: "₹", USD: "$", EUR: "€", GBP: "£", AED: "AED ", AUD: "A$",
};
const STATUS_COLOR: Record<string, string> = {
  paid: "#0AFF9D", created: "#7B2FFF", failed: "#FF3CAC", refunded: "#FFB800",
};
const STATUS_BG: Record<string, string> = {
  paid: "rgba(10,255,157,0.12)", created: "rgba(123,47,255,0.12)",
  failed: "rgba(255,60,172,0.12)", refunded: "rgba(255,184,0,0.12)",
};
const STATUS_OPTIONS = ["all", "paid", "created", "failed", "refunded"];

function money(amount: number, currency: string): string {
  const sym = CURRENCY_SYMBOL[currency] ?? `${currency} `;
  return sym + (amount / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtDate(d: string | null): string {
  if (!d) return "—";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? "—" : dt.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function PaymentsPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchPayments = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (statusFilter !== "all") params.set("status", statusFilter);
      const res = await fetch(`${BACKEND}/api/dashboard/payments?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setPayments(data?.data || data || []);
    } catch {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, BACKEND]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  // Totals collected, grouped by currency (paid only).
  const collected = payments
    .filter((p) => p.status === "paid")
    .reduce<Record<string, number>>((acc, p) => {
      acc[p.currency] = (acc[p.currency] || 0) + p.amount;
      return acc;
    }, {});
  const paidCount = payments.filter((p) => p.status === "paid").length;

  return (
    <div className="pm-wrap">
      <div className="pm-head">
        <div>
          <h1>Payments</h1>
          <p>One-time payments via Razorpay &amp; Stripe.</p>
        </div>
        <button className="pm-refresh" onClick={fetchPayments} disabled={loading}>
          {loading ? "Loading…" : "↻ Refresh"}
        </button>
      </div>

      {/* Summary */}
      <div className="pm-stats">
        {Object.keys(collected).length === 0 ? (
          <div className="pm-stat"><span className="pm-stat__v">₹0.00</span><span className="pm-stat__l">Collected</span></div>
        ) : (
          Object.entries(collected).map(([cur, amt]) => (
            <div key={cur} className="pm-stat">
              <span className="pm-stat__v">{money(amt, cur)}</span>
              <span className="pm-stat__l">Collected ({cur})</span>
            </div>
          ))
        )}
        <div className="pm-stat"><span className="pm-stat__v">{paidCount}</span><span className="pm-stat__l">Successful</span></div>
        <div className="pm-stat"><span className="pm-stat__v">{payments.length}</span><span className="pm-stat__l">Total records</span></div>
      </div>

      {/* Filter */}
      <div className="pm-filters">
        {STATUS_OPTIONS.map((s) => (
          <button key={s} className={`pm-fbtn ${statusFilter === s ? "active" : ""}`} onClick={() => setStatusFilter(s)}>
            {s[0].toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="pm-table-wrap">
        {loading ? (
          <div className="pm-empty">Loading payments…</div>
        ) : payments.length === 0 ? (
          <div className="pm-empty">No payments yet. Once a customer checks out, it shows up here.</div>
        ) : (
          <table className="pm-table">
            <thead>
              <tr>
                <th>#</th><th>Date</th><th>Customer</th><th>Provider</th>
                <th>Amount</th><th>For</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="pm-mono">{p.id}</td>
                  <td>{fmtDate(p.paid_at || p.created_at)}</td>
                  <td>
                    <div className="pm-cust">{p.customer_name || "—"}</div>
                    <div className="pm-cust__email">{p.customer_email || ""}</div>
                  </td>
                  <td style={{ textTransform: "capitalize" }}>{p.provider}</td>
                  <td className="pm-amount">{money(p.amount, p.currency)}</td>
                  <td>{p.package ? p.package : p.description || "—"}</td>
                  <td>
                    <span className="pm-badge" style={{ color: STATUS_COLOR[p.status], background: STATUS_BG[p.status] }}>
                      {p.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        .pm-wrap { padding: 1.5rem; }
        .pm-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
        .pm-head h1 { font-size: 1.5rem; font-weight: 800; margin: 0; }
        .pm-head p { color: var(--color-text-secondary); font-size: 0.875rem; margin: 0.25rem 0 0; }
        .pm-refresh { background: rgba(255,255,255,0.05); border: 1px solid var(--color-border); color: var(--color-text-primary); border-radius: 8px; padding: 0.5rem 1rem; font-size: 0.85rem; cursor: pointer; }
        .pm-refresh:hover:not(:disabled) { border-color: var(--color-mint); }
        .pm-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
        .pm-stat { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.25rem; }
        .pm-stat__v { font-family: var(--font-display); font-size: 1.5rem; font-weight: 800; color: #0AFF9D; }
        .pm-stat__l { font-size: 0.75rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .pm-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
        .pm-fbtn { padding: 0.4rem 1rem; border-radius: 100px; border: 1px solid var(--color-border); background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 0.8rem; }
        .pm-fbtn.active { background: var(--color-mint); color: #000; border-color: var(--color-mint); font-weight: 700; }
        .pm-table-wrap { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; overflow-x: auto; }
        .pm-empty { padding: 3rem; text-align: center; color: var(--color-text-secondary); font-size: 0.9rem; }
        .pm-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
        .pm-table th { text-align: left; padding: 0.85rem 1rem; color: var(--color-text-muted); font-weight: 600; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--color-border); }
        .pm-table td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--color-border); vertical-align: top; }
        .pm-table tr:last-child td { border-bottom: none; }
        .pm-mono { font-family: var(--font-mono); color: var(--color-text-muted); }
        .pm-cust { font-weight: 600; color: var(--color-text-primary); }
        .pm-cust__email { font-size: 0.75rem; color: var(--color-text-secondary); }
        .pm-amount { font-weight: 700; color: var(--color-text-primary); white-space: nowrap; }
        .pm-badge { font-size: 0.72rem; font-weight: 700; text-transform: capitalize; padding: 0.2rem 0.6rem; border-radius: 100px; }
      `}</style>
    </div>
  );
}

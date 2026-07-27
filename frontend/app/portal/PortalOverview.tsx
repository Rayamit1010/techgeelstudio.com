"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useClientAuth } from "@/contexts/ClientAuthContext";

interface RecentInvoice { id: number; invoice_number: string; total: number; currency: string; status: string; due_date: string | null; created_at: string }
interface Project { id: number; title: string; status: string; priority: string; due_date: string | null }
interface Overview {
  invoices: { total: number; paid: number; due: number; outstanding: number };
  recent_invoices: RecentInvoice[];
  projects: Project[];
}

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

const STATUS_COLOR: Record<string, string> = {
  paid: "#2563EB", sent: "#4338CA", overdue: "#7C3AED", draft: "#8888AA", cancelled: "#666",
  done: "#2563EB", in_progress: "#4338CA", todo: "#8888AA", blocked: "#7C3AED",
};

function money(v: number, c = "INR") {
  const sym = c === "INR" ? "₹" : c + " ";
  return sym + (v ?? 0).toLocaleString();
}
function fmtDate(d: string | null) {
  if (!d) return "—";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function PortalOverview() {
  const { token, client, loading: authLoading, isAuthenticated } = useClientAuth();
  const router = useRouter();
  const [data, setData] = useState<Overview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace("/portal/login");
  }, [authLoading, isAuthenticated, router]);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/client/overview`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { if (token) load(); }, [token, load]);

  if (authLoading || (!isAuthenticated && loading)) {
    return <p className="cp-loading">Loading…</p>;
  }

  return (
    <div>
      <h1 className="cp-h1">Welcome{client?.name ? `, ${client.name.split(" ")[0]}` : ""} 👋</h1>
      <p className="cp-lead">Here&apos;s an overview of your account with TechGeekStudio.</p>

      {/* Stats */}
      <div className="cp-stats">
        <div className="cp-stat"><span className="cp-stat-v">{data?.invoices.total ?? "—"}</span><span className="cp-stat-l">Invoices</span></div>
        <div className="cp-stat"><span className="cp-stat-v" style={{ color: "#2563EB" }}>{data?.invoices.paid ?? "—"}</span><span className="cp-stat-l">Paid</span></div>
        <div className="cp-stat"><span className="cp-stat-v" style={{ color: "#7C3AED" }}>{data?.invoices.due ?? "—"}</span><span className="cp-stat-l">Due</span></div>
        <div className="cp-stat"><span className="cp-stat-v" style={{ color: "#FFB800" }}>{data ? money(data.invoices.outstanding) : "—"}</span><span className="cp-stat-l">Outstanding</span></div>
      </div>

      {/* Recent invoices */}
      <section className="cp-section">
        <div className="cp-section-head">
          <h2>Recent invoices</h2>
          <Link href="/portal/invoices" className="cp-viewall">View all →</Link>
        </div>
        {loading ? <p className="cp-muted">Loading…</p>
          : !data?.recent_invoices.length ? <p className="cp-muted">No invoices yet.</p>
          : (
            <div className="cp-table-wrap">
              <table className="cp-table">
                <thead><tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>
                  {data.recent_invoices.map((iv) => (
                    <tr key={iv.id}>
                      <td className="cp-mono">{iv.invoice_number}</td>
                      <td>{fmtDate(iv.created_at)}</td>
                      <td>{money(iv.total, iv.currency)}</td>
                      <td><span className="cp-badge" style={{ color: STATUS_COLOR[iv.status] || "#8888AA" }}>{iv.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
      </section>

      {/* Projects */}
      {!!data?.projects.length && (
        <section className="cp-section">
          <h2>Project status</h2>
          <div className="cp-table-wrap">
            <table className="cp-table">
              <thead><tr><th>Task</th><th>Priority</th><th>Due</th><th>Status</th></tr></thead>
              <tbody>
                {data.projects.map((p) => (
                  <tr key={p.id}>
                    <td>{p.title}</td>
                    <td style={{ textTransform: "capitalize" }}>{p.priority}</td>
                    <td>{fmtDate(p.due_date)}</td>
                    <td><span className="cp-badge" style={{ color: STATUS_COLOR[p.status] || "#8888AA" }}>{String(p.status).replace("_", " ")}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <style>{`
        .cp-loading, .cp-muted { color: var(--color-text-secondary, #8888AA); font-size: 0.9rem; }
        .cp-h1 { font-size: clamp(1.6rem, 4vw, 2.2rem); margin: 0 0 0.4rem; }
        .cp-lead { color: var(--color-text-secondary, #8888AA); margin: 0 0 2rem; }
        .cp-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; margin-bottom: 2.5rem; }
        .cp-stat { background: var(--color-bg-card, rgba(255,255,255,0.03)); border: 1px solid var(--color-border, rgba(255,255,255,0.08)); border-radius: 14px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.25rem; }
        .cp-stat-v { font-size: 1.6rem; font-weight: 800; }
        .cp-stat-l { font-size: 0.75rem; color: var(--color-text-secondary, #8888AA); text-transform: uppercase; letter-spacing: 0.05em; }
        .cp-section { margin-bottom: 2.5rem; }
        .cp-section-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .cp-section h2 { font-size: 1.2rem; margin: 0 0 1rem; }
        .cp-section-head h2 { margin: 0; }
        .cp-viewall { color: #2563EB; text-decoration: none; font-size: 0.85rem; font-weight: 600; }
        .cp-table-wrap { background: var(--color-bg-card, rgba(255,255,255,0.03)); border: 1px solid var(--color-border, rgba(255,255,255,0.08)); border-radius: 12px; overflow-x: auto; }
        .cp-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
        .cp-table th { text-align: left; padding: 0.8rem 1rem; color: var(--color-text-muted, #666); font-weight: 600; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--color-border, rgba(255,255,255,0.08)); }
        .cp-table td { padding: 0.8rem 1rem; border-bottom: 1px solid var(--color-border, rgba(255,255,255,0.06)); }
        .cp-table tr:last-child td { border-bottom: none; }
        .cp-mono { font-family: var(--font-mono, monospace); }
        .cp-badge { font-size: 0.75rem; font-weight: 700; text-transform: capitalize; }
      `}</style>
    </div>
  );
}

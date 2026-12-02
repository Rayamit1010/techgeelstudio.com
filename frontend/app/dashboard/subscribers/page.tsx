"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface Subscriber {
  id: number;
  name: string | null;
  email: string;
  source_page: string | null;
  unsubscribed_at: string | null;
  created_at: string;
}
interface SubStats {
  total: number;
  active: number;
  unsubscribed: number;
  this_week: number;
}

const STATUS_OPTIONS = ["all", "active", "unsubscribed"] as const;
type StatusFilter = (typeof STATUS_OPTIONS)[number];

function fmtDate(d: string | null): string {
  if (!d) return "—";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function SubscribersPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [subs, setSubs] = useState<Subscriber[]>([]);
  const [stats, setStats] = useState<SubStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const fetchAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "200" });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("search", search.trim());
      const [listRes, statRes] = await Promise.allSettled([
        fetch(`${BACKEND}/api/dashboard/subscribers?${params}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${BACKEND}/api/dashboard/subscribers/stats`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (listRes.status === "fulfilled") {
        const data = await listRes.value.json();
        setSubs(data?.data || data || []);
      }
      if (statRes.status === "fulfilled") {
        setStats(await statRes.value.json());
      }
    } catch {
      setSubs([]);
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, search, BACKEND]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const unsubscribe = async (id: number) => {
    if (!token || !confirm("Mark this subscriber as unsubscribed? They will stop receiving emails.")) return;
    setBusyId(id);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/subscribers/${id}/unsubscribe`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) { alert("Couldn't unsubscribe that person - please try again."); await fetchAll(); return; }
      await fetchAll();
    } finally {
      setBusyId(null);
    }
  };

  const downloadCsv = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/subscribers/export`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      /* no-op */
    }
  };

  return (
    <div className="sb-wrap">
      <div className="sb-head">
        <div>
          <h1>Newsletter Subscribers</h1>
          <p>Everyone who opted in via the site newsletter form.</p>
        </div>
        <div className="sb-head__actions">
          <button className="sb-btn" onClick={downloadCsv} disabled={loading || !subs.length}>⬇ Export CSV</button>
          <button className="sb-btn" onClick={fetchAll} disabled={loading}>{loading ? "Loading…" : "↻ Refresh"}</button>
        </div>
      </div>

      {/* Stats */}
      <div className="sb-stats">
        <div className="sb-stat"><span className="sb-stat__v">{stats?.total ?? "—"}</span><span className="sb-stat__l">Total</span></div>
        <div className="sb-stat"><span className="sb-stat__v" style={{ color: "#2563EB" }}>{stats?.active ?? "—"}</span><span className="sb-stat__l">Active</span></div>
        <div className="sb-stat"><span className="sb-stat__v" style={{ color: "#7C3AED" }}>{stats?.unsubscribed ?? "—"}</span><span className="sb-stat__l">Unsubscribed</span></div>
        <div className="sb-stat"><span className="sb-stat__v" style={{ color: "#4338CA" }}>{stats?.this_week ?? "—"}</span><span className="sb-stat__l">New this week</span></div>
      </div>

      {/* Controls */}
      <div className="sb-controls">
        <div className="sb-filters">
          {STATUS_OPTIONS.map((s) => (
            <button key={s} className={`sb-fbtn ${statusFilter === s ? "active" : ""}`} onClick={() => setStatusFilter(s)}>
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <input
          className="sb-search"
          placeholder="Search email or name…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="sb-table-wrap">
        {loading ? (
          <div className="sb-empty">Loading subscribers…</div>
        ) : subs.length === 0 ? (
          <div className="sb-empty">No subscribers yet. Once someone signs up via the newsletter form, they show up here.</div>
        ) : (
          <table className="sb-table">
            <thead>
              <tr><th>#</th><th>Email</th><th>Name</th><th>Subscribed</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {subs.map((s) => {
                const active = !s.unsubscribed_at;
                return (
                  <tr key={s.id}>
                    <td className="sb-mono">{s.id}</td>
                    <td className="sb-email">{s.email}</td>
                    <td>{s.name && s.name !== "Subscriber" ? s.name : "—"}</td>
                    <td>{fmtDate(s.created_at)}</td>
                    <td>
                      <span className="sb-badge" style={active
                        ? { color: "#2563EB", background: "rgba(37,99,235,0.12)" }
                        : { color: "#7C3AED", background: "rgba(124,58,237,0.12)" }}>
                        {active ? "active" : "unsubscribed"}
                      </span>
                    </td>
                    <td>
                      {active && (
                        <button className="sb-unsub" onClick={() => unsubscribe(s.id)} disabled={busyId === s.id}>
                          {busyId === s.id ? "…" : "Unsubscribe"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <style>{`
        .sb-wrap { padding: 1.5rem; }
        .sb-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
        .sb-head h1 { font-size: 1.5rem; font-weight: 800; margin: 0; }
        .sb-head p { color: var(--color-text-secondary); font-size: 0.875rem; margin: 0.25rem 0 0; }
        .sb-head__actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .sb-btn { background: rgba(15, 23, 42, 0.05); border: 1px solid var(--color-border); color: var(--color-text-primary); border-radius: 8px; padding: 0.5rem 1rem; font-size: 0.85rem; cursor: pointer; }
        .sb-btn:hover:not(:disabled) { border-color: var(--color-mint); }
        .sb-btn:disabled { opacity: 0.5; cursor: default; }
        .sb-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
        .sb-stat { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.25rem; }
        .sb-stat__v { font-family: var(--font-display); font-size: 1.5rem; font-weight: 800; color: var(--color-text-primary); }
        .sb-stat__l { font-size: 0.75rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .sb-controls { display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.25rem; }
        .sb-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .sb-fbtn { padding: 0.4rem 1rem; border-radius: 100px; border: 1px solid var(--color-border); background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 0.8rem; }
        .sb-fbtn.active { background: var(--color-mint); color: #000; border-color: var(--color-mint); font-weight: 700; }
        .sb-search { flex: 1; min-width: 200px; max-width: 320px; background: rgba(15, 23, 42, 0.05); border: 1px solid var(--color-border); border-radius: 8px; padding: 0.5rem 0.85rem; color: var(--color-text-primary); font-size: 0.85rem; outline: none; }
        .sb-search:focus { border-color: var(--color-mint); }
        .sb-table-wrap { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; overflow-x: auto; }
        .sb-empty { padding: 3rem; text-align: center; color: var(--color-text-secondary); font-size: 0.9rem; }
        .sb-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
        .sb-table th { text-align: left; padding: 0.85rem 1rem; color: var(--color-text-muted); font-weight: 600; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--color-border); }
        .sb-table td { padding: 0.85rem 1rem; border-bottom: 1px solid var(--color-border); }
        .sb-table tr:last-child td { border-bottom: none; }
        .sb-mono { font-family: var(--font-mono); color: var(--color-text-muted); }
        .sb-email { font-weight: 600; color: var(--color-text-primary); }
        .sb-badge { font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 100px; }
        .sb-unsub { background: transparent; border: 1px solid rgba(124,58,237,0.25); color: #7C3AED; border-radius: 8px; padding: 0.35rem 0.75rem; font-size: 0.75rem; font-weight: 600; cursor: pointer; white-space: nowrap; }
        .sb-unsub:hover:not(:disabled) { background: rgba(124,58,237,0.1); }
        .sb-unsub:disabled { opacity: 0.5; cursor: default; }
      `}</style>
    </div>
  );
}

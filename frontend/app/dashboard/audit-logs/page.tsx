"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

// ─── Types ────────────────────────────────────────────────────────────────────

interface AuditEntry {
  id: number;
  action: string;
  module: string | null;
  model_type: string | null;
  model_id: number | null;
  old_values: Record<string, unknown> | null;
  new_values: Record<string, unknown> | null;
  ip_address: string | null;
  route: string | null;
  created_at: string;
  user: { id: number; name: string; email: string } | null;
}

interface Meta { current_page: number; last_page: number; total: number; per_page: number }

// ─── Constants ────────────────────────────────────────────────────────────────

const KNOWN_MODULES = [
  "leads", "blogs", "portfolio", "invoices", "pages",
  "seo", "agents", "settings", "api_keys", "chatbot",
  "email", "social", "users", "whatsapp",
];

const KNOWN_ACTIONS = [
  "created", "updated", "deleted", "published", "archived",
  "sent", "status_changed", "toggled", "ran", "approved",
  "dismissed", "logged_in", "logged_out", "exported",
];

const ACTION_COLOR: Record<string, string> = {
  created:        "#0AFF9D",
  published:      "#0AFF9D",
  approved:       "#0AFF9D",
  updated:        "#7B2FFF",
  toggled:        "#7B2FFF",
  status_changed: "#7B2FFF",
  sent:           "#5B8FF9",
  ran:            "#5B8FF9",
  exported:       "#5B8FF9",
  deleted:        "#FF3CAC",
  dismissed:      "#FF3CAC",
  archived:       "#FF9D00",
  logged_in:      "#8888AA",
  logged_out:     "#8888AA",
};

const ACTION_BG: Record<string, string> = {
  created:        "rgba(10,255,157,0.12)",
  published:      "rgba(10,255,157,0.12)",
  approved:       "rgba(10,255,157,0.12)",
  updated:        "rgba(123,47,255,0.12)",
  toggled:        "rgba(123,47,255,0.12)",
  status_changed: "rgba(123,47,255,0.12)",
  sent:           "rgba(91,143,249,0.12)",
  ran:            "rgba(91,143,249,0.12)",
  exported:       "rgba(91,143,249,0.12)",
  deleted:        "rgba(255,60,172,0.12)",
  dismissed:      "rgba(255,60,172,0.12)",
  archived:       "rgba(255,157,0,0.12)",
  logged_in:      "rgba(136,136,170,0.12)",
  logged_out:     "rgba(136,136,170,0.12)",
};

function timeAgo(d: string): string {
  const diff = Date.now() - new Date(d).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function fmtTime(d: string): string {
  return new Date(d).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function shortModel(type: string | null): string {
  if (!type) return "";
  // "App\Models\Lead" → "Lead"
  const parts = type.split("\\");
  return parts[parts.length - 1];
}

// ─── DiffViewer ───────────────────────────────────────────────────────────────

function DiffViewer({ entry }: { entry: AuditEntry }) {
  const old_ = entry.old_values;
  const new_ = entry.new_values;
  if (!old_ && !new_) return <p className="al-diff-empty">No field-level diff recorded.</p>;

  const allKeys = Array.from(new Set([
    ...Object.keys(old_ ?? {}),
    ...Object.keys(new_ ?? {}),
  ]));

  if (allKeys.length === 0) return <p className="al-diff-empty">No changes recorded.</p>;

  return (
    <table className="al-diff-table">
      <thead>
        <tr>
          <th>Field</th>
          <th>Before</th>
          <th>After</th>
        </tr>
      </thead>
      <tbody>
        {allKeys.map(k => {
          const ov = JSON.stringify((old_ ?? {})[k] ?? null);
          const nv = JSON.stringify((new_ ?? {})[k] ?? null);
          const changed = ov !== nv;
          return (
            <tr key={k} className={changed ? "al-diff-row changed" : "al-diff-row"}>
              <td className="al-diff-key">{k}</td>
              <td className="al-diff-old">{ov === "null" ? <span className="al-nil">—</span> : <code>{ov.slice(0, 120)}</code>}</td>
              <td className="al-diff-new">{nv === "null" ? <span className="al-nil">—</span> : <code>{nv.slice(0, 120)}</code>}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AuditLogsPage() {
  const { token } = useAuth() as { token: string | null };

  const [entries, setEntries]     = useState<AuditEntry[]>([]);
  const [meta, setMeta]           = useState<Meta | null>(null);
  const [loading, setLoading]     = useState(true);
  const [page, setPage]           = useState(1);
  const [filterModule, setFilterModule] = useState("");
  const [filterAction, setFilterAction] = useState("");
  const [limit, setLimit]         = useState(50);
  const [expanded, setExpanded]   = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: String(limit), page: String(page) });
      if (filterModule) params.set("module", filterModule);
      if (filterAction) params.set("action", filterAction);

      const res = await fetch(`${BACKEND}/api/dashboard/audit-logs?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load audit logs");
      const json = await res.json();
      setEntries(json.data ?? []);
      setMeta(json.meta ?? null);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [token, page, filterModule, filterAction, limit]);

  useEffect(() => { load(); }, [load]);

  // Reset to page 1 when filters change
  useEffect(() => { setPage(1); }, [filterModule, filterAction, limit]);

  const totalToday = entries.filter(e => {
    const d = new Date(e.created_at);
    const now = new Date();
    return d.getDate() === now.getDate() && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const uniqueUsers = new Set(entries.map(e => e.user?.id).filter(Boolean)).size;
  const uniqueModules = new Set(entries.map(e => e.module).filter(Boolean)).size;

  return (
    <div className="al-page">

      {/* Header */}
      <div className="al-header">
        <div>
          <h1 className="al-title">Audit Log</h1>
          <p className="al-sub">Every dashboard action, timestamped and attributed</p>
        </div>
        <button
          className="btn btn-outline"
          onClick={load}
          style={{ fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "0.4rem" }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M23 4v6h-6"/><path d="M1 20v-6h6"/>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
          </svg>
          Refresh
        </button>
      </div>

      {/* Stats strip */}
      <div className="al-stats">
        {[
          { label: "Total (this page)", value: entries.length, color: "#F0F0FF" },
          { label: "Total records", value: meta?.total ?? "—", color: "#0AFF9D" },
          { label: "On this page today", value: totalToday, color: "#7B2FFF" },
          { label: "Unique users", value: uniqueUsers, color: "#FFB800" },
          { label: "Modules touched", value: uniqueModules, color: "#5B8FF9" },
        ].map(({ label, value, color }) => (
          <div key={label} className="al-stat card">
            <div className="al-stat-val" style={{ color }}>{value}</div>
            <div className="al-stat-label">{label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="al-filters card">
        <div className="al-filter-group">
          <label className="al-filter-label">Module</label>
          <select
            className="al-select"
            value={filterModule}
            onChange={e => setFilterModule(e.target.value)}
          >
            <option value="">All modules</option>
            {KNOWN_MODULES.map(m => (
              <option key={m} value={m}>{m.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</option>
            ))}
          </select>
        </div>

        <div className="al-filter-group">
          <label className="al-filter-label">Action</label>
          <select
            className="al-select"
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
          >
            <option value="">All actions</option>
            {KNOWN_ACTIONS.map(a => (
              <option key={a} value={a}>{a.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}</option>
            ))}
          </select>
        </div>

        <div className="al-filter-group">
          <label className="al-filter-label">Per page</label>
          <select
            className="al-select"
            value={limit}
            onChange={e => setLimit(Number(e.target.value))}
          >
            {[25, 50, 100, 200].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>

        {(filterModule || filterAction) && (
          <button
            className="al-clear-btn"
            onClick={() => { setFilterModule(""); setFilterAction(""); }}
          >
            ✕ Clear filters
          </button>
        )}

        <div className="al-filter-info">
          {meta && (
            <span>
              {meta.total.toLocaleString()} total
              {filterModule && ` · ${filterModule}`}
              {filterAction && ` · ${filterAction}`}
            </span>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="al-table-wrap card">
        {loading ? (
          <div className="al-loading">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ animation: "alSpin 0.7s linear infinite" }}>
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
            </svg>
            Loading audit log…
          </div>
        ) : entries.length === 0 ? (
          <div className="al-empty">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" style={{ opacity: 0.3 }}>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <span>No audit log entries{filterModule || filterAction ? " matching these filters" : " yet"}.</span>
          </div>
        ) : (
          <table className="al-table">
            <thead>
              <tr>
                <th>When</th>
                <th>Who</th>
                <th>Action</th>
                <th>Module</th>
                <th>Subject</th>
                <th>Route</th>
                <th>IP</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {entries.map(entry => {
                const isExpanded = expanded === entry.id;
                const hasDiff = !!(entry.old_values || entry.new_values);
                const actionColor = ACTION_COLOR[entry.action] ?? "#8888AA";
                const actionBg    = ACTION_BG[entry.action]    ?? "rgba(136,136,170,0.12)";

                return (
                  <>
                    <tr
                      key={entry.id}
                      className={`al-row${isExpanded ? " al-row-expanded" : ""}${hasDiff ? " al-row-clickable" : ""}`}
                      onClick={() => hasDiff && setExpanded(isExpanded ? null : entry.id)}
                    >
                      <td className="al-td-time">
                        <span className="al-time-ago">{timeAgo(entry.created_at)}</span>
                        <span className="al-time-full">{fmtTime(entry.created_at)}</span>
                      </td>
                      <td className="al-td-user">
                        {entry.user ? (
                          <div className="al-user">
                            <div className="al-avatar">{entry.user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}</div>
                            <div>
                              <div className="al-user-name">{entry.user.name}</div>
                              <div className="al-user-email">{entry.user.email}</div>
                            </div>
                          </div>
                        ) : (
                          <span className="al-system">System</span>
                        )}
                      </td>
                      <td>
                        <span className="al-action-pill" style={{ color: actionColor, background: actionBg }}>
                          {entry.action.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td>
                        {entry.module && (
                          <span className="al-module-pill">
                            {entry.module.replace(/_/g, " ")}
                          </span>
                        )}
                      </td>
                      <td className="al-td-subject">
                        {entry.model_type && (
                          <span className="al-subject">
                            <span className="al-model-type">{shortModel(entry.model_type)}</span>
                            {entry.model_id && <span className="al-model-id">#{entry.model_id}</span>}
                          </span>
                        )}
                      </td>
                      <td className="al-td-route">
                        {entry.route && (
                          <code className="al-route">{entry.route}</code>
                        )}
                      </td>
                      <td className="al-td-ip">
                        <span className="al-ip">{entry.ip_address ?? "—"}</span>
                      </td>
                      <td className="al-td-expand">
                        {hasDiff && (
                          <button className={`al-expand-btn${isExpanded ? " open" : ""}`} title="View diff">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <polyline points={isExpanded ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} />
                            </svg>
                          </button>
                        )}
                      </td>
                    </tr>

                    {isExpanded && hasDiff && (
                      <tr key={`${entry.id}-diff`} className="al-diff-row-wrap">
                        <td colSpan={8} className="al-diff-cell">
                          <div className="al-diff-panel">
                            <div className="al-diff-header">
                              Field-level diff —{" "}
                              <strong>{shortModel(entry.model_type)} #{entry.model_id}</strong>
                              {" · "}{entry.action.replace(/_/g, " ")}
                              {" · "}<span style={{ color: "var(--color-text-muted)" }}>{fmtTime(entry.created_at)}</span>
                            </div>
                            <DiffViewer entry={entry} />
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="al-pagination">
          <button
            className="btn btn-outline"
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page <= 1 || loading}
            style={{ fontSize: "0.82rem" }}
          >
            ← Previous
          </button>
          <span className="al-page-info">
            Page <strong>{meta.current_page}</strong> of <strong>{meta.last_page}</strong>
            <span className="al-page-total"> · {meta.total.toLocaleString()} total</span>
          </span>
          <button
            className="btn btn-outline"
            onClick={() => setPage(p => Math.min(meta.last_page, p + 1))}
            disabled={page >= meta.last_page || loading}
            style={{ fontSize: "0.82rem" }}
          >
            Next →
          </button>
        </div>
      )}

      <style>{`
        @keyframes alSpin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }

        .al-page { display: flex; flex-direction: column; gap: 1.25rem; }

        .al-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; flex-wrap: wrap; }
        .al-title  { font-size: 1.65rem; font-weight: 800; color: var(--color-text-primary); margin: 0 0 0.25rem; }
        .al-sub    { font-size: 0.82rem; color: var(--color-text-muted); margin: 0; }

        /* Stats */
        .al-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 1rem; }
        .al-stat   { padding: 1rem 1.1rem; }
        .al-stat-val   { font-size: 1.6rem; font-weight: 800; line-height: 1; }
        .al-stat-label { font-size: 0.68rem; color: var(--color-text-muted); margin-top: 0.3rem; text-transform: uppercase; letter-spacing: 0.05em; }

        /* Filters */
        .al-filters { display: flex; align-items: center; gap: 1rem; padding: 0.875rem 1.1rem; flex-wrap: wrap; }
        .al-filter-group { display: flex; align-items: center; gap: 0.5rem; }
        .al-filter-label { font-size: 0.72rem; font-weight: 600; color: var(--color-text-muted); white-space: nowrap; }
        .al-select {
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 7px; padding: 0.35rem 0.75rem;
          font-size: 0.78rem; color: var(--color-text-primary); cursor: pointer;
          transition: border-color .15s;
        }
        .al-select:focus { outline: none; border-color: rgba(10,255,157,0.4); }
        .al-clear-btn {
          background: transparent; border: 1px solid rgba(255,60,172,0.3);
          border-radius: 7px; padding: 0.35rem 0.75rem;
          font-size: 0.72rem; color: #FF3CAC; cursor: pointer; transition: all .15s;
          white-space: nowrap;
        }
        .al-clear-btn:hover { background: rgba(255,60,172,0.1); }
        .al-filter-info { margin-left: auto; font-size: 0.72rem; color: var(--color-text-muted); }

        /* Table wrap */
        .al-table-wrap { overflow: auto; padding: 0; }
        .al-loading {
          display: flex; align-items: center; gap: 0.75rem; justify-content: center;
          padding: 3rem; font-size: 0.85rem; color: var(--color-text-muted);
        }
        .al-empty {
          display: flex; flex-direction: column; align-items: center; gap: 0.75rem;
          padding: 3rem; color: var(--color-text-muted); font-size: 0.85rem;
        }

        /* Table */
        .al-table { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
        .al-table thead th {
          padding: 0.625rem 1rem; text-align: left;
          font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em;
          color: var(--color-text-muted); border-bottom: 1px solid var(--color-border);
          white-space: nowrap; background: var(--color-bg-card);
          position: sticky; top: 0; z-index: 1;
        }
        .al-row td { padding: 0.625rem 1rem; border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: middle; }
        .al-row:last-child td { border-bottom: none; }
        .al-row-clickable { cursor: pointer; }
        .al-row-clickable:hover td { background: rgba(255,255,255,0.02); }
        .al-row-expanded td { background: rgba(10,255,157,0.03); }

        /* Cells */
        .al-td-time { white-space: nowrap; min-width: 110px; }
        .al-time-ago  { display: block; font-size: 0.75rem; font-weight: 600; color: var(--color-text-primary); }
        .al-time-full { display: block; font-size: 0.62rem; color: var(--color-text-muted); margin-top: 1px; }

        .al-user { display: flex; align-items: center; gap: 0.5rem; }
        .al-avatar {
          width: 26px; height: 26px; border-radius: 50%;
          background: rgba(123,47,255,0.15); color: #7B2FFF;
          font-size: 0.6rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
        }
        .al-user-name  { font-size: 0.75rem; font-weight: 600; color: var(--color-text-primary); white-space: nowrap; }
        .al-user-email { font-size: 0.62rem; color: var(--color-text-muted); white-space: nowrap; }
        .al-system { font-size: 0.72rem; color: var(--color-text-muted); font-style: italic; }

        .al-action-pill {
          display: inline-flex; align-items: center;
          font-size: 0.68rem; font-weight: 700; padding: 0.2rem 0.6rem;
          border-radius: 100px; white-space: nowrap; text-transform: capitalize;
        }
        .al-module-pill {
          display: inline-flex; align-items: center;
          font-size: 0.65rem; font-weight: 600; padding: 0.15rem 0.55rem;
          border-radius: 100px; white-space: nowrap; text-transform: capitalize;
          background: rgba(255,255,255,0.06); color: var(--color-text-secondary);
          border: 1px solid var(--color-border);
        }

        .al-subject { display: flex; align-items: center; gap: 0.3rem; }
        .al-model-type { font-size: 0.72rem; font-weight: 600; color: var(--color-text-secondary); }
        .al-model-id   { font-size: 0.65rem; color: var(--color-text-muted); }

        .al-td-route { max-width: 180px; overflow: hidden; }
        .al-route { font-size: 0.62rem; color: var(--color-text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; max-width: 160px; font-family: monospace; }

        .al-ip { font-size: 0.68rem; color: var(--color-text-muted); font-family: monospace; }

        .al-expand-btn {
          width: 22px; height: 22px; border-radius: 5px;
          background: transparent; border: 1px solid var(--color-border);
          cursor: pointer; color: var(--color-text-muted);
          display: flex; align-items: center; justify-content: center;
          transition: all .15s;
        }
        .al-expand-btn:hover, .al-expand-btn.open { background: rgba(10,255,157,0.1); border-color: rgba(10,255,157,0.4); color: #0AFF9D; }

        /* Diff panel */
        .al-diff-row-wrap td { padding: 0; }
        .al-diff-panel { padding: 1rem 1.25rem; background: rgba(10,255,157,0.03); border-top: 1px solid rgba(10,255,157,0.1); }
        .al-diff-header { font-size: 0.75rem; font-weight: 600; color: var(--color-text-secondary); margin-bottom: 0.75rem; }

        .al-diff-table { width: 100%; border-collapse: collapse; font-size: 0.72rem; }
        .al-diff-table th { text-align: left; padding: 0.3rem 0.6rem; font-size: 0.62rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); }
        .al-diff-table td { padding: 0.35rem 0.6rem; border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: top; }
        .al-diff-row.changed .al-diff-old { color: #ff6060; }
        .al-diff-row.changed .al-diff-new { color: #0AFF9D; }
        .al-diff-key  { font-weight: 600; color: var(--color-text-secondary); white-space: nowrap; font-family: monospace; font-size: 0.7rem; }
        .al-diff-old code, .al-diff-new code { font-family: monospace; font-size: 0.7rem; word-break: break-all; }
        .al-nil { color: var(--color-text-muted); font-style: italic; }
        .al-diff-empty { font-size: 0.78rem; color: var(--color-text-muted); padding: 0.5rem 0; }

        /* Pagination */
        .al-pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; padding-top: 0.25rem; }
        .al-page-info  { font-size: 0.8rem; color: var(--color-text-secondary); }
        .al-page-total { color: var(--color-text-muted); }

        /* Responsive */
        @media (max-width: 1200px) { .al-stats { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 900px) {
          .al-stats { grid-template-columns: repeat(2, 1fr); }
          .al-td-route, .al-td-ip { display: none; }
        }
        @media (max-width: 600px) {
          .al-stats { grid-template-columns: 1fr 1fr; }
          .al-td-subject { display: none; }
          .al-user-email { display: none; }
        }
      `}</style>
    </div>
  );
}

"use client";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types ────────────────────────────────────────────────────────────────────
interface GscTotals { clicks: number; impressions: number; ctr: number; avg_position: number }
interface GscTrend  { date: string; clicks: number; impressions: number; ctr: number; avg_position: number }
interface GscOverview { trend: GscTrend[]; totals: GscTotals; deltas: { clicks: number | null; impressions: number | null } }
interface PerfRow   { key: string; clicks: number; impressions: number; ctr: number; avg_position: number }
interface UrlInspect {
  url: string; verdict: string | null; coverage_state: string | null;
  indexing_state: string | null; page_fetch_state: string | null;
  last_crawl_time: string | null; crawled_as: string | null;
  google_canonical: string | null; user_canonical: string | null;
  robots_txt_state: string | null; crawl_allowed: boolean | null;
  mobile_usability: { verdict: string | null; issues: unknown[] };
  rich_results: { verdict: string | null; items: unknown[] };
}
interface Sitemap { path: string; last_submitted: string | null; last_downloaded: string | null; pages: number; indexed: number; errors: number; warnings: number; type: string }
interface Coverage { indexed_pages_90d: number; active_pages_28d: number; total_clicks_90d: number; top_indexed_pages: { url: string; clicks: number; impressions: number }[] }

// ─── Nav sections ─────────────────────────────────────────────────────────────
type Section = "overview" | "performance" | "url-inspect" | "coverage" | "sitemaps";

const NAV: { id: Section; label: string; icon: string }[] = [
  { id: "overview",    label: "Overview",        icon: "🏠" },
  { id: "performance", label: "Performance",      icon: "📈" },
  { id: "url-inspect", label: "URL Inspection",   icon: "🔍" },
  { id: "coverage",    label: "Coverage",         icon: "📄" },
  { id: "sitemaps",    label: "Sitemaps",          icon: "🗺️" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function fmt(n: number) { return n >= 1000 ? (n / 1000).toFixed(1) + "k" : String(n); }
function clr(v: string | null) {
  if (!v) return "#888";
  const lc = v.toLowerCase();
  if (lc.includes("pass") || lc.includes("valid") || lc.includes("indexed") || lc.includes("allowed")) return "#2563EB";
  if (lc.includes("fail") || lc.includes("error") || lc.includes("block")) return "#7C3AED";
  if (lc.includes("warn") || lc.includes("excluded") || lc.includes("soft_404")) return "#FFB800";
  return "#8888AA";
}

function Delta({ v }: { v: number | null }) {
  if (v === null) return null;
  const up = v >= 0;
  return (
    <span style={{ fontSize: "0.72rem", color: up ? "#2563EB" : "#7C3AED", marginLeft: 6 }}>
      {up ? "▲" : "▼"} {Math.abs(v)}%
    </span>
  );
}

// ─── Mini bar chart ───────────────────────────────────────────────────────────
function MiniBar({ data, field, color }: { data: GscTrend[]; field: keyof GscTrend; color: string }) {
  const vals = data.map(d => Number(d[field]));
  const max = Math.max(...vals, 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 60, width: "100%" }}>
      {vals.map((v, i) => (
        <div key={i} title={`${data[i]?.date}: ${v}`} style={{
          flex: 1, background: color, opacity: 0.8,
          height: `${Math.max(4, (v / max) * 100)}%`,
          borderRadius: "2px 2px 0 0", minWidth: 2,
        }} />
      ))}
    </div>
  );
}

// ─── KPI Card ─────────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, delta, color }: { label: string; value: string; sub?: string; delta?: number | null; color: string }) {
  return (
    <div style={{ background: "rgba(15,23,42,0.03)", border: "1px solid rgba(15, 23, 42, 0.08)", borderRadius: 12, padding: "1.1rem 1.25rem" }}>
      <p style={{ fontSize: "0.72rem", color: "#8888AA", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>{label}</p>
      <div style={{ display: "flex", alignItems: "baseline", gap: 4 }}>
        <span style={{ fontSize: "1.8rem", fontWeight: 700, color }}>{value}</span>
        {delta !== undefined && <Delta v={delta ?? null} />}
      </div>
      {sub && <p style={{ fontSize: "0.72rem", color: "#8888AA", marginTop: 2 }}>{sub}</p>}
    </div>
  );
}

// ─── Performance table ────────────────────────────────────────────────────────
function PerfTable({ rows, dimension }: { rows: PerfRow[]; dimension: string }) {
  const [sort, setSort] = useState<keyof PerfRow>("clicks");
  const [asc, setAsc]   = useState(false);
  const sorted = [...rows].sort((a, b) => asc ? (a[sort] > b[sort] ? 1 : -1) : (a[sort] < b[sort] ? 1 : -1));

  const toggleSort = (col: keyof PerfRow) => {
    if (sort === col) setAsc(a => !a);
    else { setSort(col); setAsc(false); }
  };

  const cols: { key: keyof PerfRow; label: string }[] = [
    { key: "key", label: dimension === "query" ? "Query" : dimension === "page" ? "Page" : dimension === "country" ? "Country" : "Device" },
    { key: "clicks", label: "Clicks" },
    { key: "impressions", label: "Impressions" },
    { key: "ctr", label: "CTR" },
    { key: "avg_position", label: "Avg. Pos" },
  ];

  return (
    <div style={{ overflowX: "auto" }}>
      <table className="gsc-table">
        <thead>
          <tr>
            {cols.map(c => (
              <th key={c.key} onClick={() => toggleSort(c.key)} style={{ cursor: "pointer", userSelect: "none" }}>
                {c.label} {sort === c.key ? (asc ? "↑" : "↓") : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr key={i}>
              <td style={{ maxWidth: 340, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#E0E0FF" }} title={row.key}>
                {dimension === "page"
                  ? <a href={row.key} target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "none" }}>{row.key.replace(/^https?:\/\/[^/]+/, "")}</a>
                  : row.key}
              </td>
              <td style={{ color: "#2563EB", fontWeight: 600 }}>{fmt(row.clicks)}</td>
              <td>{fmt(row.impressions)}</td>
              <td>{row.ctr}%</td>
              <td style={{ color: row.avg_position <= 10 ? "#2563EB" : row.avg_position <= 30 ? "#FFB800" : "#7C3AED" }}>
                {row.avg_position}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function GscPage() {
  const { token } = useAuth();
  const B = process.env.NEXT_PUBLIC_BACKEND_URL || "https://techgeekstudio.com";
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  const [section, setSection] = useState<Section>("overview");
  const [days, setDays] = useState(28);
  const [connecting, setConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const connectSearchConsole = async () => {
    if (!token || connecting) return;
    setConnecting(true);
    setConnectionError(null);

    try {
      const response = await fetch(`${B}/api/dashboard/gsc/auth-url`, { headers });
      const result = await response.json();
      if (!response.ok || typeof result.auth_url !== "string") {
        throw new Error(result.message || "Unable to start Google authorization.");
      }

      window.location.assign(result.auth_url);
    } catch (error) {
      setConnectionError(error instanceof Error ? error.message : "Unable to start Google authorization.");
      setConnecting(false);
    }
  };

  // Overview
  const [overview, setOverview]   = useState<GscOverview | null>(null);
  const [ovSource, setOvSource]   = useState("loading");

  // Performance
  const [perfDim, setPerfDim]     = useState("query");
  const [perfSort, setPerfSort]   = useState("clicks");
  const [perfRows, setPerfRows]   = useState<PerfRow[]>([]);
  const [perfLoading, setPerfLoading] = useState(false);

  // URL Inspection
  const [inspectUrl, setInspectUrl]   = useState("");
  const [inspecting, setInspecting]   = useState(false);
  const [inspectResult, setInspectResult] = useState<UrlInspect | null>(null);
  const [inspectError, setInspectError]   = useState<string | null>(null);

  // Sitemaps
  const [sitemaps, setSitemaps]   = useState<Sitemap[]>([]);
  const [smSource, setSmSource]   = useState("loading");

  // Coverage
  const [coverage, setCoverage]   = useState<Coverage | null>(null);
  const [cvSource, setCvSource]   = useState("loading");

  // ── Fetchers ─────────────────────────────────────────────────────────────
  const loadOverview = useCallback(async () => {
    if (!token) return;
    setOvSource("loading");
    try {
      const r = await fetch(`${B}/api/dashboard/gsc/overview?days=${days}`, { headers });
      const j = await r.json();
      setOverview(j.data);
      setOvSource(j.source ?? "error");
    } catch { setOvSource("error"); }
  }, [token, B, days]);

  const loadPerf = useCallback(async () => {
    if (!token) return;
    setPerfLoading(true);
    try {
      const r = await fetch(`${B}/api/dashboard/gsc/performance?days=${days}&dimension=${perfDim}&sort=${perfSort}&limit=100`, { headers });
      const j = await r.json();
      setPerfRows(j.data ?? []);
    } catch { /* ignore */ }
    finally { setPerfLoading(false); }
  }, [token, B, days, perfDim, perfSort]);

  const loadSitemaps = useCallback(async () => {
    if (!token) return;
    setSmSource("loading");
    try {
      const r = await fetch(`${B}/api/dashboard/gsc/sitemaps`, { headers });
      const j = await r.json();
      setSitemaps(j.data ?? []);
      setSmSource(j.source ?? "error");
    } catch { setSmSource("error"); }
  }, [token, B]);

  const loadCoverage = useCallback(async () => {
    if (!token) return;
    setCvSource("loading");
    try {
      const r = await fetch(`${B}/api/dashboard/gsc/coverage`, { headers });
      const j = await r.json();
      setCoverage(j.data);
      setCvSource(j.source ?? "error");
    } catch { setCvSource("error"); }
  }, [token, B]);

  const doInspect = async () => {
    if (!inspectUrl.trim() || inspecting) return;
    setInspecting(true); setInspectResult(null); setInspectError(null);
    try {
      const r = await fetch(`${B}/api/dashboard/gsc/url-inspect?url=${encodeURIComponent(inspectUrl.trim())}`, { headers });
      const j = await r.json();
      if (j.source === "not_configured") { setInspectError(j.message); }
      else if (j.source === "error")     { setInspectError(j.message ?? "Inspection failed"); }
      else                               { setInspectResult(j.data); }
    } catch (e: unknown) { setInspectError(e instanceof Error ? e.message : "Unknown error"); }
    finally { setInspecting(false); }
  };

  useEffect(() => { loadOverview(); }, [loadOverview]);
  useEffect(() => { if (section === "performance") loadPerf(); }, [section, loadPerf]);
  useEffect(() => { if (section === "sitemaps")    loadSitemaps(); }, [section, loadSitemaps]);
  useEffect(() => { if (section === "coverage")    loadCoverage(); }, [section, loadCoverage]);

  const notConfigured = ovSource === "not_configured";
  const [oauthResult, setOauthResult] = useState<URLSearchParams | null>(null);
  useEffect(() => {
    setOauthResult(new URLSearchParams(window.location.search));
  }, []);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="gsc-wrap">
      {/* Left sidebar */}
      <nav className="gsc-nav">
        <div className="gsc-nav-title">Search Console</div>
        {NAV.map(n => (
          <button
            key={n.id}
            className={`gsc-nav-item${section === n.id ? " active" : ""}`}
            onClick={() => setSection(n.id)}
          >
            <span className="gsc-nav-icon">{n.icon}</span>
            {n.label}
          </button>
        ))}

        <div style={{ marginTop: "auto", padding: "1rem" }}>
          <div style={{ fontSize: "0.7rem", color: "#555", marginBottom: 6 }}>DATE RANGE</div>
          {[7, 28, 90].map(d => (
            <button key={d}
              onClick={() => setDays(d)}
              style={{
                display: "block", width: "100%", textAlign: "left",
                background: days === d ? "rgba(37,99,235,0.12)" : "transparent",
                color: days === d ? "#2563EB" : "#8888AA",
                border: "none", borderRadius: 6, padding: "0.3rem 0.6rem",
                cursor: "pointer", fontSize: "0.78rem", marginBottom: 2,
              }}
            >Last {d} days</button>
          ))}
        </div>
      </nav>

      {/* Main content */}
      <main className="gsc-main">

        {/* ── Not configured banner ── */}
        <div className="gsc-banner">
          <button type="button" onClick={connectSearchConsole} disabled={!token || connecting}>
            {connecting ? "Opening Google…" : "Connect Google Search Console"}
          </button>
          {connectionError && <span role="alert">{connectionError}</span>}
          {oauthResult?.get("gsc") === "error" && (
            <span role="alert">
              {oauthResult.get("reason") === "property_access"
                ? "The selected Google account could not access the configured Search Console property."
                : "Google authorization failed. Try connecting again."}
            </span>
          )}
        </div>

        {notConfigured && (
          <div className="gsc-banner">
            <span>⚠️</span>
            <span>Search Console data is unavailable. Check the property in <a href="/dashboard/api-keys" style={{ color: "#2563EB" }}>API Keys</a> and connect with the Google account that has access.</span>
          </div>
        )}

        {/* ── OVERVIEW ── */}
        {section === "overview" && (
          <div>
            <div className="gsc-header">
              <h1 className="gsc-title">Overview</h1>
              <button className="btn btn-outline gsc-refresh" onClick={loadOverview} style={{ fontSize: "0.78rem" }}>
                ↻ Refresh
              </button>
            </div>

            {ovSource === "loading" && <div className="gsc-loading"><div className="spinner-xs" /> Loading…</div>}

            {overview && (
              <>
                <div className="gsc-kpi-grid">
                  <KpiCard label="Total Clicks"       value={fmt(overview.totals.clicks)}      delta={overview.deltas.clicks}      color="#2563EB" />
                  <KpiCard label="Total Impressions"  value={fmt(overview.totals.impressions)} delta={overview.deltas.impressions} color="#4338CA" />
                  <KpiCard label="Average CTR"        value={`${overview.totals.ctr}%`}                                           color="#7C3AED" />
                  <KpiCard label="Average Position"   value={`${overview.totals.avg_position}`} sub="Lower is better"            color="#FFB800" />
                </div>

                <div className="gsc-chart-row">
                  <div className="gsc-chart-card">
                    <p className="gsc-chart-lbl">Clicks</p>
                    <MiniBar data={overview.trend} field="clicks" color="#2563EB" />
                  </div>
                  <div className="gsc-chart-card">
                    <p className="gsc-chart-lbl">Impressions</p>
                    <MiniBar data={overview.trend} field="impressions" color="#4338CA" />
                  </div>
                  <div className="gsc-chart-card">
                    <p className="gsc-chart-lbl">CTR %</p>
                    <MiniBar data={overview.trend} field="ctr" color="#7C3AED" />
                  </div>
                  <div className="gsc-chart-card">
                    <p className="gsc-chart-lbl">Avg Position</p>
                    <MiniBar data={overview.trend} field="avg_position" color="#FFB800" />
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── PERFORMANCE ── */}
        {section === "performance" && (
          <div>
            <div className="gsc-header">
              <h1 className="gsc-title">Performance</h1>
              <div style={{ display: "flex", gap: 8 }}>
                <select className="gsc-select" value={perfDim} onChange={e => setPerfDim(e.target.value)}>
                  <option value="query">Queries</option>
                  <option value="page">Pages</option>
                  <option value="country">Countries</option>
                  <option value="device">Devices</option>
                </select>
                <select className="gsc-select" value={perfSort} onChange={e => setPerfSort(e.target.value)}>
                  <option value="clicks">Sort: Clicks</option>
                  <option value="impressions">Sort: Impressions</option>
                  <option value="ctr">Sort: CTR</option>
                  <option value="position">Sort: Position</option>
                </select>
                <button className="btn btn-outline gsc-refresh" onClick={loadPerf} style={{ fontSize: "0.78rem" }}>↻</button>
              </div>
            </div>

            {perfLoading
              ? <div className="gsc-loading"><div className="spinner-xs" /> Loading…</div>
              : perfRows.length > 0
                ? <PerfTable rows={perfRows} dimension={perfDim} />
                : <div className="gsc-empty">No data yet for this dimension.</div>
            }
          </div>
        )}

        {/* ── URL INSPECTION ── */}
        {section === "url-inspect" && (
          <div>
            <div className="gsc-header">
              <h1 className="gsc-title">URL Inspection</h1>
            </div>
            <p style={{ color: "#8888AA", marginBottom: "1rem", fontSize: "0.85rem" }}>
              Enter any URL from your site to check its indexing status in Google Search.
            </p>
            <div className="gsc-inspect-bar">
              <input
                className="gsc-inspect-input"
                type="url"
                placeholder="https://techgeekstudio.com/blog/example"
                value={inspectUrl}
                onChange={e => setInspectUrl(e.target.value)}
                onKeyDown={e => e.key === "Enter" && doInspect()}
              />
              <button className="btn btn-primary" onClick={doInspect} disabled={inspecting} style={{ padding: "0.6rem 1.4rem" }}>
                {inspecting ? "Inspecting…" : "Inspect"}
              </button>
            </div>

            {inspectError && (
              <div className="gsc-banner" style={{ borderColor: "#7C3AED", color: "#7C3AED", marginTop: "1rem" }}>
                ⚠️ {inspectError}
              </div>
            )}

            {inspectResult && (
              <div className="gsc-inspect-result">
                <div className="gsc-inspect-verdict" style={{ color: clr(inspectResult.verdict) }}>
                  {inspectResult.verdict === "PASS" ? "✅" : inspectResult.verdict === "FAIL" ? "❌" : "⚠️"} {inspectResult.verdict ?? "Unknown"}
                </div>

                <div className="gsc-inspect-grid">
                  {[
                    ["Coverage State",    inspectResult.coverage_state],
                    ["Indexing State",    inspectResult.indexing_state],
                    ["Page Fetch",        inspectResult.page_fetch_state],
                    ["Robots.txt",        inspectResult.robots_txt_state],
                    ["Crawled As",        inspectResult.crawled_as],
                    ["Last Crawled",      inspectResult.last_crawl_time ? new Date(inspectResult.last_crawl_time).toLocaleString() : null],
                    ["Google Canonical",  inspectResult.google_canonical],
                    ["User Canonical",    inspectResult.user_canonical],
                    ["Mobile Usability",  inspectResult.mobile_usability?.verdict],
                    ["Rich Results",      inspectResult.rich_results?.verdict],
                  ].map(([label, val]) => (
                    <div key={label as string} className="gsc-inspect-row">
                      <span className="gsc-inspect-lbl">{label}</span>
                      <span style={{ color: clr(val as string) }}>{(val as string) ?? "—"}</span>
                    </div>
                  ))}
                </div>

                {(inspectResult.mobile_usability?.issues?.length ?? 0) > 0 && (
                  <div style={{ marginTop: "1rem" }}>
                    <p style={{ color: "#FFB800", fontSize: "0.8rem", marginBottom: 6 }}>Mobile Usability Issues:</p>
                    {(inspectResult.mobile_usability.issues as { issueType?: string; message?: string }[]).map((issue, i) => (
                      <div key={i} style={{ fontSize: "0.8rem", color: "#7C3AED", padding: "4px 0" }}>
                        • {issue.issueType ?? issue.message ?? JSON.stringify(issue)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── COVERAGE ── */}
        {section === "coverage" && (
          <div>
            <div className="gsc-header">
              <h1 className="gsc-title">Coverage</h1>
              <button className="btn btn-outline gsc-refresh" onClick={loadCoverage} style={{ fontSize: "0.78rem" }}>↻ Refresh</button>
            </div>

            {cvSource === "loading" && <div className="gsc-loading"><div className="spinner-xs" /> Loading…</div>}

            {coverage && (
              <>
                <div className="gsc-kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
                  <KpiCard label="Indexed Pages (90d)"    value={fmt(coverage.indexed_pages_90d)} color="#2563EB" />
                  <KpiCard label="Active Pages (28d)"     value={fmt(coverage.active_pages_28d)}  color="#4338CA" />
                  <KpiCard label="Total Clicks (90d)"     value={fmt(coverage.total_clicks_90d)}  color="#7C3AED" />
                </div>

                <h2 className="gsc-section-title">Top Indexed Pages</h2>
                <div style={{ overflowX: "auto" }}>
                  <table className="gsc-table">
                    <thead><tr><th>Page URL</th><th>Clicks</th><th>Impressions</th></tr></thead>
                    <tbody>
                      {coverage.top_indexed_pages.map((p, i) => (
                        <tr key={i}>
                          <td>
                            <a href={p.url} target="_blank" rel="noreferrer" style={{ color: "#2563EB", textDecoration: "none" }}>
                              {p.url.replace(/^https?:\/\/[^/]+/, "") || "/"}
                            </a>
                          </td>
                          <td style={{ color: "#2563EB", fontWeight: 600 }}>{fmt(p.clicks)}</td>
                          <td>{fmt(p.impressions)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* ── SITEMAPS ── */}
        {section === "sitemaps" && (
          <div>
            <div className="gsc-header">
              <h1 className="gsc-title">Sitemaps</h1>
              <button className="btn btn-outline gsc-refresh" onClick={loadSitemaps} style={{ fontSize: "0.78rem" }}>↻ Refresh</button>
            </div>

            {smSource === "loading" && <div className="gsc-loading"><div className="spinner-xs" /> Loading…</div>}

            {sitemaps.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {sitemaps.map((sm, i) => (
                  <div key={i} className="gsc-sitemap-card">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <a href={sm.path} target="_blank" rel="noreferrer" style={{ color: "#2563EB", fontWeight: 600, textDecoration: "none", fontSize: "0.9rem" }}>
                          {sm.path}
                        </a>
                        <div style={{ fontSize: "0.75rem", color: "#8888AA", marginTop: 4 }}>
                          Last submitted: {sm.last_submitted ? new Date(sm.last_submitted).toLocaleDateString() : "—"}
                          {" · "}Last fetched: {sm.last_downloaded ? new Date(sm.last_downloaded).toLocaleDateString() : "—"}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        {sm.errors > 0 && <span className="gsc-badge" style={{ background: "rgba(124,58,237,0.15)", color: "#7C3AED" }}>{sm.errors} error{sm.errors > 1 ? "s" : ""}</span>}
                        {sm.warnings > 0 && <span className="gsc-badge" style={{ background: "rgba(255,184,0,0.15)", color: "#FFB800" }}>{sm.warnings} warn</span>}
                      </div>
                    </div>
                    <div className="gsc-sitemap-stats">
                      <div><span className="gsc-stat-lbl">Submitted</span><span className="gsc-stat-val">{sm.pages.toLocaleString()}</span></div>
                      <div><span className="gsc-stat-lbl">Indexed</span><span className="gsc-stat-val" style={{ color: "#2563EB" }}>{sm.indexed.toLocaleString()}</span></div>
                      <div><span className="gsc-stat-lbl">Type</span><span className="gsc-stat-val">{sm.type}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : smSource !== "loading" ? (
              <div className="gsc-empty">No sitemaps found. Submit your sitemap at <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" style={{ color: "#2563EB" }}>Google Search Console</a>.</div>
            ) : null}
          </div>
        )}

      </main>

      <style>{`
        .gsc-wrap { display: flex; min-height: 100vh; background: #F8F9FA; }
        .gsc-nav {
          width: 220px; min-width: 220px; background: rgba(15, 23, 42, 0.03);
          border-right: 1px solid rgba(15, 23, 42, 0.07);
          display: flex; flex-direction: column; padding: 1.25rem 0;
        }
        .gsc-nav-title {
          font-size: 0.7rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase;
          color: #8888AA; padding: 0 1rem 0.75rem;
        }
        .gsc-nav-item {
          display: flex; align-items: center; gap: 0.6rem;
          padding: 0.55rem 1rem; width: 100%; text-align: left;
          background: transparent; border: none; color: #8888AA;
          cursor: pointer; font-size: 0.84rem; border-radius: 0;
          transition: background 0.15s, color 0.15s;
        }
        .gsc-nav-item:hover { background: rgba(15, 23, 42, 0.05); color: #E0E0FF; }
        .gsc-nav-item.active { background: rgba(37,99,235,0.1); color: #2563EB; border-left: 3px solid #2563EB; }
        .gsc-nav-icon { font-size: 1rem; width: 20px; text-align: center; }
        .gsc-main { flex: 1; padding: 2rem 2.5rem; overflow-y: auto; }
        .gsc-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
        .gsc-title { font-size: 1.5rem; font-weight: 700; color: #0F172A; margin: 0; }
        .gsc-kpi-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .gsc-chart-row { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; margin-bottom: 1.5rem; }
        .gsc-chart-card { background: rgba(15,23,42,0.03); border: 1px solid rgba(15, 23, 42, 0.08); border-radius: 12px; padding: 1rem; }
        .gsc-chart-lbl { font-size: 0.72rem; color: #8888AA; text-transform: uppercase; letter-spacing: 0.08em; margin: 0 0 0.5rem; }
        .gsc-banner { display: flex; gap: 0.75rem; align-items: center; background: rgba(255,184,0,0.08); border: 1px solid rgba(255,184,0,0.3); border-radius: 10px; padding: 0.75rem 1rem; margin-bottom: 1.25rem; color: #FFB800; font-size: 0.85rem; }
        .gsc-loading { display: flex; gap: 0.5rem; align-items: center; color: #8888AA; padding: 2rem 0; }
        .gsc-empty { color: #8888AA; padding: 3rem 0; text-align: center; }
        .gsc-section-title { font-size: 1rem; font-weight: 600; color: #E0E0FF; margin: 1.5rem 0 0.75rem; }
        .gsc-select {
          background: rgba(15, 23, 42, 0.06); border: 1px solid rgba(15, 23, 42, 0.1);
          color: #E0E0FF; border-radius: 8px; padding: 0.4rem 0.8rem; font-size: 0.82rem;
        }
        .gsc-refresh { padding: 0.4rem 0.875rem; }
        .gsc-table { width: 100%; border-collapse: collapse; font-size: 0.83rem; }
        .gsc-table th { color: #8888AA; font-weight: 600; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.07em; text-align: left; padding: 0.6rem 0.75rem; border-bottom: 1px solid rgba(15, 23, 42, 0.07); }
        .gsc-table td { padding: 0.6rem 0.75rem; border-bottom: 1px solid rgba(15, 23, 42, 0.05); color: #C0C0D8; }
        .gsc-table tr:hover td { background: rgba(15, 23, 42, 0.03); }
        .gsc-inspect-bar { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; }
        .gsc-inspect-input { flex: 1; background: rgba(15, 23, 42, 0.06); border: 1px solid rgba(15, 23, 42, 0.12); color: #E0E0FF; border-radius: 10px; padding: 0.65rem 1rem; font-size: 0.9rem; outline: none; }
        .gsc-inspect-input:focus { border-color: #2563EB; }
        .gsc-inspect-result { background: rgba(15,23,42,0.03); border: 1px solid rgba(15, 23, 42, 0.09); border-radius: 12px; padding: 1.5rem; }
        .gsc-inspect-verdict { font-size: 1.4rem; font-weight: 700; margin-bottom: 1.25rem; }
        .gsc-inspect-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
        .gsc-inspect-row { display: flex; justify-content: space-between; padding: 0.5rem 0.75rem; background: rgba(15, 23, 42, 0.03); border-radius: 6px; }
        .gsc-inspect-lbl { color: #8888AA; font-size: 0.8rem; }
        .gsc-sitemap-card { background: rgba(15,23,42,0.03); border: 1px solid rgba(15, 23, 42, 0.08); border-radius: 12px; padding: 1.25rem; }
        .gsc-sitemap-stats { display: flex; gap: 2rem; margin-top: 0.75rem; }
        .gsc-stat-lbl { display: block; font-size: 0.7rem; color: #8888AA; text-transform: uppercase; letter-spacing: 0.07em; margin-bottom: 2px; }
        .gsc-stat-val { font-size: 1.1rem; font-weight: 700; color: #E0E0FF; }
        .gsc-badge { font-size: 0.72rem; padding: 2px 8px; border-radius: 100px; font-weight: 600; }
        @media(max-width:768px){
          .gsc-wrap { flex-direction: column; }
          .gsc-nav { width: 100%; min-width: unset; flex-direction: row; flex-wrap: wrap; }
          .gsc-kpi-grid { grid-template-columns: repeat(2,1fr); }
          .gsc-chart-row { grid-template-columns: repeat(2,1fr); }
          .gsc-inspect-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

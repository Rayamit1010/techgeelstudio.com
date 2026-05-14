"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types ───────────────────────────────────────────────────────────────────

interface TrendPoint { date: string; total: number }
interface OverviewData {
  leads: {
    total: number; this_month: number; last_month: number; today: number;
    conversion_rate: number; by_source: Record<string, number>;
    trend_30d: TrendPoint[];
  };
  content: { total_blogs: number; published_blogs: number; draft_blogs: number; portfolio_items: number };
  engagement: { chat_sessions: number };
}
interface LeadAnalytics {
  by_service: { service_interest: string; total: number }[];
  by_budget: { budget_range: string; total: number }[];
}
interface ChatbotData { total_sessions: number; leads_captured: number; capture_rate: number }
interface ContentData { top_blogs: { id: number; title: string; slug: string; reading_time: number | null; ai_tone_score: number | null }[]; avg_tone_score: number }
interface GscPoint { date: string; clicks: number; impressions: number; ctr: number; avg_position: number }
interface TopPage { url: string; title: string; clicks: number | null; impressions: number | null; ctr: number | null; position: number | null }
interface PipelineCount { new: number; contacted: number; qualified: number; converted: number; lost: number }

// ─── Constants ───────────────────────────────────────────────────────────────

const SOURCE_LABELS: Record<string, string> = {
  contact_form: "Contact Form", chatbot: "Chatbot", audit_form: "Audit Form",
  whatsapp: "WhatsApp", referral: "Referral",
};
const SOURCE_COLORS = ["#0AFF9D", "#7B2FFF", "#FF3CAC", "#FFB800", "#00BFFF"];
const FUNNEL_COLORS = ["#0AFF9D", "#7B2FFF", "#FFB800", "#FF3CAC"];

// ─── SVG Bar Chart ───────────────────────────────────────────────────────────

function BarChart({ data, color = "#0AFF9D", height = 120 }: {
  data: TrendPoint[]; color?: string; height?: number;
}) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; d: TrendPoint } | null>(null);
  const max = Math.max(...data.map(d => d.total), 1);
  const W = 100; // % width per bar slot handled by flex

  if (!data.length) return <p className="an-empty-chart">No data for this period</p>;

  return (
    <div className="an-bar-wrap" style={{ position: "relative" }}>
      <svg
        viewBox={`0 0 ${data.length * 12} ${height}`}
        preserveAspectRatio="none"
        className="an-bar-svg"
        onMouseLeave={() => setTooltip(null)}
      >
        {data.map((d, i) => {
          const barH = Math.max((d.total / max) * (height - 8), d.total > 0 ? 4 : 0);
          const x = i * 12 + 2;
          const y = height - barH;
          return (
            <g key={d.date}>
              <rect
                x={x} y={y} width={8} height={barH}
                rx="2" fill={color}
                opacity={tooltip?.d.date === d.date ? 1 : 0.7}
                style={{ cursor: "pointer", transition: "opacity 0.15s" }}
                onMouseEnter={e => {
                  const rect = (e.target as SVGRectElement).getBoundingClientRect();
                  setTooltip({ x: rect.left + rect.width / 2, y: rect.top, d });
                }}
              />
            </g>
          );
        })}
      </svg>
      {tooltip && (
        <div
          className="an-tooltip"
          style={{ position: "fixed", left: tooltip.x, top: tooltip.y - 48, transform: "translateX(-50%)" }}
        >
          <strong>{tooltip.d.total}</strong>
          <span>{new Date(tooltip.d.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
        </div>
      )}
    </div>
  );
}

// ─── Horizontal Bar Row ───────────────────────────────────────────────────────

function HBar({ label, value, max, color, pct: pctOverride }: {
  label: string; value: number; max: number; color: string; pct?: number;
}) {
  const pct = pctOverride ?? (max > 0 ? Math.round((value / max) * 100) : 0);
  return (
    <div className="an-hbar-row">
      <span className="an-hbar-label">{label}</span>
      <div className="an-hbar-track">
        <div className="an-hbar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="an-hbar-val" style={{ color }}>{value}</span>
    </div>
  );
}

// ─── Conversion Funnel ────────────────────────────────────────────────────────

function Funnel({ pipeline }: { pipeline: PipelineCount }) {
  const stages = [
    { label: "New", count: pipeline.new, color: FUNNEL_COLORS[0] },
    { label: "Contacted", count: pipeline.contacted, color: FUNNEL_COLORS[1] },
    { label: "Qualified", count: pipeline.qualified, color: FUNNEL_COLORS[2] },
    { label: "Converted", count: pipeline.converted, color: FUNNEL_COLORS[3] },
  ];
  const topCount = stages[0].count || 1;

  return (
    <div className="an-funnel">
      {stages.map((s, i) => {
        const widthPct = Math.max((s.count / topCount) * 100, 8);
        return (
          <div key={s.label} className="an-funnel-step">
            <div className="an-funnel-bar-row">
              <div className="an-funnel-bar" style={{ width: `${widthPct}%`, background: s.color }} />
            </div>
            <div className="an-funnel-meta">
              <span className="an-funnel-label">{s.label}</span>
              <span className="an-funnel-count" style={{ color: s.color }}>{s.count}</span>
              {i > 0 && stages[i - 1].count > 0 && (
                <span className="an-funnel-rate">
                  {Math.round((s.count / stages[i - 1].count) * 100)}%
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Score Meter ──────────────────────────────────────────────────────────────

function ScoreMeter({ value, label, color = "#0AFF9D" }: { value: number; label: string; color?: string }) {
  const r = 22; const circ = 2 * Math.PI * r;
  const fill = circ * (1 - value / 100);
  return (
    <div className="an-score-meter">
      <svg width="64" height="64" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5" />
        <circle cx="32" cy="32" r={r} fill="none" stroke={color} strokeWidth="5"
          strokeDasharray={circ} strokeDashoffset={fill}
          strokeLinecap="round" transform="rotate(-90 32 32)" />
        <text x="32" y="37" textAnchor="middle" fill={color} fontSize="13" fontWeight="800">{value}%</text>
      </svg>
      <span className="an-score-label">{label}</span>
    </div>
  );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, color = "#0AFF9D", delta, icon }: {
  label: string; value: string | number; sub?: string; color?: string;
  delta?: number; icon: React.ReactNode;
}) {
  return (
    <div className="an-stat card">
      <div className="an-stat-top">
        <div className="an-stat-icon" style={{ color, background: `${color}18` }}>{icon}</div>
        {delta !== undefined && (
          <span className={`an-delta${delta >= 0 ? " up" : " down"}`}>
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta)}%
          </span>
        )}
      </div>
      <div className="an-stat-val" style={{ color }}>{value}</div>
      <div className="an-stat-label">{label}</div>
      {sub && <div className="an-stat-sub">{sub}</div>}
    </div>
  );
}

// ─── GSC Section ──────────────────────────────────────────────────────────────

function GscSection({ data, source, message }: { data: GscPoint[]; source: string; message?: string }) {
  if (source === "not_configured") {
    return (
      <div className="an-gsc-unconfigured">
        <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>🔍</div>
        <p className="an-gsc-heading">Google Search Console not connected</p>
        <p className="an-gsc-sub">{message ?? "Connect GSC in Settings → API Keys to see real search traffic data."}</p>
        <a href="/dashboard/api-keys" className="btn btn-outline" style={{ fontSize: "0.78rem", padding: "0.4rem 0.875rem", display: "inline-flex" }}>
          Configure API Keys →
        </a>
      </div>
    );
  }

  if (!data.length) {
    return <p className="an-empty-chart">{source === "error" ? (message ?? "GSC request failed.") : "No GSC data yet."}</p>;
  }

  const maxClicks = Math.max(...data.map(d => d.clicks), 1);
  const maxImpr   = Math.max(...data.map(d => d.impressions), 1);
  const totalClicks = data.reduce((s, d) => s + d.clicks, 0);
  const totalImpr   = data.reduce((s, d) => s + d.impressions, 0);
  const avgCtr      = data.length > 0 ? (data.reduce((s, d) => s + d.ctr, 0) / data.length).toFixed(1) : "—";
  const avgPos      = data.length > 0 ? (data.reduce((s, d) => s + d.avg_position, 0) / data.length).toFixed(1) : "—";

  return (
    <div>
      <div className="an-gsc-kpi">
        {[
          { label: "Total Clicks", value: totalClicks.toLocaleString(), color: "#0AFF9D" },
          { label: "Impressions", value: totalImpr.toLocaleString(), color: "#7B2FFF" },
          { label: "Avg CTR", value: `${avgCtr}%`, color: "#FFB800" },
          { label: "Avg Position", value: `#${avgPos}`, color: "#FF3CAC" },
        ].map(k => (
          <div key={k.label} className="an-gsc-kpi-box">
            <div className="an-gsc-kpi-val" style={{ color: k.color }}>{k.value}</div>
            <div className="an-gsc-kpi-lbl">{k.label}</div>
          </div>
        ))}
      </div>
      <div className="an-gsc-chart-row">
        <div style={{ flex: 1 }}>
          <div className="an-chart-label">Clicks (28d)</div>
          <BarChart data={data.map(d => ({ date: d.date, total: d.clicks }))} color="#0AFF9D" height={80} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="an-chart-label">Impressions (28d)</div>
          <BarChart data={data.map(d => ({ date: d.date, total: d.impressions }))} color="#7B2FFF" height={80} />
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AnalyticsPage() {
  const { token } = useAuth();
  const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [leadData, setLeadData] = useState<LeadAnalytics | null>(null);
  const [chatData, setChatData] = useState<ChatbotData | null>(null);
  const [contentData, setContentData] = useState<ContentData | null>(null);
  const [gscData, setGscData]   = useState<GscPoint[]>([]);
  const [gscSource, setGscSource] = useState<string>("loading");
  const [gscMsg, setGscMsg]     = useState<string | undefined>();
  const [topPages, setTopPages] = useState<TopPage[]>([]);
  const [pipeline, setPipeline] = useState<PipelineCount>({ new: 0, contacted: 0, qualified: 0, converted: 0, lost: 0 });
  const [loading, setLoading]   = useState(true);
  const [gscLoading, setGscLoading] = useState(true);

  const loadCore = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [ovRes, chatRes, leadRes, contentRes, pipeRes] = await Promise.allSettled([
        fetch(`${B}/api/dashboard/analytics/overview`, { headers }).then(r => r.json()),
        fetch(`${B}/api/dashboard/analytics/chatbot`, { headers }).then(r => r.json()),
        fetch(`${B}/api/dashboard/analytics/leads?days=30`, { headers }).then(r => r.json()),
        fetch(`${B}/api/dashboard/analytics/content`, { headers }).then(r => r.json()),
        fetch(`${B}/api/dashboard/leads/stats`, { headers }).then(r => r.json()),
      ]);
      if (ovRes.status === "fulfilled") setOverview(ovRes.value?.data ?? null);
      if (chatRes.status === "fulfilled") setChatData(chatRes.value?.data ?? null);
      if (leadRes.status === "fulfilled") setLeadData(leadRes.value?.data ?? null);
      if (contentRes.status === "fulfilled") setContentData(contentRes.value?.data ?? null);
      if (pipeRes.status === "fulfilled") {
        const s = pipeRes.value?.by_status;
        if (s) setPipeline({ new: s.new ?? 0, contacted: s.contacted ?? 0, qualified: s.qualified ?? 0, converted: s.converted ?? 0, lost: s.lost ?? 0 });
      }
    } finally {
      setLoading(false);
    }
  }, [token, B, headers]);

  const loadGsc = useCallback(async () => {
    if (!token) return;
    setGscLoading(true);
    try {
      const [gscRes, pagesRes] = await Promise.allSettled([
        fetch(`${B}/api/dashboard/analytics/gsc`, { headers }).then(r => r.json()),
        fetch(`${B}/api/dashboard/analytics/top-pages`, { headers }).then(r => r.json()),
      ]);
      if (gscRes.status === "fulfilled") {
        setGscData(gscRes.value?.data ?? []);
        setGscSource(gscRes.value?.source ?? "error");
        setGscMsg(gscRes.value?.message);
      }
      if (pagesRes.status === "fulfilled") setTopPages(pagesRes.value?.data ?? []);
    } finally {
      setGscLoading(false);
    }
  }, [token, B, headers]);

  useEffect(() => { loadCore(); }, [loadCore]);
  useEffect(() => { loadGsc(); }, [loadGsc]);

  // ── Derived values ─────────────────────────────────────────────────────────
  const monthDelta = useMemo(() => {
    const curr = overview?.leads.this_month ?? 0;
    const prev = overview?.leads.last_month ?? 0;
    if (prev === 0) return undefined;
    return Math.round(((curr - prev) / prev) * 100);
  }, [overview]);

  const trend = overview?.leads.trend_30d ?? [];
  const bySource = overview?.leads.by_source ?? {};
  const totalSource = Object.values(bySource).reduce((a, b) => a + b, 0);

  return (
    <div className="dash-page an-root">

      {/* Header */}
      <div className="an-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">Business performance — last 30 days</p>
        </div>
        <button className="btn btn-outline" style={{ fontSize: "0.8rem", display: "flex", gap: "0.4rem", alignItems: "center" }} onClick={() => { loadCore(); loadGsc(); }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.82-3.06"/></svg>
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="an-skel-grid">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="an-skel card" />)}
        </div>
      ) : (
        <>
          {/* ── KPI Row ──────────────────────────────────────────────────── */}
          <div className="an-kpi-grid">
            <StatCard label="Total Leads" value={overview?.leads.total ?? 0} color="#F0F0FF"
              delta={monthDelta}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>} />
            <StatCard label="This Month" value={overview?.leads.this_month ?? 0} color="#0AFF9D"
              sub={`${overview?.leads.last_month ?? 0} last month`}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>} />
            <StatCard label="Today" value={overview?.leads.today ?? 0} color="#FF3CAC"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>} />
            <StatCard label="Conversion Rate" value={`${overview?.leads.conversion_rate ?? 0}%`} color="#FFB800"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>} />
            <StatCard label="Chat Sessions" value={chatData?.total_sessions ?? 0} color="#7B2FFF"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>} />
            <StatCard label="Chat-to-Lead" value={`${chatData?.capture_rate ?? 0}%`} color="#00BFFF"
              sub={`${chatData?.leads_captured ?? 0} leads captured`}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>} />
          </div>

          {/* ── Lead Trend + Funnel ──────────────────────────────────────── */}
          <div className="an-row-2">
            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Lead Trend — 30 Days</h3>
                <span className="an-card-badge">{trend.length} active days</span>
              </div>
              <BarChart data={trend} color="#0AFF9D" height={130} />
              <div className="an-trend-footer">
                {trend.length >= 2 && (
                  <span style={{ fontSize: "0.72rem", color: "var(--color-text-muted)" }}>
                    Peak: {Math.max(...trend.map(d => d.total))} leads/day
                  </span>
                )}
              </div>
            </div>
            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Conversion Funnel</h3>
                <span className="an-card-badge">Pipeline</span>
              </div>
              <Funnel pipeline={pipeline} />
              <div className="an-funnel-total">
                <span style={{ fontSize: "0.72rem", color: "var(--color-text-muted)" }}>
                  {pipeline.lost > 0 && `${pipeline.lost} marked lost`}
                </span>
              </div>
            </div>
          </div>

          {/* ── Source Breakdown + Chat Score + Content ──────────────────── */}
          <div className="an-row-3">
            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Leads by Source</h3>
              </div>
              {Object.keys(bySource).length === 0
                ? <p className="an-empty-chart">No source data yet</p>
                : Object.entries(bySource).map(([src, count], i) => (
                    <HBar
                      key={src}
                      label={SOURCE_LABELS[src] ?? src}
                      value={count}
                      max={totalSource}
                      color={SOURCE_COLORS[i % SOURCE_COLORS.length]}
                      pct={totalSource > 0 ? Math.round((count / totalSource) * 100) : 0}
                    />
                  ))}
            </div>

            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Chatbot Performance</h3>
              </div>
              <div className="an-scores-row">
                <ScoreMeter value={chatData?.capture_rate ?? 0} label="Capture Rate" color="#0AFF9D" />
                <div className="an-chat-stats">
                  {[
                    { label: "Sessions", value: chatData?.total_sessions ?? 0, color: "#7B2FFF" },
                    { label: "Leads Captured", value: chatData?.leads_captured ?? 0, color: "#0AFF9D" },
                  ].map(s => (
                    <div key={s.label} className="an-chat-stat-row">
                      <span className="an-chat-stat-lbl">{s.label}</span>
                      <span className="an-chat-stat-val" style={{ color: s.color }}>{s.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Content Overview</h3>
              </div>
              <div className="an-content-grid">
                {[
                  { label: "Published Blogs", value: overview?.content.published_blogs ?? 0, color: "#0AFF9D" },
                  { label: "Draft Blogs", value: overview?.content.draft_blogs ?? 0, color: "var(--color-text-muted)" },
                  { label: "Portfolio Items", value: overview?.content.portfolio_items ?? 0, color: "#7B2FFF" },
                  { label: "Avg AI Tone", value: contentData?.avg_tone_score ? `${(contentData.avg_tone_score * 100).toFixed(0)}%` : "—", color: "#FFB800" },
                ].map(item => (
                  <div key={item.label} className="an-content-item">
                    <span className="an-content-val" style={{ color: item.color }}>{item.value}</span>
                    <span className="an-content-lbl">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Service + Budget breakdown ───────────────────────────────── */}
          {(leadData?.by_service?.length || leadData?.by_budget?.length) && (
            <div className="an-row-2">
              {leadData?.by_service?.length ? (
                <div className="an-card card">
                  <div className="an-card-head"><h3 className="an-card-title">Leads by Service Interest</h3></div>
                  {leadData.by_service.slice(0, 7).map((s, i) => (
                    <HBar key={s.service_interest} label={s.service_interest} value={s.total}
                      max={leadData.by_service[0]?.total ?? 1}
                      color={SOURCE_COLORS[i % SOURCE_COLORS.length]} />
                  ))}
                </div>
              ) : null}
              {leadData?.by_budget?.length ? (
                <div className="an-card card">
                  <div className="an-card-head"><h3 className="an-card-title">Leads by Budget Range</h3></div>
                  {leadData.by_budget.slice(0, 7).map((b, i) => (
                    <HBar key={b.budget_range} label={b.budget_range} value={b.total}
                      max={leadData.by_budget[0]?.total ?? 1}
                      color={SOURCE_COLORS[(i + 2) % SOURCE_COLORS.length]} />
                  ))}
                </div>
              ) : null}
            </div>
          )}

          {/* ── Google Search Console ────────────────────────────────────── */}
          <div className="an-card card">
            <div className="an-card-head">
              <h3 className="an-card-title">Google Search Console</h3>
              {!gscLoading && gscSource === "gsc" && <span className="an-card-badge an-badge-live">● Live</span>}
              {!gscLoading && gscSource === "cache" && <span className="an-card-badge">Cached</span>}
            </div>
            {gscLoading
              ? <div className="an-gsc-loading"><div className="spinner-xs" /><span>Fetching GSC data…</span></div>
              : <GscSection data={gscData} source={gscSource} message={gscMsg} />}
          </div>

          {/* ── Top Pages ────────────────────────────────────────────────── */}
          <div className="an-card card">
            <div className="an-card-head">
              <h3 className="an-card-title">Top Pages</h3>
              {!gscLoading && gscSource === "not_configured" && (
                <span className="an-card-badge">From DB — connect GSC for real traffic</span>
              )}
            </div>
            {topPages.length === 0
              ? <p className="an-empty-chart">No page data available</p>
              : (
                <div className="an-pages-table-wrap">
                  <table className="an-pages-table">
                    <thead>
                      <tr>
                        <th>Page</th>
                        <th>Clicks</th>
                        <th>Impressions</th>
                        <th>CTR</th>
                        <th>Position</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topPages.map((p, i) => (
                        <tr key={i}>
                          <td className="an-page-url">{p.title ?? p.url}</td>
                          <td className="an-page-num">{p.clicks !== null ? p.clicks.toLocaleString() : <span className="an-na">—</span>}</td>
                          <td className="an-page-num">{p.impressions !== null ? p.impressions.toLocaleString() : <span className="an-na">—</span>}</td>
                          <td className="an-page-num">{p.ctr !== null ? `${p.ctr}%` : <span className="an-na">—</span>}</td>
                          <td className="an-page-num">{p.position !== null ? `#${p.position}` : <span className="an-na">—</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </div>

          {/* ── Recent Published Blogs ───────────────────────────────────── */}
          {contentData?.top_blogs?.length ? (
            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Recent Published Posts</h3>
                <a href="/dashboard/blogs" className="an-card-link">View all →</a>
              </div>
              <div className="an-blog-list">
                {contentData.top_blogs.map(b => (
                  <div key={b.id} className="an-blog-row">
                    <div className="an-blog-info">
                      <a href={`/dashboard/blogs/${b.id}/edit`} className="an-blog-title">{b.title}</a>
                      {b.ai_tone_score != null && (
                        <span className="an-tone" style={{ color: b.ai_tone_score >= 0.7 ? "#0AFF9D" : b.ai_tone_score >= 0.4 ? "#FFB800" : "#FF3CAC" }}>
                          Tone {Math.round(b.ai_tone_score * 100)}%
                        </span>
                      )}
                    </div>
                    {b.reading_time && <span className="an-reading">{b.reading_time} min read</span>}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )}

      {/* ── Styles ──────────────────────────────────────────────────────────── */}
      <style>{`
        .an-root{padding-bottom:3rem}
        .page-title{font-size:1.5rem;font-weight:700}
        .page-subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .an-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.75rem;gap:1rem;flex-wrap:wrap}

        /* Skeleton */
        .an-skel-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;margin-bottom:1.5rem}
        .an-skel{height:100px;animation:shimmer 1.5s infinite}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}

        /* KPI grid */
        .an-kpi-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:1rem;margin-bottom:1.5rem}
        .an-stat{padding:1.25rem;display:flex;flex-direction:column;gap:0.35rem;transition:border-color 0.2s,transform 0.2s}
        .an-stat:hover{border-color:var(--color-border-glow);transform:translateY(-1px)}
        .an-stat-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:0.1rem}
        .an-stat-icon{width:32px;height:32px;border-radius:var(--radius-sm);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .an-stat-val{font-family:var(--font-display);font-size:1.6rem;font-weight:800;line-height:1}
        .an-stat-label{font-size:0.68rem;text-transform:uppercase;letter-spacing:0.07em;color:var(--color-text-muted)}
        .an-stat-sub{font-size:0.7rem;color:var(--color-text-muted)}
        .an-delta{font-size:0.65rem;font-weight:700;padding:0.15rem 0.4rem;border-radius:100px}
        .an-delta.up{color:#0AFF9D;background:rgba(10,255,157,0.12)}
        .an-delta.down{color:#FF3CAC;background:rgba(255,60,172,0.12)}

        /* Cards */
        .an-card{padding:1.5rem;margin-bottom:1.25rem}
        .an-card-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.1rem;gap:0.75rem}
        .an-card-title{font-size:0.82rem;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:var(--color-text-secondary);margin:0}
        .an-card-badge{font-size:0.65rem;color:var(--color-text-muted);background:var(--color-bg);padding:0.15rem 0.5rem;border-radius:4px;border:1px solid var(--color-border);white-space:nowrap}
        .an-badge-live{color:#0AFF9D;border-color:rgba(10,255,157,0.3)}
        .an-card-link{font-size:0.72rem;color:var(--color-mint);text-decoration:none;font-weight:600}
        .an-card-link:hover{text-decoration:underline}
        .an-empty-chart{color:var(--color-text-muted);font-size:0.82rem;text-align:center;padding:2rem 0;margin:0}

        /* Two-col row */
        .an-row-2{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;margin-bottom:1.25rem}
        .an-row-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:1.25rem;margin-bottom:1.25rem}

        /* Bar chart */
        .an-bar-wrap{width:100%;overflow:hidden}
        .an-bar-svg{width:100%;height:auto;display:block}
        .an-tooltip{background:#1A1A2E;border:1px solid var(--color-border);border-radius:6px;padding:0.35rem 0.6rem;font-size:0.72rem;color:var(--color-text-primary);z-index:100;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:0.1rem;white-space:nowrap}
        .an-tooltip strong{font-family:var(--font-display);font-size:0.9rem;color:#0AFF9D}
        .an-trend-footer{margin-top:0.5rem}
        .an-chart-label{font-size:0.65rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.08em;margin-bottom:0.4rem}

        /* Funnel */
        .an-funnel{display:flex;flex-direction:column;gap:0.7rem}
        .an-funnel-step{display:flex;flex-direction:column;gap:0.25rem}
        .an-funnel-bar-row{display:flex;align-items:center}
        .an-funnel-bar{height:22px;border-radius:3px;transition:width 0.5s ease;min-width:4px}
        .an-funnel-meta{display:flex;align-items:center;gap:0.5rem;margin-top:0.15rem}
        .an-funnel-label{font-size:0.75rem;color:var(--color-text-secondary);flex-shrink:0;width:72px}
        .an-funnel-count{font-family:var(--font-display);font-size:0.9rem;font-weight:800}
        .an-funnel-rate{font-size:0.65rem;color:var(--color-text-muted)}
        .an-funnel-total{margin-top:0.5rem}

        /* H-bars */
        .an-hbar-row{display:flex;align-items:center;gap:0.75rem;padding:0.4rem 0;border-bottom:1px solid var(--color-border)}
        .an-hbar-row:last-child{border-bottom:none}
        .an-hbar-label{font-size:0.75rem;color:var(--color-text-secondary);flex-shrink:0;width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .an-hbar-track{flex:1;height:6px;background:rgba(255,255,255,0.05);border-radius:3px;overflow:hidden}
        .an-hbar-fill{height:100%;border-radius:3px;transition:width 0.5s ease}
        .an-hbar-val{font-size:0.75rem;font-weight:700;font-family:var(--font-mono);flex-shrink:0;min-width:24px;text-align:right}

        /* Score meter */
        .an-scores-row{display:flex;align-items:center;gap:1.25rem}
        .an-score-meter{display:flex;flex-direction:column;align-items:center;gap:0.35rem;flex-shrink:0}
        .an-score-label{font-size:0.65rem;color:var(--color-text-muted);text-align:center;max-width:60px}
        .an-chat-stats{flex:1;display:flex;flex-direction:column;gap:0.6rem}
        .an-chat-stat-row{display:flex;justify-content:space-between;align-items:center}
        .an-chat-stat-lbl{font-size:0.78rem;color:var(--color-text-secondary)}
        .an-chat-stat-val{font-family:var(--font-display);font-size:1.2rem;font-weight:800}

        /* Content grid */
        .an-content-grid{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        .an-content-item{display:flex;flex-direction:column;gap:0.2rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.875rem}
        .an-content-val{font-family:var(--font-display);font-size:1.5rem;font-weight:800;line-height:1}
        .an-content-lbl{font-size:0.68rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.06em}

        /* GSC */
        .an-gsc-unconfigured{display:flex;flex-direction:column;align-items:center;gap:0.4rem;padding:2rem;text-align:center}
        .an-gsc-heading{font-weight:600;font-size:0.9rem;color:var(--color-text-primary);margin:0}
        .an-gsc-sub{font-size:0.78rem;color:var(--color-text-muted);margin:0 0 0.75rem;max-width:400px}
        .an-gsc-loading{display:flex;align-items:center;gap:0.5rem;padding:1.5rem 0;color:var(--color-text-muted);font-size:0.8rem;justify-content:center}
        .spinner-xs{width:16px;height:16px;border:2px solid rgba(10,255,157,0.2);border-top-color:#0AFF9D;border-radius:50%;animation:spin 0.7s linear infinite;flex-shrink:0}
        @keyframes spin{to{transform:rotate(360deg)}}
        .an-gsc-kpi{display:grid;grid-template-columns:repeat(4,1fr);gap:1rem;margin-bottom:1.25rem}
        .an-gsc-kpi-box{background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.875rem;text-align:center}
        .an-gsc-kpi-val{font-family:var(--font-display);font-size:1.3rem;font-weight:800;line-height:1}
        .an-gsc-kpi-lbl{font-size:0.62rem;text-transform:uppercase;letter-spacing:0.07em;color:var(--color-text-muted);margin-top:0.2rem}
        .an-gsc-chart-row{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem}

        /* Top pages table */
        .an-pages-table-wrap{overflow-x:auto}
        .an-pages-table{width:100%;border-collapse:collapse;font-size:0.82rem}
        .an-pages-table th{padding:0.65rem 0.875rem;text-align:left;font-size:0.65rem;font-weight:700;text-transform:uppercase;letter-spacing:0.07em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap}
        .an-pages-table td{padding:0.65rem 0.875rem;border-bottom:1px solid var(--color-border);vertical-align:middle}
        .an-pages-table tr:last-child td{border-bottom:none}
        .an-page-url{color:var(--color-text-secondary);font-size:0.78rem;max-width:280px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .an-page-num{font-family:var(--font-mono);font-size:0.78rem;font-weight:600;color:var(--color-text-primary);text-align:right}
        .an-na{color:var(--color-text-muted);font-weight:400}

        /* Recent blogs */
        .an-blog-list{display:flex;flex-direction:column}
        .an-blog-row{display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0;border-bottom:1px solid var(--color-border)}
        .an-blog-row:last-child{border-bottom:none}
        .an-blog-info{display:flex;align-items:center;gap:0.75rem;min-width:0;flex:1}
        .an-blog-title{font-size:0.82rem;font-weight:500;color:var(--color-text-primary);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;transition:color 0.15s}
        .an-blog-title:hover{color:var(--color-mint)}
        .an-tone{font-size:0.65rem;font-weight:700;flex-shrink:0;padding:0.1rem 0.4rem;border-radius:4px;background:rgba(255,255,255,0.05)}
        .an-reading{font-size:0.7rem;color:var(--color-text-muted);white-space:nowrap;flex-shrink:0}

        @media(max-width:1400px){.an-kpi-grid{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:1000px){.an-row-2,.an-gsc-chart-row{grid-template-columns:1fr}.an-row-3{grid-template-columns:1fr 1fr}}
        @media(max-width:700px){.an-kpi-grid{grid-template-columns:1fr 1fr}.an-row-3{grid-template-columns:1fr}.an-gsc-kpi{grid-template-columns:1fr 1fr}}
        @media(max-width:480px){.an-kpi-grid{grid-template-columns:1fr}.an-content-grid{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}

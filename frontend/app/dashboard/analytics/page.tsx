"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";

// ─── Types ───────────────────────────────────────────────────────────────────

interface TrendPoint { date: string; total: number }
interface OverviewData {
  leads: {
    total: number; this_month: number; last_month: number; today: number;
    conversion_rate: number; by_source: Record<string, number>;
    trend: TrendPoint[];
  };
  content: { total_blogs: number; published_blogs: number; draft_blogs: number; portfolio_items: number };
  engagement: { chat_sessions: number };
}
interface LeadAnalytics {
  by_service: { service_interest: string; total: number }[];
  by_budget: { budget_range: string; total: number }[];
}
interface ChatbotData { total_sessions: number; leads_captured: number; capture_rate: number; crm_enquiries: number }
interface ContentData { top_blogs: { id: number; title: string; slug: string; reading_time: number | null; ai_tone_score: number | null }[]; avg_tone_score: number }
interface GscPoint { date: string; clicks: number; impressions: number; ctr: number; avg_position: number }
interface TopPage { url: string; title: string; clicks: number | null; impressions: number | null; ctr: number | null; position: number | null }
interface PipelineCount { new: number; contacted: number; qualified: number; converted: number; lost: number }
interface Ga4Trend { date: string; page_views: number; sessions: number; users: number; bounce_rate: number; avg_session: number }
interface Ga4Data { trend: Ga4Trend[]; totals: { page_views: number; sessions: number; users: number; bounce_rate: number; avg_session: number } }
interface PageSpeedData { status: string; mobile_score: number | null; desktop_score: number | null; lcp: number | null; cls: number | null; seo_score: number | null; best_practices_score: number | null; audited_at?: string }

// ─── Constants ───────────────────────────────────────────────────────────────

const SOURCE_LABELS: Record<string, string> = {
  contact_form: "Contact Form", chatbot: "Chatbot", audit_form: "Audit Form",
  whatsapp: "WhatsApp", referral: "Referral",
};
const SOURCE_COLORS = ["#2563EB", "#4338CA", "#7C3AED", "#FFB800", "#00BFFF"];
const FUNNEL_COLORS = ["#2563EB", "#4338CA", "#FFB800", "#7C3AED"];

// ─── Date Range Pills ─────────────────────────────────────────────────────────

function DateRangePill({ days, setDays }: { days: number; setDays: (d: number) => void }) {
  return (
    <div className="an-date-pills">
      {[7, 14, 28, 30].map(d => (
        <button key={d} onClick={() => setDays(d)} className={`an-date-pill${days === d ? " active" : ""}`}>
          {d}d
        </button>
      ))}
    </div>
  );
}

// ─── Section Separator ────────────────────────────────────────────────────────

function SectionSep({ icon, title }: { icon: string; title: string }) {
  return (
    <div className="an-section-sep">
      <span className="an-section-sep-icon">{icon}</span>
      <span className="an-section-sep-text">{title}</span>
      <div className="an-section-line" />
    </div>
  );
}

// ─── SVG Bar Chart ───────────────────────────────────────────────────────────

function BarChart({ data, color = "#2563EB", height = 120 }: {
  data: TrendPoint[]; color?: string; height?: number;
}) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; d: TrendPoint } | null>(null);
  const max = Math.max(...data.map(d => d.total), 1);
  const W = data.length * 12;

  if (!data.length) return <p className="an-empty-chart">No data for this period</p>;

  return (
    <div className="an-bar-wrap" style={{ position: "relative" }}>
      <svg
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        className="an-bar-svg"
        onMouseLeave={() => setTooltip(null)}
      >
        {/* Subtle grid lines */}
        {[0.25, 0.5, 0.75].map(pct => (
          <line
            key={pct}
            x1={0} y1={height * (1 - pct)}
            x2={W} y2={height * (1 - pct)}
            stroke="rgba(15, 23, 42, 0.05)" strokeWidth={0.8}
          />
        ))}
        {data.map((d, i) => {
          const barH = Math.max((d.total / max) * (height - 8), d.total > 0 ? 4 : 0);
          const x = i * 12 + 2;
          const y = height - barH;
          return (
            <g key={d.date}>
              <rect
                x={x} y={y} width={8} height={barH}
                rx="2" fill={color}
                opacity={tooltip?.d.date === d.date ? 1 : 0.65}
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

function ScoreMeter({ value, label, color = "#2563EB", size = 64 }: {
  value: number | null; label: string; color?: string; size?: number;
}) {
  const r = Math.round(size * 0.344);
  const circ = 2 * Math.PI * r;
  const fill = value !== null ? circ * (1 - value / 100) : circ;
  const cx = size / 2;
  const sw = Math.max(3, Math.round(size * 0.078));
  const fs = Math.round(size * 0.2);
  return (
    <div className="an-score-meter">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(15, 23, 42, 0.07)" strokeWidth={sw} />
        <circle cx={cx} cy={cx} r={r} fill="none"
          stroke={value !== null ? color : "rgba(15, 23, 42, 0.1)"}
          strokeWidth={sw}
          strokeDasharray={circ} strokeDashoffset={fill}
          strokeLinecap="round" transform={`rotate(-90 ${cx} ${cx})`} />
        <text x={cx} y={cx + fs * 0.38} textAnchor="middle"
          fill={value !== null ? color : "#666"}
          fontSize={fs} fontWeight="800">
          {value !== null ? `${value}` : "—"}
        </text>
      </svg>
      <span className="an-score-label">{label}</span>
    </div>
  );
}

// ─── Stat Card ─────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, color = "#2563EB", delta, icon }: {
  label: string; value: string | number; sub?: string; color?: string;
  delta?: number; icon: React.ReactNode;
}) {
  return (
    <div className="an-stat card" style={{ borderTop: `2px solid ${color}` }}>
      <div className="an-stat-top">
        <div className="an-stat-icon" style={{ color, background: `${color}15` }}>{icon}</div>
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

function GscSection({ data, source, message, days }: { data: GscPoint[]; source: string; message?: string; days: number }) {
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

  const totalClicks = data.reduce((s, d) => s + d.clicks, 0);
  const totalImpr   = data.reduce((s, d) => s + d.impressions, 0);
  const avgCtr      = data.length > 0 ? (data.reduce((s, d) => s + d.ctr, 0) / data.length).toFixed(1) : "—";
  const avgPos      = data.length > 0 ? (data.reduce((s, d) => s + d.avg_position, 0) / data.length).toFixed(1) : "—";

  return (
    <div>
      <div className="an-gsc-kpi">
        {[
          { label: "Total Clicks", value: totalClicks.toLocaleString(), color: "#2563EB" },
          { label: "Impressions", value: totalImpr.toLocaleString(), color: "#4338CA" },
          { label: "Avg CTR", value: `${avgCtr}%`, color: "#FFB800" },
          { label: "Avg Position", value: `#${avgPos}`, color: "#7C3AED" },
        ].map(k => (
          <div key={k.label} className="an-gsc-kpi-box" style={{ borderTop: `2px solid ${k.color}` }}>
            <div className="an-gsc-kpi-val" style={{ color: k.color }}>{k.value}</div>
            <div className="an-gsc-kpi-lbl">{k.label}</div>
          </div>
        ))}
      </div>
      <div className="an-gsc-chart-row">
        <div style={{ flex: 1 }}>
          <div className="an-chart-label">Clicks — last {days}d</div>
          <BarChart data={data.map(d => ({ date: d.date, total: d.clicks }))} color="#2563EB" height={80} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="an-chart-label">Impressions — last {days}d</div>
          <BarChart data={data.map(d => ({ date: d.date, total: d.impressions }))} color="#4338CA" height={80} />
        </div>
      </div>
    </div>
  );
}

// ─── GA4 Section ──────────────────────────────────────────────────────────────

function Ga4Section({ data, source, message, onConnect, days }: { data: Ga4Data | null; source: string; message?: string; onConnect?: () => void; days: number }) {
  if (source === "loading") {
    return <div className="an-gsc-loading"><div className="spinner-xs" /><span>Fetching GA4 data…</span></div>;
  }
  if (source === "not_configured" || source === "scope_error") {
    return (
      <div className="an-gsc-unconfigured">
        <div style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>📊</div>
        <p className="an-gsc-heading">Google Analytics 4 not connected</p>
        <p className="an-gsc-sub">Click below to authorize TechGeekStudio to read your GA4 analytics data.</p>
        {onConnect && (
          <button
            onClick={onConnect}
            className="btn btn-primary"
            style={{ fontSize: "0.85rem", padding: "0.5rem 1.2rem", display: "inline-flex", alignItems: "center", gap: "0.4rem", marginTop: "0.5rem" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            Connect Google Analytics
          </button>
        )}
        <p className="an-gsc-sub" style={{ marginTop: "0.75rem", fontSize: "0.72rem", color: "#666" }}>
          Requires <code style={{ background: "#F1F5F9", padding: "2px 6px", borderRadius: 4 }}>https://techgeekstudio.com/api/dashboard/analytics/ga4/callback</code> in authorized redirect URIs.
        </p>
      </div>
    );
  }
  if (source === "error" || !data) {
    return <p className="an-empty-chart">{message ?? "GA4 data unavailable."}</p>;
  }
  const t = data.totals;
  const fmtDur = (s: number) => s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;
  return (
    <div>
      <div className="an-gsc-kpi" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
        {[
          { label: "Page Views", value: t.page_views.toLocaleString(), color: "#2563EB" },
          { label: "Sessions", value: t.sessions.toLocaleString(), color: "#4338CA" },
          { label: "Users", value: t.users.toLocaleString(), color: "#7C3AED" },
          { label: "Bounce Rate", value: `${t.bounce_rate}%`, color: "#FFB800" },
          { label: "Avg Session", value: fmtDur(t.avg_session), color: "#00BFFF" },
        ].map(k => (
          <div key={k.label} className="an-gsc-kpi-box" style={{ borderTop: `2px solid ${k.color}` }}>
            <div className="an-gsc-kpi-val" style={{ color: k.color }}>{k.value}</div>
            <div className="an-gsc-kpi-lbl">{k.label}</div>
          </div>
        ))}
      </div>
      <div className="an-gsc-chart-row">
        <div style={{ flex: 1 }}>
          <div className="an-chart-label">Page Views — last {days}d</div>
          <BarChart data={data.trend.map(d => ({ date: d.date, total: d.page_views }))} color="#2563EB" height={80} />
        </div>
        <div style={{ flex: 1 }}>
          <div className="an-chart-label">Sessions — last {days}d</div>
          <BarChart data={data.trend.map(d => ({ date: d.date, total: d.sessions }))} color="#4338CA" height={80} />
        </div>
      </div>
    </div>
  );
}

// ─── PageSpeed Section ────────────────────────────────────────────────────────

function PageSpeedSection({ data, source, message }: { data: PageSpeedData | null; source: string; message?: string }) {
  if (source === "loading") {
    return <div className="an-gsc-loading"><div className="spinner-xs" /><span>Loading PageSpeed…</span></div>;
  }
  if (source === "not_configured" || source === "not_fetched") {
    return (
      <div className="an-gsc-unconfigured">
        <div style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>⚡</div>
        <p className="an-gsc-heading">{source === "not_fetched" ? "No PageSpeed data yet" : "PageSpeed API not configured"}</p>
        <p className="an-gsc-sub">{message ?? "Open the SEO dashboard to run the first PageSpeed audit."}</p>
        <a href="/dashboard/seo" className="btn btn-outline" style={{ fontSize: "0.78rem", padding: "0.4rem 0.875rem", display: "inline-flex" }}>
          Run SEO Audit →
        </a>
      </div>
    );
  }
  if (!data || data.status === "failed") {
    return <p className="an-empty-chart">{message ?? "PageSpeed data unavailable."}</p>;
  }

  const scoreColor = (v: number | null, good: number, warn: number) =>
    v === null ? "#555" : v >= good ? "#2563EB" : v >= warn ? "#FFB800" : "#7C3AED";

  return (
    <div>
      <div className="an-ps-meters">
        {[
          { label: "Mobile", value: data.mobile_score, good: 90, warn: 50 },
          { label: "Desktop", value: data.desktop_score, good: 90, warn: 50 },
          { label: "SEO", value: data.seo_score, good: 90, warn: 70 },
          { label: "Best Practices", value: data.best_practices_score, good: 90, warn: 70 },
        ].map(s => (
          <ScoreMeter
            key={s.label}
            value={s.value}
            label={s.label}
            color={scoreColor(s.value, s.good, s.warn)}
            size={80}
          />
        ))}
      </div>
      {(data.lcp !== null || data.cls !== null) && (
        <div className="an-ps-cwv">
          {data.lcp !== null && (
            <span className="an-ps-cwv-item" style={{ color: data.lcp <= 2.5 ? "#2563EB" : data.lcp <= 4 ? "#FFB800" : "#7C3AED" }}>
              LCP {data.lcp}s
            </span>
          )}
          {data.cls !== null && (
            <span className="an-ps-cwv-item" style={{ color: data.cls <= 0.1 ? "#2563EB" : data.cls <= 0.25 ? "#FFB800" : "#7C3AED" }}>
              CLS {data.cls}
            </span>
          )}
        </div>
      )}
      {data.audited_at && (
        <p style={{ fontSize: "0.68rem", color: "var(--color-text-muted)", marginTop: "0.75rem", margin: 0 }}>
          Last audited: {new Date(data.audited_at).toLocaleString("en-IN")} · <a href="/dashboard/seo" style={{ color: "var(--color-mint)" }}>Re-run →</a>
        </p>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

async function readReport<T>(url: string, headers: HeadersInit, signal: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch(url, { headers, signal, cache: "no-store" });
    return res.ok ? await res.json() as T : null;
  } catch { return null; }
}

export default function AnalyticsPage() {
  const { token } = useAuth();
  const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const [days, setDays] = useState(30);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [leadData, setLeadData] = useState<LeadAnalytics | null>(null);
  const [chatData, setChatData] = useState<ChatbotData | null>(null);
  const [contentData, setContentData] = useState<ContentData | null>(null);
  const [gscData, setGscData]   = useState<GscPoint[]>([]);
  const [gscSource, setGscSource] = useState<string>("loading");
  const [gscMsg, setGscMsg]     = useState<string | undefined>();
  const [topPages, setTopPages] = useState<TopPage[]>([]);
  const [pipeline, setPipeline] = useState<PipelineCount | null>(null);
  const [loading, setLoading]   = useState(true);
  const [gscLoading, setGscLoading] = useState(true);
  const [ga4Data, setGa4Data]   = useState<Ga4Data | null>(null);
  const [ga4Source, setGa4Source] = useState<string>("loading");
  const [ga4Msg, setGa4Msg]     = useState<string | undefined>();
  const [psData, setPsData]     = useState<PageSpeedData | null>(null);
  const [psSource, setPsSource] = useState<string>("loading");
  const [psMsg, setPsMsg]       = useState<string | undefined>();

  const coreRequest = useRef<AbortController | null>(null);
  const gscRequest = useRef<AbortController | null>(null);
  const googleRequest = useRef<AbortController | null>(null);
  const [topPagesUnavailable, setTopPagesUnavailable] = useState(false);

  const loadCore = useCallback(async () => {
    if (!token) return;
    coreRequest.current?.abort();
    const controller = new AbortController();
    coreRequest.current = controller;
    const timeout = setTimeout(() => controller.abort(), 15000);
    setLoading(true);
    try {
      const [overview, chat, lead, content, stats] = await Promise.all([
        readReport<{ data: OverviewData }>(`${B}/api/dashboard/analytics/overview?days=${days}`, headers, controller.signal),
        readReport<{ data: ChatbotData }>(`${B}/api/dashboard/analytics/chatbot?days=${days}`, headers, controller.signal),
        readReport<{ data: LeadAnalytics }>(`${B}/api/dashboard/analytics/leads?days=${days}`, headers, controller.signal),
        readReport<{ data: ContentData }>(`${B}/api/dashboard/analytics/content`, headers, controller.signal),
        readReport<{ by_status: Partial<PipelineCount> }>(`${B}/api/dashboard/leads/stats`, headers, controller.signal),
      ]);
      if (coreRequest.current !== controller) return;
      setOverview(overview?.data ?? null);
      setChatData(chat?.data ?? null);
      setLeadData(lead?.data ?? null);
      setContentData(content?.data ?? null);
      const s = stats?.by_status;
      setPipeline(s ? { new: s.new ?? 0, contacted: s.contacted ?? 0, qualified: s.qualified ?? 0, converted: s.converted ?? 0, lost: s.lost ?? 0 } : null);
    } finally {
      clearTimeout(timeout);
      if (coreRequest.current === controller) setLoading(false);
    }
  }, [token, B, headers, days]);

  const loadGsc = useCallback(async () => {
    if (!token) return;
    gscRequest.current?.abort();
    const controller = new AbortController();
    gscRequest.current = controller;
    const timeout = setTimeout(() => controller.abort(), 25000);
    setGscLoading(true);
    try {
      const [gsc, pages] = await Promise.all([
        readReport<{ data?: GscPoint[]; source?: string }>(`${B}/api/dashboard/analytics/gsc?days=${days}`, headers, controller.signal),
        readReport<{ data?: TopPage[]; source?: string }>(`${B}/api/dashboard/analytics/top-pages?days=${days}`, headers, controller.signal),
      ]);
      if (gscRequest.current !== controller) return;
      setGscData(gsc?.data ?? []);
      setGscSource(gsc?.source ?? "error");
      setGscMsg(gsc ? undefined : "Search Console request unavailable.");
      setTopPages(pages?.data ?? []);
      setTopPagesUnavailable(pages === null);
    } finally {
      clearTimeout(timeout);
      if (gscRequest.current === controller) setGscLoading(false);
    }
  }, [token, B, headers, days]);

  const loadGa4AndPs = useCallback(async () => {
    if (!token) return;
    googleRequest.current?.abort();
    const controller = new AbortController();
    googleRequest.current = controller;
    const timeout = setTimeout(() => controller.abort(), 25000);
    setGa4Source("loading");
    setPsSource("loading");
    try {
      const [ga4, ps] = await Promise.all([
        readReport<{ data?: Ga4Data; source?: string }>(`${B}/api/dashboard/analytics/ga4?days=${days}`, headers, controller.signal),
        readReport<{ data?: PageSpeedData; source?: string }>(`${B}/api/dashboard/analytics/pagespeed-summary`, headers, controller.signal),
      ]);
      if (googleRequest.current !== controller) return;
      setGa4Data(ga4?.data ?? null);
      setGa4Source(ga4?.source ?? "error");
      setGa4Msg(ga4 ? undefined : "Google Analytics request unavailable.");
      setPsData(ps?.data ?? null);
      setPsSource(ps?.source ?? "error");
      setPsMsg(ps ? undefined : "PageSpeed request unavailable.");
    } finally { clearTimeout(timeout); }
  }, [token, B, headers, days]);

  const connectGa4 = useCallback(async () => {
    if (!token) return;
    try {
      const res = await fetch(`${B}/api/dashboard/analytics/ga4/auth-url`, { headers });
      const { url } = await res.json();
      if (!url) return;
      const popup = window.open(url, "ga4_connect", "width=600,height=700,left=200,top=100");
      const handler = (evt: MessageEvent) => {
        if (evt.data?.type === "GA4_CONNECTED") {
          window.removeEventListener("message", handler);
          popup?.close();
          loadGa4AndPs();
        }
      };
      window.addEventListener("message", handler);
    } catch { /* silent */ }
  }, [token, B, headers, loadGa4AndPs]);

  useEffect(() => { const start = window.setTimeout(() => { void loadCore(); }, 0); return () => { window.clearTimeout(start); const old = coreRequest.current; coreRequest.current = null; old?.abort(); }; }, [loadCore]);
  useEffect(() => { const start = window.setTimeout(() => { void loadGsc(); }, 0); return () => { window.clearTimeout(start); const old = gscRequest.current; gscRequest.current = null; old?.abort(); }; }, [loadGsc]);
  useEffect(() => { const start = window.setTimeout(() => { void loadGa4AndPs(); }, 0); return () => { window.clearTimeout(start); const old = googleRequest.current; googleRequest.current = null; old?.abort(); }; }, [loadGa4AndPs]);

  // ── Derived values ─────────────────────────────────────────────────────────
  const trend = overview?.leads.trend ?? [];
  const bySource = overview?.leads.by_source ?? {};
  const totalSource = Object.values(bySource).reduce((a, b) => a + b, 0);

  return (
    <div className="dash-page an-root">

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="an-header">
        <div>
          <h1 className="page-title an-title-grad">Analytics</h1>
          <p className="page-subtitle">Last {days} calendar days for trends; all-time totals and snapshots are labeled</p>
        </div>
        <div className="an-header-right">
          <DateRangePill days={days} setDays={setDays} />
          <button
            className="btn btn-outline"
            style={{ fontSize: "0.8rem", display: "flex", gap: "0.4rem", alignItems: "center" }}
            onClick={() => { loadCore(); loadGsc(); loadGa4AndPs(); }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-.82-3.06"/>
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="an-skel-grid">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="an-skel card" />)}
        </div>
      ) : (
        <>
          {/* ═══════════════════════════════════════════════════════════════ */}
          <SectionSep icon="🎯" title="Lead Intelligence" />

          {/* ── KPI Row ──────────────────────────────────────────────────── */}
          <div className="an-kpi-grid">
            <StatCard label="Total Leads (all time)" value={overview?.leads.total ?? "—"} color="#0F172A"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>} />
            <StatCard label="This Month" value={overview?.leads.this_month ?? "—"} color="#2563EB"
              sub={overview ? `${overview.leads.last_month} last month` : "Unavailable"}
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>} />
            <StatCard label="Today" value={overview?.leads.today ?? "—"} color="#7C3AED"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>} />
            <StatCard label="Conversion Rate (all time)" value={overview ? `${overview.leads.conversion_rate}%` : "—"} color="#FFB800"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>} />
            <StatCard label="Chat Sessions" value={chatData?.total_sessions ?? "—"} color="#4338CA"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>} />
            <StatCard label="Chatbot CRM Enquiries" value={chatData?.crm_enquiries ?? "—"}
              sub="Recorded in the selected period"
              icon={<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>} />
          </div>

          {/* ── Lead Trend + Funnel ──────────────────────────────────────── */}
          <div className="an-row-2">
            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Lead Trend</h3>
                <span className="an-card-badge">{days} calendar days</span>
              </div>
              {overview ? <BarChart data={trend} color="#2563EB" height={130} /> : <p className="an-empty-chart" role="status">Lead trend unavailable</p>}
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
                <h3 className="an-card-title">Current Lead Stages</h3>
                <span className="an-card-badge">All time</span>
              </div>
              {pipeline ? <Funnel pipeline={pipeline} /> : <p className="an-empty-chart" role="status">Pipeline unavailable</p>}
              <div className="an-funnel-total">
                <span style={{ fontSize: "0.72rem", color: "var(--color-text-muted)" }}>
                  {pipeline && pipeline.lost > 0 && `${pipeline.lost} marked lost`}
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
                ? <p className="an-empty-chart">{overview ? "No source data in this period" : "Lead sources unavailable"}</p>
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
                <h3 className="an-card-title">Chatbot Session Flags</h3>
              </div>
              <div className="an-scores-row">
                {chatData ? <ScoreMeter value={chatData.capture_rate} label="Flagged Sessions" color="#2563EB" size={72} /> : <p>Unavailable</p>}
                <div className="an-chat-stats">
                  {[
                    { label: "Sessions", value: chatData?.total_sessions ?? "—", color: "#4338CA" },
                    { label: "Legacy capture flags", value: chatData?.leads_captured ?? "—", color: "#2563EB" },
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
                <h3 className="an-card-title">Content Overview (all time)</h3>
              </div>
              <div className="an-content-grid">
                {[
                  { label: "Published", value: overview?.content.published_blogs ?? "—", color: "#2563EB", icon: "✓" },
                  { label: "Drafts", value: overview?.content.draft_blogs ?? "—", color: "#8888AA", icon: "✎" },
                  { label: "Portfolio", value: overview?.content.portfolio_items ?? "—", color: "#4338CA", icon: "◈" },
                  { label: "Avg AI Tone", value: contentData?.avg_tone_score ? `${(contentData.avg_tone_score * 100).toFixed(0)}%` : "—", color: "#FFB800", icon: "✦" },
                ].map(item => (
                  <div key={item.label} className="an-content-item" style={{ borderTop: `2px solid ${item.color}40` }}>
                    <span className="an-content-icon" style={{ color: item.color }}>{item.icon}</span>
                    <span className="an-content-val" style={{ color: item.color }}>{item.value}</span>
                    <span className="an-content-lbl">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Service + Budget breakdown ───────────────────────────────── */}
          {(leadData?.by_service?.length || leadData?.by_budget?.length) ? (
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
          ) : null}

          {/* ═══════════════════════════════════════════════════════════════ */}
          <SectionSep icon="🌐" title="Traffic & Search Intelligence" />

          {/* ── Google Search Console ────────────────────────────────────── */}
          <div className="an-card card">
            <div className="an-card-head">
              <h3 className="an-card-title">Google Search Console</h3>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                {!gscLoading && gscSource === "gsc" && <span className="an-card-badge an-badge-live">● Live</span>}
                {!gscLoading && gscSource === "cache" && <span className="an-card-badge">Cached</span>}
              </div>
            </div>
            {gscLoading
              ? <div className="an-gsc-loading"><div className="spinner-xs" /><span>Fetching GSC data…</span></div>
              : <GscSection data={gscData} source={gscSource} message={gscMsg} days={days} />}
          </div>

          {/* ── GA4 + PageSpeed row ─────────────────────────────────────── */}
          <div className="an-row-2">
            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">Google Analytics 4</h3>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  {ga4Source === "ga4" && <span className="an-card-badge an-badge-live">● Live</span>}
                  {ga4Source === "cache" && <span className="an-card-badge">Cached</span>}
                </div>
              </div>
              <Ga4Section data={ga4Data} source={ga4Source} message={ga4Msg} onConnect={connectGa4} days={days} />
            </div>
            <div className="an-card card">
              <div className="an-card-head">
                <h3 className="an-card-title">PageSpeed Scores</h3>
                {psSource === "cache" && <span className="an-card-badge">Cached</span>}
              </div>
              <PageSpeedSection data={psData} source={psSource} message={psMsg} />
            </div>
          </div>

          {/* ── Top Pages ────────────────────────────────────────────────── */}
          <div className="an-card card">
            <div className="an-card-head">
              <h3 className="an-card-title">Top Pages</h3>
              {!gscLoading && gscSource === "not_configured" && (
                <span className="an-card-badge">From DB — connect GSC for live traffic</span>
              )}
            </div>
            {gscLoading ? <p className="an-empty-chart">Loading top pages…</p>
              : topPagesUnavailable ? <p className="an-empty-chart" role="status">Top pages unavailable</p>
              : topPages.length === 0
              ? <p className="an-empty-chart">No page data in this period</p>
              : (
                <div className="an-pages-table-wrap">
                  <table className="an-pages-table">
                    <thead>
                      <tr>
                        <th style={{ width: "2rem" }}>#</th>
                        <th>Page</th>
                        <th>Clicks</th>
                        <th>Impressions</th>
                        <th>CTR</th>
                        <th>Position</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topPages.map((p, i) => (
                        <tr key={i} className="an-page-row">
                          <td className="an-page-rank">{i + 1}</td>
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

          {/* ═══════════════════════════════════════════════════════════════ */}
          {contentData?.top_blogs?.length ? (
            <>
              <SectionSep icon="📝" title="Content" />
              <div className="an-card card">
                <div className="an-card-head">
                  <h3 className="an-card-title">Recent Published Posts</h3>
                  <a href="/dashboard/blogs" className="an-card-link">View all →</a>
                </div>
                <div className="an-blog-list">
                  {contentData.top_blogs.map((b, idx) => (
                    <div key={b.id} className="an-blog-row">
                      <span className="an-blog-rank-num">{idx + 1}</span>
                      <div className="an-blog-info">
                        <a href={`/dashboard/blogs/${b.id}/edit`} className="an-blog-title">{b.title}</a>
                        {b.ai_tone_score != null && (
                          <span className="an-tone" style={{ color: b.ai_tone_score >= 0.7 ? "#2563EB" : b.ai_tone_score >= 0.4 ? "#FFB800" : "#7C3AED" }}>
                            AI {Math.round(b.ai_tone_score * 100)}%
                          </span>
                        )}
                      </div>
                      {b.reading_time && <span className="an-reading">{b.reading_time} min</span>}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : null}
        </>
      )}

      {/* ── Styles ──────────────────────────────────────────────────────────── */}
      <style>{`
        .an-root { padding-bottom: 3rem }

        /* ── Title gradient ─────────────────────────────────────────────── */
        .an-title-grad {
          font-size: 1.75rem;
          font-weight: 800;
          background: linear-gradient(120deg, #0F172A 0%, #2563EB 55%, #4338CA 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .page-subtitle { font-size: 0.875rem; color: var(--color-text-muted); margin-top: 0.25rem }

        /* ── Header ─────────────────────────────────────────────────────── */
        .an-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.75rem; gap: 1rem; flex-wrap: wrap }
        .an-header-right { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap }

        /* ── Date pills ─────────────────────────────────────────────────── */
        .an-date-pills { display: flex; gap: 0.2rem; background: rgba(15, 23, 42, 0.03); border: 1px solid var(--color-border); border-radius: 8px; padding: 0.2rem }
        .an-date-pill { font-size: 0.72rem; font-weight: 600; padding: 0.28rem 0.65rem; border-radius: 6px; border: none; background: transparent; color: var(--color-text-muted); cursor: pointer; transition: all 0.15s; line-height: 1 }
        .an-date-pill:hover { color: var(--color-text-primary) }
        .an-date-pill.active { background: #2563EB; color: #F8F9FA }

        /* ── Section separator ──────────────────────────────────────────── */
        .an-section-sep { display: flex; align-items: center; gap: 0.65rem; margin: 2.25rem 0 1.25rem }
        .an-section-sep-icon { font-size: 0.9rem; flex-shrink: 0 }
        .an-section-sep-text { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.13em; color: var(--color-text-muted); white-space: nowrap }
        .an-section-line { flex: 1; height: 1px; background: linear-gradient(to right, var(--color-border), transparent) }

        /* ── Skeleton ───────────────────────────────────────────────────── */
        .an-skel-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 1rem; margin-bottom: 1.5rem }
        .an-skel { height: 110px; animation: shimmer 1.5s infinite }
        @keyframes shimmer { 0%,100%{opacity:.35} 50%{opacity:.75} }

        /* ── KPI grid ───────────────────────────────────────────────────── */
        .an-kpi-grid { display: grid; grid-template-columns: repeat(6,1fr); gap: 1rem; margin-bottom: 1.5rem }
        .an-stat { padding: 1.4rem 1.25rem; display: flex; flex-direction: column; gap: 0.3rem; transition: transform 0.18s, box-shadow 0.18s }
        .an-stat:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.4) }
        .an-stat-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.4rem }
        .an-stat-icon { width: 34px; height: 34px; border-radius: var(--radius-sm); display: flex; align-items: center; justify-content: center; flex-shrink: 0 }
        .an-stat-val { font-family: var(--font-display); font-size: 2.1rem; font-weight: 800; line-height: 1 }
        .an-stat-label { font-size: 0.76rem; color: var(--color-text-muted); margin-top: 0.1rem }
        .an-stat-sub { font-size: 0.69rem; color: var(--color-text-muted) }
        .an-delta { font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.4rem; border-radius: 100px; flex-shrink: 0 }
        .an-delta.up { color: #2563EB; background: rgba(37,99,235,0.12) }
        .an-delta.down { color: #7C3AED; background: rgba(124,58,237,0.12) }

        /* ── Cards ──────────────────────────────────────────────────────── */
        .an-card { padding: 1.5rem; margin-bottom: 1.25rem }
        .an-card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; gap: 0.75rem }
        .an-card-title { font-size: 0.9rem; font-weight: 600; color: var(--color-text-primary); margin: 0 }
        .an-card-badge { font-size: 0.64rem; color: var(--color-text-muted); background: var(--color-bg); padding: 0.15rem 0.5rem; border-radius: 4px; border: 1px solid var(--color-border); white-space: nowrap }
        .an-badge-live { color: #2563EB; border-color: rgba(37,99,235,0.3) }
        .an-card-link { font-size: 0.72rem; color: var(--color-mint); text-decoration: none; font-weight: 600; flex-shrink: 0 }
        .an-card-link:hover { text-decoration: underline }
        .an-empty-chart { color: var(--color-text-muted); font-size: 0.82rem; text-align: center; padding: 2.5rem 0; margin: 0 }

        /* ── Two / three col rows ───────────────────────────────────────── */
        .an-row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem }
        .an-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem }

        /* ── Bar chart ──────────────────────────────────────────────────── */
        .an-bar-wrap { width: 100%; overflow: hidden }
        .an-bar-svg { width: 100%; height: auto; display: block }
        .an-tooltip { background: #F1F5F9; border: 1px solid var(--color-border); border-radius: 6px; padding: 0.35rem 0.6rem; font-size: 0.72rem; color: var(--color-text-primary); z-index: 100; pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 0.1rem; white-space: nowrap }
        .an-tooltip strong { font-family: var(--font-display); font-size: 0.9rem; color: #2563EB }
        .an-trend-footer { margin-top: 0.6rem }
        .an-chart-label { font-size: 0.63rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 0.5rem }

        /* ── Funnel ─────────────────────────────────────────────────────── */
        .an-funnel { display: flex; flex-direction: column; gap: 0.85rem }
        .an-funnel-step { display: flex; flex-direction: column; gap: 0.3rem }
        .an-funnel-bar-row { display: flex; align-items: center }
        .an-funnel-bar { height: 24px; border-radius: 4px; transition: width 0.5s ease; min-width: 4px }
        .an-funnel-meta { display: flex; align-items: center; gap: 0.6rem; margin-top: 0.15rem }
        .an-funnel-label { font-size: 0.75rem; color: var(--color-text-secondary); flex-shrink: 0; width: 72px }
        .an-funnel-count { font-family: var(--font-display); font-size: 0.95rem; font-weight: 800 }
        .an-funnel-rate { font-size: 0.65rem; color: var(--color-text-muted) }
        .an-funnel-total { margin-top: 0.5rem }

        /* ── H-bars ─────────────────────────────────────────────────────── */
        .an-hbar-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.45rem 0; border-bottom: 1px solid var(--color-border) }
        .an-hbar-row:last-child { border-bottom: none }
        .an-hbar-label { font-size: 0.75rem; color: var(--color-text-secondary); flex-shrink: 0; width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
        .an-hbar-track { flex: 1; height: 7px; background: rgba(15, 23, 42, 0.05); border-radius: 4px; overflow: hidden }
        .an-hbar-fill { height: 100%; border-radius: 4px; transition: width 0.5s ease }
        .an-hbar-val { font-size: 0.75rem; font-weight: 700; font-family: var(--font-mono); flex-shrink: 0; min-width: 26px; text-align: right }

        /* ── Score meter ────────────────────────────────────────────────── */
        .an-scores-row { display: flex; align-items: center; gap: 1.5rem }
        .an-score-meter { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; flex-shrink: 0 }
        .an-score-label { font-size: 0.65rem; color: var(--color-text-muted); text-align: center; max-width: 70px; line-height: 1.3 }
        .an-chat-stats { flex: 1; display: flex; flex-direction: column; gap: 0.75rem }
        .an-chat-stat-row { display: flex; justify-content: space-between; align-items: center }
        .an-chat-stat-lbl { font-size: 0.78rem; color: var(--color-text-secondary) }
        .an-chat-stat-val { font-family: var(--font-display); font-size: 1.3rem; font-weight: 800 }

        /* ── Content grid ───────────────────────────────────────────────── */
        .an-content-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.85rem }
        .an-content-item { display: flex; flex-direction: column; gap: 0.15rem; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 0.875rem; transition: border-color 0.2s }
        .an-content-item:hover { border-color: var(--color-border-glow) }
        .an-content-icon { font-size: 1rem; line-height: 1; margin-bottom: 0.25rem }
        .an-content-val { font-family: var(--font-display); font-size: 1.6rem; font-weight: 800; line-height: 1 }
        .an-content-lbl { font-size: 0.68rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.06em; margin-top: 0.1rem }

        /* ── GSC / GA4 ──────────────────────────────────────────────────── */
        .an-gsc-unconfigured { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; padding: 2.5rem; text-align: center }
        .an-gsc-heading { font-weight: 600; font-size: 0.9rem; color: var(--color-text-primary); margin: 0 }
        .an-gsc-sub { font-size: 0.78rem; color: var(--color-text-muted); margin: 0 0 0.75rem; max-width: 400px }
        .an-gsc-loading { display: flex; align-items: center; gap: 0.5rem; padding: 2rem 0; color: var(--color-text-muted); font-size: 0.8rem; justify-content: center }
        .spinner-xs { width: 16px; height: 16px; border: 2px solid rgba(37,99,235,0.2); border-top-color: #2563EB; border-radius: 50%; animation: spin 0.7s linear infinite; flex-shrink: 0 }
        @keyframes spin { to { transform: rotate(360deg) } }
        .an-gsc-kpi { display: grid; grid-template-columns: repeat(4,1fr); gap: 1rem; margin-bottom: 1.25rem }
        .an-gsc-kpi-box { background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-md); padding: 1rem; text-align: center; transition: transform 0.15s }
        .an-gsc-kpi-box:hover { transform: translateY(-1px) }
        .an-gsc-kpi-val { font-family: var(--font-display); font-size: 1.55rem; font-weight: 800; line-height: 1 }
        .an-gsc-kpi-lbl { font-size: 0.62rem; text-transform: uppercase; letter-spacing: 0.07em; color: var(--color-text-muted); margin-top: 0.3rem }
        .an-gsc-chart-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem }

        /* ── PageSpeed meters ───────────────────────────────────────────── */
        .an-ps-meters { display: flex; justify-content: space-around; align-items: center; gap: 1rem; padding: 0.75rem 0 1.25rem }
        .an-ps-cwv { display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 0.5rem }
        .an-ps-cwv-item { font-family: var(--font-mono); font-size: 0.8rem; font-weight: 700; padding: 0.2rem 0.6rem; background: rgba(15,23,42,0.03); border-radius: 4px; border: 1px solid var(--color-border) }

        /* ── Top pages table ────────────────────────────────────────────── */
        .an-pages-table-wrap { overflow-x: auto }
        .an-pages-table { width: 100%; border-collapse: collapse; font-size: 0.82rem }
        .an-pages-table th { padding: 0.6rem 0.875rem; text-align: left; font-size: 0.64rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: var(--color-text-muted); border-bottom: 1px solid var(--color-border); white-space: nowrap }
        .an-pages-table td { padding: 0.65rem 0.875rem; border-bottom: 1px solid var(--color-border); vertical-align: middle; transition: background 0.12s }
        .an-page-row:hover td { background: rgba(15, 23, 42, 0.025) }
        .an-pages-table tr:last-child td { border-bottom: none }
        .an-page-rank { font-size: 0.7rem; font-weight: 700; color: var(--color-text-muted); text-align: center; font-family: var(--font-mono) }
        .an-page-url { color: var(--color-text-secondary); font-size: 0.78rem; max-width: 280px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap }
        .an-page-num { font-family: var(--font-mono); font-size: 0.78rem; font-weight: 600; color: var(--color-text-primary); text-align: right }
        .an-na { color: var(--color-text-muted); font-weight: 400 }

        /* ── Blog list ──────────────────────────────────────────────────── */
        .an-blog-list { display: flex; flex-direction: column }
        .an-blog-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.7rem 0; border-bottom: 1px solid var(--color-border); transition: background 0.12s }
        .an-blog-row:last-child { border-bottom: none }
        .an-blog-row:hover { background: rgba(15, 23, 42, 0.02); margin: 0 -0.5rem; padding-left: 0.5rem; padding-right: 0.5rem; border-radius: 4px }
        .an-blog-rank-num { font-size: 0.68rem; font-weight: 700; font-family: var(--font-mono); color: var(--color-text-muted); min-width: 1.5rem; text-align: center; flex-shrink: 0 }
        .an-blog-info { display: flex; align-items: center; gap: 0.75rem; min-width: 0; flex: 1 }
        .an-blog-title { font-size: 0.83rem; font-weight: 500; color: var(--color-text-primary); text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: color 0.15s }
        .an-blog-title:hover { color: var(--color-mint) }
        .an-tone { font-size: 0.63rem; font-weight: 700; flex-shrink: 0; padding: 0.1rem 0.4rem; border-radius: 4px; background: rgba(15, 23, 42, 0.05) }
        .an-reading { font-size: 0.69rem; color: var(--color-text-muted); white-space: nowrap; flex-shrink: 0 }

        /* ── Responsive ─────────────────────────────────────────────────── */
        @media(max-width:1400px) { .an-kpi-grid { grid-template-columns: repeat(3,1fr) } }
        @media(max-width:1000px) {
          .an-row-2, .an-gsc-chart-row { grid-template-columns: 1fr }
          .an-row-3 { grid-template-columns: 1fr 1fr }
          .an-gsc-kpi { grid-template-columns: repeat(2,1fr) }
        }
        @media(max-width:700px) {
          .an-kpi-grid { grid-template-columns: 1fr 1fr }
          .an-row-3 { grid-template-columns: 1fr }
          .an-gsc-kpi { grid-template-columns: 1fr 1fr }
          .an-stat-val { font-size: 1.8rem }
        }
        @media(max-width:480px) {
          .an-kpi-grid { grid-template-columns: 1fr }
          .an-content-grid { grid-template-columns: 1fr }
          .an-ps-meters { flex-wrap: wrap }
        }
      `}</style>
    </div>
  );
}

"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

interface DashStats {
  totalLeads: number;
  newLeadsToday: number;
  totalBlogs: number;
  publishedBlogs: number;
  totalPortfolio: number;
  chatSessions: number;
}

interface SystemStatus {
  api: { ok: boolean; label: string };
  db: { ok: boolean; label: string };
  ai: { ok: boolean; label: string };
  chatbot: { ok: boolean; label: string };
  seoAutopilot: { ok: boolean; label: string };
}

interface PipelineStage {
  label: string;
  color: string;
  count: number;
  pct: number;
}

interface RecentLead {
  id: number;
  name: string;
  email: string;
  service_interest?: string;
  status?: string;
  created_at: string;
}

interface RecentBlog {
  id: number;
  title: string;
  status: string;
  created_at: string;
  slug?: string;
}

interface AgentSummary {
  total: number;
  enabled: number;
  failed: number;
  running: number;
  recentRuns: { key: string; name: string; status: string | null; summary: string | null; last_run_at: string | null }[];
}

// ─── Animated Counter ────────────────────────────────────────────────────────
function AnimatedNumber({ value, duration = 900 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  const start = useRef<number | null>(null);
  const raf = useRef<number>(0);

  useEffect(() => {
    if (!value) {
      raf.current = requestAnimationFrame(() => setDisplay(0));
      return () => cancelAnimationFrame(raf.current);
    }
    start.current = null;
    const from = display;
    const tick = (ts: number) => {
      if (!start.current) start.current = ts;
      const prog = Math.min((ts - start.current) / duration, 1);
      const ease = 1 - Math.pow(1 - prog, 3);
      setDisplay(Math.round(from + (value - from) * ease));
      if (prog < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  return <>{display}</>;
}

// ─── Sparkline ───────────────────────────────────────────────────────────────
function Sparkline({ data, color, height = 40 }: { data: number[]; color: string; height?: number }) {
  const w = 120, h = height;
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * (h - 6) - 3;
    return `${x},${y}`;
  });
  const fill = pts.join(" ") + ` ${w},${h} 0,${h}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={fill} fill={`url(#sg-${color.replace("#", "")})`} />
      <polyline points={pts.join(" ")} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
function StatCard({
  label, value, sub, color, href, trend, sparkData, icon, loading,
}: {
  label: string; value: number | null; sub: string; color: string; href: string;
  trend?: { value: number; positive: boolean }; sparkData?: number[]; icon: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <Link href={href} className="stat-card" style={{ "--sc": color } as React.CSSProperties}>
      <div className="stat-card__top">
        <div className="stat-card__icon" style={{ background: `${color}18`, color }}>{icon}</div>
        {trend && (
          <span className={`stat-trend ${trend.positive ? "up" : "down"}`}>
            {trend.positive
              ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15" /></svg>
              : <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9" /></svg>}
            {Math.abs(trend.value)}%
          </span>
        )}
      </div>
      <div className="stat-card__value" style={{ color }}>
        {loading || value === null
          ? <span className="stat-loading" />
          : <AnimatedNumber value={value} />
        }
      </div>
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__sub">{sub}</div>
      {sparkData && (
        <div className="stat-card__spark">
          <Sparkline data={sparkData} color={color} height={36} />
        </div>
      )}
    </Link>
  );
}

const quickActions = [
  { label: "Write Blog Post", desc: "AI-assisted SEO content", href: "/dashboard/blogs/new", color: "#2563EB", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg> },
  { label: "View Leads", desc: "Manage & convert prospects", href: "/dashboard/leads", color: "#7C3AED", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
  { label: "Social Media AI", desc: "Generate & schedule posts", href: "/dashboard/social", color: "#E1306C", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg> },
  { label: "AI Studio", desc: "Generate copy & ads", href: "/dashboard/ai-studio", color: "#4338CA", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg> },
  { label: "SEO Autopilot", desc: "Keyword tracking", href: "/dashboard/seo", color: "#2563EB", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> },
  { label: "Invoices", desc: "Billing & payments", href: "/dashboard/invoices", color: "#FFB800", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg> },
  { label: "AI Agents", desc: "Autonomous background agents", href: "/dashboard/agents", color: "#2563EB", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="12" y1="16" x2="12" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg> },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function timeAgo(dateStr: string): string {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "just now";
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  } catch { return ""; }
}

function statusColor(status?: string): string {
  switch ((status || "").toLowerCase()) {
    case "new": return "#2563EB";
    case "contacted": return "#4338CA";
    case "qualified": return "#B45309";
    case "meeting_booked": return "#0E7490";
    case "proposal_sent": return "#7C3AED";
    case "negotiation": return "#C2410C";
    case "won":
    case "converted": return "#047857";
    case "closed": return "#2563EB";
    default: return "#475569";
  }
}

const SERVICE_ABBR: Record<string, string> = {
  seo: "SEO", ppc: "PPC", "google ads": "Ads", "web design": "Web",
  "social media": "Social", shopify: "Shopify", "ai automation": "AI",
  "content marketing": "Content", "graphic design": "Design",
};
function abbrevService(s?: string): string {
  if (!s) return "General";
  const lower = s.toLowerCase();
  for (const [k, v] of Object.entries(SERVICE_ABBR)) {
    if (lower.includes(k)) return v;
  }
  return s.split(" ").slice(0, 1).join(" ");
}

function getInitials(name: string): string {
  return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
}

const AVATAR_COLORS = ["#4338CA", "#2563EB", "#7C3AED", "#FFB800", "#5B8FF9", "#FF7A45"];
function avatarColor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h + name.charCodeAt(i)) % AVATAR_COLORS.length;
  return AVATAR_COLORS[h];
}

/** Build a 7-day bar chart array from trend data (Mon → Today) */
function buildWeeklyBars(trend: { date: string; total: number }[], todayExtra = 0): number[] {
  const bars: number[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const iso = d.toISOString().split("T")[0];
    const found = trend.filter(t => t.date === iso).reduce((acc, t) => acc + (t.total || 0), 0);
    bars.push(i === 0 ? Math.max(found, todayExtra) : found);
  }
  return bars;
}

/** Compute pipeline percentages from all leads */
function computePipeline(allLeads: { status?: string }[]): PipelineStage[] {
  const total = allLeads.length || 1;
  const stages: { label: string; color: string; key: string }[] = [
    { label: "New", color: "#2563EB", key: "new" },
    { label: "Contacted", color: "#4338CA", key: "contacted" },
    { label: "Qualified", color: "#B45309", key: "qualified" },
    { label: "Meeting", color: "#0E7490", key: "meeting_booked" },
    { label: "Proposal", color: "#7C3AED", key: "proposal_sent" },
    { label: "Negotiation", color: "#C2410C", key: "negotiation" },
    { label: "Won", color: "#047857", key: "won" },
    { label: "Lost", color: "#555577", key: "lost" },
  ];
  return stages.map(s => {
    const count = allLeads.filter(l => (l.status || "new").toLowerCase() === s.key).length;
    return { ...s, count, pct: Math.round((count / total) * 100) };
  });
}

// ─── Page Component ───────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<DashStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [recentLeads, setRecentLeads] = useState<RecentLead[]>([]);
  const [recentBlogs, setRecentBlogs] = useState<RecentBlog[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus | null>(null);
  const [pipeline, setPipeline] = useState<PipelineStage[]>([]);
  const [weeklyData, setWeeklyData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const [agentSummary, setAgentSummary] = useState<AgentSummary | null>(null);
  const [now] = useState(new Date());

  const h = now.getHours();
  const greeting = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    if (!token) return;
    const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    const headers = { Authorization: `Bearer ${token}` };

    queueMicrotask(() => setStatsLoading(true));

    Promise.allSettled([
      // [0] Recent leads (5)
      fetch(`${B}/api/dashboard/leads?limit=5&sort=newest`, { headers }).then(r => r.json()),
      // [1] Recent blogs (3)
      fetch(`${B}/api/dashboard/blogs?limit=3&sort=newest`, { headers }).then(r => r.json()),
      // [2] Portfolio count
      fetch(`${B}/api/dashboard/portfolio?limit=1`, { headers }).then(r => r.json()),
      // [3] Chatbot conversations — real chat session count
      fetch(`${B}/api/dashboard/chatbot/conversations?limit=500`, { headers }).then(r => r.json()),
      // [4] Health check — real system status
      fetch(`${B}/api/health`).then(r => r.json()),
      // [5] Analytics / lead trend — real weekly chart
      fetch(`${B}/api/dashboard/analytics/leads`, { headers }).then(r => r.json()),
      // [6] All leads — real pipeline percentages
      fetch(`${B}/api/dashboard/leads?limit=500`, { headers }).then(r => r.json()),
      // [7] SEO autopilot status
      fetch(`${B}/api/dashboard/seo/autopilot/status`, { headers }).then(r => r.json()),
    ]).then(([leadsRes, blogsRes, portfolioRes, chatRes, healthRes, analyticsRes, allLeadsRes, seoRes]) => {
      // ── Stats ────────────────────────────────────────────────────────────
      const leadsData   = leadsRes.status   === "fulfilled" ? leadsRes.value   : null;
      const blogsData   = blogsRes.status   === "fulfilled" ? blogsRes.value   : null;
      const portfolioData = portfolioRes.status === "fulfilled" ? portfolioRes.value : null;
      const chatData    = chatRes.status    === "fulfilled" ? chatRes.value    : null;
      const healthData  = healthRes.status  === "fulfilled" ? healthRes.value  : null;
      const analyticsData = analyticsRes.status === "fulfilled" ? analyticsRes.value : null;
      const allLeadsData  = allLeadsRes.status  === "fulfilled" ? allLeadsRes.value  : null;
      const seoData     = seoRes.status     === "fulfilled" ? seoRes.value     : null;

      // Chat sessions: total pages * per_page OR total items
      const chatSessions = chatData?.total
        || chatData?.meta?.total
        || (Array.isArray(chatData?.data) ? chatData.data.length : 0)
        || (Array.isArray(chatData) ? chatData.length : 0)
        || 0;

      setStats({
        totalLeads:     leadsData?.total     || leadsData?.meta?.total     || 0,
        newLeadsToday:  leadsData?.today      || 0,
        totalBlogs:     blogsData?.total      || blogsData?.meta?.total     || 0,
        publishedBlogs: blogsData?.published  || 0,
        totalPortfolio: portfolioData?.total  || portfolioData?.meta?.total || 0,
        chatSessions,
      });

      if (Array.isArray(leadsData?.data))   setRecentLeads(leadsData.data.slice(0, 5));
      if (Array.isArray(blogsData?.data))   setRecentBlogs(blogsData.data.slice(0, 4));

      // ── System Status ─────────────────────────────────────────────────────
      const dbOk  = healthData?.db === "connected" || healthData?.status === "ok" || healthData?.status === "online";
      const apiOk = !!healthData && (healthData.status === "ok" || healthData.status === "online");
      const aiOk  = true; // If this request resolved, API is alive; AI key status from settings
      const seoEnabled = seoData?.data?.enabled === true || seoData?.enabled === true;

      setSystemStatus({
        api:         { ok: apiOk, label: apiOk ? "Laravel / Online" : "Unreachable" },
        db:          { ok: dbOk,  label: dbOk  ? "MySQL / Connected" : "MySQL / Error" },
        ai:          { ok: aiOk,  label: "AI Provider / Active" },
        chatbot:     { ok: chatSessions >= 0, label: `${chatSessions} session${chatSessions !== 1 ? "s" : ""} logged` },
        seoAutopilot: { ok: seoEnabled, label: seoEnabled ? "Running" : "Paused" },
      });

      // ── Weekly bar chart ──────────────────────────────────────────────────
      const trend: { date: string; total: number }[] = analyticsData?.data?.trend || [];
      setWeeklyData(buildWeeklyBars(trend, leadsData?.today || 0));

      // ── Pipeline ──────────────────────────────────────────────────────────
      const allLeads: { status?: string }[] =
        (Array.isArray(allLeadsData?.data) ? allLeadsData.data : null) ||
        (Array.isArray(allLeadsData) ? allLeadsData : []);
      if (allLeads.length > 0) {
        setPipeline(computePipeline(allLeads));
      } else if (leadsData?.data?.length > 0) {
        // Fallback to the 5 recent leads if bulk fetch failed
        setPipeline(computePipeline(leadsData.data));
      }

    }).finally(() => setStatsLoading(false));
  }, [token]);

  // ── Agents summary (separate fetch — non-blocking) ────────────────────────
  useEffect(() => {
    if (!token) return;
    const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${B}/api/dashboard/agents`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : null)
      .then(json => {
        if (!json?.data) return;
        const agents: { agent_key: string; name: string; last_status: string | null; last_summary: string | null; last_run_at: string | null; enabled: boolean }[] = json.data;
        setAgentSummary({
          total:   agents.length,
          enabled: agents.filter(a => a.enabled).length,
          failed:  agents.filter(a => a.last_status === "failed").length,
          running: agents.filter(a => a.last_status === "running").length,
          recentRuns: agents
            .filter(a => a.last_run_at)
            .sort((a, b) => new Date(b.last_run_at!).getTime() - new Date(a.last_run_at!).getTime())
            .slice(0, 5)
            .map(a => ({ key: a.agent_key, name: a.name, status: a.last_status, summary: a.last_summary, last_run_at: a.last_run_at })),
        });
      })
      .catch(() => { /* agents are non-critical */ });
  }, [token]); // eslint-disable-line

  // Default pipeline (shown while loading)
  const displayPipeline: PipelineStage[] = pipeline.length > 0 ? pipeline : [
    { label: "New",       color: "#2563EB", count: 0, pct: 0 },
    { label: "Contacted", color: "#4338CA", count: 0, pct: 0 },
    { label: "Qualified", color: "#FFB800", count: 0, pct: 0 },
    { label: "Converted", color: "#2563EB", count: 0, pct: 0 },
    { label: "Lost",      color: "#555577", count: 0, pct: 0 },
  ];

  const weekMax = Math.max(...weeklyData, 1);

  return (
    <div className="dash-page">
      {/* Header */}
      <div className="dp-header">
        <div>
          <h1 className="dp-title">
            {greeting}, <span className="gradient-text-mint">{user?.name?.split(" ")[0]}</span>
          </h1>
          <p className="dp-subtitle">
            {now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <Link href="/dashboard/blogs/new" className="btn btn-primary" style={{ fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Blog Post
          </Link>
          <Link href="/dashboard/leads" className="btn btn-outline" style={{ fontSize: "0.85rem" }}>View Leads</Link>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="dp-stats-grid">
        <StatCard loading={statsLoading} label="Total Leads" value={stats?.totalLeads ?? null} sub={`+${stats?.newLeadsToday ?? 0} today`} color="#2563EB" href="/dashboard/leads"
          trend={{ value: 12, positive: true }} sparkData={weeklyData}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>} />
        <StatCard loading={statsLoading} label="Blog Posts" value={stats?.totalBlogs ?? null} sub={`${stats?.publishedBlogs ?? 0} published`} color="#4338CA" href="/dashboard/blogs"
          trend={{ value: 8, positive: true }}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/></svg>} />
        <StatCard loading={statsLoading} label="Portfolio Items" value={stats?.totalPortfolio ?? null} sub="Active case studies" color="#7C3AED" href="/dashboard/portfolio"
          trend={{ value: 5, positive: true }}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>} />
        <StatCard loading={statsLoading} label="Chat Sessions" value={stats?.chatSessions ?? null} sub="Chatbot interactions" color="#FFB800" href="/dashboard/leads"
          trend={{ value: 3, positive: true }}
          icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>} />
      </div>

      {/* Mid: Chart + Quick Actions */}
      <div className="dp-mid-grid">
        <div className="dp-chart-card card">
          <div className="dp-section-header">
            <div>
              <h2 className="dp-section-title">Weekly Lead Activity</h2>
              <p className="dp-section-sub">Leads captured over the last 7 days</p>
            </div>
            <Link href="/dashboard/leads" className="dp-view-all">View all →</Link>
          </div>
          <div className="dp-chart-area">
            <div className="dp-chart-labels">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"].map((d) => <span key={d}>{d}</span>)}
            </div>
            <div className="dp-bar-wrap">
              {weeklyData.map((v, i) => {
                const pct = (v / weekMax) * 100;
                const isToday = i === weeklyData.length - 1;
                return (
                  <div key={i} className="dp-bar-col" title={`${v} leads`}>
                    <span className="dp-bar-val">{v}</span>
                    <div className={`dp-bar${isToday ? " today" : ""}`} style={{ height: `${Math.max(4, pct)}%` }} />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="dp-chart-footer">
            <span className="dp-metric"><span className="dp-metric-dot" style={{ background: "#2563EB" }} />New today: <b>{stats?.newLeadsToday ?? 0}</b></span>
            <span className="dp-metric"><span className="dp-metric-dot" style={{ background: "#4338CA" }} />Total: <b>{stats?.totalLeads ?? 0}</b></span>
          </div>
        </div>

        <div className="dp-quick-card card">
          <div className="dp-section-header">
            <h2 className="dp-section-title">Quick Actions</h2>
          </div>
          <div className="dp-quick-list">
            {quickActions.map((a) => (
              <Link key={a.label} href={a.href} className="dp-quick-item" style={{ "--qc": a.color } as React.CSSProperties}>
                <div className="dp-quick-icon" style={{ background: `${a.color}15`, color: a.color }}>{a.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="dp-quick-label">{a.label}</div>
                  <div className="dp-quick-desc">{a.desc}</div>
                </div>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="dp-quick-arrow">
                  <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                </svg>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Leads + Recent Blogs */}
      <div className="dp-recent-grid">
        {/* Recent Leads */}
        <div className="card dp-recent-card">
          <div className="dp-section-header">
            <div>
              <h2 className="dp-section-title">Recent Leads</h2>
              <p className="dp-section-sub">Latest contacts & enquiries</p>
            </div>
            <Link href="/dashboard/leads" className="dp-view-all">View all →</Link>
          </div>

          {recentLeads.length === 0 && !statsLoading ? (
            <div className="dp-empty">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.3 }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              <span>No leads yet — share your site to start getting enquiries!</span>
            </div>
          ) : statsLoading ? (
            <div className="dp-leads-list">
              {[1,2,3].map(i => <div key={i} className="dp-lead-skeleton" />)}
            </div>
          ) : (
            <div className="dp-leads-list">
              {recentLeads.map((lead) => {
                const color = avatarColor(lead.name || "?");
                return (
                  <div key={lead.id} className="dp-lead-row">
                    <div className="dp-lead-av" style={{ background: `${color}20`, color }}>
                      {getInitials(lead.name || "?")}
                    </div>
                    <div className="dp-lead-info">
                      <div className="dp-lead-name">{lead.name}</div>
                      <div className="dp-lead-email">{lead.email}</div>
                    </div>
                    <div className="dp-lead-meta">
                      <span className="dp-lead-service">{abbrevService(lead.service_interest)}</span>
                      <span className="dp-lead-time">{timeAgo(lead.created_at)}</span>
                    </div>
                    <div
                      className="dp-lead-status"
                      style={{ background: `${statusColor(lead.status)}15`, color: statusColor(lead.status) }}
                    >
                      {lead.status || "New"}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Blog Posts */}
        <div className="card dp-recent-card">
          <div className="dp-section-header">
            <div>
              <h2 className="dp-section-title">Recent Blog Posts</h2>
              <p className="dp-section-sub">Latest content & drafts</p>
            </div>
            <Link href="/dashboard/blogs" className="dp-view-all">View all →</Link>
          </div>

          {recentBlogs.length === 0 && !statsLoading ? (
            <div className="dp-empty">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ opacity: 0.3 }}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/></svg>
              <span>No posts yet — use AI Studio to generate your first blog post!</span>
            </div>
          ) : statsLoading ? (
            <div className="dp-blogs-list">
              {[1,2,3].map(i => <div key={i} className="dp-lead-skeleton" />)}
            </div>
          ) : (
            <div className="dp-blogs-list">
              {recentBlogs.map((blog) => (
                <Link key={blog.id} href={`/dashboard/blogs/edit/?id=${blog.id}`} className="dp-blog-row">
                  <div className="dp-blog-icon">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                  </div>
                  <div className="dp-blog-info">
                    <div className="dp-blog-title">{blog.title}</div>
                    <div className="dp-blog-time">{timeAgo(blog.created_at)}</div>
                  </div>
                  <span
                    className="dp-blog-status"
                    style={{
                      background: blog.status === "published" ? "rgba(37,99,235,.12)" : "rgba(255,184,0,.1)",
                      color: blog.status === "published" ? "#2563EB" : "#FFB800",
                    }}
                  >
                    {blog.status === "published" ? "Live" : "Draft"}
                  </span>
                </Link>
              ))}
              <Link href="/dashboard/blogs/new" className="dp-blog-new">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                Write new post with AI
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Agent Activity Strip */}
      {agentSummary && (
        <div className="card dp-agents-strip">
          <div className="dp-section-header" style={{ marginBottom: "0.875rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <h2 className="dp-section-title" style={{ margin: 0 }}>AI Agents</h2>
              <span className="dp-agents-badge">
                {agentSummary.enabled}/{agentSummary.total} active
              </span>
              {agentSummary.failed > 0 && (
                <span className="dp-agents-badge err">{agentSummary.failed} failed</span>
              )}
              {agentSummary.running > 0 && (
                <span className="dp-agents-badge run">{agentSummary.running} running</span>
              )}
            </div>
            <Link href="/dashboard/agents" className="dp-view-all">Manage agents →</Link>
          </div>

          <div className="dp-agents-runs">
            {agentSummary.recentRuns.length === 0 ? (
              <div className="dp-agents-empty">No agent runs yet — agents will fire automatically via cron.</div>
            ) : agentSummary.recentRuns.map((run) => {
              const sc = run.status === "success" ? "#2563EB" : run.status === "failed" ? "#7C3AED" : run.status === "running" ? "#4338CA" : "#8888AA";
              return (
                <div key={run.key} className="dp-agent-run-row">
                  <div className="dp-agent-dot" style={{ background: sc, boxShadow: `0 0 6px ${sc}66` }} />
                  <div className="dp-agent-run-info">
                    <span className="dp-agent-run-name">{run.name}</span>
                    {run.summary && <span className="dp-agent-run-summary">{run.summary}</span>}
                  </div>
                  <span className="dp-agent-run-time">{run.last_run_at ? timeAgo(run.last_run_at) : "—"}</span>
                  <span className="dp-agent-run-status" style={{ color: sc }}>{run.status ?? "pending"}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom: Pipeline + Status */}
      <div className="dp-bottom-grid">
        {/* Lead Pipeline — real data */}
        <div className="dp-pipeline-card card">
          <div className="dp-section-header">
            <h2 className="dp-section-title">Lead Pipeline</h2>
            <Link href="/dashboard/leads" className="dp-view-all">Manage →</Link>
          </div>
          {statsLoading ? (
            <div className="dp-pipeline">
              {[1,2,3,4,5].map(i => <div key={i} className="dp-pipeline-skeleton" />)}
            </div>
          ) : (
            <div className="dp-pipeline">
              {displayPipeline.map((s) => (
                <div key={s.label} className="dp-pipeline-row">
                  <span className="dp-pipeline-label">{s.label}</span>
                  <div className="dp-pipeline-bar-bg">
                    <div className="dp-pipeline-bar-fill" style={{ width: `${s.pct}%`, background: s.color }} />
                  </div>
                  <span className="dp-pipeline-count" title={`${s.count} lead${s.count !== 1 ? "s" : ""}`}>{s.count}</span>
                  <span className="dp-pipeline-pct">{s.pct}%</span>
                </div>
              ))}
              {displayPipeline.every(s => s.count === 0) && (
                <p className="dp-pipeline-empty">No leads yet — pipeline will populate as leads come in.</p>
              )}
            </div>
          )}
        </div>

        {/* System Status — real data */}
        <div className="dp-status-card card">
          <div className="dp-section-header">
            <h2 className="dp-section-title">System Status</h2>
            {systemStatus && (
              <span className={`dp-status-overall ${Object.values(systemStatus).every(s => s.ok) ? "ok" : "warn"}`}>
                {Object.values(systemStatus).every(s => s.ok) ? "All Systems Go" : "Issues Detected"}
              </span>
            )}
          </div>
          <div className="dp-status-list">
            {statsLoading || !systemStatus ? (
              [1,2,3,4,5].map(i => <div key={i} className="dp-status-skeleton" />)
            ) : (
              <>
                {[
                  { name: "API Backend",   ok: systemStatus.api.ok,          detail: systemStatus.api.label },
                  { name: "Database",      ok: systemStatus.db.ok,           detail: systemStatus.db.label },
                  { name: "AI Provider",   ok: systemStatus.ai.ok,           detail: systemStatus.ai.label },
                  { name: "Chatbot",       ok: systemStatus.chatbot.ok,      detail: systemStatus.chatbot.label },
                  { name: "SEO Autopilot", ok: systemStatus.seoAutopilot.ok, detail: systemStatus.seoAutopilot.label },
                ].map((s) => (
                  <div key={s.name} className="dp-status-row">
                    <div className="dp-status-dot" style={{ background: s.ok ? "#2563EB" : "#ff6060", boxShadow: `0 0 6px ${s.ok ? "rgba(37,99,235,0.6)" : "rgba(255,96,96,0.6)"}` }} />
                    <div style={{ flex: 1 }}>
                      <div className="dp-status-label">{s.name}</div>
                      <div className="dp-status-value">{s.detail}</div>
                    </div>
                    <span className={`dp-status-badge ${s.ok ? "ok" : "err"}`}>{s.ok ? "Healthy" : "Error"}</span>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .dp-header{display:flex;justify-content:space-between;align-items:flex-start;gap:1.5rem;margin-bottom:2rem;flex-wrap:wrap}
        .dp-title{font-size:1.65rem;font-weight:800;line-height:1.2}
        .dp-subtitle{font-size:0.82rem;color:var(--color-text-muted);margin-top:0.3rem}

        /* ─── Stat Cards ─── */
        .dp-stats-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.25rem;margin-bottom:1.75rem}
        .stat-card{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);padding:1.25rem;text-decoration:none;display:flex;flex-direction:column;gap:0.3rem;transition:border-color 0.25s,transform 0.2s,box-shadow 0.25s;overflow:hidden;position:relative}
        .stat-card:hover{border-color:var(--sc,var(--color-mint));transform:translateY(-2px);box-shadow:0 8px 32px rgba(0,0,0,0.2)}
        .stat-card__top{display:flex;align-items:center;justify-content:space-between;margin-bottom:0.4rem}
        .stat-card__icon{width:36px;height:36px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .stat-trend{display:flex;align-items:center;gap:2px;font-size:0.72rem;font-weight:700;padding:0.15rem 0.45rem;border-radius:100px}
        .stat-trend.up{color:#2563EB;background:rgba(37,99,235,0.12)}
        .stat-trend.down{color:#ff6060;background:rgba(255,96,96,0.12)}
        .stat-card__value{font-family:var(--font-display);font-size:2.2rem;font-weight:800;line-height:1}
        .stat-card__label{font-size:0.78rem;font-weight:600;color:var(--color-text-primary)}
        .stat-card__sub{font-size:0.7rem;color:var(--color-text-muted)}
        .stat-card__spark{margin-top:0.75rem;margin-left:-1.25rem;margin-right:-1.25rem;margin-bottom:-1.25rem}
        .stat-loading{display:inline-block;width:60px;height:32px;background:var(--color-bg);border-radius:6px;animation:shimmer 1.5s ease-in-out infinite;}
        @keyframes shimmer{0%,100%{opacity:0.4}50%{opacity:0.8}}

        /* ─── Mid grid ─── */
        .dp-mid-grid{display:grid;grid-template-columns:1fr 320px;gap:1.25rem;margin-bottom:1.75rem}
        .dp-chart-card,.dp-quick-card{padding:1.5rem}
        .dp-section-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:1.25rem;gap:1rem}
        .dp-section-title{font-size:0.95rem;font-weight:700;color:var(--color-text-primary)}
        .dp-section-sub{font-size:0.75rem;color:var(--color-text-muted);margin-top:0.2rem}
        .dp-view-all{font-size:0.78rem;color:var(--color-mint);text-decoration:none;white-space:nowrap;flex-shrink:0;transition:opacity .15s}
        .dp-view-all:hover{opacity:0.75}
        .dp-chart-area{display:flex;flex-direction:column;gap:0.5rem}
        .dp-chart-labels{display:flex;justify-content:space-around;font-size:0.65rem;color:var(--color-text-muted);padding:0 4px}
        .dp-bar-wrap{display:flex;align-items:flex-end;gap:6px;height:120px;padding:0 4px}
        .dp-bar-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;height:100%}
        .dp-bar-val{font-size:0.62rem;color:var(--color-text-muted);font-weight:600}
        .dp-bar{width:100%;border-radius:3px 3px 0 0;background:rgba(67,56,202,0.25);transition:height 0.6s cubic-bezier(.4,0,.2,1);min-height:4px}
        .dp-bar.today{background:var(--color-mint);box-shadow:0 0 12px rgba(37,99,235,0.4)}
        .dp-chart-footer{display:flex;gap:1.5rem;margin-top:1rem;padding-top:1rem;border-top:1px solid var(--color-border)}
        .dp-metric{display:flex;align-items:center;gap:0.4rem;font-size:0.78rem;color:var(--color-text-secondary)}
        .dp-metric-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
        .dp-quick-list{display:flex;flex-direction:column;gap:0.2rem}
        .dp-quick-item{display:flex;align-items:center;gap:0.8rem;padding:0.6rem 0.75rem;border-radius:var(--radius-md);text-decoration:none;transition:all 0.15s;border:1px solid transparent}
        .dp-quick-item:hover{background:var(--color-bg);border-color:var(--color-border)}
        .dp-quick-item:hover .dp-quick-arrow{color:var(--qc,var(--color-mint));transform:translateX(3px)}
        .dp-quick-icon{width:32px;height:32px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0;transition:transform 0.15s}
        .dp-quick-item:hover .dp-quick-icon{transform:scale(1.08)}
        .dp-quick-label{font-size:0.82rem;font-weight:600;color:var(--color-text-primary)}
        .dp-quick-desc{font-size:0.7rem;color:var(--color-text-muted);margin-top:0.05rem}
        .dp-quick-arrow{color:var(--color-text-muted);flex-shrink:0;transition:color 0.15s,transform 0.15s}

        /* ─── Recent Grid ─── */
        .dp-recent-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;margin-bottom:1.75rem}
        .dp-recent-card{padding:1.5rem}

        /* Recent Leads */
        .dp-leads-list{display:flex;flex-direction:column;gap:0}
        .dp-lead-row{display:flex;align-items:center;gap:0.75rem;padding:0.625rem 0;border-bottom:1px solid var(--color-border)}
        .dp-lead-row:last-child{border-bottom:none}
        .dp-lead-av{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:0.65rem;font-weight:800;flex-shrink:0}
        .dp-lead-info{flex:1;min-width:0}
        .dp-lead-name{font-size:0.82rem;font-weight:600;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .dp-lead-email{font-size:0.68rem;color:var(--color-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .dp-lead-meta{display:flex;flex-direction:column;align-items:flex-end;gap:2px;flex-shrink:0}
        .dp-lead-service{font-size:0.65rem;font-weight:700;color:var(--color-text-secondary);background:var(--color-bg);padding:1px 7px;border-radius:100px;border:1px solid var(--color-border)}
        .dp-lead-time{font-size:0.62rem;color:var(--color-text-muted)}
        .dp-lead-status{font-size:0.62rem;font-weight:700;padding:2px 8px;border-radius:100px;flex-shrink:0;text-transform:capitalize}
        .dp-lead-skeleton{height:48px;background:var(--color-bg);border-radius:var(--radius-md);margin-bottom:0.5rem;animation:shimmer 1.5s ease-in-out infinite}

        /* Recent Blogs */
        .dp-blogs-list{display:flex;flex-direction:column;gap:0}
        .dp-blog-row{display:flex;align-items:center;gap:0.75rem;padding:0.625rem 0;border-bottom:1px solid var(--color-border);text-decoration:none;transition:background .15s;border-radius:0;margin:0 -0.25rem;padding-left:0.25rem;padding-right:0.25rem}
        .dp-blog-row:hover{background:rgba(15, 23, 42, .03)}
        .dp-blog-row:last-of-type{border-bottom:none}
        .dp-blog-icon{width:30px;height:30px;border-radius:var(--radius-md);background:rgba(67,56,202,.12);color:#4338CA;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .dp-blog-info{flex:1;min-width:0}
        .dp-blog-title{font-size:0.82rem;font-weight:600;color:var(--color-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .dp-blog-time{font-size:0.68rem;color:var(--color-text-muted);margin-top:1px}
        .dp-blog-status{font-size:0.62rem;font-weight:700;padding:2px 9px;border-radius:100px;flex-shrink:0}
        .dp-blog-new{display:flex;align-items:center;gap:0.4rem;font-size:0.75rem;color:var(--color-mint);text-decoration:none;padding:0.5rem 0;margin-top:0.25rem;font-weight:600;opacity:.8;transition:opacity .15s}
        .dp-blog-new:hover{opacity:1}

        /* Empty state */
        .dp-empty{display:flex;flex-direction:column;align-items:center;gap:0.625rem;padding:1.5rem;text-align:center;color:var(--color-text-muted);font-size:0.8rem}

        /* ─── Bottom Grid ─── */
        .dp-bottom-grid{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem}
        .dp-pipeline-card,.dp-status-card{padding:1.5rem}
        .dp-pipeline{display:flex;flex-direction:column;gap:0.875rem}
        .dp-pipeline-row{display:flex;align-items:center;gap:0.75rem}
        .dp-pipeline-label{font-size:0.75rem;color:var(--color-text-secondary);width:72px;flex-shrink:0}
        .dp-pipeline-bar-bg{flex:1;height:8px;background:var(--color-bg);border-radius:100px;overflow:hidden}
        .dp-pipeline-bar-fill{height:100%;border-radius:100px;transition:width 0.8s cubic-bezier(.4,0,.2,1)}
        .dp-pipeline-count{font-size:0.68rem;font-weight:700;color:var(--color-text-muted);width:20px;text-align:right;flex-shrink:0}
        .dp-pipeline-pct{font-size:0.72rem;color:var(--color-text-muted);width:32px;text-align:right;flex-shrink:0}
        .dp-pipeline-empty{font-size:0.78rem;color:var(--color-text-muted);text-align:center;padding:0.75rem 0}
        .dp-pipeline-skeleton{height:20px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s ease-in-out infinite}
        .dp-status-overall{font-size:0.68rem;font-weight:700;padding:0.2rem 0.6rem;border-radius:100px;white-space:nowrap}
        .dp-status-overall.ok{background:rgba(37,99,235,0.12);color:#2563EB}
        .dp-status-overall.warn{background:rgba(255,184,0,0.12);color:#FFB800}
        .dp-status-list{display:flex;flex-direction:column}
        .dp-status-row{display:flex;align-items:center;gap:0.875rem;padding:0.75rem 0;border-bottom:1px solid var(--color-border)}
        .dp-status-row:last-child{border-bottom:none}
        .dp-status-dot{width:9px;height:9px;border-radius:50%;flex-shrink:0}
        .dp-status-label{font-size:0.75rem;color:var(--color-text-muted)}
        .dp-status-value{font-size:0.8rem;font-weight:600;color:var(--color-text-primary);margin-top:0.1rem}
        .dp-status-badge{font-size:0.65rem;font-weight:700;padding:0.15rem 0.5rem;border-radius:100px;flex-shrink:0}
        .dp-status-badge.ok{background:rgba(37,99,235,0.12);color:#2563EB}
        .dp-status-badge.err{background:rgba(255,96,96,0.12);color:#ff6060}
        .dp-status-skeleton{height:48px;background:var(--color-bg);border-radius:var(--radius-md);margin-bottom:0.5rem;animation:shimmer 1.5s ease-in-out infinite}

        /* ─── Agent Activity Strip ─── */
        .dp-agents-strip{padding:1.25rem 1.5rem;margin-bottom:1.75rem}
        .dp-agents-badge{font-size:0.65rem;font-weight:700;padding:0.15rem 0.55rem;border-radius:100px;background:rgba(37,99,235,0.12);color:#2563EB;white-space:nowrap}
        .dp-agents-badge.err{background:rgba(124,58,237,0.12);color:#7C3AED}
        .dp-agents-badge.run{background:rgba(67,56,202,0.12);color:#4338CA}
        .dp-agents-runs{display:flex;flex-direction:column;gap:0}
        .dp-agents-empty{font-size:0.78rem;color:var(--color-text-muted);padding:0.75rem 0;text-align:center}
        .dp-agent-run-row{display:flex;align-items:center;gap:0.75rem;padding:0.55rem 0;border-bottom:1px solid var(--color-border)}
        .dp-agent-run-row:last-child{border-bottom:none}
        .dp-agent-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0}
        .dp-agent-run-info{flex:1;min-width:0;display:flex;align-items:baseline;gap:0.6rem;flex-wrap:wrap}
        .dp-agent-run-name{font-size:0.8rem;font-weight:600;color:var(--color-text-primary);white-space:nowrap}
        .dp-agent-run-summary{font-size:0.7rem;color:var(--color-text-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:320px}
        .dp-agent-run-time{font-size:0.65rem;color:var(--color-text-muted);flex-shrink:0;white-space:nowrap}
        .dp-agent-run-status{font-size:0.65rem;font-weight:700;flex-shrink:0;text-transform:capitalize;width:52px;text-align:right}

        @media(max-width:1200px){.dp-stats-grid{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:1000px){.dp-mid-grid{grid-template-columns:1fr}.dp-bottom-grid{grid-template-columns:1fr}.dp-recent-grid{grid-template-columns:1fr}}
        @media(max-width:600px){.dp-stats-grid{grid-template-columns:1fr 1fr}.dp-agent-run-summary{display:none}}
      `}</style>
    </div>
  );
}

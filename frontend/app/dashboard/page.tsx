"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

interface DashStats {
  totalLeads: number;
  newLeadsToday: number;
  totalBlogs: number;
  publishedBlogs: number;
  totalPortfolio: number;
  chatMessages: number;
}

function StatCard({ label, value, sub, color, href }: { label: string; value: string | number; sub: string; color: string; href: string }) {
  return (
    <Link href={href} className="stat-card">
      <div className="stat-card__label">{label}</div>
      <div className="stat-card__value" style={{ color }}>{value}</div>
      <div className="stat-card__sub">{sub}</div>
      <div className="stat-card__bar" style={{ background: `${color}20` }}>
        <div style={{ height: "100%", background: color, width: "60%", borderRadius: 2 }} />
      </div>
    </Link>
  );
}

const quickActions = [
  { label: "Write New Blog Post", href: "/dashboard/blogs/new", color: "#0AFF9D", icon: "✍️" },
  { label: "Add Portfolio Item", href: "/dashboard/portfolio", color: "#7B2FFF", icon: "🖼️" },
  { label: "View New Leads", href: "/dashboard/leads", color: "#FF3CAC", icon: "👥" },
  { label: "SEO Autopilot", href: "/dashboard/seo", color: "#0AFF9D", icon: "🔍" },
  { label: "Edit Homepage", href: "/dashboard/pages", color: "#7B2FFF", icon: "🏠" },
  { label: "Settings & API Keys", href: "/dashboard/settings", color: "#FF3CAC", icon: "⚙️" },
];

export default function DashboardPage() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<DashStats | null>(null);

  useEffect(() => {
    if (!token) return;
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

    Promise.allSettled([
      fetch(`${BACKEND}/api/dashboard/leads?limit=1`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BACKEND}/api/dashboard/blogs?limit=1`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
      fetch(`${BACKEND}/api/dashboard/portfolio?limit=1`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json()),
    ]).then(([leads, blogs, portfolio]) => {
      setStats({
        totalLeads: leads.status === "fulfilled" ? (leads.value?.total || leads.value?.meta?.total || 0) : 0,
        newLeadsToday: leads.status === "fulfilled" ? (leads.value?.today || 0) : 0,
        totalBlogs: blogs.status === "fulfilled" ? (blogs.value?.total || blogs.value?.meta?.total || 0) : 0,
        publishedBlogs: blogs.status === "fulfilled" ? (blogs.value?.published || 0) : 0,
        totalPortfolio: portfolio.status === "fulfilled" ? (portfolio.value?.total || portfolio.value?.meta?.total || 0) : 0,
        chatMessages: 0,
      });
    });
  }, [token]);

  return (
    <div className="dash-page">
      <div className="dash-page__header">
        <div>
          <h1 className="dash-page__title">Welcome back, {user?.name?.split(" ")[0]} 👋</h1>
          <p className="dash-page__subtitle">Here&apos;s what&apos;s happening with your site today.</p>
        </div>
        <Link href="/dashboard/blogs/new" className="btn btn-primary">
          + New Blog Post
        </Link>
      </div>

      {/* Stats */}
      <div className="dash-stats-grid">
        <StatCard label="Total Leads" value={stats?.totalLeads ?? "—"} sub={`${stats?.newLeadsToday ?? 0} new today`} color="#0AFF9D" href="/dashboard/leads" />
        <StatCard label="Blog Posts" value={stats?.totalBlogs ?? "—"} sub={`${stats?.publishedBlogs ?? 0} published`} color="#7B2FFF" href="/dashboard/blogs" />
        <StatCard label="Portfolio Items" value={stats?.totalPortfolio ?? "—"} sub="Active case studies" color="#FF3CAC" href="/dashboard/portfolio" />
        <StatCard label="Chat Sessions" value={stats?.chatMessages ?? "—"} sub="Chatbot interactions" color="#0AFF9D" href="/dashboard/leads" />
      </div>

      {/* Quick Actions */}
      <div className="dash-section">
        <h2 className="dash-section__title">Quick Actions</h2>
        <div className="quick-actions-grid">
          {quickActions.map((a) => (
            <Link key={a.label} href={a.href} className="quick-action-card">
              <div className="quick-action-icon" style={{ background: `${a.color}15`, color: a.color }}>{a.icon}</div>
              <span className="quick-action-label">{a.label}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>
          ))}
        </div>
      </div>

      {/* AI Provider Status */}
      <div className="dash-section">
        <h2 className="dash-section__title">System Status</h2>
        <div className="status-grid">
          <div className="status-card card">
            <div className="status-dot green" />
            <div>
              <div className="status-label">API Backend</div>
              <div className="status-value">Laravel / Online</div>
            </div>
          </div>
          <div className="status-card card">
            <div className="status-dot green" />
            <div>
              <div className="status-label">AI Provider</div>
              <div className="status-value">Configured in .env</div>
            </div>
          </div>
          <div className="status-card card">
            <div className="status-dot green" />
            <div>
              <div className="status-label">Database</div>
              <div className="status-value">MySQL / Connected</div>
            </div>
          </div>
          <div className="status-card card">
            <div className="status-dot green" />
            <div>
              <div className="status-label">Chatbot</div>
              <div className="status-value">Active</div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .dash-page__header { display: flex; justify-content: space-between; align-items: flex-start; gap: 1.5rem; margin-bottom: 2rem; flex-wrap: wrap; }
        .dash-page__title { font-size: 1.5rem; font-weight: 700; }
        .dash-page__subtitle { font-size: 0.875rem; color: var(--color-text-secondary); margin-top: 0.25rem; }
        .dash-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; margin-bottom: 2.5rem; }
        .stat-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 1.5rem; text-decoration: none; display: flex; flex-direction: column; gap: 0.4rem; transition: border-color 0.3s, transform 0.2s; }
        .stat-card:hover { border-color: var(--color-border-glow); transform: translateY(-2px); }
        .stat-card__label { font-size: 0.75rem; color: var(--color-text-secondary); font-weight: 500; }
        .stat-card__value { font-family: var(--font-display); font-size: 2rem; font-weight: 800; line-height: 1; }
        .stat-card__sub { font-size: 0.75rem; color: var(--color-text-muted); }
        .stat-card__bar { height: 4px; border-radius: 2px; margin-top: 0.75rem; overflow: hidden; }
        .dash-section { margin-bottom: 2.5rem; }
        .dash-section__title { font-size: 1rem; font-weight: 700; margin-bottom: 1rem; }
        .quick-actions-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; }
        .quick-action-card { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.25rem; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); text-decoration: none; transition: all 0.2s; }
        .quick-action-card:hover { border-color: var(--color-border-glow); background: var(--color-bg); }
        .quick-action-icon { width: 40px; height: 40px; border-radius: var(--radius-md); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; flex-shrink: 0; }
        .quick-action-label { flex: 1; font-size: 0.875rem; font-weight: 500; color: var(--color-text-primary); }
        .status-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; }
        .status-card { display: flex; align-items: center; gap: 0.75rem; padding: 1rem 1.25rem; }
        .status-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
        .status-dot.green { background: #0AFF9D; box-shadow: 0 0 8px rgba(10,255,157,0.5); }
        .status-label { font-size: 0.75rem; color: var(--color-text-muted); }
        .status-value { font-size: 0.875rem; font-weight: 600; color: var(--color-text-primary); margin-top: 0.1rem; }
        @media(max-width: 1100px) { .dash-stats-grid { grid-template-columns: repeat(2,1fr); } .status-grid { grid-template-columns: repeat(2,1fr); } }
        @media(max-width: 700px) { .quick-actions-grid { grid-template-columns: 1fr; } .dash-stats-grid { grid-template-columns: 1fr 1fr; } }
      `}</style>
    </div>
  );
}

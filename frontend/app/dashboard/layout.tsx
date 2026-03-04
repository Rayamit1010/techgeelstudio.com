"use client";
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  {
    group: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>, exact: true },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/dashboard/blogs", label: "Blog Manager", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>, exact: false },
      { href: "/dashboard/portfolio", label: "Portfolio", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>, exact: false },
      { href: "/dashboard/pages", label: "Page Content", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>, exact: false },
      { href: "/dashboard/ai-studio", label: "AI Studio", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2a10 10 0 1 0 10 10"/><path d="M12 8v4l3 3"/><path d="M18 2l4 4-4 4"/><path d="M22 2l-4 4"/></svg>, exact: false },
    ],
  },
  {
    group: "Marketing",
    items: [
      { href: "/dashboard/leads", label: "Leads & CRM", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>, exact: false },
      { href: "/dashboard/whatsapp", label: "WhatsApp", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>, exact: false },
      { href: "/dashboard/invoices", label: "Invoices", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>, exact: false },
      { href: "/dashboard/seo", label: "SEO Autopilot", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>, exact: false },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/dashboard/api-keys", label: "API Keys", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>, exact: false },
      { href: "/dashboard/settings", label: "Settings", icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>, exact: false },
    ],
  },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "var(--color-bg-dark)" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  };

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className={`dash-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="dash-sidebar__brand">
          <span className="gradient-text-mint" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.1rem" }}>TechGeekStudio</span>
          <span style={{ fontSize: "0.65rem", color: "var(--color-text-muted)", display: "block" }}>Admin Panel</span>
        </div>

        <nav className="dash-nav">
          {navItems.map((group) => (
            <div key={group.group} className="dash-nav-group">
              <div className="dash-nav-group__label">{group.group}</div>
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-nav-item ${isActive(item.href, item.exact) ? "active" : ""}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="dash-sidebar__footer">
          <div className="dash-user">
            <div className="dash-user__avatar">{user?.name.split(" ").map((n) => n[0]).join("").slice(0, 2) || "U"}</div>
            <div>
              <div className="dash-user__name">{user?.name}</div>
              <div className="dash-user__role">{user?.role}</div>
            </div>
          </div>
          <button className="dash-logout" onClick={() => logout().then(() => router.push("/"))} title="Logout">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="dash-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="dash-main">
        {/* Topbar */}
        <div className="dash-topbar">
          <button className="dash-hamburger" onClick={() => setSidebarOpen(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>
          <Link href="/" className="dash-topbar__site-link" target="_blank">
            View Site ↗
          </Link>
        </div>

        <div className="dash-content">{children}</div>
      </main>

      <style>{`
        .dash-layout { display: flex; min-height: 100vh; background: var(--color-bg-dark); }
        .dash-sidebar { width: 260px; min-width: 260px; background: var(--color-bg-card); border-right: 1px solid var(--color-border); display: flex; flex-direction: column; position: sticky; top: 0; height: 100vh; overflow-y: auto; z-index: 100; }
        .dash-sidebar__brand { padding: 1.75rem 1.5rem 1.25rem; border-bottom: 1px solid var(--color-border); }
        .dash-nav { flex: 1; padding: 1rem 0.75rem; overflow-y: auto; }
        .dash-nav-group { margin-bottom: 1.5rem; }
        .dash-nav-group__label { font-size: 0.65rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: var(--color-text-muted); padding: 0 0.75rem; margin-bottom: 0.4rem; }
        .dash-nav-item { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 0.75rem; border-radius: var(--radius-md); color: var(--color-text-secondary); text-decoration: none; font-size: 0.875rem; transition: all 0.2s; }
        .dash-nav-item:hover { background: var(--color-bg); color: var(--color-text-primary); }
        .dash-nav-item.active { background: rgba(10,255,157,0.1); color: var(--color-mint); }
        .dash-nav-item svg { flex-shrink: 0; }
        .dash-sidebar__footer { padding: 1rem 1.5rem; border-top: 1px solid var(--color-border); display: flex; align-items: center; gap: 0.75rem; }
        .dash-user { display: flex; align-items: center; gap: 0.75rem; flex: 1; min-width: 0; }
        .dash-user__avatar { width: 32px; height: 32px; border-radius: 50%; background: rgba(10,255,157,0.2); color: var(--color-mint); display: flex; align-items: center; justify-content: center; font-size: 0.7rem; font-weight: 700; flex-shrink: 0; }
        .dash-user__name { font-size: 0.8rem; font-weight: 600; color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dash-user__role { font-size: 0.65rem; color: var(--color-text-muted); text-transform: capitalize; }
        .dash-logout { background: transparent; border: none; cursor: pointer; color: var(--color-text-muted); padding: 0.25rem; border-radius: var(--radius-sm); transition: color 0.2s; }
        .dash-logout:hover { color: #ff6060; }
        .dash-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
        .dash-topbar { display: flex; align-items: center; justify-content: space-between; padding: 0 2rem; height: 60px; background: var(--color-bg-card); border-bottom: 1px solid var(--color-border); position: sticky; top: 0; z-index: 50; }
        .dash-hamburger { display: none; background: transparent; border: none; cursor: pointer; color: var(--color-text-primary); }
        .dash-topbar__site-link { font-size: 0.8rem; color: var(--color-mint); text-decoration: none; }
        .dash-content { flex: 1; padding: 2rem; }
        .dash-overlay { display: none; }
        .spinner { width: 40px; height: 40px; border: 3px solid rgba(10,255,157,0.2); border-top-color: var(--color-mint); border-radius: 50%; animation: spin 0.8s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @media(max-width: 900px) {
          .dash-sidebar { position: fixed; left: -260px; top: 0; height: 100%; transition: left 0.3s; }
          .dash-sidebar.open { left: 0; }
          .dash-overlay { display: block; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 99; }
          .dash-hamburger { display: block; }
          .dash-content { padding: 1.5rem 1rem; }
        }
      `}</style>
    </div>
  );
}

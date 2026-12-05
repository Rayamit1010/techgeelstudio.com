"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { CommandPalette } from "@/components/dashboard/CommandPalette";

const navItems = [
  {
    group: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", exact: true, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg> },
      { href: "/dashboard/analytics", label: "Analytics", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> },
      { href: "/dashboard/traffic", label: "Traffic", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/></svg> },
      { href: "/dashboard/gsc", label: "Search Console", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><circle cx="11" cy="11" r="4" strokeDasharray="4 2"/></svg> },
    ],
  },
  {
    group: "Content",
    items: [
      { href: "/dashboard/blogs", label: "Blog Manager", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
      { href: "/dashboard/portfolio", label: "Portfolio", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg> },
      { href: "/dashboard/testimonials", label: "Testimonials", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
      { href: "/dashboard/pages", label: "Page Content", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg> },
      { href: "/dashboard/ai-studio", label: "AI Studio", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg> },
      { href: "/dashboard/creative", label: "Creative Studio", exact: false, icon: <span aria-hidden="true">✦</span> },
      { href: "/dashboard/calendar", label: "Content Calendar", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
    ],
  },
  {
    group: "Marketing",
    items: [
      { href: "/dashboard/leads", label: "Leads & CRM", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
      { href: "/dashboard/email", label: "Email Campaigns", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg> },
      { href: "/dashboard/mailbox", label: "Unified Mailbox", exact: false, icon: <span aria-hidden="true">▣</span> },
      { href: "/dashboard/mailbox/rules", label: "Mailbox Rules", exact: false, icon: <span aria-hidden="true">⚙</span> },
      { href: "/dashboard/subscribers", label: "Subscribers", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 6l-6 4-3-2"/></svg> },
      { href: "/dashboard/clients", label: "Client Portal", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="10" r="2.5"/><path d="M8 17a4 4 0 0 1 8 0"/></svg> },
      { href: "/dashboard/chatbot", label: "Chatbot Inbox", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg> },
      { href: "/dashboard/whatsapp", label: "WhatsApp", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg> },
      { href: "/dashboard/social", label: "Social Media AI", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg> },
      { href: "/dashboard/invoices", label: "Invoices", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg> },
      { href: "/dashboard/payments", label: "Payments", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg> },
      { href: "/dashboard/proposals", label: "Proposals", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg> },
      { href: "/dashboard/seo", label: "SEO Autopilot", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> },
    ],
  },
  {
    group: "Automation",
    items: [
      { href: "/dashboard/tasks", label: "Tasks & Projects", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg> },
      { href: "/dashboard/agents", label: "AI Agents", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8" y2="16"/><line x1="12" y1="16" x2="12" y2="16"/><line x1="16" y1="16" x2="16" y2="16"/></svg> },
      { href: "/dashboard/email-accounts", label: "Email Accounts Agent", exact: false, icon: <span aria-hidden="true">✉</span> },
      { href: "/dashboard/automation", label: "Control Panel", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2v4"/><path d="M12 18v4"/><path d="M4.93 4.93l2.83 2.83"/><path d="M16.24 16.24l2.83 2.83"/><path d="M2 12h4"/><path d="M18 12h4"/><circle cx="12" cy="12" r="3"/></svg> },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/dashboard/api-keys", label: "API Keys", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg> },
      { href: "/dashboard/audit-logs", label: "Audit Log", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z"/></svg> },
      { href: "/dashboard/settings", label: "Settings", exact: false, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Overview",
  "/dashboard/blogs": "Blog Manager",
  "/dashboard/blogs/new": "New Post",
  "/dashboard/portfolio": "Portfolio",
  "/dashboard/testimonials": "Testimonials",
  "/dashboard/pages": "Page Content",
  "/dashboard/ai-studio": "AI Studio",
  "/dashboard/creative": "Creative Studio",
  "/dashboard/analytics": "Analytics",
  "/dashboard/traffic": "Traffic",
  "/dashboard/gsc": "Search Console",
  "/dashboard/leads": "Leads & CRM",
  "/dashboard/email": "Email Campaigns",
  "/dashboard/mailbox": "Unified Mailbox",
  "/dashboard/mailbox/rules": "Mailbox Rules",
  "/dashboard/subscribers": "Newsletter Subscribers",
  "/dashboard/clients": "Client Portal Accounts",
  "/dashboard/chatbot": "Chatbot Inbox",
  "/dashboard/whatsapp": "WhatsApp",
  "/dashboard/social": "Social Media AI",
  "/dashboard/invoices": "Invoices",
  "/dashboard/payments": "Payments",
  "/dashboard/seo": "SEO Autopilot",
  "/dashboard/calendar": "Content Calendar",
  "/dashboard/proposals": "Proposals & Quotes",
  "/dashboard/tasks": "Tasks & Projects",
  "/dashboard/api-keys": "API Keys",
  "/dashboard/agents": "AI Agents",
  "/dashboard/email-accounts": "Email Accounts Agent",
  "/dashboard/automation": "Automation Control Panel",
  "/dashboard/audit-logs": "Audit Log",
  "/dashboard/settings": "Settings",
};

const MOBILE_NAV = [
  { href: "/dashboard", label: "Home", exact: true, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg> },
  { href: "/dashboard/leads", label: "Leads", exact: false, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> },
  { href: "/dashboard/blogs/new", label: "New Post", exact: true, icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg> },
  { href: "/dashboard/ai-studio", label: "AI Studio", exact: false, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg> },
  { href: "/dashboard/creative", label: "Creative Studio", exact: false, icon: <span aria-hidden="true">✦</span> },
  { href: "/dashboard/settings", label: "Settings", exact: false, icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg> },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout, token, sessionUnavailable, retrySession } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    return (localStorage.getItem("dash-theme") as "dark" | "light" | null) || "dark";
  });
  const [showNotifs, setShowNotifs] = useState(false);
  const notifsRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<{ id: string; text: string; time: string; unread: boolean }[]>([]);
  const [notifsStatus, setNotifsStatus] = useState<"loading" | "ready" | "partial" | "error">("loading");
  const lastNotifsFetch = useRef<{ token: string; at: number } | null>(null);
  const readNotifs = useRef(new Set<string>());
  const [cmdOpen, setCmdOpen] = useState(false);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    document.documentElement.setAttribute("data-dash-theme", theme);
    localStorage.setItem("dash-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (loading || isAuthenticated || sessionUnavailable) return;

    // Hard navigation, not router.push().
    //
    // This is a static export (output: "export"), and a client-side RSC
    // navigation from /dashboard/* to /login fails its payload fetch every
    // time with "Module N was instantiated because it was required from
    // module M, but the module factory is not available" — the page bundles
    // are generated separately and their module graphs do not line up. Next
    // then falls back to a full browser navigation anyway, so the redirect
    // has always worked; it just did a doomed RSC fetch and logged an error
    // on every unauthenticated dashboard visit first.
    //
    // Going straight to a hard navigation skips the failed round-trip. A
    // logged-out redirect wants a clean document load regardless: it drops any
    // stale client state from the session that just expired. replace() keeps
    // /dashboard out of history so Back does not bounce off the guard.
    window.location.replace("/login/");
  }, [loading, isAuthenticated, sessionUnavailable]);

  useEffect(() => {
    const start = window.setTimeout(() => {
      if (localStorage.getItem("dash-sidebar-collapsed") === "true") setCollapsed(true);
    }, 0);
    return () => window.clearTimeout(start);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifsRef.current && !notifsRef.current.contains(e.target as Node)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Notifications are refreshed on open, at most once every 30 seconds.
  useEffect(() => {
    if (!isAuthenticated || !token) return;
    const previous = lastNotifsFetch.current;
    if (previous?.token === token && (!showNotifs || Date.now() - previous.at < 30000)) return;
    const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    const headers = { Authorization: `Bearer ${token}`, Accept: "application/json" };
    const controller = new AbortController();
    let current = true;
    const timer = setTimeout(() => controller.abort(), 8000);
    queueMicrotask(() => { if (current) setNotifsStatus("loading"); });
    if (previous && previous.token !== token) {
      readNotifs.current.clear();
      queueMicrotask(() => { if (current) setNotifications([]); });
    }

    async function list<T>(path: string): Promise<T[] | null> {
      try {
        const res = await fetch(`${B}${path}`, { headers, signal: controller.signal, cache: "no-store" });
        if (!res.ok) return null;
        const json = await res.json();
        return Array.isArray(json?.data) ? json.data : null;
      } catch { return null; }
    }
    function ago(date: string) {
      const mins = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
      if (!Number.isFinite(mins)) return "";
      return mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.floor(mins / 60)}h ago` : `${Math.floor(mins / 1440)}d ago`;
    }

    void Promise.all([
      list<{ id: number; name: string; source_type: string; status: string; created_at: string }>("/api/dashboard/leads?limit=10"),
      list<{ id: number; title: string; status: string; created_at: string }>("/api/dashboard/blogs?limit=5"),
    ]).then(([leads, blogs]) => {
      if (!current) return;
      const items = (leads ?? []).slice(0, 4).map(lead => {
        const id = `lead:${lead.id}`;
        const source = lead.source_type === "contact_form" ? "Contact Form" : lead.source_type === "chatbot" ? "Chatbot" : lead.source_type === "exit_intent_popup" ? "Exit Popup" : "Website";
        return { id, text: `Lead from ${source}: ${lead.name}`, time: ago(lead.created_at), unread: lead.status === "new" && !readNotifs.current.has(id) };
      }).concat((blogs ?? []).filter(b => b.status === "published").slice(0, 2).map(blog => ({
        id: `blog:${blog.id}`, text: `Blog published: "${blog.title.slice(0, 40)}${blog.title.length > 40 ? "…" : ""}"`, time: ago(blog.created_at), unread: false,
      })));
      lastNotifsFetch.current = { token, at: leads === null || blogs === null ? 0 : Date.now() };
      setNotifications(items);
      setNotifsStatus(leads === null && blogs === null ? "error" : leads === null || blogs === null ? "partial" : "ready");
    }).finally(() => clearTimeout(timer));
    return () => { current = false; clearTimeout(timer); controller.abort(); };
  }, [isAuthenticated, showNotifs, token]);

  // ── Global Cmd+K / Ctrl+K shortcut ───────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((v) => {
      const next = !v;
      localStorage.setItem("dash-sidebar-collapsed", String(next));
      return next;
    });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", background: "var(--color-bg-dark)" }}>
        <div className="spinner" />
      </div>
    );
  }

  if (sessionUnavailable && !isAuthenticated) {
    return (
      <main className="dash-page" style={{ padding: "2rem" }}>
        <h1>Couldn’t verify your session</h1>
        <p>Dashboard access is temporarily unavailable. Your saved session wasn’t cleared.</p>
        <button type="button" className="btn btn-primary" onClick={retrySession}>Try again</button>
      </main>
    );
  }
  if (!isAuthenticated) return null;

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(href + "/");
  };

  // Build breadcrumbs
  const parts = pathname.split("/").filter(Boolean);
  const breadcrumbs = parts.map((part, i) => {
    const href = "/" + parts.slice(0, i + 1).join("/");
    const label = PAGE_TITLES[href] || part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " ");
    return { href, label };
  });

  return (
    <div className="dash-layout">
      {/* Sidebar */}
      <aside className={`dash-sidebar${sidebarOpen ? " open" : ""}${collapsed ? " collapsed" : ""}`}>
        <div className="dash-sidebar__brand">
          {collapsed ? (
            <div className="brand-icon-only">
              <span>T</span>
            </div>
          ) : (
            <>
              <span className="gradient-text-mint" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.05rem", letterSpacing: "-0.02em" }}>TechGeekStudio</span>
              <span style={{ fontSize: "0.62rem", color: "var(--color-text-muted)", display: "block", marginTop: "0.15rem" }}>Admin Panel</span>
            </>
          )}
        </div>

        <nav className="dash-nav">
          {navItems.map((group) => (
            <div key={group.group} className="dash-nav-group">
              {!collapsed && <div className="dash-nav-group__label">{group.group}</div>}
              {collapsed && <div className="dash-nav-group__divider" />}
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`dash-nav-item${isActive(item.href, item.exact) ? " active" : ""}`}
                  onClick={() => setSidebarOpen(false)}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="nav-icon">{item.icon}</span>
                  {!collapsed && <span className="nav-label">{item.label}</span>}
                  {isActive(item.href, item.exact) && collapsed && <span className="nav-active-dot" />}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="dash-sidebar__footer">
          {!collapsed ? (
            <>
              <div className="dash-user">
                <div className="dash-user__avatar">{user?.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "U"}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="dash-user__name">{user?.name}</div>
                  <div className="dash-user__role">{user?.role || "Admin"}</div>
                </div>
              </div>
              <button className="dash-logout" onClick={() => logout().then(() => router.push("/"))} title="Logout">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
              </button>
            </>
          ) : (
            <div className="dash-user__avatar" title={user?.name} style={{ margin: "0 auto", cursor: "default" }}>
              {user?.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() || "U"}
            </div>
          )}
        </div>

        {/* Collapse toggle button */}
        <button className="sidebar-collapse-btn" onClick={toggleCollapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            {collapsed
              ? <polyline points="9 18 15 12 9 6" />
              : <polyline points="15 18 9 12 15 6" />}
          </svg>
        </button>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="dash-overlay" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <main className="dash-main">
        {/* Topbar */}
        <div className="dash-topbar">
          <div className="dash-topbar__left">
            <button className="dash-hamburger" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
              </svg>
            </button>
            {/* Breadcrumbs */}
            <nav className="dash-breadcrumbs" aria-label="Breadcrumb">
              {breadcrumbs.map((crumb, i) => (
                <span key={crumb.href} className="bc-item">
                  {i < breadcrumbs.length - 1 ? (
                    <>
                      <Link href={crumb.href} className="bc-link">{crumb.label}</Link>
                      <span className="bc-sep">/</span>
                    </>
                  ) : (
                    <span className="bc-current">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          </div>

          <div className="dash-topbar__right">
            {/* Command palette trigger */}
            <button
              className="dash-search-btn"
              onClick={() => setCmdOpen(true)}
              title="Search (⌘K)"
              aria-label="Open command palette"
            >
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <span className="dash-search-label">Search</span>
              <kbd className="dash-search-kbd">⌘K</kbd>
            </button>

            {/* Notifications */}
            <div className="dash-notifs-wrap" ref={notifsRef}>
              <button
                className="dash-icon-btn"
                onClick={() => setShowNotifs((v) => !v)}
                aria-label="Notifications"
                title="Notifications"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
                {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
              </button>

              {showNotifs && (
                <div className="notifs-dropdown">
                  <div className="notifs-header">
                    <span>Notifications</span>
                    <button onClick={() => setShowNotifs(false)}>✕</button>
                  </div>
                  <div className="notifs-list">
                    {notifsStatus === "loading" && <p role="status">Loading recent notifications…</p>}
                    {(notifsStatus === "error" || notifsStatus === "partial") && <p role="status">Some notification sources are unavailable.</p>}
                    {notifsStatus === "ready" && notifications.length === 0 && <p>No recent notifications.</p>}
                    {notifications.map((n) => (
                      <div key={n.id} className={`notif-item${n.unread ? " unread" : ""}`}>
                        {n.unread && <span className="notif-dot" />}
                        <div style={{ flex: 1 }}>
                          <div className="notif-text">{n.text}</div>
                          <div className="notif-time">{n.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="notifs-footer">
                    <button type="button" disabled={unreadCount === 0} onClick={() => {
                      for (const notification of notifications) readNotifs.current.add(notification.id);
                      setNotifications(items => items.map(item => ({ ...item, unread: false })));
                    }}>Mark all as read for this session</button>
                  </div>
                </div>
              )}
            </div>

            {/* Theme toggle */}
            <button
              className="dash-icon-btn"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
              )}
            </button>

            <Link href="/" className="dash-site-link" target="_blank" rel="noopener noreferrer">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              View Site
            </Link>
          </div>
        </div>

        <div className="dash-content">{children}</div>

        {/* Mobile Bottom Nav */}
        <nav className="dash-bottom-nav">
          {MOBILE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`bnav-item${isActive(item.href, item.exact) ? " active" : ""}${item.label === "New Post" ? " bnav-fab" : ""}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </main>

      <style>{`
        /* ─── Layout ─── */
        .dash-layout { display: flex; min-height: 100vh; background: var(--color-bg-dark); }

        /* ─── Sidebar ─── */
        .dash-sidebar {
          width: 260px; min-width: 260px; background: var(--color-bg-card);
          border-right: 1px solid var(--color-border); display: flex; flex-direction: column;
          position: sticky; top: 0; height: 100vh; overflow: hidden; z-index: 100;
          transition: width 0.25s cubic-bezier(.4,0,.2,1), min-width 0.25s cubic-bezier(.4,0,.2,1);
        }
        .dash-sidebar.collapsed { width: 64px; min-width: 64px; }

        .dash-sidebar__brand {
          padding: 1.25rem 1rem; border-bottom: 1px solid var(--color-border);
          min-height: 64px; display: flex; align-items: center; overflow: hidden;
        }
        .brand-icon-only {
          width: 36px; height: 36px; border-radius: var(--radius-md);
          background: linear-gradient(135deg, rgba(37,99,235,0.2), rgba(67,56,202,0.2));
          display: flex; align-items: center; justify-content: center;
          color: var(--color-mint); font-weight: 800; font-size: 1rem;
          flex-shrink: 0; margin: 0 auto;
        }

        .dash-nav { flex: 1; padding: 0.75rem 0.5rem; overflow-y: auto; overflow-x: hidden; }
        .dash-nav::-webkit-scrollbar { width: 3px; }
        .dash-nav::-webkit-scrollbar-track { background: transparent; }
        .dash-nav::-webkit-scrollbar-thumb { background: var(--color-border); border-radius: 2px; }

        .dash-nav-group { margin-bottom: 0.25rem; }
        .dash-nav-group__label {
          font-size: 0.6rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.12em; color: var(--color-text-muted);
          padding: 0.5rem 0.75rem 0.25rem; white-space: nowrap;
        }
        .dash-nav-group__divider {
          height: 1px; background: var(--color-border); margin: 0.5rem 0.5rem;
        }

        .dash-nav-item {
          display: flex; align-items: center; gap: 0.7rem;
          padding: 0.55rem 0.75rem; border-radius: var(--radius-md);
          color: var(--color-text-secondary); text-decoration: none;
          font-size: 0.85rem; font-weight: 500; transition: all 0.15s;
          position: relative; white-space: nowrap; overflow: hidden;
        }
        .dash-nav-item:hover { background: rgba(15, 23, 42, 0.05); color: var(--color-text-primary); }
        .dash-nav-item.active {
          background: rgba(37,99,235,0.1); color: var(--color-mint);
          font-weight: 600;
        }
        .dash-nav-item.active::before {
          content: ""; position: absolute; left: 0; top: 20%; bottom: 20%;
          width: 3px; background: var(--color-mint); border-radius: 0 2px 2px 0;
        }
        .nav-icon { display: flex; align-items: center; flex-shrink: 0; }
        .nav-label { transition: opacity 0.2s; }
        .nav-active-dot {
          position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
          width: 5px; height: 5px; border-radius: 50%; background: var(--color-mint);
        }

        /* Sidebar footer */
        .dash-sidebar__footer {
          padding: 0.875rem 0.75rem; border-top: 1px solid var(--color-border);
          display: flex; align-items: center; gap: 0.75rem; min-height: 60px;
        }
        .dash-user { display: flex; align-items: center; gap: 0.65rem; flex: 1; min-width: 0; }
        .dash-user__avatar {
          width: 32px; height: 32px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, rgba(37,99,235,0.3), rgba(67,56,202,0.3));
          color: var(--color-mint); display: flex; align-items: center; justify-content: center;
          font-size: 0.68rem; font-weight: 800; border: 1px solid rgba(37,99,235,0.2);
        }
        .dash-user__name { font-size: 0.78rem; font-weight: 600; color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .dash-user__role { font-size: 0.62rem; color: var(--color-text-muted); text-transform: capitalize; margin-top: 0.05rem; }
        .dash-logout {
          background: transparent; border: none; cursor: pointer; color: var(--color-text-muted);
          padding: 0.3rem; border-radius: var(--radius-sm); transition: color 0.15s; display: flex;
        }
        .dash-logout:hover { color: #ff6060; }

        /* Collapse button */
        .sidebar-collapse-btn {
          position: absolute; bottom: 72px; right: -12px;
          width: 24px; height: 24px; border-radius: 50%;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          cursor: pointer; color: var(--color-text-muted);
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s; z-index: 10;
        }
        .sidebar-collapse-btn:hover { border-color: var(--color-mint); color: var(--color-mint); background: var(--color-bg); }

        /* ─── Main ─── */
        .dash-main { flex: 1; display: flex; flex-direction: column; min-width: 0; overflow: hidden; }

        /* ─── Topbar ─── */
        .dash-topbar {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0 1.5rem; height: 60px; background: var(--color-bg-card);
          border-bottom: 1px solid var(--color-border); position: sticky; top: 0; z-index: 50;
          gap: 1rem;
        }
        .dash-topbar__left { display: flex; align-items: center; gap: 0.75rem; min-width: 0; }
        .dash-topbar__right { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }

        .dash-hamburger {
          display: none; background: transparent; border: none; cursor: pointer;
          color: var(--color-text-primary); padding: 0.25rem; border-radius: var(--radius-sm);
          flex-shrink: 0;
        }

        /* Breadcrumbs */
        .dash-breadcrumbs { display: flex; align-items: center; gap: 0.25rem; min-width: 0; }
        .bc-item { display: flex; align-items: center; gap: 0.25rem; }
        .bc-link { font-size: 0.8rem; color: var(--color-text-muted); text-decoration: none; transition: color 0.15s; white-space: nowrap; }
        .bc-link:hover { color: var(--color-text-primary); }
        .bc-sep { font-size: 0.8rem; color: var(--color-border); margin: 0 0.1rem; }
        .bc-current { font-size: 0.85rem; font-weight: 600; color: var(--color-text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* Icon buttons */
        .dash-icon-btn {
          width: 34px; height: 34px; border-radius: var(--radius-md);
          background: var(--color-bg); border: 1px solid var(--color-border);
          cursor: pointer; color: var(--color-text-secondary);
          display: flex; align-items: center; justify-content: center;
          transition: all 0.15s; position: relative; flex-shrink: 0;
        }
        .dash-icon-btn:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* Notifications */
        .notif-badge {
          position: absolute; top: -4px; right: -4px;
          width: 16px; height: 16px; border-radius: 50%;
          background: #7C3AED; color: #fff; font-size: 0.55rem; font-weight: 800;
          display: flex; align-items: center; justify-content: center;
          border: 2px solid var(--color-bg-card);
        }
        .dash-notifs-wrap { position: relative; }
        .notifs-dropdown {
          position: absolute; top: calc(100% + 8px); right: 0;
          width: 300px; background: var(--color-bg-card);
          border: 1px solid var(--color-border); border-radius: var(--radius-lg);
          box-shadow: 0 16px 40px rgba(0,0,0,0.4); z-index: 200; overflow: hidden;
          animation: fadeDown 0.15s ease;
        }
        @keyframes fadeDown { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        .notifs-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 0.875rem 1rem; border-bottom: 1px solid var(--color-border);
          font-size: 0.8rem; font-weight: 700; color: var(--color-text-primary);
        }
        .notifs-header button { background: transparent; border: none; cursor: pointer; color: var(--color-text-muted); font-size: 0.8rem; }
        .notifs-list { max-height: 280px; overflow-y: auto; }
        .notif-item {
          display: flex; align-items: flex-start; gap: 0.6rem;
          padding: 0.75rem 1rem; border-bottom: 1px solid var(--color-border);
          transition: background 0.15s;
        }
        .notif-item:hover { background: rgba(15, 23, 42, 0.03); }
        .notif-item:last-child { border-bottom: none; }
        .notif-item.unread { background: rgba(37,99,235,0.03); }
        .notif-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--color-mint); flex-shrink: 0; margin-top: 4px; }
        .notif-text { font-size: 0.78rem; color: var(--color-text-primary); line-height: 1.4; }
        .notif-time { font-size: 0.68rem; color: var(--color-text-muted); margin-top: 0.2rem; }
        .notifs-footer { padding: 0.625rem 1rem; border-top: 1px solid var(--color-border); }
        .notifs-footer button { background: transparent; border: none; cursor: pointer; font-size: 0.75rem; color: var(--color-mint); }

        /* View Site link */
        .dash-site-link {
          display: flex; align-items: center; gap: 0.35rem;
          font-size: 0.78rem; color: var(--color-text-secondary); text-decoration: none;
          padding: 0.35rem 0.75rem; border-radius: var(--radius-md);
          border: 1px solid var(--color-border); background: var(--color-bg);
          transition: all 0.15s; white-space: nowrap; flex-shrink: 0;
        }
        .dash-site-link:hover { border-color: var(--color-mint); color: var(--color-mint); }

        /* ─── Content ─── */
        .dash-content { flex: 1; width: 100%; min-width: 0; box-sizing: border-box; padding: 2rem; overflow-x: hidden; }
        .dash-content img, .dash-content video, .dash-content canvas { max-width: 100%; height: auto; }
        .dash-content table { max-width: 100%; }

        /* ─── Mobile overlay ─── */
        .dash-overlay { display: none; }

        /* ─── Mobile Bottom Nav ─── */
        .dash-bottom-nav { display: none; }

        /* ─── Spinner ─── */
        .spinner {
          width: 40px; height: 40px; border-radius: 50%;
          border: 3px solid rgba(37,99,235,0.15); border-top-color: var(--color-mint);
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* ─── Responsive ─── */
        @media (max-width: 960px) {
          .dash-sidebar {
            position: fixed; left: -280px; top: 0; height: 100dvh;
            transition: left 0.3s cubic-bezier(.4,0,.2,1); width: 260px !important; min-width: 260px !important;
          }
          .dash-sidebar.open { left: 0; }
          .dash-overlay { display: block; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 99; backdrop-filter: blur(2px); }
          .dash-hamburger { display: flex; }
          .sidebar-collapse-btn { display: none; }
          .dash-nav-item .nav-label { display: block !important; opacity: 1 !important; }
          .dash-nav-group__label { display: block !important; }
          .dash-nav-group__divider { display: none; }
          .dash-content { padding: 1.25rem 1rem; padding-bottom: 80px; }
          .dash-bottom-nav { display: flex; }
          .dash-site-link span { display: none; }
        }

        @media (max-width: 640px) {
          .dash-topbar { padding: 0 1rem; }
          .bc-link { display: none; }
          .bc-sep { display: none; }
          .dash-content { padding: 1rem 0.75rem 5.5rem; }
          .dash-topbar__right { gap: 0.35rem; }
          .dash-site-link { padding: 0.35rem 0.5rem; }
          .notifs-dropdown { position: fixed; top: 64px; left: 0.75rem; right: 0.75rem; width: auto; }
        }

        @media (max-width: 420px) {
          .dash-topbar { padding: 0 0.7rem; gap: 0.5rem; }
          .dash-topbar__left { gap: 0.45rem; }
          .dash-topbar__right .dash-site-link { display: none; }
          .bc-current { max-width: 42vw; }
        }

        /* ─── Bottom Nav ─── */
        .dash-bottom-nav {
          position: fixed; bottom: 0; left: 0; right: 0;
          background: var(--color-bg-card); border-top: 1px solid var(--color-border);
          padding: 0.5rem 0 calc(0.5rem + env(safe-area-inset-bottom, 0px)); z-index: 50;
          align-items: center; justify-content: space-around;
          backdrop-filter: blur(12px);
        }
        .bnav-item {
          display: flex; flex-direction: column; align-items: center; gap: 0.2rem;
          padding: 0.35rem 0.75rem; border-radius: var(--radius-md);
          color: var(--color-text-muted); text-decoration: none;
          font-size: 0.6rem; font-weight: 500; transition: all 0.15s;
          min-width: 0;
          flex: 1;
        }
        .bnav-item.active { color: var(--color-mint); }
        .bnav-item.bnav-fab {
          background: var(--color-mint); color: #000 !important;
          border-radius: 50%; width: 48px; height: 48px; flex: 0 0 48px; margin-top: -12px;
          padding: 0; justify-content: center; box-shadow: 0 4px 16px rgba(37,99,235,0.4);
        }
        .bnav-item.bnav-fab span { display: none; }

        /* ─── Light theme ─── */
        [data-dash-theme="light"] .dash-layout {
          --color-bg-dark: #F0F2F5; --color-bg-card: #FFFFFF; --color-bg: #EEEEF0;
          --color-bg-glass: rgba(0,0,0,0.03); --color-text-primary: #F1F5F9;
          --color-text-secondary: #555577; --color-text-muted: #8888AA;
          --color-border: rgba(0,0,0,0.1); --color-mint: #059669;
          --color-border-glow: rgba(5,150,105,0.3); background: #F0F2F5; color: #F1F5F9;
        }
        [data-dash-theme="light"] .dash-sidebar { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .dash-topbar { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .dash-nav-item:hover { background: rgba(0,0,0,0.04); }
        [data-dash-theme="light"] .dash-nav-item.active { background: rgba(5,150,105,0.1); color: #059669; }
        [data-dash-theme="light"] .dash-nav-item.active::before { background: #059669; }
        [data-dash-theme="light"] .dash-icon-btn { background: #F5F5F7; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .dash-icon-btn:hover { border-color: #059669; color: #059669; }
        [data-dash-theme="light"] .sidebar-collapse-btn { background: #FFFFFF; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .dash-user__avatar { background: rgba(5,150,105,0.15); color: #059669; border-color: rgba(5,150,105,0.2); }
        [data-dash-theme="light"] .dash-site-link { background: #F5F5F7; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .notifs-dropdown { background: #FFFFFF; border-color: rgba(0,0,0,0.1); box-shadow: 0 16px 40px rgba(0,0,0,0.12); }
        [data-dash-theme="light"] .brand-icon-only { background: rgba(5,150,105,0.15); }
        [data-dash-theme="light"] .dash-bottom-nav { background: rgba(255,255,255,0.95); border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .bnav-fab { background: #059669 !important; }
        [data-dash-theme="light"] .card { background: #FFFFFF; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .gradient-text-mint { background: linear-gradient(90deg, #059669, #4338CA); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        [data-dash-theme="light"] input, [data-dash-theme="light"] select, [data-dash-theme="light"] textarea { background: #F5F5F7 !important; border-color: rgba(0,0,0,0.12) !important; color: #F1F5F9 !important; }
        [data-dash-theme="light"] input:focus, [data-dash-theme="light"] select:focus, [data-dash-theme="light"] textarea:focus { border-color: #059669 !important; }
        [data-dash-theme="light"] .tte-wrap { background: #FFFFFF; border-color: rgba(0,0,0,0.12); }
        [data-dash-theme="light"] .tte-editor-area { background: #FFFFFF; }
        [data-dash-theme="light"] .tte-toolbar { background: #F5F5F7; border-color: rgba(0,0,0,0.08); }
        [data-dash-theme="light"] .tte-toolbar-btn { background: #FFFFFF; border-color: rgba(0,0,0,0.12); color: #555577; }
        [data-dash-theme="light"] .tte-toolbar-btn:hover:not(:disabled) { border-color: #059669; color: #059669; }
        [data-dash-theme="light"] .tte-toolbar-btn--active { background: rgba(5,150,105,0.1); border-color: #059669; color: #059669; }
        [data-dash-theme="light"] .btn-primary { background: linear-gradient(135deg, #059669, #4338CA); }
        [data-dash-theme="light"] .spinner { border-color: rgba(5,150,105,0.2); border-top-color: #059669; }

        /* Search button */
        .dash-search-btn {
          display: flex; align-items: center; gap: 0.5rem;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: 8px; padding: 0.35rem 0.75rem;
          color: var(--color-text-muted); cursor: pointer;
          transition: all 0.15s; white-space: nowrap;
          font-size: 0.78rem;
        }
        .dash-search-btn:hover {
          border-color: rgba(37,99,235,0.4); color: var(--color-text-primary);
          background: rgba(37,99,235,0.04);
        }
        .dash-search-label { font-size: 0.78rem; }
        .dash-search-kbd {
          font-family: monospace; font-size: 0.62rem;
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 4px; padding: 0.1rem 0.35rem;
          color: var(--color-text-muted);
        }
        @media (max-width: 640px) { .dash-search-label, .dash-search-kbd { display: none; } .dash-search-btn { padding: 0.4rem; } }
        [data-dash-theme="light"] .dash-search-btn { background: #F5F5F7; border-color: rgba(0,0,0,0.1); }
        [data-dash-theme="light"] .dash-search-btn:hover { border-color: #059669; color: #059669; background: rgba(5,150,105,0.05); }
      `}</style>

      {/* Command Palette — global, renders at root of layout */}
      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} token={token} />
    </div>
  );
}

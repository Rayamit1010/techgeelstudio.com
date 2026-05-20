"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

// ─── Types ───────────────────────────────────────────────────────────────────
type EventType = "blog" | "email" | "social" | "lead";
type CalView = "month" | "week";

interface CalEvent {
  id: string;
  title: string;
  type: EventType;
  status: string;
  date: string; // YYYY-MM-DD
  href?: string;
  meta?: string;
}

// ─── Config ──────────────────────────────────────────────────────────────────
const TYPE_CFG: Record<EventType, { color: string; bg: string; label: string; icon: string }> = {
  blog:   { color: "#0AFF9D", bg: "rgba(10,255,157,0.15)",  label: "Blog",   icon: "📝" },
  email:  { color: "#7B2FFF", bg: "rgba(123,47,255,0.15)", label: "Email",  icon: "📧" },
  social: { color: "#FF3CAC", bg: "rgba(255,60,172,0.15)", label: "Social", icon: "📣" },
  lead:   { color: "#FFB800", bg: "rgba(255,184,0,0.15)",  label: "Lead",   icon: "👤" },
};

const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_FULL = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function toYMD(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isToday(d: Date): boolean {
  const t = new Date();
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
}

function getMonthGrid(year: number, month: number): Date[] {
  const first = new Date(year, month, 1);
  const last  = new Date(year, month + 1, 0);
  const grid: Date[] = [];
  for (let i = 0; i < first.getDay(); i++) {
    grid.push(new Date(year, month, 1 - first.getDay() + i));
  }
  for (let d = 1; d <= last.getDate(); d++) {
    grid.push(new Date(year, month, d));
  }
  const tail = grid.length % 7;
  if (tail > 0) {
    for (let i = 1; i <= 7 - tail; i++) grid.push(new Date(year, month + 1, i));
  }
  return grid;
}

function getWeekGrid(pivot: Date): Date[] {
  const base = new Date(pivot);
  base.setDate(base.getDate() - base.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    return d;
  });
}

function relDate(s?: string): string {
  if (!s) return "";
  const d = new Date(s);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
}

// ─── Event-detail panel ──────────────────────────────────────────────────────
function EventPanel({ event, onClose }: { event: CalEvent; onClose: () => void }) {
  const cfg = TYPE_CFG[event.type];
  return (
    <div className="cal-panel" onClick={onClose}>
      <div className="cal-panel__box" onClick={(e) => e.stopPropagation()}>
        <div className="cal-panel__header" style={{ borderColor: cfg.color }}>
          <span className="cal-panel__type" style={{ color: cfg.color, background: cfg.bg }}>
            {cfg.icon} {cfg.label}
          </span>
          <button className="cal-panel__close" onClick={onClose}>×</button>
        </div>
        <div className="cal-panel__body">
          <h3 className="cal-panel__title">{event.title}</h3>
          <div className="cal-panel__row">
            <span className="cal-panel__lbl">Date</span>
            <span className="cal-panel__val">{relDate(event.date)}</span>
          </div>
          <div className="cal-panel__row">
            <span className="cal-panel__lbl">Status</span>
            <span className="cal-panel__badge" style={{ color: cfg.color, background: cfg.bg }}>
              {event.status}
            </span>
          </div>
          {event.meta && (
            <div className="cal-panel__row">
              <span className="cal-panel__lbl">Note</span>
              <span className="cal-panel__val">{event.meta}</span>
            </div>
          )}
        </div>
        {event.href && (
          <div className="cal-panel__footer">
            <Link href={event.href} className="cal-panel__btn" style={{ color: cfg.color, borderColor: `${cfg.color}44`, background: cfg.bg }}>
              Open →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────
export default function CalendarPage() {
  const { token } = useAuth() as { token: string | null };

  const today = new Date();
  const [year,  setYear]  = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [view,  setView]  = useState<CalView>("month");
  const [weekPivot, setWeekPivot] = useState(today);
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Set<EventType>>(new Set(["blog","email","social","lead"]));
  const [selected, setSelected] = useState<CalEvent | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }, []);

  // ── Fetch data ──────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!token) return;
    const headers = { Authorization: `Bearer ${token}` };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    const safe = (p: Promise<Response>) => p.then((r) => (r.ok ? r.json() : null)).catch(() => null);

    Promise.all([
      safe(fetch(`${BACKEND}/api/dashboard/blogs?per_page=200`, { headers })),
      safe(fetch(`${BACKEND}/api/dashboard/email?per_page=100`, { headers })),
      safe(fetch(`${BACKEND}/api/dashboard/social/posts?per_page=100`, { headers })),
      safe(fetch(`${BACKEND}/api/dashboard/leads?per_page=200`, { headers })),
    ]).then(([blogsRes, emailRes, socialRes, leadsRes]) => {
      const all: CalEvent[] = [];

      // Blogs
      const blogs: { id:number; title:string; status:string; published_at?:string; scheduled_at?:string; created_at:string }[] =
        (blogsRes?.data ?? blogsRes?.blogs ?? (Array.isArray(blogsRes) ? blogsRes : []));
      for (const b of blogs) {
        const raw = b.published_at || b.scheduled_at || b.created_at;
        const d = raw ? toYMD(new Date(raw)) : null;
        if (d && d !== "NaN-NaN-NaN") all.push({ id: `b-${b.id}`, title: b.title, type: "blog", status: b.status || "draft", date: d, href: `/dashboard/blogs`, meta: b.status === "published" ? "Published" : "Scheduled" });
      }

      // Email campaigns
      const emails: { id:number; name?:string; subject?:string; status:string; scheduled_at?:string; sent_at?:string; created_at:string }[] =
        (emailRes?.data ?? emailRes?.campaigns ?? (Array.isArray(emailRes) ? emailRes : []));
      for (const e of emails) {
        const raw = e.scheduled_at || e.sent_at || e.created_at;
        const d = raw ? toYMD(new Date(raw)) : null;
        if (d && d !== "NaN-NaN-NaN") all.push({ id: `e-${e.id}`, title: e.name || e.subject || "Email Campaign", type: "email", status: e.status || "draft", date: d, href: `/dashboard/email` });
      }

      // Social posts
      const posts: { id:number; content?:string; caption?:string; platform?:string; status:string; scheduled_at?:string; published_at?:string; created_at:string }[] =
        (socialRes?.data ?? socialRes?.posts ?? (Array.isArray(socialRes) ? socialRes : []));
      for (const p of posts) {
        const raw = p.scheduled_at || p.published_at || p.created_at;
        const d = raw ? toYMD(new Date(raw)) : null;
        const title = (p.content || p.caption || "Social Post").slice(0, 60);
        if (d && d !== "NaN-NaN-NaN") all.push({ id: `s-${p.id}`, title, type: "social", status: p.status || "draft", date: d, href: `/dashboard/social`, meta: p.platform });
      }

      // Leads (show creation date)
      const leads: { id:number; name:string; status?:string; created_at:string }[] =
        (leadsRes?.data ?? leadsRes?.leads ?? (Array.isArray(leadsRes) ? leadsRes : []));
      for (const l of leads) {
        const d = l.created_at ? toYMD(new Date(l.created_at)) : null;
        if (d && d !== "NaN-NaN-NaN") all.push({ id: `l-${l.id}`, title: l.name, type: "lead", status: l.status || "new", date: d, href: `/dashboard/leads` });
      }

      setEvents(all);
      setLoading(false);
    });
  }, [token]);

  // ── Navigation ──────────────────────────────────────────────────────────────
  function prevPeriod() {
    if (view === "month") {
      if (month === 0) { setMonth(11); setYear((y) => y - 1); }
      else setMonth((m) => m - 1);
    } else {
      const d = new Date(weekPivot); d.setDate(d.getDate() - 7); setWeekPivot(d);
    }
  }
  function nextPeriod() {
    if (view === "month") {
      if (month === 11) { setMonth(0); setYear((y) => y + 1); }
      else setMonth((m) => m + 1);
    } else {
      const d = new Date(weekPivot); d.setDate(d.getDate() + 7); setWeekPivot(d);
    }
  }
  function goToday() {
    setYear(today.getFullYear()); setMonth(today.getMonth()); setWeekPivot(today);
  }

  // ── Filtered event map ──────────────────────────────────────────────────────
  const eventMap = useMemo(() => {
    const m: Record<string, CalEvent[]> = {};
    for (const e of events) {
      if (!active.has(e.type)) continue;
      if (!m[e.date]) m[e.date] = [];
      m[e.date].push(e);
    }
    return m;
  }, [events, active]);

  // ── Stats for current month ─────────────────────────────────────────────────
  const stats = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    let blogs = 0, emails = 0, social = 0, leads = 0;
    for (const e of events) {
      if (!e.date.startsWith(prefix)) continue;
      if (e.type === "blog") blogs++;
      else if (e.type === "email") emails++;
      else if (e.type === "social") social++;
      else if (e.type === "lead") leads++;
    }
    return { blogs, emails, social, leads, total: blogs + emails + social + leads };
  }, [events, year, month]);

  // ── Grid ────────────────────────────────────────────────────────────────────
  const grid = view === "month" ? getMonthGrid(year, month) : getWeekGrid(weekPivot);

  // ── Period label ────────────────────────────────────────────────────────────
  let periodLabel: string;
  if (view === "month") {
    periodLabel = `${MONTHS_FULL[month]} ${year}`;
  } else {
    const wk = getWeekGrid(weekPivot);
    periodLabel = `${relDate(toYMD(wk[0]))} – ${relDate(toYMD(wk[6]))} ${wk[6].getFullYear()}`;
  }

  function toggleType(t: EventType) {
    setActive((prev) => {
      const next = new Set(prev);
      if (next.has(t)) { if (next.size > 1) next.delete(t); }
      else next.add(t);
      return next;
    });
  }

  // ── Cell renderer ───────────────────────────────────────────────────────────
  function renderCell(d: Date) {
    const ymd = toYMD(d);
    const inCurrent = view === "month" ? (d.getMonth() === month) : true;
    const isT = isToday(d);
    const dayEvents = eventMap[ymd] || [];
    const maxShow = view === "week" ? 6 : 3;
    const overflow = dayEvents.length - maxShow;

    return (
      <div key={ymd} className={`cal-cell${inCurrent ? "" : " cal-cell--out"}${isT ? " cal-cell--today" : ""}`}>
        <div className="cal-cell__day">{d.getDate()}</div>
        <div className="cal-cell__events">
          {dayEvents.slice(0, maxShow).map((ev) => {
            const cfg = TYPE_CFG[ev.type];
            return (
              <button
                key={ev.id}
                className="cal-ev"
                style={{ background: cfg.bg, borderLeft: `2.5px solid ${cfg.color}` }}
                onClick={() => setSelected(ev)}
                title={ev.title}
              >
                <span className="cal-ev__dot" style={{ background: cfg.color }} />
                <span className="cal-ev__title">{ev.title}</span>
              </button>
            );
          })}
          {overflow > 0 && (
            <button className="cal-ev-more" onClick={() => showToast(`${overflow} more items on ${relDate(ymd)}`)}>
              +{overflow} more
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="cal-page">
      {/* Toast */}
      {toast && (
        <div className="cal-toast">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0AFF9D" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          {toast}
        </div>
      )}

      {/* Event detail panel */}
      {selected && <EventPanel event={selected} onClose={() => setSelected(null)} />}

      {/* ── Stats strip ─────────────────────────────────────────────────── */}
      <div className="cal-stats">
        {[
          { label: "Total This Month", value: loading ? "—" : String(stats.total), color: "var(--color-text-primary)" },
          { label: "Blog Posts",        value: loading ? "—" : String(stats.blogs),  color: TYPE_CFG.blog.color  },
          { label: "Email Campaigns",   value: loading ? "—" : String(stats.emails), color: TYPE_CFG.email.color },
          { label: "Social Posts",      value: loading ? "—" : String(stats.social), color: TYPE_CFG.social.color },
          { label: "Leads",             value: loading ? "—" : String(stats.leads),  color: TYPE_CFG.lead.color  },
        ].map((s) => (
          <div key={s.label} className="cal-stat">
            <span className="cal-stat__val" style={{ color: s.color }}>{s.value}</span>
            <span className="cal-stat__lbl">{s.label}</span>
          </div>
        ))}
      </div>

      {/* ── Toolbar ─────────────────────────────────────────────────────── */}
      <div className="cal-toolbar">
        {/* Left: navigation */}
        <div className="cal-nav">
          <button className="cal-nav__btn" onClick={prevPeriod} aria-label="Previous">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <span className="cal-nav__label">{periodLabel}</span>
          <button className="cal-nav__btn" onClick={nextPeriod} aria-label="Next">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
          <button className="cal-nav__today" onClick={goToday}>Today</button>
        </div>

        {/* Center: filter chips */}
        <div className="cal-filters">
          {(Object.entries(TYPE_CFG) as [EventType, typeof TYPE_CFG[EventType]][]).map(([type, cfg]) => (
            <button
              key={type}
              className={`cal-chip${active.has(type) ? " active" : ""}`}
              style={active.has(type) ? { color: cfg.color, background: cfg.bg, borderColor: `${cfg.color}50` } : {}}
              onClick={() => toggleType(type)}
            >
              <span className="cal-chip__dot" style={{ background: cfg.color, opacity: active.has(type) ? 1 : 0.3 }} />
              {cfg.label}
            </button>
          ))}
        </div>

        {/* Right: view toggle + quick add */}
        <div className="cal-actions">
          <div className="cal-view-toggle">
            <button className={`cal-vbtn${view === "month" ? " cal-vbtn--on" : ""}`} onClick={() => setView("month")}>Month</button>
            <button className={`cal-vbtn${view === "week"  ? " cal-vbtn--on" : ""}`} onClick={() => setView("week")}>Week</button>
          </div>
          <Link href="/dashboard/blogs/new" className="cal-add-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            New Post
          </Link>
        </div>
      </div>

      {/* ── Calendar grid ──────────────────────────────────────────────── */}
      <div className={`cal-grid-wrap${view === "week" ? " cal-grid-wrap--week" : ""}`}>
        {/* Day headers */}
        <div className="cal-grid cal-grid--header">
          {DAYS_SHORT.map((d) => <div key={d} className="cal-hdr">{d}</div>)}
        </div>

        {loading ? (
          <div className="cal-loading">
            <div className="cal-spinner" />
            <span>Loading calendar…</span>
          </div>
        ) : (
          <div className={`cal-grid${view === "week" ? " cal-grid--week" : ""}`}>
            {grid.map((d) => renderCell(d))}
          </div>
        )}
      </div>

      {/* ── Legend ──────────────────────────────────────────────────────── */}
      <div className="cal-legend">
        {(Object.entries(TYPE_CFG) as [EventType, typeof TYPE_CFG[EventType]][]).map(([type, cfg]) => (
          <div key={type} className="cal-legend__item">
            <span className="cal-legend__dot" style={{ background: cfg.color }} />
            <span>{cfg.icon} {cfg.label}</span>
          </div>
        ))}
        <div className="cal-legend__item">
          <span className="cal-legend__dot cal-legend__dot--today" />
          <span>Today</span>
        </div>
        <div className="cal-legend__sep" />
        <span className="cal-legend__hint">Click any event to see details · Deselect chips to filter</span>
      </div>

      <style>{`
        .cal-page {
          display: flex; flex-direction: column; gap: 1.25rem;
          max-width: 1400px;
        }
        /* Toast */
        .cal-toast {
          position: fixed; bottom: 1.5rem; right: 1.5rem; z-index: 1100;
          display: flex; align-items: center; gap: 0.5rem;
          padding: 0.7rem 1.25rem; border-radius: 10px;
          background: rgba(10,255,157,0.12); border: 1px solid rgba(10,255,157,0.3);
          color: var(--color-text-primary); font-size: 0.875rem;
          backdrop-filter: blur(12px); animation: cal-fadein 0.25s ease;
        }
        @keyframes cal-fadein { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:none} }

        /* Stats */
        .cal-stats {
          display: grid; grid-template-columns: repeat(5, 1fr);
          gap: 1px; background: var(--color-border);
          border: 1px solid var(--color-border); border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .cal-stat {
          display: flex; flex-direction: column; gap: 4px;
          padding: 1rem 1.25rem; background: var(--color-bg-card);
          text-align: center;
        }
        .cal-stat__val { font-size: 1.75rem; font-weight: 800; line-height: 1; font-family: var(--font-display); letter-spacing: -0.03em; }
        .cal-stat__lbl { font-size: 0.72rem; color: var(--color-text-secondary); font-weight: 500; }

        /* Toolbar */
        .cal-toolbar {
          display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap;
          padding: 0.875rem 1.25rem;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
        }
        .cal-nav { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
        .cal-nav__btn {
          display: flex; align-items: center; justify-content: center;
          width: 32px; height: 32px; border-radius: 8px;
          background: none; border: 1px solid var(--color-border);
          color: var(--color-text-secondary); cursor: pointer; transition: all 0.2s;
        }
        .cal-nav__btn:hover { border-color: rgba(10,255,157,0.4); color: #0AFF9D; }
        .cal-nav__label { font-size: 0.975rem; font-weight: 700; color: var(--color-text-primary); min-width: 180px; text-align: center; letter-spacing: -0.01em; }
        .cal-nav__today {
          font-size: 0.75rem; font-weight: 600; padding: 5px 12px;
          border-radius: 100px; border: 1px solid var(--color-border);
          background: none; color: var(--color-text-secondary); cursor: pointer; transition: all 0.2s;
        }
        .cal-nav__today:hover { border-color: rgba(10,255,157,0.4); color: #0AFF9D; }

        .cal-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; flex: 1; justify-content: center; }
        .cal-chip {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.75rem; font-weight: 600; padding: 5px 12px;
          border-radius: 100px; border: 1px solid var(--color-border);
          background: none; color: var(--color-text-muted); cursor: pointer; transition: all 0.2s;
        }
        .cal-chip:hover { border-color: rgba(255,255,255,0.2); color: var(--color-text-secondary); }
        .cal-chip__dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

        .cal-actions { display: flex; align-items: center; gap: 0.75rem; flex-shrink: 0; }
        .cal-view-toggle { display: flex; border: 1px solid var(--color-border); border-radius: 10px; overflow: hidden; }
        .cal-vbtn {
          padding: 6px 14px; font-size: 0.78rem; font-weight: 600;
          background: none; border: none; color: var(--color-text-muted); cursor: pointer; transition: all 0.2s;
        }
        .cal-vbtn--on { background: rgba(10,255,157,0.1); color: #0AFF9D; }
        .cal-add-btn {
          display: flex; align-items: center; gap: 5px;
          font-size: 0.78rem; font-weight: 700; padding: 7px 14px;
          background: rgba(10,255,157,0.1); border: 1px solid rgba(10,255,157,0.3);
          border-radius: 10px; color: #0AFF9D; text-decoration: none; transition: all 0.2s;
        }
        .cal-add-btn:hover { background: rgba(10,255,157,0.18); }

        /* Grid wrapper */
        .cal-grid-wrap {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        /* Header row */
        .cal-grid--header {
          display: grid; grid-template-columns: repeat(7, 1fr);
          border-bottom: 1px solid var(--color-border);
        }
        .cal-hdr {
          padding: 0.6rem 0; text-align: center;
          font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.08em; color: var(--color-text-muted);
        }
        .cal-hdr:not(:last-child) { border-right: 1px solid var(--color-border); }

        /* Month grid */
        .cal-grid {
          display: grid; grid-template-columns: repeat(7, 1fr);
        }

        /* Week grid */
        .cal-grid--week .cal-cell { min-height: 280px; }

        /* Loading */
        .cal-loading {
          display: flex; align-items: center; justify-content: center; gap: 0.75rem;
          padding: 4rem; color: var(--color-text-secondary); font-size: 0.875rem;
        }
        .cal-spinner {
          width: 20px; height: 20px; border-radius: 50%;
          border: 2px solid rgba(10,255,157,0.2); border-top-color: #0AFF9D;
          animation: cal-spin 0.8s linear infinite;
        }
        @keyframes cal-spin { to { transform: rotate(360deg); } }

        /* Cell */
        .cal-cell {
          min-height: 120px; padding: 0.5rem;
          border-right: 1px solid var(--color-border);
          border-bottom: 1px solid var(--color-border);
          overflow: hidden;
          transition: background 0.15s;
        }
        .cal-cell:nth-child(7n) { border-right: none; }
        .cal-cell:hover { background: rgba(255,255,255,0.02); }
        .cal-cell--out { opacity: 0.35; }
        .cal-cell--today { background: rgba(10,255,157,0.04); }
        .cal-cell--today .cal-cell__day {
          background: #0AFF9D; color: #050510 !important;
          width: 24px; height: 24px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-weight: 800;
        }
        .cal-cell__day {
          font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary);
          margin-bottom: 0.35rem; line-height: 1;
        }
        .cal-cell__events { display: flex; flex-direction: column; gap: 2px; }

        /* Event chip */
        .cal-ev {
          display: flex; align-items: center; gap: 4px;
          width: 100%; padding: 3px 5px; border-radius: 4px;
          border: none; cursor: pointer; text-align: left;
          transition: filter 0.15s;
          overflow: hidden;
        }
        .cal-ev:hover { filter: brightness(1.15); }
        .cal-ev__dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
        .cal-ev__title {
          font-size: 0.7rem; font-weight: 600; color: var(--color-text-primary);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 100%;
        }
        .cal-ev-more {
          font-size: 0.65rem; color: var(--color-text-muted);
          background: none; border: none; cursor: pointer; padding: 1px 5px;
          transition: color 0.15s; text-align: left;
        }
        .cal-ev-more:hover { color: #0AFF9D; }

        /* Event detail panel */
        .cal-panel {
          position: fixed; inset: 0; z-index: 1000;
          background: rgba(5,5,16,0.6); backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center; padding: 1rem;
        }
        .cal-panel__box {
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg); width: 100%; max-width: 420px;
          box-shadow: 0 24px 80px rgba(0,0,0,0.5);
          overflow: hidden;
        }
        .cal-panel__header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1rem 1.25rem; border-bottom: 1px solid;
        }
        .cal-panel__type {
          display: flex; align-items: center; gap: 6px;
          font-size: 0.75rem; font-weight: 700; text-transform: uppercase;
          letter-spacing: 0.08em; padding: 4px 10px; border-radius: 100px;
        }
        .cal-panel__close {
          font-size: 1.25rem; line-height: 1; background: none; border: none;
          color: var(--color-text-muted); cursor: pointer; padding: 4px;
          border-radius: 4px; transition: color 0.2s;
        }
        .cal-panel__close:hover { color: var(--color-text-primary); }
        .cal-panel__body { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem; }
        .cal-panel__title { font-size: 1.05rem; font-weight: 700; color: var(--color-text-primary); line-height: 1.4; margin: 0 0 0.5rem; }
        .cal-panel__row { display: flex; align-items: center; gap: 0.75rem; }
        .cal-panel__lbl { font-size: 0.72rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-muted); min-width: 48px; }
        .cal-panel__val { font-size: 0.875rem; color: var(--color-text-secondary); }
        .cal-panel__badge { font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; padding: 3px 8px; border-radius: 100px; }
        .cal-panel__footer { padding: 1rem 1.25rem; border-top: 1px solid var(--color-border); }
        .cal-panel__btn {
          display: inline-flex; align-items: center;
          font-size: 0.825rem; font-weight: 700;
          padding: 0.55rem 1.25rem; border-radius: 10px; border: 1px solid;
          text-decoration: none; transition: filter 0.2s;
        }
        .cal-panel__btn:hover { filter: brightness(1.2); }

        /* Legend */
        .cal-legend {
          display: flex; align-items: center; gap: 1.25rem; flex-wrap: wrap;
          padding: 0.75rem 1rem;
          background: var(--color-bg-card); border: 1px solid var(--color-border);
          border-radius: var(--radius-lg); font-size: 0.75rem; color: var(--color-text-secondary);
        }
        .cal-legend__item { display: flex; align-items: center; gap: 6px; }
        .cal-legend__dot { width: 8px; height: 8px; border-radius: 50%; }
        .cal-legend__dot--today { background: #0AFF9D; }
        .cal-legend__sep { width: 1px; height: 14px; background: var(--color-border); margin: 0 0.25rem; }
        .cal-legend__hint { color: var(--color-text-muted); font-size: 0.7rem; font-style: italic; margin-left: auto; }

        /* Responsive */
        @media (max-width: 900px) {
          .cal-stats { grid-template-columns: repeat(3, 1fr); }
          .cal-stat:nth-child(n+4) { display: none; }
          .cal-toolbar { gap: 0.75rem; }
          .cal-filters { order: 3; flex-basis: 100%; justify-content: flex-start; }
          .cal-legend__hint { display: none; }
        }
        @media (max-width: 768px) {
          .cal-stats { grid-template-columns: repeat(2, 1fr); }
          .cal-stat:nth-child(n+3) { display: none; }
          .cal-cell { min-height: 80px; padding: 0.35rem; }
          .cal-cell__day { font-size: 0.72rem; }
          .cal-ev { padding: 2px 4px; }
          .cal-ev__title { font-size: 0.63rem; }
          .cal-grid--week .cal-cell { min-height: 160px; }
          .cal-nav__label { min-width: 140px; font-size: 0.875rem; }
          .cal-actions { flex-wrap: wrap; }
        }
        @media (max-width: 540px) {
          .cal-stats { grid-template-columns: 1fr 1fr; }
          .cal-stat:nth-child(n+3) { display: none; }
          .cal-cell { min-height: 56px; padding: 0.25rem; }
          .cal-ev__dot { display: none; }
          .cal-ev-more { font-size: 0.6rem; }
          .cal-hdr { font-size: 0.6rem; padding: 0.4rem 0; }
        }
      `}</style>
    </div>
  );
}

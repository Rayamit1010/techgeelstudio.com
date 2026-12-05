"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// ─── Quick navigation actions ────────────────────────────────────────────────

const QUICK_ACTIONS = [
  { id: "new-blog",   icon: "✏️",  label: "New Blog Post",       sub: "AI-assisted SEO content",        href: "/dashboard/blogs/new",  kw: "write create post article" },
  { id: "leads",      icon: "👥",  label: "Leads & CRM",         sub: "Manage & convert prospects",      href: "/dashboard/leads",       kw: "leads crm contacts prospects" },
  { id: "analytics",  icon: "📊",  label: "Analytics",           sub: "Traffic & conversion data",        href: "/dashboard/analytics",   kw: "analytics stats metrics traffic" },
  { id: "ai-studio",  icon: "🤖",  label: "AI Studio",           sub: "Generate copy & creatives",        href: "/dashboard/ai-studio",   kw: "ai generate content ads copy" },
  { id: "agents",     icon: "⚙️",  label: "AI Agents",           sub: "Autonomous background agents",     href: "/dashboard/agents",      kw: "agents automation background" },
  { id: "invoices",   icon: "💰",  label: "Invoices",            sub: "Billing & payments",               href: "/dashboard/invoices",    kw: "invoice billing payment" },
  { id: "email",      icon: "📧",  label: "Email Campaigns",     sub: "Campaign management",              href: "/dashboard/email",       kw: "email campaigns newsletter" },
  { id: "mailbox",    icon: "✉️",  label: "Unified Mailbox",      sub: "Inbox, send and folders",           href: "/dashboard/mailbox",     kw: "mail inbox email account folders" },
  { id: "mail-rules", icon: "⚙️",  label: "Mailbox Rules",         sub: "Automate safe mailbox triage",      href: "/dashboard/mailbox/rules", kw: "mail rules automation triage" },
  { id: "chatbot",    icon: "💬",  label: "Chatbot Inbox",       sub: "Conversation transcripts",         href: "/dashboard/chatbot",     kw: "chatbot chat inbox conversations" },
  { id: "social",     icon: "📱",  label: "Social Media AI",     sub: "7-platform content generator",    href: "/dashboard/social",      kw: "social instagram facebook twitter linkedin" },
  { id: "seo",        icon: "🔍",  label: "SEO Autopilot",       sub: "Keyword tracking & gap analysis",  href: "/dashboard/seo",         kw: "seo search optimisation keywords" },
  { id: "whatsapp",   icon: "💚",  label: "WhatsApp",            sub: "WhatsApp dashboard",               href: "/dashboard/whatsapp",    kw: "whatsapp messaging" },
  { id: "portfolio",  icon: "🖼️",  label: "Portfolio Manager",  sub: "Case studies & projects",          href: "/dashboard/portfolio",   kw: "portfolio cases studies projects" },
  { id: "blogs",      icon: "📝",  label: "Blog Manager",        sub: "All posts & drafts",               href: "/dashboard/blogs",       kw: "blog posts content drafts" },
  { id: "pages",      icon: "📄",  label: "Page Content",        sub: "Edit site page content",           href: "/dashboard/pages",       kw: "pages content homepage about" },
  { id: "api-keys",   icon: "🔑",  label: "API Keys",            sub: "Manage integrations",              href: "/dashboard/api-keys",    kw: "api keys openai google analytics" },
  { id: "settings",   icon: "🛠️", label: "Settings",            sub: "Account & configuration",          href: "/dashboard/settings",    kw: "settings account profile" },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface SearchLead { id: number; name: string; email: string; status?: string; priority?: string }
interface SearchBlog { id: number; title: string; status: string }
interface ResultItem {
  id: string;
  icon: string;
  label: string;
  sub?: string;
  href: string;
  section: string;
  globalIdx: number;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CommandPalette({
  open,
  onClose,
  token,
}: {
  open: boolean;
  onClose: () => void;
  token: string | null;
}) {
  const router = useRouter();
  const [query, setQuery]     = useState("");
  const [leads, setLeads]     = useState<SearchLead[]>([]);
  const [blogs, setBlogs]     = useState<SearchBlog[]>([]);
  const [searching, setSearching] = useState(false);
  const [selIdx, setSelIdx]   = useState(0);
  const inputRef  = useRef<HTMLInputElement>(null);
  const listRef   = useRef<HTMLDivElement>(null);
  const timerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const B = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  // ── Reset + focus on open ─────────────────────────────────────────────────
  useEffect(() => {
    if (open) {
      /* eslint-disable react-hooks/set-state-in-effect */
      setQuery("");
      setLeads([]);
      setBlogs([]);
      setSelIdx(0);
      /* eslint-enable react-hooks/set-state-in-effect */
      // Small delay so the overlay animation doesn't fight with focus
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [open]);

  // ── Debounced live search ─────────────────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (query.length < 2) { setLeads([]); setBlogs([]); setSearching(false); return; }

    setSearching(true);
    timerRef.current = setTimeout(async () => {
      if (!token) { setSearching(false); return; }
      const h = { Authorization: `Bearer ${token}` };
      const q = encodeURIComponent(query);
      try {
        const [lr, br] = await Promise.allSettled([
          fetch(`${B}/api/dashboard/leads?search=${q}&limit=5`, { headers: h }).then(r => r.json()),
          fetch(`${B}/api/dashboard/blogs?search=${q}&limit=5`, { headers: h }).then(r => r.json()),
        ]);
        setLeads(lr.status === "fulfilled" ? (lr.value?.data ?? lr.value ?? []) : []);
        setBlogs(br.status === "fulfilled" ? (br.value?.data ?? br.value ?? []) : []);
      } catch {
        setLeads([]); setBlogs([]);
      }
      setSearching(false);
    }, 280);

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [query, open, token, B]);

  // ── Filter + build flat result list ──────────────────────────────────────
  const filteredActions = useMemo(() => {
    if (!query) return QUICK_ACTIONS.slice(0, 7);
    const q = query.toLowerCase();
    return QUICK_ACTIONS.filter(a =>
      a.label.toLowerCase().includes(q) ||
      a.sub.toLowerCase().includes(q) ||
      a.kw.toLowerCase().includes(q)
    ).slice(0, 7);
  }, [query]);

  const allItems: ResultItem[] = useMemo(() => {
    let idx = 0;
    const items: ResultItem[] = [];

    for (const a of filteredActions) {
      items.push({ id: a.id, icon: a.icon, label: a.label, sub: a.sub, href: a.href, section: query ? "Quick Actions" : "Navigation", globalIdx: idx++ });
    }
    for (const l of leads) {
      const statusCap = l.status ? l.status.charAt(0).toUpperCase() + l.status.slice(1) : "New";
      items.push({ id: `lead-${l.id}`, icon: "👤", label: l.name, sub: `${l.email} · ${statusCap}`, href: `/dashboard/leads/${l.id}`, section: "Leads", globalIdx: idx++ });
    }
    for (const b of blogs) {
      const statusLabel = b.status === "published" ? "Published" : "Draft";
      items.push({ id: `blog-${b.id}`, icon: "📝", label: b.title, sub: statusLabel, href: `/dashboard/blogs/edit/?id=${b.id}`, section: "Blogs", globalIdx: idx++ });
    }
    return items;
  }, [filteredActions, leads, blogs, query]);

  // Reset selection when result set changes
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setSelIdx(0); }, [allItems.length]);

  // ── Keyboard navigation ───────────────────────────────────────────────────
  const navigate = useCallback((item: ResultItem) => {
    router.push(item.href);
    onClose();
  }, [router, onClose]);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelIdx(i => Math.min(i + 1, allItems.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelIdx(i => Math.max(i - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const item = allItems[selIdx];
        if (item) navigate(item);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, allItems, selIdx, navigate, onClose]);

  // Scroll selected item into view
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${selIdx}"]`)?.scrollIntoView({ block: "nearest" });
  }, [selIdx]);

  if (!open) return null;

  // Build display sections from flat list
  const sections: { title: string; items: ResultItem[] }[] = [];
  const seen: Record<string, ResultItem[]> = {};
  for (const item of allItems) {
    if (!seen[item.section]) seen[item.section] = [];
    seen[item.section].push(item);
  }
  for (const [title, items] of Object.entries(seen)) {
    sections.push({ title, items });
  }

  const isActive = selIdx === 0 && allItems.length === 0;

  return (
    <div className="cmd-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Command Palette">
      <div className="cmd-panel" onClick={e => e.stopPropagation()}>

        {/* Search input */}
        <div className="cmd-input-row">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cmd-icon-search">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            ref={inputRef}
            className="cmd-input"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search leads, blogs, or jump to a page…"
            autoComplete="off"
            spellCheck={false}
          />
          {searching && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="cmd-spinner">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
            </svg>
          )}
          <kbd className="cmd-esc">esc</kbd>
        </div>

        {/* Results list */}
        <div className="cmd-list" ref={listRef}>
          {allItems.length === 0 && query.length >= 2 && !searching && (
            <div className="cmd-no-results">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              No results for <strong>&ldquo;{query}&rdquo;</strong>
            </div>
          )}

          {sections.map(section => (
            <div key={section.title} className="cmd-group">
              <div className="cmd-group__label">{section.title}</div>
              {section.items.map(item => (
                <div
                  key={item.id}
                  data-idx={item.globalIdx}
                  className={`cmd-item${item.globalIdx === selIdx ? " sel" : ""}`}
                  onClick={() => navigate(item)}
                  onMouseEnter={() => setSelIdx(item.globalIdx)}
                  role="option"
                  aria-selected={item.globalIdx === selIdx}
                >
                  <span className="cmd-item-icon">{item.icon}</span>
                  <span className="cmd-item-label">{item.label}</span>
                  {item.sub && <span className="cmd-item-sub">{item.sub}</span>}
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="cmd-item-arrow">
                    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                  </svg>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="cmd-footer">
          <span className="cmd-footer-hint"><kbd>↑↓</kbd> navigate</span>
          <span className="cmd-footer-hint"><kbd>↵</kbd> open</span>
          <span className="cmd-footer-hint"><kbd>esc</kbd> close</span>
          <span className="cmd-footer-tip" style={{ marginLeft: "auto" }}>
            {query.length >= 2 && !searching
              ? `${allItems.length} result${allItems.length !== 1 ? "s" : ""}`
              : "⌘K to open anywhere"}
          </span>
        </div>
      </div>

      <style>{`
        @keyframes cmdIn {
          from { opacity: 0; transform: scale(0.96) translateY(-10px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        @keyframes cmdSpin { to { transform: rotate(360deg); } }

        .cmd-overlay {
          position: fixed; inset: 0; z-index: 9990;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          display: flex; align-items: flex-start; justify-content: center;
          padding: clamp(3rem, 12vh, 10rem) 1rem 1rem;
        }
        .cmd-panel {
          width: 100%; max-width: 580px;
          background: var(--color-bg-card);
          border: 1px solid rgba(37, 99, 235, 0.25);
          border-radius: 16px;
          box-shadow: 0 32px 96px rgba(0,0,0,0.7), 0 0 0 1px rgba(15,23,42,0.03) inset;
          display: flex; flex-direction: column;
          max-height: min(520px, calc(100vh - 8rem));
          animation: cmdIn 0.15s cubic-bezier(0.16, 1, 0.3, 1);
          overflow: hidden;
        }

        /* Input row */
        .cmd-input-row {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 0.875rem 1rem;
          border-bottom: 1px solid var(--color-border);
          flex-shrink: 0;
        }
        .cmd-icon-search { color: var(--color-text-muted); flex-shrink: 0; }
        .cmd-input {
          flex: 1; background: transparent; border: none; outline: none;
          font-size: 0.9375rem; color: var(--color-text-primary);
          font-family: var(--font-body); min-width: 0;
        }
        .cmd-input::placeholder { color: var(--color-text-muted); }
        .cmd-spinner { animation: cmdSpin 0.7s linear infinite; color: var(--color-text-muted); flex-shrink: 0; }
        .cmd-esc {
          font-family: monospace; font-size: 0.62rem;
          background: var(--color-bg); border: 1px solid var(--color-border);
          border-radius: 4px; padding: 0.15rem 0.4rem;
          color: var(--color-text-muted); flex-shrink: 0; cursor: pointer;
        }

        /* Results */
        .cmd-list {
          flex: 1; overflow-y: auto; padding: 0.375rem 0;
          scrollbar-width: thin; scrollbar-color: var(--color-border) transparent;
        }
        .cmd-list::-webkit-scrollbar { width: 3px; }
        .cmd-list::-webkit-scrollbar-thumb { background: var(--color-border); border-radius: 100px; }

        .cmd-group { margin-bottom: 0.125rem; }
        .cmd-group__label {
          font-size: 0.62rem; font-weight: 700; letter-spacing: 0.08em;
          text-transform: uppercase; color: var(--color-text-muted);
          padding: 0.5rem 1rem 0.2rem;
        }

        .cmd-item {
          display: flex; align-items: center; gap: 0.75rem;
          padding: 0.575rem 1rem; cursor: pointer;
          transition: background 0.08s; position: relative;
          border-left: 2px solid transparent;
        }
        .cmd-item:hover, .cmd-item.sel { background: rgba(37,99,235,0.06); }
        .cmd-item.sel { border-left-color: var(--color-mint); padding-left: calc(1rem - 2px); }
        .cmd-item-icon { font-size: 0.9rem; width: 22px; text-align: center; flex-shrink: 0; line-height: 1; }
        .cmd-item-label { font-size: 0.85rem; font-weight: 500; color: var(--color-text-primary); flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .cmd-item-sub { font-size: 0.7rem; color: var(--color-text-muted); white-space: nowrap; flex-shrink: 0; max-width: 200px; overflow: hidden; text-overflow: ellipsis; }
        .cmd-item-arrow { color: var(--color-text-muted); flex-shrink: 0; opacity: 0; transition: opacity 0.1s, transform 0.1s; }
        .cmd-item:hover .cmd-item-arrow, .cmd-item.sel .cmd-item-arrow { opacity: 1; transform: translateX(2px); }

        .cmd-no-results {
          display: flex; flex-direction: column; align-items: center; gap: 0.625rem;
          padding: 2.5rem 1rem; color: var(--color-text-muted); font-size: 0.875rem; text-align: center;
        }
        .cmd-no-results strong { color: var(--color-text-primary); }

        /* Footer */
        .cmd-footer {
          display: flex; align-items: center; gap: 1rem;
          padding: 0.5rem 1rem; border-top: 1px solid var(--color-border);
          flex-shrink: 0;
        }
        .cmd-footer-hint {
          display: flex; align-items: center; gap: 0.3rem;
          font-size: 0.65rem; color: var(--color-text-muted);
        }
        .cmd-footer-hint kbd {
          font-family: monospace; background: var(--color-bg);
          border: 1px solid var(--color-border); border-radius: 3px;
          padding: 0.1rem 0.35rem; font-size: 0.6rem;
        }
        .cmd-footer-tip { font-size: 0.65rem; color: var(--color-text-muted); }

        /* Light theme */
        [data-dash-theme="light"] .cmd-panel {
          background: #FFFFFF;
          border-color: rgba(5,150,105,0.3);
          box-shadow: 0 32px 96px rgba(0,0,0,0.2);
        }
        [data-dash-theme="light"] .cmd-overlay { background: rgba(0,0,0,0.4); }
        [data-dash-theme="light"] .cmd-item:hover,
        [data-dash-theme="light"] .cmd-item.sel { background: rgba(5,150,105,0.06); }
        [data-dash-theme="light"] .cmd-item.sel { border-left-color: #059669; }

        @media (max-width: 640px) {
          .cmd-overlay { padding-top: 2rem; align-items: flex-start; }
          .cmd-panel { border-radius: 12px; max-height: calc(100vh - 4rem); }
          .cmd-item-sub { display: none; }
        }
      `}</style>
    </div>
  );
}

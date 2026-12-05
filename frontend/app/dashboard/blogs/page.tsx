"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

interface Blog {
  id: number;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived" | "ai_review";
  category: { name: string } | null;
  reading_time: number;
  published_at: string | null;
  created_at: string;
  ai_tone_score?: number;
}

const STATUS_COLORS: Record<string, string> = {
  published: "#2563EB",
  draft: "#4338CA",
  archived: "#666",
  ai_review: "#FFB800",
};
const STATUS_BG: Record<string, string> = {
  published: "rgba(37,99,235,0.12)",
  draft: "rgba(67,56,202,0.12)",
  archived: "rgba(102,102,102,0.12)",
  ai_review: "rgba(255,184,0,0.12)",
};

function toneColor(score: number) {
  if (score >= 70) return "#2563EB";
  if (score >= 40) return "#FFB800";
  return "#7C3AED";
}

export default function BlogManagerPage() {
  const { token } = useAuth();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3500); };

  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

  const fetchBlogs = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "50" });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search) params.set("search", search);
      const res = await fetch(`${BACKEND}/api/dashboard/blogs?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setBlogs(data?.data || data || []);
    } finally {
      setLoading(false);
    }
  }, [token, statusFilter, search, BACKEND]);

  useEffect(() => { fetchBlogs(); }, [fetchBlogs]);

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this blog post? This cannot be undone.")) return;
    setDeleting(id);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/blogs/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) { showToast("Couldn't delete that post", false); return; }
      setBlogs(prev => prev.filter(b => b.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleStatus = async (blog: Blog) => {
    const newStatus = blog.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/blogs/${blog.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      // The existing catch only fires on a network error; a 4xx sailed past it.
      if (!res.ok) { showToast("Couldn't change that post's status", false); return; }
      setBlogs(prev => prev.map(b => b.id === blog.id ? { ...b, status: newStatus } : b));
    } catch { showToast("Failed to update status", false); }
  };

  const counts = {
    all: blogs.length,
    published: blogs.filter(b => b.status === "published").length,
    draft: blogs.filter(b => b.status === "draft").length,
    ai_review: blogs.filter(b => b.status === "ai_review").length,
    archived: blogs.filter(b => b.status === "archived").length,
  };

  return (
    <div className="dash-page">
      {toast && (
        <div style={{ position:"fixed",bottom:"1.5rem",right:"1.5rem",zIndex:9000,padding:"0.75rem 1.25rem",borderRadius:10,fontSize:"0.82rem",fontWeight:600,backdropFilter:"blur(8px)",border:`1px solid ${toast.ok?"rgba(37,99,235,0.4)":"rgba(124,58,237,0.4)"}`,background:toast.ok?"rgba(37,99,235,0.15)":"rgba(124,58,237,0.15)",color:toast.ok?"#2563EB":"#7C3AED" }}>
          {toast.msg}
        </div>
      )}
      <div className="bm-header">
        <div>
          <h1 className="page-title">Blog Manager</h1>
          <p className="page-subtitle">{blogs.length} total posts across all statuses</p>
        </div>
        <Link href="/dashboard/blogs/new" className="btn btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Post
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="bm-stats-row">
        {[
          { label: "All Posts", key: "all", color: "var(--color-text-primary)", bg: "var(--color-bg)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg> },
          { label: "Published", key: "published", color: "#2563EB", bg: "rgba(37,99,235,0.1)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg> },
          { label: "Drafts", key: "draft", color: "#4338CA", bg: "rgba(67,56,202,0.1)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg> },
          { label: "AI Review", key: "ai_review", color: "#FFB800", bg: "rgba(255,184,0,0.1)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> },
          { label: "Archived", key: "archived", color: "#888", bg: "rgba(136,136,136,0.1)", icon: <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5"/><line x1="10" y1="12" x2="14" y2="12"/></svg> },
        ].map(s => (
          <div key={s.label} className="bm-stat-card card" onClick={() => setStatusFilter(s.key)} style={{ cursor: "pointer" }}>
            <div className="bm-stat-icon" style={{ background: s.bg, color: s.color }}>{s.icon}</div>
            <div className="bm-stat-val" style={{ color: s.color }}>{counts[s.key as keyof typeof counts]}</div>
            <div className="bm-stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="bm-controls">
        <div className="bm-filters">
          {([
            { key: "all",       label: "All" },
            { key: "published", label: "Published" },
            { key: "draft",     label: "Drafts" },
            { key: "ai_review", label: "AI Review" },
            { key: "archived",  label: "Archived" },
          ] as const).map(s => (
            <button
              key={s.key}
              className={`filter-btn ${statusFilter === s.key ? "active" : ""}`}
              onClick={() => setStatusFilter(s.key)}
              style={statusFilter === s.key && s.key !== "all"
                ? { background: STATUS_COLORS[s.key], color: s.key === "archived" ? "#fff" : "#000", borderColor: STATUS_COLORS[s.key] }
                : {}}
            >
              {s.label}
              <span className="filter-count">{counts[s.key]}</span>
            </button>
          ))}
        </div>
        <div className="dash-search">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Search posts..." value={search} onChange={e => setSearch(e.target.value)} />
          {search && <button className="search-clear" onClick={() => setSearch("")}>x</button>}
        </div>
      </div>

      {/* Table */}
      <div className="bm-table-wrap">
        <table className="bm-table">
          <thead>
            <tr>
              <th>Title / Slug</th>
              <th>Category</th>
              <th>Status</th>
              <th>AI Score</th>
              <th style={{ textAlign: "center" }}>Read</th>
              <th>Date</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <td key={j}><div className="tbl-skel" style={{ width: j === 0 ? "80%" : j === 6 ? "60px" : "60%" }} /></td>
                  ))}
                </tr>
              ))
            ) : blogs.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  <div className="bm-empty">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" style={{ opacity: 0.25 }}>
                      <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
                      <polyline points="14 2 14 8 20 8"/>
                      <line x1="16" y1="13" x2="8" y2="13"/>
                      <line x1="16" y1="17" x2="8" y2="17"/>
                    </svg>
                    <p style={{ fontWeight: 600, fontSize: "0.95rem", marginTop: "0.5rem" }}>No blog posts found</p>
                    <p style={{ color: "var(--color-text-muted)", fontSize: "0.82rem", marginTop: "0.25rem" }}>
                      {search || statusFilter !== "all" ? "Try different filters or search terms." : "Create your first post to get started."}
                    </p>
                    {!search && statusFilter === "all" && (
                      <Link href="/dashboard/blogs/new" className="btn btn-primary" style={{ marginTop: "1rem", fontSize: "0.82rem" }}>Write First Post</Link>
                    )}
                  </div>
                </td>
              </tr>
            ) : (
              blogs.map(blog => (
                <tr key={blog.id} className="bm-row">
                  <td className="bm-title-cell">
                    <Link href={`/dashboard/blogs/edit/?id=${blog.id}`} className="bm-title">{blog.title}</Link>
                    <span className="bm-slug">/{blog.slug}</span>
                  </td>
                  <td><span className="tbl-badge">{blog.category?.name || "General"}</span></td>
                  <td>
                    <button
                      className="bm-status-btn"
                      style={{ color: STATUS_COLORS[blog.status], background: STATUS_BG[blog.status] }}
                      onClick={() => handleToggleStatus(blog)}
                      title="Click to toggle published / draft"
                    >
                      <span className="bm-status-dot" style={{ background: STATUS_COLORS[blog.status] }} />
                      {blog.status}
                    </button>
                  </td>
                  <td>
                    {blog.ai_tone_score != null ? (
                      <div className="bm-score">
                        <span style={{ color: toneColor(blog.ai_tone_score), fontWeight: 700, fontSize: "0.82rem" }}>{blog.ai_tone_score}%</span>
                        <div className="bm-score-bar">
                          <div style={{ width: `${blog.ai_tone_score}%`, background: toneColor(blog.ai_tone_score), height: "100%", borderRadius: "2px" }} />
                        </div>
                      </div>
                    ) : <span style={{ color: "var(--color-text-muted)", fontSize: "0.8rem" }}>-</span>}
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <span className="bm-read-time">{blog.reading_time}m</span>
                  </td>
                  <td className="bm-date-cell">
                    {new Date(blog.published_at || blog.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "2-digit" })}
                  </td>
                  <td>
                    <div className="tbl-actions">
                      <Link href={`/dashboard/blogs/edit/?id=${blog.id}`} className="tbl-btn" title="Edit">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </Link>
                      {blog.status === "published" ? (
                        <Link href={`/blog/${blog.slug}`} className="tbl-btn" target="_blank" title="View live post">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        </Link>
                      ) : (
                        <span className="tbl-btn" title={`Post is ${blog.status} — publish first to view live`} style={{ opacity: 0.3, cursor: "not-allowed" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                        </span>
                      )}
                      <button className="tbl-btn danger" title="Delete" onClick={() => handleDelete(blog.id)} disabled={deleting === blog.id}>
                        {deleting === blog.id
                          ? <div className="mini-spin" />
                          : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <style>{`
        .bm-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1.75rem;gap:1rem;flex-wrap:wrap}
        .page-title{font-size:1.5rem;font-weight:700}
        .page-subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .bm-stats-row{display:grid;grid-template-columns:repeat(5,1fr);gap:1rem;margin-bottom:1.5rem}
        .bm-stat-card{padding:1.125rem 1.25rem;display:flex;align-items:center;gap:0.875rem;transition:border-color 0.2s,transform 0.2s}
        .bm-stat-card:hover{border-color:var(--color-border-glow);transform:translateY(-1px)}
        .bm-stat-icon{width:36px;height:36px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .bm-stat-val{font-family:var(--font-display);font-size:1.6rem;font-weight:800;line-height:1}
        .bm-stat-lbl{font-size:0.7rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:0.06em;margin-top:0.15rem}
        .bm-controls{display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:1.25rem;flex-wrap:wrap}
        .bm-filters{display:flex;gap:0.4rem;flex-wrap:wrap}
        .filter-btn{display:flex;align-items:center;gap:0.4rem;padding:0.4rem 0.875rem;border-radius:100px;border:1px solid var(--color-border);background:transparent;color:var(--color-text-secondary);cursor:pointer;font-size:0.78rem;font-weight:500;transition:all 0.2s}
        .filter-btn.active{background:var(--color-mint);color:#000;border-color:var(--color-mint);font-weight:700}
        .filter-count{background:rgba(15, 23, 42, 0.15);border-radius:100px;padding:0 6px;font-size:0.68rem;min-width:18px;text-align:center;font-weight:700}
        .dash-search{display:flex;align-items:center;gap:0.5rem;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-md);padding:0.5rem 0.875rem;transition:border-color 0.2s}
        .dash-search:focus-within{border-color:var(--color-mint)}
        .dash-search svg{color:var(--color-text-muted);flex-shrink:0}
        .dash-search input{background:transparent;border:none;outline:none;color:var(--color-text-primary);font-size:0.8rem;width:200px}
        .search-clear{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);font-size:0.72rem;padding:0;line-height:1;transition:color 0.15s}
        .search-clear:hover{color:var(--color-text-primary)}
        .bm-table-wrap{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);overflow-x:auto}
        .bm-table{width:100%;border-collapse:collapse;font-size:0.875rem}
        .bm-table th{padding:0.875rem 1rem;text-align:left;font-size:0.68rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:var(--color-text-muted);border-bottom:1px solid var(--color-border);white-space:nowrap}
        .bm-table td{padding:0.875rem 1rem;border-bottom:1px solid var(--color-border);vertical-align:middle}
        .bm-table tr:last-child td{border-bottom:none}
        .bm-row:hover td{background:rgba(15, 23, 42, 0.02)}
        .bm-title-cell{max-width:260px}
        .bm-title{font-weight:600;color:var(--color-text-primary);text-decoration:none;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color 0.15s}
        .bm-title:hover{color:var(--color-mint)}
        .bm-slug{font-size:0.68rem;color:var(--color-text-muted);font-family:monospace;display:block;margin-top:0.15rem}
        .tbl-badge{font-size:0.68rem;background:var(--color-bg);border:1px solid var(--color-border);padding:0.2rem 0.55rem;border-radius:100px;color:var(--color-text-secondary);white-space:nowrap}
        .bm-status-btn{display:flex;align-items:center;gap:0.35rem;font-size:0.7rem;font-weight:700;padding:0.25rem 0.6rem 0.25rem 0.45rem;border-radius:100px;border:none;cursor:pointer;text-transform:capitalize;transition:opacity 0.2s}
        .bm-status-btn:hover{opacity:0.8}
        .bm-status-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
        .bm-score{display:flex;flex-direction:column;gap:0.25rem;min-width:60px}
        .bm-score-bar{height:3px;background:var(--color-bg);border-radius:2px;overflow:hidden;width:60px}
        .bm-read-time{font-size:0.75rem;color:var(--color-text-muted);background:var(--color-bg);padding:0.15rem 0.45rem;border-radius:100px;border:1px solid var(--color-border)}
        .bm-date-cell{font-size:0.78rem;color:var(--color-text-muted);white-space:nowrap}
        .tbl-actions{display:flex;gap:0.4rem;justify-content:flex-end}
        .tbl-btn{width:28px;height:28px;border-radius:var(--radius-sm);border:1px solid var(--color-border);background:transparent;cursor:pointer;color:var(--color-text-secondary);display:flex;align-items:center;justify-content:center;text-decoration:none;transition:all 0.2s}
        .tbl-btn:hover{border-color:var(--color-mint);color:var(--color-mint);background:rgba(37,99,235,0.08)}
        .tbl-btn.danger:hover{border-color:#7C3AED;color:#7C3AED;background:rgba(124,58,237,0.08)}
        .tbl-btn:disabled{opacity:0.4;cursor:not-allowed}
        .mini-spin{width:11px;height:11px;border:2px solid rgba(15, 23, 42, 0.2);border-top-color:currentColor;border-radius:50%;animation:spin 0.6s linear infinite}
        @keyframes spin{to{transform:rotate(360deg)}}
        .tbl-skel{height:13px;background:var(--color-bg);border-radius:4px;animation:shimmer 1.5s infinite}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        .bm-empty{display:flex;flex-direction:column;align-items:center;gap:0.25rem;padding:4rem 2rem;color:var(--color-text-secondary);text-align:center}
        @media(max-width:1100px){.bm-stats-row{grid-template-columns:repeat(3,1fr)}}
        @media(max-width:700px){.bm-stats-row{grid-template-columns:repeat(2,1fr)}}
        @media(max-width:640px){.bm-stats-row{grid-template-columns:1fr 1fr}.bm-controls{flex-direction:column;align-items:stretch}.dash-search input{width:100%}}
      `}</style>
    </div>
  );
}

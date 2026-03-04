"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

interface Blog {
  id: number;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  category: { name: string } | null;
  reading_time: number;
  published_at: string | null;
  created_at: string;
  ai_tone_score?: number;
}

const statusColors: Record<string, string> = {
  published: "#0AFF9D",
  draft: "#7B2FFF",
  archived: "#888",
};

export default function BlogManagerPage() {
  const { token } = useAuth();
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleting, setDeleting] = useState<number | null>(null);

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
      await fetch(`${BACKEND}/api/dashboard/blogs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setBlogs((prev) => prev.filter((b) => b.id !== id));
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleStatus = async (blog: Blog) => {
    const newStatus = blog.status === "published" ? "draft" : "published";
    try {
      await fetch(`${BACKEND}/api/dashboard/blogs/${blog.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      setBlogs((prev) => prev.map((b) => b.id === blog.id ? { ...b, status: newStatus } : b));
    } catch {
      alert("Failed to update status.");
    }
  };

  return (
    <div className="dash-page">
      <div className="dash-page__header">
        <div>
          <h1 className="dash-page__title">Blog Manager</h1>
          <p className="dash-page__subtitle">{blogs.length} total posts</p>
        </div>
        <Link href="/dashboard/blogs/new" className="btn btn-primary">+ New Post</Link>
      </div>

      {/* Filters */}
      <div className="blog-mgr-controls">
        <div className="blog-mgr-filters">
          {["all", "published", "draft", "archived"].map((s) => (
            <button key={s} className={`filter-btn ${statusFilter === s ? "active" : ""}`} onClick={() => setStatusFilter(s)}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <div className="dash-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input placeholder="Search posts…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {/* Table */}
      <div className="dash-table-wrap">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>AI Score</th>
              <th>Read</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i}>
                  {Array.from({ length: 7 }).map((_, j) => (
                    <td key={j}><div className="table-skeleton" /></td>
                  ))}
                </tr>
              ))
            ) : blogs.length === 0 ? (
              <tr><td colSpan={7} className="empty-cell">No blog posts found. <Link href="/dashboard/blogs/new">Create your first post →</Link></td></tr>
            ) : (
              blogs.map((blog) => (
                <tr key={blog.id}>
                  <td className="blog-title-cell">
                    <Link href={`/dashboard/blogs/edit?id=${blog.id}`} className="blog-title-link">{blog.title}</Link>
                    <span className="blog-slug">/{blog.slug}</span>
                  </td>
                  <td><span className="table-badge">{blog.category?.name || "—"}</span></td>
                  <td>
                    <button
                      className="status-toggle"
                      style={{ color: statusColors[blog.status], background: `${statusColors[blog.status]}18` }}
                      onClick={() => handleToggleStatus(blog)}
                      title="Click to toggle"
                    >
                      {blog.status}
                    </button>
                  </td>
                  <td>
                    {blog.ai_tone_score != null ? (
                      <span style={{ color: blog.ai_tone_score >= 70 ? "#0AFF9D" : blog.ai_tone_score >= 40 ? "#FFB800" : "#FF3CAC", fontWeight: 700, fontSize: "0.875rem" }}>
                        {blog.ai_tone_score}%
                      </span>
                    ) : "—"}
                  </td>
                  <td className="muted-cell">{blog.reading_time}m</td>
                  <td className="muted-cell">{blog.published_at ? new Date(blog.published_at).toLocaleDateString() : new Date(blog.created_at).toLocaleDateString()}</td>
                  <td>
                    <div className="table-actions">
                      <Link href={`/dashboard/blogs/edit?id=${blog.id}`} className="table-action-btn" title="Edit">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </Link>
                      <Link href={`/blog/${blog.slug}`} className="table-action-btn" target="_blank" title="View">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                      </Link>
                      <button className="table-action-btn danger" title="Delete" onClick={() => handleDelete(blog.id)} disabled={deleting === blog.id}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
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
        .dash-page__header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:2rem; gap:1rem; flex-wrap:wrap; }
        .dash-page__title { font-size:1.5rem; font-weight:700; }
        .dash-page__subtitle { font-size:0.875rem; color:var(--color-text-secondary); margin-top:0.25rem; }
        .blog-mgr-controls { display:flex; justify-content:space-between; align-items:center; gap:1rem; margin-bottom:1.5rem; flex-wrap:wrap; }
        .blog-mgr-filters { display:flex; gap:0.5rem; }
        .dash-search { display:flex; align-items:center; gap:0.5rem; background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:0.5rem 0.875rem; }
        .dash-search input { background:transparent; border:none; outline:none; color:var(--color-text-primary); font-size:0.8rem; width:200px; }
        .filter-btn { padding:0.4rem 0.875rem; border-radius:100px; border:1px solid var(--color-border); background:transparent; color:var(--color-text-secondary); cursor:pointer; font-size:0.8rem; transition:all 0.2s; }
        .filter-btn.active { background:var(--color-mint); color:#000; border-color:var(--color-mint); font-weight:700; }
        .dash-table-wrap { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-lg); overflow-x:auto; }
        .dash-table { width:100%; border-collapse:collapse; font-size:0.875rem; }
        .dash-table th { padding:0.875rem 1rem; text-align:left; font-size:0.7rem; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:var(--color-text-muted); border-bottom:1px solid var(--color-border); }
        .dash-table td { padding:0.875rem 1rem; border-bottom:1px solid var(--color-border); vertical-align:middle; }
        .dash-table tr:last-child td { border-bottom:none; }
        .dash-table tr:hover td { background:var(--color-bg); }
        .blog-title-cell { max-width:280px; }
        .blog-title-link { font-weight:600; color:var(--color-text-primary); text-decoration:none; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .blog-title-link:hover { color:var(--color-mint); }
        .blog-slug { font-size:0.7rem; color:var(--color-text-muted); font-family:var(--font-mono); display:block; margin-top:0.15rem; }
        .table-badge { font-size:0.7rem; background:var(--color-bg); border:1px solid var(--color-border); padding:0.2rem 0.5rem; border-radius:100px; color:var(--color-text-secondary); }
        .status-toggle { font-size:0.7rem; font-weight:700; padding:0.2rem 0.6rem; border-radius:100px; border:none; cursor:pointer; text-transform:capitalize; }
        .muted-cell { color:var(--color-text-muted); font-size:0.8rem; }
        .table-actions { display:flex; gap:0.5rem; }
        .table-action-btn { width:28px; height:28px; border-radius:var(--radius-sm); border:1px solid var(--color-border); background:transparent; cursor:pointer; color:var(--color-text-secondary); display:flex; align-items:center; justify-content:center; text-decoration:none; transition:all 0.2s; }
        .table-action-btn:hover { border-color:var(--color-mint); color:var(--color-mint); background:rgba(10,255,157,0.08); }
        .table-action-btn.danger:hover { border-color:#FF3CAC; color:#FF3CAC; background:rgba(255,60,172,0.08); }
        .table-skeleton { height:14px; background:var(--color-bg); border-radius:4px; animation:shimmer 1.5s infinite; }
        .empty-cell { text-align:center; padding:3rem; color:var(--color-text-secondary); }
        .empty-cell a { color:var(--color-mint); }
        @keyframes shimmer { 0%,100%{opacity:.4}50%{opacity:.8} }
      `}</style>
    </div>
  );
}

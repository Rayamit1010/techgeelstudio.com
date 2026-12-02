"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface PortfolioItem {
  id: number;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
}

interface PortfolioForm {
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  category: string;
  results_summary: string;
  client_name: string;
  project_url: string;
  tags: string;
  is_featured: boolean;
}

const EMPTY_FORM: PortfolioForm = {
  title: "", slug: "", short_description: "", full_description: "",
  category: "SEO", results_summary: "", client_name: "", project_url: "", tags: "", is_featured: false,
};

const CATEGORIES = ["SEO", "PPC", "Social Media", "Web Design", "Content Marketing"];

export default function PortfolioManagerPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PortfolioForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3500); };

  const fetchItems = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/portfolio`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setItems(data?.data || data || []);
    } finally { setLoading(false); }
  }, [token, BACKEND]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const openCreate = () => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true); };
  const openEdit = (item: PortfolioItem) => {
    setForm({ ...EMPTY_FORM, ...item, tags: "", is_featured: item.is_featured });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "title" && !editingId ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") } : {}),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const url = editingId ? `${BACKEND}/api/dashboard/portfolio/${editingId}` : `${BACKEND}/api/dashboard/portfolio`;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean) }),
      });
      if (res.ok) { setShowForm(false); fetchItems(); showToast(editingId ? "Portfolio item updated" : "Portfolio item created"); }
      else showToast("Save failed — please try again", false);
    } finally { setSaving(false); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this portfolio item?")) return;
    const res = await fetch(`${BACKEND}/api/dashboard/portfolio/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    // Only drop it from the grid if the server actually deleted it.
    if (!res.ok) { setToast({ msg: "Couldn't delete that item", ok: false }); return; }
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const categoryColors: Record<string, string> = { SEO: "#2563EB", PPC: "#4338CA", "Social Media": "#7C3AED", "Web Design": "#2563EB", "Content Marketing": "#4338CA" };

  return (
    <div className="dash-page">
      {toast && (
        <div style={{ position:"fixed",bottom:"1.5rem",right:"1.5rem",zIndex:9000,padding:"0.75rem 1.25rem",borderRadius:10,fontSize:"0.82rem",fontWeight:600,backdropFilter:"blur(8px)",border:`1px solid ${toast.ok?"rgba(37,99,235,0.4)":"rgba(124,58,237,0.4)"}`,background:toast.ok?"rgba(37,99,235,0.15)":"rgba(124,58,237,0.15)",color:toast.ok?"#2563EB":"#7C3AED",animation:"fadeUp .2s ease" }}>
          {toast.msg}
        </div>
      )}
      <div className="dash-page__header">
        <div>
          <h1 className="dash-page__title">Portfolio Manager</h1>
          <p className="dash-page__subtitle">{items.length} case studies</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>+ Add Case Study</button>
      </div>

      {/* Grid */}
      <div className="portfolio-mgr-grid">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <div key={i} className="pf-mgr-skeleton" />)
        ) : items.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: "3rem" }}>🖼️</div>
            <p>No portfolio items yet. Add your first case study.</p>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.id} className="pf-mgr-card card">
              <div className="pf-mgr-card__top">
                <span className="pf-cat" style={{ color: categoryColors[item.category] || "#2563EB", background: `${categoryColors[item.category] || "#2563EB"}18` }}>
                  {item.category}
                </span>
                {item.is_featured && <span className="featured-badge">⭐ Featured</span>}
              </div>
              <h4 className="pf-mgr-title">{item.title}</h4>
              <p className="pf-mgr-desc">{item.short_description}</p>
              <div className="pf-mgr-actions">
                <button className="btn btn-outline" style={{ fontSize: "0.8rem", padding: "0.4rem 0.875rem" }} onClick={() => openEdit(item)}>Edit</button>
                <button className="table-action-btn danger" onClick={() => handleDelete(item.id)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Case Study" : "New Case Study"}</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-row-2">
                <div className="form-group"><label>Title *</label><input name="title" value={form.title} onChange={handleChange} placeholder="Case study title" /></div>
                <div className="form-group"><label>Category</label>
                  <select name="category" value={form.category} onChange={handleChange}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>URL Slug</label><input name="slug" value={form.slug} onChange={handleChange} placeholder="case-study-slug" /></div>
              <div className="form-group"><label>Client Name</label><input name="client_name" value={form.client_name} onChange={handleChange} placeholder="Client / Brand name" /></div>
              <div className="form-group"><label>Short Description</label><textarea name="short_description" value={form.short_description} onChange={handleChange} rows={2} placeholder="Brief one-liner for cards" /></div>
              <div className="form-group"><label>Results Summary</label><input name="results_summary" value={form.results_summary} onChange={handleChange} placeholder="+340% traffic, 12.4x ROAS, etc." /></div>
              <div className="form-group"><label>Full Case Study (HTML)</label><textarea name="full_description" value={form.full_description} onChange={handleChange} rows={8} placeholder="Full case study content…" /></div>
              <div className="form-row-2">
                <div className="form-group"><label>Project URL</label><input name="project_url" value={form.project_url} onChange={handleChange} placeholder="https://..." /></div>
                <div className="form-group"><label>Tags</label><input name="tags" value={form.tags} onChange={handleChange} placeholder="Healthcare, SEO, Local" /></div>
              </div>
              <div className="form-group" style={{ flexDirection: "row", alignItems: "center", gap: "0.75rem" }}>
                <input type="checkbox" name="is_featured" id="is_featured" checked={form.is_featured} onChange={handleChange} style={{ width: "auto" }} />
                <label htmlFor="is_featured" style={{ marginBottom: 0 }}>Feature on homepage</label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save Case Study"}</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .dash-page__header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:2rem;gap:1rem;flex-wrap:wrap}
        .dash-page__title{font-size:1.5rem;font-weight:700}
        .dash-page__subtitle{font-size:0.875rem;color:var(--color-text-secondary);margin-top:0.25rem}
        .portfolio-mgr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1.25rem}
        .pf-mgr-skeleton{height:200px;background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-lg);animation:shimmer 1.5s infinite}
        .pf-mgr-card{display:flex;flex-direction:column;gap:0.75rem;padding:1.5rem}
        .pf-mgr-card__top{display:flex;align-items:center;gap:0.5rem}
        .pf-cat{font-size:0.7rem;font-weight:700;text-transform:uppercase;padding:0.2rem 0.6rem;border-radius:100px}
        .featured-badge{font-size:0.7rem;color:#FFB800;background:rgba(255,184,0,0.1);padding:0.2rem 0.5rem;border-radius:100px}
        .pf-mgr-title{font-weight:700;font-size:0.95rem;color:var(--color-text-primary)}
        .pf-mgr-desc{font-size:0.8rem;color:var(--color-text-secondary);line-height:1.6;flex:1}
        .pf-mgr-actions{display:flex;gap:0.5rem;align-items:center;margin-top:auto}
        .empty-state{grid-column:1/-1;text-align:center;padding:4rem;color:var(--color-text-secondary);display:flex;flex-direction:column;align-items:center;gap:1rem}
        .modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:1000;display:flex;align-items:center;justify-content:center;padding:1rem}
        .modal-panel{background:var(--color-bg-card);border:1px solid var(--color-border);border-radius:var(--radius-xl);width:100%;max-width:680px;max-height:90vh;display:flex;flex-direction:column}
        .modal-header{display:flex;justify-content:space-between;align-items:center;padding:1.5rem;border-bottom:1px solid var(--color-border)}
        .modal-header h3{font-size:1.1rem;font-weight:700}
        .modal-close{background:transparent;border:none;cursor:pointer;color:var(--color-text-muted);font-size:1.25rem;line-height:1}
        .modal-body{padding:1.5rem;overflow-y:auto;display:flex;flex-direction:column;gap:1rem}
        .modal-footer{padding:1.5rem;border-top:1px solid var(--color-border);display:flex;justify-content:flex-end;gap:0.75rem}
        .form-row-2{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
        .form-group{display:flex;flex-direction:column;gap:0.35rem}
        .form-group label{font-size:0.75rem;font-weight:600;color:var(--color-text-secondary)}
        .form-group input,.form-group select,.form-group textarea{padding:0.6rem 0.875rem;background:var(--color-bg);border:1px solid var(--color-border);border-radius:var(--radius-md);color:var(--color-text-primary);font-size:0.875rem;font-family:var(--font-body);outline:none;transition:border-color 0.2s}
        .form-group input:focus,.form-group select:focus,.form-group textarea:focus{border-color:var(--color-mint)}
        .table-action-btn{width:32px;height:32px;border-radius:var(--radius-sm);border:1px solid var(--color-border);background:transparent;cursor:pointer;color:var(--color-text-secondary);display:flex;align-items:center;justify-content:center}
        .table-action-btn.danger:hover{border-color:#7C3AED;color:#7C3AED;background:rgba(124,58,237,0.08)}
        @keyframes shimmer{0%,100%{opacity:.4}50%{opacity:.8}}
        @media(max-width:900px){.portfolio-mgr-grid{grid-template-columns:1fr 1fr}}
        @media(max-width:600px){.portfolio-mgr-grid{grid-template-columns:1fr}.form-row-2{grid-template-columns:1fr}}
      `}</style>
    </div>
  );
}

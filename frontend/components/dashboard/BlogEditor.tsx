"use client";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface BlogEditorProps {
  mode: "create" | "edit";
  initialData?: Record<string, unknown> | null;
  onSuccess: (id: number) => void;
}

interface BlogForm {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  status: string;
  category_id: string;
  tags: string;
  meta_title: string;
  meta_description: string;
  target_keyword: string;
  featured_image: string;
  scheduled_at: string;
}

interface Category {
  id: number;
  name: string;
}

// ── Featured Image Upload Component ──
function FeaturedImageUpload({
  value, onChange, token, BACKEND, blogId
}: {
  value: string;
  onChange: (url: string) => void;
  token: string | null;
  BACKEND: string;
  blogId?: number | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState("");
  const [generatingImage, setGeneratingImage] = useState(false);
  const [imageGenStatus, setImageGenStatus] = useState("");

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) { setError("Please upload an image file."); return; }
    if (file.size > 5 * 1024 * 1024) { setError("Image must be under 5MB."); return; }
    setError("");
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`${BACKEND}/api/dashboard/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      const url = data?.url || data?.data?.url || data?.path;
      if (url) {
        onChange(url.startsWith("http") ? url : `${BACKEND}${url}`);
      } else {
        setError("Upload failed — no URL returned.");
      }
    } catch {
      setError("Upload failed. Check your connection.");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) uploadFile(file);
  };

  const handleGenerateImage = async (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (!blogId) {
      setImageGenStatus("⚠️ Save as draft first, then generate image.");
      return;
    }
    setGeneratingImage(true);
    setImageGenStatus("🤖 Generating AI image… this may take 15–30s");
    setError("");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/blogs/${blogId}/generate-image`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.featured_image) {
        onChange(data.featured_image);
        setImageGenStatus("✅ Image generated successfully!");
      } else {
        setImageGenStatus(data.message || "❌ Generation failed. Add OPENAI, UNSPLASH or PEXELS key in Settings.");
      }
    } catch {
      setImageGenStatus("❌ Network error. Please try again.");
    } finally {
      setGeneratingImage(false);
    }
  };

  return (
    <div className="fi-wrap">
      {value ? (
        <div className="fi-preview">
          <img src={value} alt="Featured" className="fi-preview-img" />
          <div className="fi-preview-overlay">
            <button className="fi-change-btn" onClick={() => inputRef.current?.click()}>
              {uploading ? "Uploading…" : "Change Image"}
            </button>
            <button
              className="fi-ai-btn fi-ai-btn--overlay"
              onClick={(e) => handleGenerateImage(e)}
              disabled={generatingImage}
              type="button"
            >
              {generatingImage ? "Generating…" : "🤖 AI Regenerate"}
            </button>
            <button className="fi-remove-btn" onClick={() => onChange("")}>Remove</button>
          </div>
        </div>
      ) : (
        <div
          className={`fi-dropzone ${dragOver ? "fi-dropzone--active" : ""} ${uploading ? "fi-dropzone--uploading" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? (
            <div className="fi-spinner" />
          ) : (
            <>
              <div className="fi-upload-icon">🖼️</div>
              <p className="fi-upload-text">Drop image here or <span>click to upload</span></p>
              <p className="fi-upload-hint">PNG, JPG, WebP · Max 5MB · Recommended: 1200×630</p>
              <button
                className="fi-ai-btn"
                onClick={(e) => handleGenerateImage(e)}
                disabled={generatingImage}
                type="button"
              >
                {generatingImage ? <><span className="fi-spinner fi-spinner--sm" />  Generating…</> : "🤖 Generate with AI"}
              </button>
            </>
          )}
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        style={{ display: "none" }}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f); }}
      />
      {/* Manual URL input */}
      <div className="fi-url-row">
        <input
          placeholder="Or paste image URL…"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="fi-url-input"
        />
      </div>
      {imageGenStatus && <p className="fi-gen-status">{imageGenStatus}</p>}
      {error && <p className="fi-error">{error}</p>}
    </div>
  );
}

// ── SEO Preview ──
function SeoPreview({ title, description, slug }: { title: string; description: string; slug: string }) {
  const displayTitle = title || "Your Blog Post Title";
  const displayDesc = description || "Your meta description will appear here. Keep it between 120-160 characters for best results.";
  const displayUrl = `techgeekstudio.in/blog/${slug || "your-post-slug"}`;
  return (
    <div className="seo-preview">
      <p className="seo-preview__label">Google Preview</p>
      <div className="seo-preview__url">{displayUrl}</div>
      <div className="seo-preview__title">{displayTitle.slice(0, 60)}</div>
      <div className="seo-preview__desc">{displayDesc.slice(0, 160)}</div>
    </div>
  );
}

export default function BlogEditor({ mode, initialData, onSuccess }: BlogEditorProps) {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");

  const [form, setForm] = useState<BlogForm>({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    status: "draft",
    category_id: "",
    tags: "",
    meta_title: "",
    meta_description: "",
    target_keyword: "",
    featured_image: "",
    scheduled_at: "",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [aiKeyword, setAiKeyword] = useState("");
  const [aiStatus, setAiStatus] = useState("");
  const [saveStatus, setSaveStatus] = useState<"" | "saved" | "error">("");
  const [savedBlogId, setSavedBlogId] = useState<number | null>(null);

  // Blog ID: from initialData in edit mode, or from AI-generated blog in create mode
  const blogId = mode === "edit"
    ? (Number((initialData as Record<string, unknown>)?.id) || null)
    : savedBlogId;

  const wordCount = form.content.replace(/<[^>]*>/g, "").split(/\s+/).filter(Boolean).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  useEffect(() => {
    fetch(`${BACKEND}/api/blogs/categories`)
      .then((r) => r.json())
      .then((data) => setCategories(data?.data || data || []));
  }, [BACKEND]);

  useEffect(() => {
    if (initialData && mode === "edit") {
      const d = initialData as Record<string, unknown>;
      setForm({
        title: (d.title as string) || "",
        slug: (d.slug as string) || "",
        excerpt: (d.excerpt as string) || "",
        content: (d.content as string) || "",
        status: (d.status as string) || "draft",
        category_id: String(d.category_id || ""),
        tags: Array.isArray(d.tags) ? (d.tags as string[]).join(", ") : ((d.tags as string) || ""),
        meta_title: (d.meta_title as string) || "",
        meta_description: (d.meta_description as string) || "",
        target_keyword: (d.target_keyword as string) || "",
        featured_image: (d.featured_image as string) || "",
        scheduled_at: (d.scheduled_at as string) || "",
      });
    }
  }, [initialData, mode]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "title" && mode === "create" ? { slug: value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") } : {}),
      ...(name === "title" && !prev.meta_title ? { meta_title: value } : {}),
    }));
  };

  const handleAiGenerate = async () => {
    if (!aiTopic.trim()) { alert("Enter a topic for AI to write about."); return; }
    setGenerating(true);
    setAiStatus("🤖 Generating content + featured image…");
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/blogs/generate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ topic: aiTopic, keyword: aiKeyword }),
      });
      const data = await res.json();
      // Response: { blog: { id, title, featured_image, ... }, generated: { title, content, ... } }
      const gen = data.generated || data;  // graceful fallback if old format
      const blog = data.blog || {};
      if (gen.title || blog.title) {
        const title = gen.title || blog.title || "";
        setForm((prev) => ({
          ...prev,
          title,
          slug: title ? title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") : prev.slug,
          excerpt: gen.meta_description || blog.excerpt || prev.excerpt,
          content: gen.content || blog.content || prev.content,
          meta_title: gen.meta_title || blog.seo_title || prev.meta_title,
          meta_description: gen.meta_description || blog.seo_description || prev.meta_description,
          tags: Array.isArray(gen.tags) ? gen.tags.join(", ") : (gen.tags || prev.tags),
          target_keyword: gen.target_keyword || blog.target_keyword || aiKeyword || prev.target_keyword,
          featured_image: blog.featured_image || prev.featured_image,
        }));
        if (blog.id) setSavedBlogId(blog.id);
        setAiStatus(`✅ Generated! AI Tone Score: ${gen.ai_tone_score || "N/A"}%${blog.featured_image ? " · Image auto-generated ✨" : ""}`);
      } else {
        setAiStatus("❌ Generation failed. Please try again.");
      }
    } catch {
      setAiStatus("❌ Generation failed. Check AI API key in Settings.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (publishNow = false) => {
    setSaving(true);
    setSaveStatus("");
    try {
      const payload = {
        ...form,
        status: publishNow ? "published" : form.status,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      };
      const url = mode === "create"
        ? `${BACKEND}/api/dashboard/blogs`
        : `${BACKEND}/api/dashboard/blogs/${(initialData as Record<string, unknown>)?.id}`;
      const method = mode === "create" ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        setSaveStatus("saved");
        const id = data?.data?.id || data?.id || (initialData as Record<string, unknown>)?.id;
        if (id) onSuccess(id as number);
      } else {
        setSaveStatus("error");
      }
    } catch {
      setSaveStatus("error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="blog-editor">
      {/* ── Header bar ── */}
      <div className="be-header">
        <div className="be-header-left">
          <h1 className="be-page-title">{mode === "create" ? "New Blog Post" : "Edit Blog Post"}</h1>
          {saveStatus === "saved" && <span className="save-pill save-pill--ok">✓ Saved</span>}
          {saveStatus === "error" && <span className="save-pill save-pill--err">✗ Failed</span>}
        </div>
        <div className="be-header-actions">
          <div className="be-tab-toggle">
            <button className={`be-tab ${activeTab === "write" ? "be-tab--active" : ""}`} onClick={() => setActiveTab("write")}>✏️ Write</button>
            <button className={`be-tab ${activeTab === "preview" ? "be-tab--active" : ""}`} onClick={() => setActiveTab("preview")}>👁️ Preview</button>
          </div>
          <button className="btn btn-outline" onClick={() => handleSave(false)} disabled={saving}>
            {saving ? "Saving…" : "Save Draft"}
          </button>
          <button className="btn btn-primary" onClick={() => handleSave(true)} disabled={saving}>
            {saving ? "Publishing…" : "🚀 Publish"}
          </button>
        </div>
      </div>

      {/* ── Preview mode ── */}
      {activeTab === "preview" && (
        <div className="be-preview-wrap card">
          <div className="be-preview-badge">Preview Mode</div>
          {form.featured_image && (
            <div className="be-preview-hero-img">
              <img src={form.featured_image} alt={form.title || "Featured"} />
            </div>
          )}
          <h1 className="be-preview-title">{form.title || "Untitled Post"}</h1>
          <p className="be-preview-excerpt">{form.excerpt}</p>
          <div className="be-preview-stats">
            <span>{wordCount} words</span>
            <span>·</span>
            <span>{readingTime} min read</span>
            <span>·</span>
            <span>{form.status}</span>
          </div>
          <div
            className="blog-post-content be-preview-content"
            dangerouslySetInnerHTML={{ __html: form.content || "<p><em>No content yet…</em></p>" }}
          />
        </div>
      )}

      {/* ── Write mode ── */}
      {activeTab === "write" && (
        <div className="be-layout">
          {/* Main editor column */}
          <div className="be-main">

            {/* AI Generator */}
            <div className="ai-generator card">
              <div className="ai-gen-header">
                <span className="ai-badge">🤖 AI Content Generator</span>
                <span className="ai-model-badge">Claude / OpenAI</span>
              </div>
              <div className="ai-gen-inputs">
                <input
                  placeholder="Blog topic (e.g. 'How to increase ROAS on Google Ads')"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="ai-input"
                  onKeyDown={(e) => e.key === "Enter" && handleAiGenerate()}
                />
                <input
                  placeholder="Target keyword (optional)"
                  value={aiKeyword}
                  onChange={(e) => setAiKeyword(e.target.value)}
                  className="ai-input ai-input--sm"
                />
                <button className="btn btn-primary" onClick={handleAiGenerate} disabled={generating} style={{ whiteSpace: "nowrap" }}>
                  {generating ? "Generating…" : "⚡ Generate"}
                </button>
              </div>
              {aiStatus && <div className="ai-status">{aiStatus}</div>}
            </div>

            {/* Title */}
            <div className="form-group">
              <label>Post Title <span className="req">*</span></label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="Enter a compelling blog post title…" className="be-title-input" />
            </div>

            {/* Slug */}
            <div className="form-group">
              <label>URL Slug</label>
              <div className="slug-input-wrap">
                <span className="slug-prefix">/blog/</span>
                <input name="slug" value={form.slug} onChange={handleChange} placeholder="post-url-slug" />
              </div>
            </div>

            {/* Featured image upload */}
            <div className="form-group">
              <label>Featured Image</label>
              <FeaturedImageUpload
                value={form.featured_image}
                onChange={(url) => setForm((p) => ({ ...p, featured_image: url }))}
                token={token}
                BACKEND={BACKEND}
                blogId={blogId}
              />
            </div>

            {/* Excerpt */}
            <div className="form-group">
              <label>Excerpt <span className="form-hint">— displayed in blog listings and used as fallback meta description</span></label>
              <textarea name="excerpt" value={form.excerpt} onChange={handleChange} rows={3} placeholder="Brief 1-2 sentence summary of the post…" />
            </div>

            {/* Content */}
            <div className="form-group">
              <div className="content-label-row">
                <label>Content <span className="form-hint">— HTML tags supported</span></label>
                <div className="content-stats">
                  <span>{wordCount} words</span>
                  <span>·</span>
                  <span>{readingTime} min read</span>
                </div>
              </div>
              <div className="content-toolbar">
                {[
                  ["B", "<strong>Bold</strong>"],
                  ["I", "<em>Italic</em>"],
                  ["H2", "<h2>Heading</h2>"],
                  ["H3", "<h3>Sub-heading</h3>"],
                  ["🔗", '<a href="">Link</a>'],
                  ["UL", "<ul><li>Item</li></ul>"],
                  ["\"", "<blockquote>Quote</blockquote>"],
                  ["</>", "<code>code</code>"],
                ].map(([label, snippet]) => (
                  <button
                    key={label}
                    className="toolbar-btn"
                    title={`Insert ${label}`}
                    onClick={() => setForm((p) => ({ ...p, content: p.content + "\n" + snippet }))}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                rows={22}
                placeholder="Write your blog content here… HTML tags are supported."
                className="be-content-area"
              />
            </div>
          </div>

          {/* Sidebar */}
          <aside className="be-sidebar">

            {/* Publish settings */}
            <div className="card be-sidebar-card">
              <h4>📋 Publish Settings</h4>
              <div className="form-group">
                <label>Status</label>
                <select name="status" value={form.status} onChange={handleChange}>
                  <option value="draft">📝 Draft</option>
                  <option value="published">✅ Published</option>
                  <option value="scheduled">🕐 Scheduled</option>
                  <option value="archived">📦 Archived</option>
                </select>
              </div>
              {form.status === "scheduled" && (
                <div className="form-group">
                  <label>Publish Date &amp; Time</label>
                  <input name="scheduled_at" type="datetime-local" value={form.scheduled_at} onChange={handleChange} />
                </div>
              )}
              <div className="form-group">
                <label>Category</label>
                <select name="category_id" value={form.category_id} onChange={handleChange}>
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Tags <span className="form-hint">comma-separated</span></label>
                <input name="tags" value={form.tags} onChange={handleChange} placeholder="SEO, Marketing, AI" />
              </div>
              <div className="be-publish-actions">
                <button className="btn btn-outline be-btn-full" onClick={() => handleSave(false)} disabled={saving}>
                  {saving ? "Saving…" : "Save Draft"}
                </button>
                <button className="btn btn-primary be-btn-full" onClick={() => handleSave(true)} disabled={saving}>
                  {saving ? "Publishing…" : "🚀 Publish Now"}
                </button>
              </div>
            </div>

            {/* SEO panel */}
            <div className="card be-sidebar-card">
              <h4>🔍 SEO Settings</h4>
              <div className="form-group">
                <label>Target Keyword</label>
                <input name="target_keyword" value={form.target_keyword} onChange={handleChange} placeholder="Primary keyword" />
              </div>
              <div className="form-group">
                <label>
                  Meta Title
                  <span className="char-count-inline" style={{ color: form.meta_title.length > 60 ? "#FF3CAC" : undefined }}>
                    {form.meta_title.length}/60
                  </span>
                </label>
                <input name="meta_title" value={form.meta_title} onChange={handleChange} placeholder="SEO title (max 60 chars)" />
              </div>
              <div className="form-group">
                <label>
                  Meta Description
                  <span className="char-count-inline" style={{ color: form.meta_description.length > 160 ? "#FF3CAC" : undefined }}>
                    {form.meta_description.length}/160
                  </span>
                </label>
                <textarea name="meta_description" value={form.meta_description} onChange={handleChange} rows={3} placeholder="SEO description (max 160 chars)" />
              </div>
              <SeoPreview title={form.meta_title || form.title} description={form.meta_description || form.excerpt} slug={form.slug} />
            </div>

            {/* Content stats */}
            <div className="card be-sidebar-card be-stats-card">
              <h4>📊 Content Stats</h4>
              <div className="be-stats-grid">
                <div className="be-stat">
                  <span className="be-stat__val">{wordCount}</span>
                  <span className="be-stat__label">Words</span>
                </div>
                <div className="be-stat">
                  <span className="be-stat__val">{readingTime}m</span>
                  <span className="be-stat__label">Read Time</span>
                </div>
                <div className="be-stat">
                  <span className="be-stat__val">{form.content.length}</span>
                  <span className="be-stat__label">Characters</span>
                </div>
                <div className="be-stat">
                  <span className="be-stat__val" style={{ color: wordCount >= 800 ? "#0AFF9D" : "#FF3CAC" }}>
                    {wordCount >= 800 ? "✓" : `${800 - wordCount}`}
                  </span>
                  <span className="be-stat__label">{wordCount >= 800 ? "SEO Ready" : "More for SEO"}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      <style>{`
        /* ── Layout ── */
        .blog-editor { display:flex; flex-direction:column; gap:1.5rem; }
        .be-header {
          display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap;
          padding-bottom: 1.25rem; border-bottom: 1px solid var(--color-border);
        }
        .be-header-left { display:flex; align-items:center; gap:0.875rem; }
        .be-page-title { font-size:1.4rem; font-weight:800; margin:0; }
        .save-pill { font-size:0.75rem; font-weight:700; padding:0.2rem 0.6rem; border-radius:100px; }
        .save-pill--ok { background:rgba(10,255,157,0.15); color:#0AFF9D; }
        .save-pill--err { background:rgba(255,60,172,0.15); color:#FF3CAC; }
        .be-header-actions { display:flex; align-items:center; gap:0.625rem; flex-wrap:wrap; }
        .be-tab-toggle {
          display:flex; background:var(--color-bg-card); border:1px solid var(--color-border);
          border-radius:var(--radius-md); overflow:hidden; padding:2px; gap:2px;
        }
        .be-tab { padding:0.35rem 0.875rem; font-size:0.8rem; font-weight:600; border:none; background:transparent; color:var(--color-text-muted); cursor:pointer; border-radius:var(--radius-sm); transition:all 0.15s; }
        .be-tab--active { background:var(--color-bg); color:var(--color-text-primary); box-shadow:0 1px 3px rgba(0,0,0,0.2); }

        /* ── Preview ── */
        .be-preview-wrap { padding:3rem; max-width:860px; margin:0 auto; }
        .be-preview-badge { display:inline-block; font-size:0.7rem; font-weight:700; color:var(--color-mint); background:rgba(10,255,157,0.1); border:1px solid rgba(10,255,157,0.25); border-radius:100px; padding:0.2rem 0.6rem; margin-bottom:1.5rem; }
        .be-preview-hero-img { border-radius:var(--radius-xl); overflow:hidden; margin-bottom:2rem; max-height:400px; }
        .be-preview-hero-img img { width:100%; height:100%; object-fit:cover; }
        .be-preview-title { font-size:clamp(1.5rem,3vw,2.5rem); font-weight:800; margin-bottom:1rem; }
        .be-preview-excerpt { color:var(--color-text-secondary); font-size:1.05rem; line-height:1.7; margin-bottom:0.75rem; }
        .be-preview-stats { display:flex; gap:0.5rem; font-size:0.8rem; color:var(--color-text-muted); margin-bottom:2rem; align-items:center; }
        .be-preview-content { margin-top:1.5rem; padding-top:1.5rem; border-top:1px solid var(--color-border); }
        .blog-post-content { line-height:1.9; color:var(--color-text-secondary); }
        .blog-post-content h2 { font-size:1.5rem; font-weight:700; color:var(--color-text-primary); margin:2.5rem 0 1rem; }
        .blog-post-content h3 { font-size:1.2rem; font-weight:700; color:var(--color-text-primary); margin:2rem 0 0.75rem; }
        .blog-post-content p { margin-bottom:1.5rem; }
        .blog-post-content ul, .blog-post-content ol { padding-left:1.5rem; margin-bottom:1.5rem; }
        .blog-post-content blockquote { border-left:3px solid var(--color-mint); padding:1rem 1.5rem; margin:2rem 0; background:rgba(10,255,157,0.05); border-radius:0 var(--radius-md) var(--radius-md) 0; }
        .blog-post-content code { background:var(--color-bg-card); padding:0.2em 0.4em; border-radius:4px; font-family:var(--font-mono); font-size:0.875em; }
        .blog-post-content pre { background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:1.5rem; overflow-x:auto; margin:1.5rem 0; }

        /* ── Write layout ── */
        .be-layout { display:grid; grid-template-columns:1fr 300px; gap:1.5rem; align-items:start; }
        .be-main { display:flex; flex-direction:column; gap:1.25rem; min-width:0; }

        /* ── Featured image ── */
        .fi-wrap { display:flex; flex-direction:column; gap:0.5rem; }
        .fi-dropzone {
          border:2px dashed var(--color-border); border-radius:var(--radius-xl);
          padding:2.5rem 2rem; text-align:center; cursor:pointer;
          transition:border-color 0.2s, background 0.2s; display:flex; flex-direction:column; align-items:center; gap:0.5rem;
        }
        .fi-dropzone:hover, .fi-dropzone--active { border-color:var(--color-mint); background:rgba(10,255,157,0.04); }
        .fi-dropzone--uploading { pointer-events:none; opacity:0.7; }
        .fi-upload-icon { font-size:2rem; }
        .fi-upload-text { font-size:0.875rem; color:var(--color-text-secondary); margin:0; }
        .fi-upload-text span { color:var(--color-mint); font-weight:600; }
        .fi-upload-hint { font-size:0.75rem; color:var(--color-text-muted); margin:0; }
        .fi-spinner { width:28px; height:28px; border:3px solid rgba(10,255,157,0.2); border-top-color:var(--color-mint); border-radius:50%; animation:spin 0.8s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }
        .fi-preview { position:relative; border-radius:var(--radius-xl); overflow:hidden; height:200px; }
        .fi-preview-img { width:100%; height:100%; object-fit:cover; }
        .fi-preview-overlay { position:absolute; inset:0; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; gap:0.75rem; opacity:0; transition:opacity 0.2s; }
        .fi-preview:hover .fi-preview-overlay { opacity:1; }
        .fi-change-btn, .fi-remove-btn { padding:0.4rem 0.875rem; border-radius:var(--radius-md); font-size:0.8rem; font-weight:600; cursor:pointer; border:none; transition:opacity 0.2s; }
        .fi-change-btn { background:var(--color-mint); color:#000; }
        .fi-remove-btn { background:rgba(255,60,172,0.8); color:#fff; }
        .fi-ai-btn {
          display:inline-flex; align-items:center; gap:0.375rem;
          padding:0.4rem 0.875rem; border-radius:var(--radius-md); font-size:0.8rem; font-weight:600;
          cursor:pointer; border:1px solid rgba(10,255,157,0.5); background:rgba(10,255,157,0.12);
          color:var(--color-mint); transition:all 0.2s; margin-top:0.625rem;
        }
        .fi-ai-btn:hover:not(:disabled) { background:rgba(10,255,157,0.22); border-color:var(--color-mint); }
        .fi-ai-btn:disabled { opacity:0.5; cursor:not-allowed; }
        .fi-ai-btn--overlay { margin-top:0; }
        .fi-spinner--sm { width:14px; height:14px; border-width:2px; display:inline-block; }
        .fi-gen-status { font-size:0.75rem; color:var(--color-text-secondary); margin:0; padding:0.375rem 0.5rem; background:var(--color-bg); border-radius:var(--radius-sm); border:1px solid var(--color-border); }
        .fi-url-row { display:flex; gap:0.5rem; }
        .fi-url-input { flex:1; padding:0.5rem 0.75rem; background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); color:var(--color-text-secondary); font-size:0.8rem; outline:none; }
        .fi-url-input:focus { border-color:var(--color-mint); }
        .fi-error { font-size:0.75rem; color:#FF3CAC; margin:0; }

        /* ── Content toolbar ── */
        .content-label-row { display:flex; justify-content:space-between; align-items:center; }
        .content-toolbar {
          display:flex; gap:0.375rem; flex-wrap:wrap; padding:0.5rem 0.625rem;
          background:var(--color-bg); border:1px solid var(--color-border);
          border-radius:var(--radius-md) var(--radius-md) 0 0; border-bottom:none;
        }
        .toolbar-btn {
          padding:0.3rem 0.6rem; background:var(--color-bg-card); border:1px solid var(--color-border);
          border-radius:var(--radius-sm); font-size:0.75rem; font-weight:700; color:var(--color-text-secondary);
          cursor:pointer; transition:all 0.15s; font-family:var(--font-mono);
        }
        .toolbar-btn:hover { border-color:var(--color-mint); color:var(--color-mint); }
        .be-content-area { border-top-left-radius:0 !important; border-top-right-radius:0 !important; }

        /* ── SEO Preview ── */
        .seo-preview { background:var(--color-bg); border:1px solid var(--color-border); border-radius:var(--radius-md); padding:0.875rem 1rem; margin-top:0.25rem; }
        .seo-preview__label { font-size:0.65rem; font-weight:700; text-transform:uppercase; letter-spacing:0.05em; color:var(--color-text-muted); margin-bottom:0.5rem; }
        .seo-preview__url { font-size:0.75rem; color:#4b9c3f; margin-bottom:0.2rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .seo-preview__title { font-size:0.9rem; color:#8ab4f8; font-weight:500; margin-bottom:0.3rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .seo-preview__desc { font-size:0.78rem; color:#9aa0a6; line-height:1.5; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }

        /* ── Form elements ── */
        .form-group { display:flex; flex-direction:column; gap:0.35rem; }
        .form-group label { font-size:0.75rem; font-weight:600; color:var(--color-text-secondary); display:flex; justify-content:space-between; align-items:center; }
        .req { color:#FF3CAC; }
        .form-hint { font-size:0.7rem; font-weight:400; color:var(--color-text-muted); }
        .form-group input, .form-group select, .form-group textarea {
          padding:0.6rem 0.875rem; background:var(--color-bg-card); border:1px solid var(--color-border);
          border-radius:var(--radius-md); color:var(--color-text-primary); font-size:0.875rem;
          font-family:var(--font-body); outline:none; transition:border-color 0.2s; width:100%; box-sizing:border-box;
        }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color:var(--color-mint); }
        .form-group textarea { resize:vertical; }
        .be-title-input { font-size:1.2rem !important; font-weight:700 !important; line-height:1.4 !important; }
        .be-content-area { font-family:var(--font-mono) !important; font-size:0.82rem !important; line-height:1.75 !important; min-height:420px; }
        .content-stats { font-size:0.7rem; color:var(--color-text-muted); display:flex; gap:0.375rem; align-items:center; }
        .slug-input-wrap { display:flex; align-items:center; background:var(--color-bg-card); border:1px solid var(--color-border); border-radius:var(--radius-md); overflow:hidden; }
        .slug-input-wrap:focus-within { border-color:var(--color-mint); }
        .slug-prefix { padding:0.6rem 0.75rem; background:var(--color-bg); color:var(--color-text-muted); font-size:0.8rem; font-family:var(--font-mono); border-right:1px solid var(--color-border); white-space:nowrap; }
        .slug-input-wrap input { border:none !important; border-radius:0 !important; flex:1; font-family:var(--font-mono); }
        .char-count-inline { font-size:0.7rem; font-weight:400; color:var(--color-text-muted); }

        /* ── AI generator ── */
        .ai-generator { padding:1.25rem; }
        .ai-gen-header { display:flex; align-items:center; gap:0.75rem; margin-bottom:0.875rem; }
        .ai-badge { font-size:0.78rem; font-weight:700; color:#0AFF9D; background:rgba(10,255,157,0.1); padding:0.25rem 0.75rem; border-radius:100px; }
        .ai-model-badge { font-size:0.7rem; color:var(--color-text-muted); background:var(--color-bg); padding:0.2rem 0.6rem; border-radius:100px; border:1px solid var(--color-border); }
        .ai-gen-inputs { display:flex; gap:0.625rem; flex-wrap:wrap; }
        .ai-input { flex:1; min-width:150px; padding:0.6rem 0.875rem; background:var(--color-bg); border:1px solid var(--color-border); border-radius:var(--radius-md); color:var(--color-text-primary); font-size:0.875rem; outline:none; box-sizing:border-box; }
        .ai-input--sm { max-width:200px; }
        .ai-input:focus { border-color:var(--color-mint); }
        .ai-status { margin-top:0.625rem; font-size:0.8rem; color:var(--color-text-secondary); padding:0.5rem 0.75rem; background:var(--color-bg); border-radius:var(--radius-sm); }

        /* ── Sidebar ── */
        .be-sidebar { display:flex; flex-direction:column; gap:1.25rem; position:sticky; top:80px; }
        .be-sidebar-card { padding:1.25rem; display:flex; flex-direction:column; gap:0.875rem; }
        .be-sidebar-card h4 { font-weight:700; font-size:0.9rem; margin:0; }
        .be-publish-actions { display:flex; flex-direction:column; gap:0.5rem; padding-top:0.5rem; border-top:1px solid var(--color-border); margin-top:0.25rem; }
        .be-btn-full { width:100%; justify-content:center; }

        /* Stats card */
        .be-stats-card { }
        .be-stats-grid { display:grid; grid-template-columns:1fr 1fr; gap:0.75rem; }
        .be-stat { background:var(--color-bg); border-radius:var(--radius-md); padding:0.75rem; text-align:center; }
        .be-stat__val { display:block; font-size:1.25rem; font-weight:800; font-family:var(--font-display); color:var(--color-mint); }
        .be-stat__label { font-size:0.65rem; color:var(--color-text-muted); text-transform:uppercase; letter-spacing:0.04em; }

        /* Misc */
        .dash-loading { display:flex; align-items:center; justify-content:center; min-height:50vh; }
        .spinner { width:36px; height:36px; border:3px solid rgba(10,255,157,0.2); border-top-color:var(--color-mint); border-radius:50%; animation:spin 0.8s linear infinite; }

        @media(max-width:1000px) {
          .be-layout { grid-template-columns:1fr; }
          .be-sidebar { position:static; }
          .ai-input--sm { max-width:100%; }
        }
        @media(max-width:600px) {
          .be-header { flex-direction:column; align-items:stretch; }
          .be-header-actions { flex-wrap:wrap; }
          .be-preview-wrap { padding:1.5rem; }
        }
      `}</style>
    </div>
  );
}

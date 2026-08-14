"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface Testimonial {
  id: number;
  name: string;
  position: string | null;
  company: string | null;
  company_logo: string | null;
  quote: string;
  rating: number | null;
  /** An invented quote. Rendered with a visible label on the public site. */
  is_illustrative: boolean;
  is_published: boolean;
  sort_order: number;
}

type Draft = Omit<Testimonial, "id">;

const EMPTY: Draft = {
  name: "", position: "", company: "", company_logo: "",
  quote: "", rating: 5,
  // Illustrative by default. Getting this backwards publishes an invented
  // quote as a real endorsement, so the unsafe value is never preselected.
  is_illustrative: true,
  is_published: false,
  sort_order: 0,
};

export default function TestimonialsPage() {
  const { token } = useAuth();
  const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const auth = useCallback(() => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  }), [token]);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const r = await fetch(`${BACKEND}/api/dashboard/testimonials`, { headers: auth() });
      if (!r.ok) throw new Error(`Failed to load (${r.status})`);
      const d = await r.json();
      setItems(d.data || []);
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load testimonials");
    } finally {
      setLoading(false);
    }
  }, [token, BACKEND, auth]);

  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!draft.name.trim() || !draft.quote.trim()) {
      setErr("Name and quote are required.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      const isNew = editing === "new";
      const r = await fetch(
        `${BACKEND}/api/dashboard/testimonials${isNew ? "" : `/${editing}`}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: auth(),
          // Empty strings would fail the url/max validators; send null instead.
          body: JSON.stringify({
            ...draft,
            position: draft.position || null,
            company: draft.company || null,
            company_logo: draft.company_logo || null,
            rating: draft.rating || null,
          }),
        },
      );
      if (!r.ok) {
        const body = await r.json().catch(() => ({}));
        throw new Error(body.message || `Save failed (${r.status})`);
      }
      setEditing(null);
      setDraft(EMPTY);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (t: Testimonial) => {
    if (!confirm(`Delete the testimonial from ${t.name}? This cannot be undone.`)) return;
    setBusy(true);
    try {
      const r = await fetch(`${BACKEND}/api/dashboard/testimonials/${t.id}`, {
        method: "DELETE", headers: auth(),
      });
      if (!r.ok) throw new Error(`Delete failed (${r.status})`);
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (t: Testimonial) => {
    setDraft({
      name: t.name,
      position: t.position ?? "",
      company: t.company ?? "",
      company_logo: t.company_logo ?? "",
      quote: t.quote,
      rating: t.rating,
      is_illustrative: t.is_illustrative,
      is_published: t.is_published,
      sort_order: t.sort_order,
    });
    setEditing(t.id);
    setErr("");
  };

  return (
    <div className="ts-page">
      <header className="ts-head">
        <div>
          <h1>Testimonials</h1>
          <p>
            Publish only quotes a client actually gave you. Anything invented must stay marked
            <strong> illustrative</strong> — it is labelled on the public site.
          </p>
        </div>
        <button className="ts-btn ts-btn--primary" onClick={() => { setDraft(EMPTY); setEditing("new"); setErr(""); }}>
          + Add testimonial
        </button>
      </header>

      {err && <div className="ts-err">{err}</div>}

      {editing !== null && (
        <div className="ts-form">
          <h2>{editing === "new" ? "New testimonial" : "Edit testimonial"}</h2>
          <div className="ts-grid">
            <label>Name*<input value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} placeholder="Priya Sharma" /></label>
            <label>Position<input value={draft.position ?? ""} onChange={e => setDraft({ ...draft, position: e.target.value })} placeholder="Founder" /></label>
            <label>Company<input value={draft.company ?? ""} onChange={e => setDraft({ ...draft, company: e.target.value })} placeholder="Acme Retail" /></label>
            <label>Company logo URL<input value={draft.company_logo ?? ""} onChange={e => setDraft({ ...draft, company_logo: e.target.value })} placeholder="https://…/logo.png" /></label>
            <label>Rating<select value={draft.rating ?? 5} onChange={e => setDraft({ ...draft, rating: Number(e.target.value) })}>
              {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{n} ★</option>)}
            </select></label>
            <label>Sort order<input type="number" value={draft.sort_order} onChange={e => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></label>
          </div>
          <label className="ts-full">Quote*<textarea rows={4} value={draft.quote} onChange={e => setDraft({ ...draft, quote: e.target.value })} placeholder="What the client actually said…" /></label>

          <div className="ts-flags">
            <label className={`ts-check${draft.is_illustrative ? " ts-check--warn" : ""}`}>
              <input type="checkbox" checked={draft.is_illustrative} onChange={e => setDraft({ ...draft, is_illustrative: e.target.checked })} />
              <span>Illustrative — <em>not</em> a real client quote (shown with a label)</span>
            </label>
            <label className="ts-check">
              <input type="checkbox" checked={draft.is_published} onChange={e => setDraft({ ...draft, is_published: e.target.checked })} />
              <span>Published (visible on the site)</span>
            </label>
          </div>

          {draft.is_published && draft.is_illustrative && (
            <p className="ts-warn">
              This will appear publicly with an “illustrative” label. If it is a real client quote,
              untick the illustrative box.
            </p>
          )}

          <div className="ts-actions">
            <button className="ts-btn ts-btn--primary" onClick={save} disabled={busy}>{busy ? "Saving…" : "Save"}</button>
            <button className="ts-btn" onClick={() => { setEditing(null); setErr(""); }} disabled={busy}>Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="ts-muted">Loading…</p>
      ) : items.length === 0 ? (
        <div className="ts-empty">
          <p><strong>No testimonials yet.</strong></p>
          <p>The best source is the Google Business Profile review push — real clients, verifiable, and they double as proof on Google.</p>
        </div>
      ) : (
        <div className="ts-list">
          {items.map(t => (
            <article key={t.id} className="ts-card">
              <div className="ts-card-top">
                <div>
                  <strong>{t.name}</strong>
                  {(t.position || t.company) && (
                    <span className="ts-muted"> — {[t.position, t.company].filter(Boolean).join(", ")}</span>
                  )}
                </div>
                <div className="ts-badges">
                  {t.is_illustrative && <span className="ts-badge ts-badge--warn">illustrative</span>}
                  <span className={`ts-badge${t.is_published ? " ts-badge--ok" : ""}`}>{t.is_published ? "published" : "draft"}</span>
                </div>
              </div>
              <p className="ts-quote">“{t.quote}”</p>
              <div className="ts-actions">
                <button className="ts-btn" onClick={() => startEdit(t)}>Edit</button>
                <button className="ts-btn ts-btn--danger" onClick={() => remove(t)} disabled={busy}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}

      <style>{`
        .ts-page { padding: 1.5rem; max-width: 900px; }
        .ts-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; margin-bottom: 1.25rem; }
        .ts-head h1 { margin: 0 0 .35rem; font-size: 1.5rem; }
        .ts-head p { margin: 0; color: #475569; font-size: .9rem; max-width: 52ch; }
        .ts-err { padding: .7rem .9rem; border-radius: 8px; background: #FEE2E2; color: #991B1B; margin-bottom: 1rem; font-size: .9rem; }
        .ts-form { padding: 1.1rem; border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF; margin-bottom: 1.25rem; }
        .ts-form h2 { margin: 0 0 .9rem; font-size: 1.05rem; }
        .ts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: .7rem; }
        .ts-form label, .ts-full { display: flex; flex-direction: column; gap: .3rem; font-size: .82rem; color: #334155; font-weight: 600; }
        .ts-full { margin-top: .7rem; }
        .ts-form input, .ts-form select, .ts-form textarea { padding: .5rem .6rem; border: 1px solid #CBD5E1; border-radius: 7px; font: inherit; font-weight: 400; color: #0F172A; }
        .ts-flags { display: flex; flex-direction: column; gap: .45rem; margin-top: .9rem; }
        .ts-check { flex-direction: row; align-items: center; gap: .5rem; font-weight: 400; font-size: .88rem; }
        .ts-check--warn span { color: #92400E; font-weight: 600; }
        .ts-warn { margin: .7rem 0 0; padding: .6rem .8rem; border-radius: 8px; background: #FEF3C7; border: 1px solid #FCD34D; color: #713F12; font-size: .85rem; }
        .ts-actions { display: flex; gap: .5rem; margin-top: .9rem; }
        .ts-btn { padding: .48rem .85rem; border-radius: 7px; border: 1px solid #CBD5E1; background: #FFFFFF; font: inherit; font-size: .87rem; cursor: pointer; }
        .ts-btn--primary { background: #2563EB; border-color: #2563EB; color: #FFFFFF; font-weight: 600; }
        .ts-btn--danger { color: #B91C1C; border-color: #FCA5A5; }
        .ts-btn:disabled { opacity: .6; cursor: default; }
        .ts-list { display: flex; flex-direction: column; gap: .8rem; }
        .ts-card { padding: 1rem; border: 1px solid #E2E8F0; border-radius: 12px; background: #FFFFFF; }
        .ts-card-top { display: flex; justify-content: space-between; gap: 1rem; align-items: flex-start; }
        .ts-badges { display: flex; gap: .35rem; flex-shrink: 0; }
        .ts-badge { padding: .12rem .5rem; border-radius: 999px; font-size: .72rem; font-weight: 600; background: #F1F5F9; color: #475569; border: 1px solid #E2E8F0; }
        .ts-badge--warn { background: #FEF3C7; color: #713F12; border-color: #FCD34D; }
        .ts-badge--ok { background: #DCFCE7; color: #166534; border-color: #86EFAC; }
        .ts-quote { margin: .6rem 0 0; color: #334155; font-size: .92rem; line-height: 1.55; }
        .ts-muted { color: #64748B; font-weight: 400; }
        .ts-empty { padding: 1.6rem; border: 1px dashed #CBD5E1; border-radius: 12px; text-align: center; color: #475569; }
        .ts-empty p { margin: .2rem 0; font-size: .92rem; }
      `}</style>
    </div>
  );
}

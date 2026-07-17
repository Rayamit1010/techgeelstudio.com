"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useClientAuth } from "@/contexts/ClientAuthContext";

interface Doc { id: number; title: string; category: string; file_name: string; file_size: number; created_at: string }

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
const CAT_COLOR: Record<string, string> = { report: "#0AFF9D", contract: "#7B2FFF", invoice: "#FFB800", other: "#8888AA" };

function fmtSize(b: number) { if (!b) return ""; const kb = b / 1024; return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`; }
function fmtDate(d: string) { const dt = new Date(d); return isNaN(dt.getTime()) ? "" : dt.toLocaleDateString(undefined, { dateStyle: "medium" }); }

export default function PortalDocuments() {
  const { token, loading: authLoading, isAuthenticated } = useClientAuth();
  const router = useRouter();
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace("/portal/login");
  }, [authLoading, isAuthenticated, router]);

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/client/documents`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setDocs(await res.json());
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { if (token) load(); }, [token, load]);

  const download = async (d: Doc) => {
    if (!token) return;
    setBusyId(d.id);
    try {
      const res = await fetch(`${BACKEND}/api/client/documents/${d.id}/download`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) return;
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = d.file_name;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h1 className="cp-h1">Documents</h1>
      <p className="cp-lead">Reports and files shared with you by TechGeekStudio.</p>

      {authLoading || loading ? <p className="cp-muted">Loading…</p>
        : !docs.length ? <p className="cp-muted">No documents have been shared with you yet.</p>
        : (
          <div className="dc-list">
            {docs.map((d) => (
              <div key={d.id} className="dc-card">
                <div className="dc-icon" style={{ color: CAT_COLOR[d.category] || "#8888AA", borderColor: (CAT_COLOR[d.category] || "#8888AA") + "44" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div className="dc-meta">
                  <span className="dc-title">{d.title}</span>
                  <span className="dc-sub"><span className="dc-cat" style={{ color: CAT_COLOR[d.category] || "#8888AA" }}>{d.category}</span> · {fmtDate(d.created_at)}{d.file_size ? ` · ${fmtSize(d.file_size)}` : ""}</span>
                </div>
                <button className="dc-dl" onClick={() => download(d)} disabled={busyId === d.id}>{busyId === d.id ? "…" : "Download"}</button>
              </div>
            ))}
          </div>
        )}

      <style>{`
        .cp-h1 { font-size: clamp(1.6rem, 4vw, 2.2rem); margin: 0 0 0.4rem; }
        .cp-lead { color: var(--color-text-secondary, #8888AA); margin: 0 0 2rem; }
        .cp-muted { color: var(--color-text-secondary, #8888AA); font-size: 0.9rem; }
        .dc-list { display: grid; gap: 0.75rem; }
        .dc-card { display: flex; align-items: center; gap: 1rem; background: var(--color-bg-card, rgba(255,255,255,0.03)); border: 1px solid var(--color-border, rgba(255,255,255,0.08)); border-radius: 12px; padding: 1rem 1.25rem; }
        .dc-icon { flex-shrink: 0; width: 42px; height: 42px; border-radius: 10px; border: 1px solid; display: flex; align-items: center; justify-content: center; }
        .dc-meta { flex: 1; display: flex; flex-direction: column; gap: 0.2rem; min-width: 0; }
        .dc-title { font-weight: 600; color: var(--color-text-primary, #F0F0FF); }
        .dc-sub { font-size: 0.78rem; color: var(--color-text-muted, #666); }
        .dc-cat { text-transform: capitalize; font-weight: 700; }
        .dc-dl { flex-shrink: 0; background: transparent; border: 1px solid var(--color-border, rgba(255,255,255,0.15)); color: var(--color-text-primary, #F0F0FF); border-radius: 8px; padding: 0.5rem 1rem; font-size: 0.82rem; font-weight: 600; cursor: pointer; }
        .dc-dl:hover:not(:disabled) { border-color: #0AFF9D; color: #0AFF9D; }
        .dc-dl:disabled { opacity: 0.5; cursor: default; }
      `}</style>
    </div>
  );
}

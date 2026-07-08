"use client";
import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";

interface Client {
  id: number;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  status: "active" | "suspended";
  last_login_at: string | null;
  created_at: string;
  invoice_count: number;
}

interface Doc { id: number; title: string; category: string; file_name: string; file_size: number; created_at: string }

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

function fmtDate(d: string | null) {
  if (!d) return "—";
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? "—" : dt.toLocaleDateString(undefined, { dateStyle: "medium" });
}

export default function ClientsPage() {
  const { token } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", phone: "", password: "" });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  // Per-client document manager
  const [docClient, setDocClient] = useState<Client | null>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [docLoading, setDocLoading] = useState(false);
  const [docForm, setDocForm] = useState({ title: "", category: "report" });
  const [docFile, setDocFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const flash = (msg: string, ok = true) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3500); };

  const loadDocs = useCallback(async (clientId: number) => {
    if (!token) return;
    setDocLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/clients/${clientId}/documents`, { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setDocs(await res.json());
    } finally {
      setDocLoading(false);
    }
  }, [token]);

  const openDocs = (c: Client) => { setDocClient(c); setDocs([]); loadDocs(c.id); };

  const uploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !docClient || !docFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("title", docForm.title);
      fd.append("category", docForm.category);
      fd.append("file", docFile);
      const res = await fetch(`${BACKEND}/api/dashboard/clients/${docClient.id}/documents`, {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd,
      });
      const data = await res.json();
      if (res.ok) { flash("Document uploaded."); setDocForm({ title: "", category: "report" }); setDocFile(null); loadDocs(docClient.id); }
      else { const err = data?.errors ? Object.values(data.errors).flat().join(" ") : data?.message; flash(err || "Upload failed.", false); }
    } finally {
      setUploading(false);
    }
  };

  const deleteDoc = async (docId: number) => {
    if (!token || !docClient || !confirm("Delete this document? The client will no longer see it.")) return;
    const res = await fetch(`${BACKEND}/api/dashboard/clients/${docClient.id}/documents/${docId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) { flash("Document deleted."); loadDocs(docClient.id); }
  };

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/clients`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      setClients(Array.isArray(data) ? data : []);
    } catch {
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/clients`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        const err = data?.errors ? Object.values(data.errors).flat().join(" ") : data?.message;
        flash(err || "Could not create client.", false);
        return;
      }
      flash(`Client created. Share the login (${form.email}) and password with them — they sign in at /portal/login.`);
      setForm({ name: "", email: "", company: "", phone: "", password: "" });
      setShowForm(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const patch = async (c: Client, body: Record<string, string>, label: string) => {
    if (!token) return;
    setBusyId(c.id);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/clients/${c.id}`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) { flash(label); load(); } else { flash("Action failed.", false); }
    } finally {
      setBusyId(null);
    }
  };

  const toggleStatus = (c: Client) =>
    patch(c, { status: c.status === "active" ? "suspended" : "active" }, `${c.name} ${c.status === "active" ? "suspended" : "reactivated"}.`);

  const resetPassword = (c: Client) => {
    const pw = prompt(`Set a new password for ${c.name} (min 8 chars). Share it with them securely.`);
    if (!pw) return;
    if (pw.length < 8) { flash("Password must be at least 8 characters.", false); return; }
    patch(c, { password: pw }, `Password updated for ${c.name}.`);
  };

  const remove = async (c: Client) => {
    if (!token || !confirm(`Delete ${c.name}'s portal account? This revokes their access immediately.`)) return;
    setBusyId(c.id);
    try {
      const res = await fetch(`${BACKEND}/api/dashboard/clients/${c.id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) { flash(`${c.name} deleted.`); load(); } else { flash("Delete failed.", false); }
    } finally {
      setBusyId(null);
    }
  };

  const active = clients.filter((c) => c.status === "active").length;

  return (
    <div className="cl-wrap">
      <div className="cl-head">
        <div>
          <h1>Client Portal Accounts</h1>
          <p>Provision logins for clients to view their invoices &amp; project status at <code>/portal/login</code>.</p>
        </div>
        <div className="cl-head-actions">
          <button className="cl-btn" onClick={load} disabled={loading}>{loading ? "Loading…" : "↻ Refresh"}</button>
          <button className="cl-btn cl-btn-primary" onClick={() => setShowForm((v) => !v)}>{showForm ? "Cancel" : "+ New client"}</button>
        </div>
      </div>

      {/* Stats */}
      <div className="cl-stats">
        <div className="cl-stat"><span className="cl-stat-v">{clients.length}</span><span className="cl-stat-l">Total</span></div>
        <div className="cl-stat"><span className="cl-stat-v" style={{ color: "#0AFF9D" }}>{active}</span><span className="cl-stat-l">Active</span></div>
        <div className="cl-stat"><span className="cl-stat-v" style={{ color: "#FF3CAC" }}>{clients.length - active}</span><span className="cl-stat-l">Suspended</span></div>
      </div>

      {/* Create form */}
      {showForm && (
        <form className="cl-form" onSubmit={create}>
          <div className="cl-form-grid">
            <input className="cl-input" placeholder="Full name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <input className="cl-input" type="email" placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            <input className="cl-input" placeholder="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
            <input className="cl-input" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="cl-input" type="text" placeholder="Temp password (min 8) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={8} />
          </div>
          <p className="cl-hint">Tip: the company (or name) must match the <code>client_name</code> on their invoices/tasks so their data links correctly.</p>
          <button type="submit" className="cl-btn cl-btn-primary" disabled={saving}>{saving ? "Creating…" : "Create client account"}</button>
        </form>
      )}

      {/* Table */}
      <div className="cl-table-wrap">
        {loading ? <div className="cl-empty">Loading clients…</div>
          : clients.length === 0 ? <div className="cl-empty">No client accounts yet. Click “+ New client” to create one.</div>
          : (
            <table className="cl-table">
              <thead><tr><th>Name</th><th>Email</th><th>Company</th><th>Invoices</th><th>Last login</th><th>Status</th><th></th></tr></thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td className="cl-name">{c.name}</td>
                    <td>{c.email}</td>
                    <td>{c.company || "—"}</td>
                    <td>{c.invoice_count}</td>
                    <td>{fmtDate(c.last_login_at)}</td>
                    <td><span className="cl-badge" style={c.status === "active" ? { color: "#0AFF9D", background: "rgba(10,255,157,0.12)" } : { color: "#FF3CAC", background: "rgba(255,60,172,0.12)" }}>{c.status}</span></td>
                    <td className="cl-actions">
                      <button className="cl-act" onClick={() => openDocs(c)}>Docs</button>
                      <button className="cl-act" disabled={busyId === c.id} onClick={() => toggleStatus(c)}>{c.status === "active" ? "Suspend" : "Activate"}</button>
                      <button className="cl-act" disabled={busyId === c.id} onClick={() => resetPassword(c)}>Reset PW</button>
                      <button className="cl-act cl-act-danger" disabled={busyId === c.id} onClick={() => remove(c)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>

      {/* Per-client documents modal */}
      {docClient && (
        <div className="cl-overlay" onClick={(e) => { if (e.target === e.currentTarget) setDocClient(null); }}>
          <div className="cl-modal">
            <div className="cl-modal-head">
              <h3>Documents — {docClient.name}</h3>
              <button className="cl-x" onClick={() => setDocClient(null)} aria-label="Close">×</button>
            </div>
            <p className="cl-hint">Files you upload here appear in this client&apos;s portal under Documents. Stored privately — only this client can download them.</p>
            <form className="cl-doc-form" onSubmit={uploadDoc}>
              <input className="cl-input" placeholder="Document title *" value={docForm.title} onChange={(e) => setDocForm({ ...docForm, title: e.target.value })} required />
              <select className="cl-input" value={docForm.category} onChange={(e) => setDocForm({ ...docForm, category: e.target.value })}>
                <option value="report">Report</option>
                <option value="contract">Contract</option>
                <option value="invoice">Invoice</option>
                <option value="other">Other</option>
              </select>
              <input className="cl-input" type="file" onChange={(e) => setDocFile(e.target.files?.[0] || null)} required />
              <button type="submit" className="cl-btn cl-btn-primary" disabled={uploading || !docFile}>{uploading ? "Uploading…" : "Upload"}</button>
            </form>
            <div className="cl-doc-list">
              {docLoading ? <p className="cl-hint">Loading…</p>
                : !docs.length ? <p className="cl-hint">No documents shared yet.</p>
                : docs.map((d) => (
                  <div key={d.id} className="cl-doc-row">
                    <span className="cl-doc-name">{d.title} <em>({d.category}) · {d.file_name}</em></span>
                    <button className="cl-act cl-act-danger" onClick={() => deleteDoc(d.id)}>Delete</button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="cl-toast" style={{ borderColor: toast.ok ? "#0AFF9D" : "#FF3CAC" }}>{toast.msg}</div>}

      <style>{`
        .cl-wrap { padding: 1.5rem; }
        .cl-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
        .cl-head h1 { font-size: 1.5rem; font-weight: 800; margin: 0; }
        .cl-head p { color: var(--color-text-secondary); font-size: 0.875rem; margin: 0.25rem 0 0; }
        .cl-head code, .cl-hint code { background: rgba(255,255,255,0.06); padding: 0.1rem 0.35rem; border-radius: 5px; font-size: 0.85em; }
        .cl-head-actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .cl-btn { background: rgba(255,255,255,0.05); border: 1px solid var(--color-border); color: var(--color-text-primary); border-radius: 8px; padding: 0.5rem 1rem; font-size: 0.85rem; cursor: pointer; }
        .cl-btn:hover:not(:disabled) { border-color: var(--color-mint, #0AFF9D); }
        .cl-btn-primary { background: linear-gradient(135deg, #7B2FFF, #0AFF9D); color: #fff; border: none; font-weight: 700; }
        .cl-btn:disabled { opacity: 0.6; cursor: default; }
        .cl-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
        .cl-stat { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1rem 1.25rem; display: flex; flex-direction: column; gap: 0.2rem; }
        .cl-stat-v { font-family: var(--font-display); font-size: 1.5rem; font-weight: 800; color: var(--color-text-primary); }
        .cl-stat-l { font-size: 0.72rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .cl-form { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 1.25rem; margin-bottom: 1.5rem; }
        .cl-form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 0.75rem; margin-bottom: 0.75rem; }
        .cl-input { background: rgba(255,255,255,0.05); border: 1px solid var(--color-border); border-radius: 8px; padding: 0.6rem 0.85rem; color: var(--color-text-primary); font-size: 0.9rem; outline: none; }
        .cl-input:focus { border-color: #7B2FFF; }
        .cl-hint { font-size: 0.78rem; color: var(--color-text-muted); margin: 0 0 0.85rem; }
        .cl-table-wrap { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; overflow-x: auto; }
        .cl-empty { padding: 3rem; text-align: center; color: var(--color-text-secondary); font-size: 0.9rem; }
        .cl-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
        .cl-table th { text-align: left; padding: 0.8rem 1rem; color: var(--color-text-muted); font-weight: 600; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--color-border); }
        .cl-table td { padding: 0.8rem 1rem; border-bottom: 1px solid var(--color-border); }
        .cl-table tr:last-child td { border-bottom: none; }
        .cl-name { font-weight: 600; color: var(--color-text-primary); }
        .cl-badge { font-size: 0.72rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 100px; text-transform: capitalize; }
        .cl-actions { display: flex; gap: 0.4rem; flex-wrap: wrap; }
        .cl-act { background: transparent; border: 1px solid var(--color-border); color: var(--color-text-secondary); border-radius: 7px; padding: 0.3rem 0.6rem; font-size: 0.75rem; cursor: pointer; white-space: nowrap; }
        .cl-act:hover:not(:disabled) { border-color: var(--color-mint, #0AFF9D); color: var(--color-text-primary); }
        .cl-act-danger:hover:not(:disabled) { border-color: #FF3CAC; color: #FF3CAC; }
        .cl-act:disabled { opacity: 0.5; cursor: default; }
        .cl-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: flex; align-items: flex-start; justify-content: center; padding: 5vh 1rem; z-index: 200; overflow-y: auto; }
        .cl-modal { width: 100%; max-width: 560px; background: var(--color-bg-dark, #0D0D1F); border: 1px solid var(--color-border); border-radius: 14px; padding: 1.5rem; }
        .cl-modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
        .cl-modal-head h3 { margin: 0; font-size: 1.1rem; }
        .cl-x { background: none; border: none; color: var(--color-text-secondary); font-size: 1.5rem; line-height: 1; cursor: pointer; }
        .cl-doc-form { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; margin: 1rem 0 1.25rem; }
        .cl-doc-form .cl-btn { grid-column: 1 / -1; }
        .cl-doc-list { display: grid; gap: 0.5rem; }
        .cl-doc-row { display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 8px; padding: 0.6rem 0.85rem; font-size: 0.85rem; }
        .cl-doc-name em { color: var(--color-text-muted); font-style: normal; font-size: 0.78rem; }
        .cl-toast { position: fixed; bottom: 1.5rem; right: 1.5rem; background: var(--color-bg-card); border: 1px solid; border-radius: 10px; padding: 0.85rem 1.25rem; font-size: 0.85rem; max-width: 360px; box-shadow: 0 12px 40px rgba(0,0,0,0.4); z-index: 300; }
      `}</style>
    </div>
  );
}

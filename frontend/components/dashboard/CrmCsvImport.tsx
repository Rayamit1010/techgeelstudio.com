"use client";

import { useState } from "react";

type Contact = { name: string; email: string; company?: string; phone?: string };
type Review = { rows: { row: number; status: "ready" | "invalid" | "duplicate"; contact?: Contact; message?: string }[]; expires: number; review_token: string };
type Saved = { id: number; contact: Contact; source: string; created_at: string };
type SavedPage = { data: Saved[]; current_page: number; last_page: number };

export default function CrmCsvImport({ backend, token }: { backend: string; token: string | null }) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [saved, setSaved] = useState<SavedPage | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const path = `${backend}/api/dashboard/leads/csv-import`;
  const ready = review?.rows.filter((row) => row.status === "ready").length ?? 0;

  function resetReview() {
    setReview(null);
    setConfirmed(false);
    setError("");
    setMessage("");
  }

  async function reviewFile(commit = false) {
    if (!file || !token || busy || source.trim().length < 3 || (commit && (!review || !confirmed || !ready))) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const body = new FormData();
      body.append("csv_file", file);
      body.append("source", source.trim());
      if (commit && review) {
        body.append("confirmed", "1");
        body.append("review_token", review.review_token);
        body.append("expires", String(review.expires));
      }
      const res = await fetch(`${path}/${commit ? "commit" : "preview"}`, {
        method: "POST", body, headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 409) resetReview();
        throw new Error(data.errors?.csv_file?.[0] || data.message || "CSV review failed.");
      }
      if (commit) {
        if (!Number.isInteger(data.saved) || !Number.isInteger(data.skipped)) throw new Error("Import result could not be confirmed. Check Imported contacts before retrying.");
        setReview(null);
        setConfirmed(false);
        setSaved(null);
        setMessage(`Saved ${data.saved} to Imported contacts. Skipped ${data.skipped}. No outreach was sent.`);
      } else {
        if (!Array.isArray(data.rows) || typeof data.review_token !== "string" || !Number.isInteger(data.expires)) throw new Error("Invalid preview response.");
        setReview(data);
        setConfirmed(false);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not complete the request.");
    } finally {
      setBusy(false);
    }
  }

  async function loadSaved(page = 1) {
    if (!token || busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${path}?page=${page}`, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, cache: "no-store",
      });
      if (!res.ok) throw new Error("Could not load Imported contacts.");
      const data = await res.json();
      if (!Array.isArray(data?.data) || !Number.isInteger(data.current_page) || !Number.isInteger(data.last_page)) throw new Error("Invalid contact list.");
      setSaved(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load Imported contacts.");
    } finally {
      setBusy(false);
    }
  }

  return <section aria-label="CSV contact intake" style={{ border: "1px solid var(--color-border)", borderRadius: "var(--radius-md)", padding: "1rem", margin: "0 0 1rem" }}>
    <button type="button" className="btn btn-outline" aria-expanded={open} aria-controls="crm-csv-import" onClick={() => setOpen(!open)}>{open ? "Hide CSV import" : "Import contacts from CSV"}</button>
    <div id="crm-csv-import" hidden={!open}>
      <h2 style={{ marginTop: "1rem", fontSize: "1.15rem" }}>Review contacts before saving</h2>
      <p className="page-subtitle">CSV needs name and email. Company and phone are optional. Use UTF-8 and up to 100 contacts. The imported list is separate from the lead pipeline and never triggers outreach.</p>
      <p className="page-subtitle">Example header: <code>name,email,company,phone</code></p>
      <div style={{ display: "grid", gap: ".65rem", maxWidth: "35rem", margin: "1rem 0" }}>
        <label htmlFor="crm-csv-file">CSV file</label>
        <input id="crm-csv-file" type="file" accept=".csv,text/csv" disabled={busy} onChange={(e) => { setFile(e.currentTarget.files?.[0] ?? null); resetReview(); }} />
        <label htmlFor="crm-csv-source">Where did these contacts come from?</label>
        <input id="crm-csv-source" value={source} maxLength={160} disabled={busy} onChange={(e) => { setSource(e.target.value); resetReview(); }} placeholder="For example: our own CRM export" />
      </div>
      <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
        <button type="button" className="btn btn-outline" disabled={!file || !token || busy || source.trim().length < 3} onClick={() => void reviewFile()}>Preview CSV</button>
        <button type="button" className="btn btn-outline" disabled={!token || busy} onClick={() => void loadSaved()}>View imported contacts</button>
      </div>
      {busy && <p role="status">Working…</p>}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {review && <>
        <p role="status">{ready} ready to save · {review.rows.length - ready} skipped</p>
        <div style={{ overflowX: "auto", margin: ".75rem 0" }} tabIndex={0} role="region" aria-label="CSV row preview">
          <table style={{ width: "100%", textAlign: "left", fontSize: ".9rem" }}><thead><tr><th>Row</th><th>Name</th><th>Email</th><th>Company</th><th>Phone</th><th>Result</th></tr></thead>
            <tbody>{review.rows.map((row) => <tr key={row.row}><td>{row.row}</td><td>{row.contact?.name || "—"}</td><td>{row.contact?.email || "—"}</td><td>{row.contact?.company || "—"}</td><td>{row.contact?.phone || "—"}</td><td>{row.message || "Ready"}</td></tr>)}</tbody>
          </table>
        </div>
        <label style={{ display: "flex", gap: ".5rem", alignItems: "baseline", margin: ".75rem 0" }}>
          <input type="checkbox" checked={confirmed} disabled={busy || !ready} onChange={(e) => setConfirmed(e.target.checked)} />
          I have permission to store these contacts.
        </label>
        <button type="button" className="btn btn-primary" disabled={busy || !confirmed || !ready} onClick={() => void reviewFile(true)}>Save {ready} to Imported contacts</button>
      </>}
      {saved && <div style={{ marginTop: "1rem" }}>
        <h3>Imported contacts</h3>
        {saved.data.length === 0 ? <p>No imported contacts yet.</p> : <ul>{saved.data.map((row) => <li key={row.id} style={{ overflowWrap: "anywhere" }}>
          {row.contact.name} · {row.contact.email}{row.contact.company ? ` · ${row.contact.company}` : ""}{row.contact.phone ? ` · ${row.contact.phone}` : ""} · {row.source}
        </li>)}</ul>}
        <button type="button" className="btn btn-outline" disabled={busy || saved.current_page <= 1} onClick={() => void loadSaved(saved.current_page - 1)}>Previous</button>{" "}
        <button type="button" className="btn btn-outline" disabled={busy || saved.current_page >= saved.last_page} onClick={() => void loadSaved(saved.current_page + 1)}>Next</button>
      </div>}
    </div>
  </section>;
}

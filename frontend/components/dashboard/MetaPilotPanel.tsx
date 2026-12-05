"use client";

import { useState } from "react";

type Row = {variant: "proof" | "audit" | "unassigned"; inquiries: number; qualified_or_later: number; won: number};
type Report = {from: string; to: string; variants: Row[]};
const labels = {proof: "A · Owner inquiries", audit: "B · Tenant inquiries", unassigned: "No variant tag"};

export default function MetaPilotPanel({ backend, token }: {backend: string; token?: string | null}) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function load(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!token) return;
    setError("");
    setReport(null);
    if (Boolean(from) !== Boolean(to) || (from && to && from > to)) {
      setError("Choose both dates in order, or leave both blank for the last 7 calendar days.");
      return;
    }
    setLoading(true);
    try {
      const params = from && to ? "?" + new URLSearchParams({from, to}) : "";
      const res = await fetch(`${backend}/api/dashboard/leads/meta-pilot${params}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (!res.ok) throw Error();
      const result = await res.json() as Report;
      if (!Array.isArray(result.variants)) throw Error();
      setReport(result);
    } catch {
      setError("Couldn’t load the pilot report. Check dates (up to 31 days), or retry.");
    } finally { setLoading(false); }
  }

  return (
    <details style={{margin: "1rem 0", padding: "1rem", border: "1px solid var(--color-border)", borderRadius: 12}}>
      <summary style={{cursor: "pointer", fontWeight: 650}}>Texas Meta A/B · CRM lead quality</summary>
      <p style={{marginBlock: ".65rem"}}>Enter both dates in UTC, or leave blank for the last 7 days. Counts are CRM records, not ad delivery.</p>
      <form onSubmit={load} style={{display: "flex", flexWrap: "wrap", alignItems: "end", gap: ".75rem"}}>
        <label>From <input aria-label="Report from date" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label>To <input aria-label="Report to date" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <button className="btn btn-outline" type="submit" disabled={!token || loading}>{loading ? "Loading…" : "Load pilot report"}</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {report && (
        <div className="lcrm-table-wrap" style={{marginTop: "1rem"}}>
          <table className="lcrm-table">
            <caption style={{padding: ".5rem"}}>{report.from} through {report.to} UTC</caption>
            <thead><tr><th scope="col">Variant</th><th scope="col">Inquiries</th><th scope="col">Qualified or later today</th><th scope="col">Won</th></tr></thead>
            <tbody>{report.variants.map(row => <tr key={row.variant}><th scope="row">{labels[row.variant]}</th><td>{row.inquiries}</td><td>{row.qualified_or_later}</td><td>{row.won}</td></tr>)}</tbody>
          </table>
          <p style={{padding: ".5rem 1rem"}}>Excludes operator tests. Zero CRM inquiries does not tell us whether an ad ran.</p>
        </div>
      )}
    </details>
  );
}

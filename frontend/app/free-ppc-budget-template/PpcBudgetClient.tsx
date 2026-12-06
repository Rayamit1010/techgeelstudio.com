"use client";

import { useState } from "react";
import { getAttribution } from "@/lib/attribution";
import Link from "next/link";
import { trackLeadFormSubmit } from "@/lib/analytics";
import TurnstileWidget from "@/components/common/TurnstileWidget";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

type Goal = "leads" | "sales";

// Recommended channel allocation by primary goal (sums to 100).
const SPLITS: Record<Goal, { name: string; pct: number; color: string }[]> = {
  leads: [
    { name: "Google Search", pct: 50, color: "#2563EB" },
    { name: "Meta (FB/IG)", pct: 25, color: "#4338CA" },
    { name: "Remarketing", pct: 15, color: "#7C3AED" },
    { name: "Performance Max", pct: 10, color: "#FFB800" },
  ],
  sales: [
    { name: "Performance Max / Shopping", pct: 40, color: "#2563EB" },
    { name: "Meta (FB/IG)", pct: 30, color: "#4338CA" },
    { name: "Google Search", pct: 20, color: "#FFB800" },
    { name: "Remarketing", pct: 10, color: "#7C3AED" },
  ],
};

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function PpcBudgetClient() {
  const [turnstileToken, setTurnstileToken] = useState("");
  const [budget, setBudget] = useState("60000");
  const [cpc, setCpc] = useState("25");
  const [convRate, setConvRate] = useState("3");
  const [goal, setGoal] = useState<Goal>("leads");
  const [form, setForm] = useState({ name: "", email: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  // Derived results — computed inline from inputs (no effects needed).
  const budgetN = Math.max(0, Number(budget) || 0);
  const cpcN = Math.max(0.01, Number(cpc) || 0.01);
  const crN = Math.max(0, Number(convRate) || 0);
  const clicks = budgetN / cpcN;
  const leads = clicks * (crN / 100);
  const cpl = leads > 0 ? budgetN / leads : 0;
  const split = SPLITS[goal];

  const downloadCsv = () => {
    const rows: string[][] = [
      ["TechGeekStudio — PPC Budget Plan"],
      [""],
      ["Monthly budget", inr(budgetN)],
      ["Average CPC", inr(cpcN)],
      ["Conversion rate", `${crN}%`],
      ["Primary goal", goal === "leads" ? "Lead generation" : "Online sales"],
      [""],
      ["Estimated clicks / month", Math.round(clicks).toLocaleString("en-IN")],
      ["Estimated conversions / month", Math.round(leads).toLocaleString("en-IN")],
      ["Estimated cost per conversion", inr(cpl)],
      [""],
      ["Channel", "Allocation %", "Monthly budget"],
      ...split.map((s) => [s.name, `${s.pct}%`, inr((budgetN * s.pct) / 100)]),
      [""],
      ["Note", "Estimates only — actual results depend on industry, offer, targeting and tracking quality."],
    ];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "TechGeekStudio-PPC-Budget-Plan.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      setError("Please enter your name and email.");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...getAttribution(),
          name: form.name,
          email: form.email,
          message: `PPC budget plan request — budget ${inr(budgetN)}/mo, goal: ${goal}, est. ${Math.round(leads)} conversions/mo at ${inr(cpl)} CPL`,
          source_type: "ppc_budget_template",
          service_interest: "PPC Budget Template",
          turnstile_token: turnstileToken,
        }),
      });

      // The CSV is delivered either way — it is already downloadable from the
      // calculator above, so swallowing the error bought nothing and cost the
      // lead. This previously did `.catch(() => {})` and then set success
      // unconditionally, so a 422 or a dropped request showed the visitor
      // "check your inbox" while the lead was discarded with no record —
      // invisible in every metric. The same fault cost leads through
      // ExitIntentPopup (641f2ef). It is also the only one of the three lead
      // magnets that sent no turnstile_token, so enabling Turnstile (still on
      // the activation runbook) would have made every submission a silent 422.
      if (!res.ok) {
        setTimeout(downloadCsv, 400);   // still honour the promise
        throw new Error(`Lead submission failed (${res.status})`);
      }

      setStatus("success");
      const receipt = await res.json().catch(() => null);
      trackLeadFormSubmit(receipt, "ppc_budget_template", "PPC");
      setTimeout(downloadCsv, 400);
    } catch {
      setStatus("error");
      setError("Your download has started, but we couldn't save your details — please try again or email hello@techgeekstudio.com so we can send the review.");
    }
  };

  return (
    <div className="pb-wrap">
      {/* Hero */}
      <section className="container pb-hero">
        <span className="section-label">Free Tool · No Cost</span>
        <h1>Free <span className="gradient-text-mint">PPC Budget Calculator</span></h1>
        <p className="pb-sub">
          Plan your Google &amp; Meta ad budget in seconds. Enter your numbers to see a recommended
          channel split, estimated clicks and leads, and your likely cost per conversion — then
          download the plan or get a free expert review.
        </p>
      </section>

      {/* Calculator */}
      <section className="container pb-calc">
        <div className="pb-inputs tgs-form">
          <h2>Your numbers</h2>
          <div className="pb-field">
            <label htmlFor="ppc-monthly-budget">Monthly ad budget (₹)</label>
            <input id="ppc-monthly-budget" type="number" min={0} value={budget} onChange={(e) => setBudget(e.target.value)} />
          </div>
          <div className="pb-field">
            <label htmlFor="ppc-average-cpc">Average cost-per-click (₹)</label>
            <input id="ppc-average-cpc" type="number" min={0} step="0.5" value={cpc} onChange={(e) => setCpc(e.target.value)} />
            <span className="pb-hint">Typical India range: ₹8–₹60 depending on industry.</span>
          </div>
          <div className="pb-field">
            <label htmlFor="ppc-conversion-rate">Landing-page conversion rate (%)</label>
            <input id="ppc-conversion-rate" type="number" min={0} step="0.1" value={convRate} onChange={(e) => setConvRate(e.target.value)} />
            <span className="pb-hint">2–4% is typical; great pages hit 5%+.</span>
          </div>
          <div className="pb-field">
            <span id="ppc-goal-label" className="tgs-form-label">Primary goal</span>
            <div className="pb-toggle" role="group" aria-labelledby="ppc-goal-label">
              <button type="button" className={goal === "leads" ? "active" : ""} onClick={() => setGoal("leads")}>Lead generation</button>
              <button type="button" className={goal === "sales" ? "active" : ""} onClick={() => setGoal("sales")}>Online sales</button>
            </div>
          </div>
        </div>

        <div className="pb-results">
          <h2>Your plan</h2>
          <div className="pb-metrics">
            <div className="pb-metric"><span className="pb-metric__v">{Math.round(clicks).toLocaleString("en-IN")}</span><span className="pb-metric__l">Clicks / month</span></div>
            <div className="pb-metric"><span className="pb-metric__v">{Math.round(leads).toLocaleString("en-IN")}</span><span className="pb-metric__l">{goal === "sales" ? "Sales" : "Leads"} / month</span></div>
            <div className="pb-metric"><span className="pb-metric__v">{inr(cpl)}</span><span className="pb-metric__l">Cost / {goal === "sales" ? "sale" : "lead"}</span></div>
          </div>

          <div className="pb-split">
            <div className="pb-split__head">Recommended channel split</div>
            {split.map((s) => (
              <div key={s.name} className="pb-split__row">
                <div className="pb-split__top">
                  <span>{s.name}</span>
                  <span className="pb-split__amt">{inr((budgetN * s.pct) / 100)}/mo · {s.pct}%</span>
                </div>
                <div className="pb-bar"><div className="pb-bar__fill" style={{ width: `${s.pct}%`, background: s.color }} /></div>
              </div>
            ))}
          </div>

          <button type="button" className="btn btn-ghost pb-csv" onClick={downloadCsv}>⬇ Download this plan (CSV)</button>
          <p className="pb-disc">Estimates only — real performance depends on your industry, offer, targeting, and tracking quality.</p>
        </div>
      </section>

      {/* Lead capture */}
      <section className="container pb-lead">
        <div className="pb-lead__card tgs-form-card">
          {status === "success" ? (
            <div className="pb-success" role="status">
              <div className="pb-success__icon">✅</div>
              <h3>Your plan is downloading!</h3>
              <p>We&apos;ll also send a copy plus a free, no-obligation review of your numbers from a PPC specialist.</p>
              <button onClick={downloadCsv} className="btn btn-primary" style={{ marginTop: "0.75rem" }}>⬇ Download again</button>
            </div>
          ) : (
            <>
              <h2>Want a specialist to pressure-test this plan?</h2>
              <p>Get this budget plan emailed to you plus a free 1:1 review — we&apos;ll spot wasted spend and quick wins before you launch.</p>
              <form onSubmit={handleSubmit} className="pb-form tgs-form tgs-form-actions">
                <div className="tgs-field"><label htmlFor="ppc-lead-name">Name *</label><input id="ppc-lead-name" autoComplete="name" type="text" placeholder="Your name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required /></div>
                <div className="tgs-field"><label htmlFor="ppc-lead-email">Email address *</label><input id="ppc-lead-email" autoComplete="email" type="email" placeholder="Your email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required /></div>
                <TurnstileWidget onToken={setTurnstileToken} />
                <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
                  {status === "loading" ? "Sending…" : "Email me the plan + free review →"}
                </button>
              </form>
              {error && <p className="pb-error" role="alert">{error}</p>}
              <p className="pb-note">🔒 No spam. We never share your data. Prefer to talk? <Link href="/contact">Contact us</Link>.</p>
            </>
          )}
        </div>
      </section>

      <style>{`
        .pb-wrap { padding: clamp(80px, 9vw, 90px) 0 clamp(44px, 6vw, 70px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .pb-hero { text-align: center; max-width: 680px; }
        .pb-hero h1 { font-size: clamp(2rem, 4vw, 3rem); margin: 0.75rem 0 1rem; }
        .pb-sub { color: var(--color-text-secondary); line-height: 1.7; font-size: 1.05rem; }
        .pb-calc { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr); gap: 2rem; margin-top: 3rem; align-items: start; }
        @media (max-width: 860px) { .pb-calc { grid-template-columns: minmax(0, 1fr); } }
        .pb-inputs, .pb-results { background: rgba(15, 23, 42, 0.03); border: 1px solid rgba(15, 23, 42, 0.08); border-radius: 18px; padding: clamp(1rem, 4vw, 1.75rem); min-width: 0; }
        .pb-inputs h2, .pb-results h2 { font-size: 1.15rem; margin: 0 0 1.25rem; }
        .pb-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 1.1rem; }
        .pb-field label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.04em; }
        .pb-field input { width: 100%; min-width: 0; background: rgba(15,23,42,0.03); border: 1px solid rgba(15, 23, 42, 0.1); border-radius: 10px; padding: 11px 14px; color: var(--color-text-primary); font-size: 1rem; outline: none; }
        .pb-field input:focus { border-color: #2563EB; }
        .pb-hint { font-size: 0.72rem; color: var(--color-text-muted); }
        .pb-toggle { display: flex; gap: 0.5rem; }
        .pb-toggle button { flex: 1; padding: 0.6rem; border-radius: 10px; border: 1px solid var(--color-border); background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 0.85rem; font-family: inherit; }
        .pb-toggle button.active { background: var(--color-mint); color: #000; border-color: var(--color-mint); font-weight: 700; }
        .pb-metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.75rem; margin-bottom: 1.5rem; }
        .pb-metric { overflow-wrap: anywhere; min-width: 0; background: rgba(37,99,235,0.05); border: 1px solid rgba(37,99,235,0.15); border-radius: 12px; padding: 1rem; text-align: center; }
        .pb-metric__v { display: block; font-family: var(--font-display); font-size: 1.5rem; font-weight: 800; color: #2563EB; }
        .pb-metric__l { font-size: 0.7rem; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.04em; }
        .pb-split__head { font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: var(--color-text-secondary); margin-bottom: 0.9rem; }
        .pb-split__row { margin-bottom: 0.9rem; }
        .pb-split__top { display: flex; justify-content: space-between; font-size: 0.85rem; margin-bottom: 5px; }
        .pb-split__amt { color: var(--color-text-secondary); font-size: 0.78rem; }
        .pb-bar { height: 8px; background: rgba(15, 23, 42, 0.06); border-radius: 5px; overflow: hidden; }
        .pb-bar__fill { height: 100%; border-radius: 5px; transition: width 0.3s; }
        @media (max-width: 480px) { .pb-metrics { grid-template-columns: minmax(0, 1fr); } .pb-lead__card { padding: 1rem !important; } }
        .pb-csv { width: 100%; margin-top: 0.5rem; }
        .pb-disc { font-size: 0.72rem; color: var(--color-text-muted); text-align: center; margin: 0.75rem 0 0; }
        .pb-lead { margin-top: 2.5rem; }
        .pb-lead__card { background: rgba(67,56,202,0.06); border: 1px solid rgba(67,56,202,0.2); border-radius: 20px; padding: 2.25rem; max-width: 680px; margin: 0 auto; text-align: center; }
        .pb-lead__card h2 { font-size: clamp(1.3rem, 2.5vw, 1.7rem); margin: 0 0 0.6rem; }
        .pb-lead__card p { color: var(--color-text-secondary); line-height: 1.6; }
        .pb-form { display: flex; gap: 0.6rem; flex-wrap: wrap; justify-content: center; margin-top: 1.25rem; }
        .pb-form input { flex: 1; min-width: min(100%, 200px); background: rgba(15, 23, 42, 0.05); border: 1px solid rgba(15, 23, 42, 0.12); border-radius: 10px; padding: 12px 14px; color: var(--color-text-primary); font-size: 0.92rem; outline: none; }
        .pb-form input:focus { border-color: #4338CA; }
        .pb-form button { white-space: nowrap; }
        .pb-error { color: #7C3AED; font-size: 0.85rem; margin-top: 0.5rem; }
        .pb-note { font-size: 0.75rem; color: var(--color-text-muted); margin-top: 0.9rem; }
        .pb-note a { color: #2563EB; }
        .pb-success__icon { font-size: 3rem; }
        .pb-success h3 { font-size: 1.4rem; margin: 0.75rem 0; color: #2563EB; }
      `}</style>
    </div>
  );
}

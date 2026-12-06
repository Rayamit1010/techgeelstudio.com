"use client";

import { useState } from "react";
import { LEAD_BUDGETS, LEAD_GOALS } from "@/lib/cta";

/**
 * Step 2 of a lead form: optional qualification details.
 *
 * Shown AFTER the lead is saved, so a visitor who skips it is still a lead.
 * Sends to /api/leads/{id}/details with the signed token step 1 returned.
 */
export default function LeadDetailsStep({
  leadId,
  token,
  onDone,
  idPrefix,
  variant = "light",
  receiptLabel = "Your request is in.",
}: {
  leadId: number;
  token: string;
  onDone: (sent: boolean) => void;
  idPrefix: string;
  variant?: "light" | "compact";
  receiptLabel?: string;
}) {
  const [form, setForm] = useState({ company: "", website: "", goal: "", budget_range: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!Object.values(form).some((v) => v.trim() !== "")) {
      onDone(false);
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const backend = process.env.NEXT_PUBLIC_BACKEND_URL || "";
      const res = await fetch(`${backend}/api/leads/${leadId}/details`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, details_token: token }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(result?.updated)) {
        throw new Error("Could not confirm those details were saved.");
      }
      if (result.updated.length === 0) {
        setStatus("idle");
        setError("Those details were already provided. Nothing was changed; you can skip this step.");
        return;
      }
      onDone(true);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Those details could not be saved.");
    }
  };

  const id = (name: string) => `${idPrefix}-${name}`;

  return (
    <form className={`lds lds--${variant} tgs-form`} onSubmit={submit} noValidate>
      <p className="lds-lead">
        <strong>{receiptLabel}</strong> You can add a few details to help us prepare, or skip this step.
      </p>

      <div className="lds-grid">
        <div className="lds-field">
          <label htmlFor={id("company")}>Business name</label>
          <input id={id("company")} value={form.company} onChange={set("company")} autoComplete="organization" placeholder="Your company" />
        </div>
        <div className="lds-field">
          <label htmlFor={id("website")}>Website</label>
          <input id={id("website")} value={form.website} onChange={set("website")} autoComplete="url" inputMode="url" placeholder="yourbusiness.com" />
        </div>
        <div className="lds-field">
          <label htmlFor={id("goal")}>What are you looking to achieve?</label>
          <select id={id("goal")} value={form.goal} onChange={set("goal")}>
            <option value="">Choose one</option>
            {LEAD_GOALS.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div className="lds-field">
          <label htmlFor={id("budget")}>Monthly marketing budget</label>
          <select id={id("budget")} value={form.budget_range} onChange={set("budget_range")}>
            <option value="">Prefer not to say</option>
            {LEAD_BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
          </select>
        </div>
        <div className="lds-field lds-field--wide">
          <label htmlFor={id("message")}>Anything we should know? </label>
          <textarea id={id("message")} rows={3} value={form.message} onChange={set("message")} placeholder="Current challenge, timeline, competitors…" />
        </div>
      </div>

      {error && <p className="lds-error" role="alert">{error}</p>}

      <div className="lds-actions">
        <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
          {status === "sending" ? "Saving…" : "Send details"}
        </button>
        <button type="button" className="lds-skip" onClick={() => onDone(false)}>
          Skip
        </button>
      </div>

      <style>{`
        .lds { display: flex; flex-direction: column; gap: 14px; text-align: left; }
        .lds-lead { margin: 0; font-size: 0.92rem; color: var(--color-text-secondary); line-height: 1.55; }
        .lds-lead strong { color: var(--color-text-primary); }
        .lds-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .lds--compact .lds-grid { grid-template-columns: 1fr; }
        @media (max-width: 560px) { .lds-grid { grid-template-columns: 1fr; } }
        .lds-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
        .lds-field--wide { grid-column: 1 / -1; }
        .lds-field label { font-size: 0.78rem; font-weight: 600; color: var(--color-text-primary); }
        .lds-field input, .lds-field select, .lds-field textarea {
          font: inherit; font-size: 0.9rem; padding: 10px 12px; border-radius: 8px;
          border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); width: 100%;
        }
        .lds-field input:focus-visible, .lds-field select:focus-visible, .lds-field textarea:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 1px; }
        .lds-error { margin: 0; color: #B91C1C; font-size: 0.85rem; }
        .lds-actions { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
        .lds-skip { background: none; border: 0; padding: 6px 2px; font: inherit; font-size: 0.88rem; color: var(--color-text-secondary); cursor: pointer; text-decoration: underline; }
        .lds-skip:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }
      `}</style>
    </form>
  );
}

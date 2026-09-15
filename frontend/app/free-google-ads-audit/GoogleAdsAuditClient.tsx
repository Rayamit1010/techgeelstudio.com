"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { getAttribution } from "@/lib/attribution";
import { trackAuditRequest } from "@/lib/analytics";
import TurnstileWidget from "@/components/common/TurnstileWidget";
import {
  ACCOUNT_MANAGERS,
  AD_SPEND_OPTIONS,
  AUDIT_SECTIONS,
  BAND_COPY,
  scoreAudit,
  type Answer,
} from "@/lib/google-ads-audit";

const ANSWERS: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "unsure", label: "Not sure" },
  { value: "no", label: "No" },
];

export default function GoogleAdsAuditClient() {
  const [answers, setAnswers] = useState<Record<string, Answer | undefined>>({});
  const result = useMemo(() => scoreAudit(answers), [answers]);
  const complete = result.answered === result.total;

  const [form, setForm] = useState({ name: "", email: "", phone: "", website: "", spend: "", manager: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.website || !form.spend) {
      setError("Please add your name, email, website and monthly ad spend.");
      return;
    }
    setStatus("loading");
    setError("");
    const fixes = result.fixes.map((f) => `- ${f.question} (${answers[f.id] === "no" ? "no" : "not sure"})`).join("\n");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...getAttribution(),
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          website: form.website,
          goal: "Google Ads",
          source_type: "google_ads_audit",
          service_interest: "Google Ads / PPC",
          message: [
            "Google Ads audit request from the self-audit scorecard.",
            `Monthly ad spend: ${form.spend}. Account managed by: ${form.manager || "not given"}.`,
            `Scorecard: ${result.score}/100 (${result.answered} of ${result.total} checks answered).`,
            fixes ? `Checks answered no / not sure:\n${fixes}` : "No gaps flagged.",
          ].join("\n"),
          turnstile_token: turnstileToken,
        }),
      });
      if (!res.ok) throw new Error(`lead submit failed: ${res.status}`);
      setStatus("success");
      trackAuditRequest("google_ads_audit");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again, or WhatsApp us on +91 93542 23369.");
    }
  };

  const band = BAND_COPY[result.band];

  return (
    <main className="gaa">
      <section className="gaa-hero">
        <div className="container">
          <span className="section-label">Free Google Ads Audit</span>
          <h1>Free Google Ads Audit Scorecard</h1>
          <p className="gaa-sub">
            Answer 16 quick questions about your Google Ads account and see where money is most likely being wasted, with
            a clear fix for each gap. It takes about three minutes, needs no login, and your answers stay on this page
            unless you ask us to review your account.
          </p>
        </div>
      </section>

      <section className="gaa-body">
        <div className="container gaa-layout">
          <div className="gaa-checks">
            {AUDIT_SECTIONS.map((section) => (
              <div key={section.title} className="gaa-section">
                <h2>{section.title}</h2>
                {section.checks.map((check) => (
                  <fieldset key={check.id} className="gaa-check">
                    <legend>{check.question}</legend>
                    <p className="gaa-why">{check.why}</p>
                    <div className="gaa-options" role="radiogroup">
                      {ANSWERS.map((a) => {
                        const id = `${check.id}-${a.value}`;
                        return (
                          <label key={a.value} htmlFor={id} className={`gaa-option${answers[check.id] === a.value ? " is-on" : ""} gaa-option--${a.value}`}>
                            <input
                              id={id}
                              type="radio"
                              name={check.id}
                              value={a.value}
                              checked={answers[check.id] === a.value}
                              onChange={() => setAnswers((prev) => ({ ...prev, [check.id]: a.value }))}
                            />
                            {a.label}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                ))}
              </div>
            ))}
          </div>

          <aside className="gaa-result" aria-live="polite">
            <div className="gaa-card">
              <span className="gaa-progress">{result.answered} of {result.total} answered</span>
              <div className="gaa-meter" aria-hidden="true">
                <span style={{ width: `${(result.answered / result.total) * 100}%` }} />
              </div>
              {result.answered === 0 ? (
                <p className="gaa-hint">Your score appears here as you answer.</p>
              ) : (
                <>
                  <p className="gaa-score"><strong>{result.score}</strong><span>/100</span></p>
                  <p className={`gaa-band gaa-band--${result.band}`}>{band.title}</p>
                  <p className="gaa-band-text">{band.text}</p>
                  {!complete && <p className="gaa-hint">Answer all 16 for the full picture.</p>}
                </>
              )}
            </div>
          </aside>
        </div>
      </section>

      {result.answered > 0 && (
        <section className="gaa-fixes">
          <div className="container">
            <h2>{result.fixes.length ? `Your fix list (${result.fixes.length})` : "No gaps flagged"}</h2>
            {result.fixes.length ? (
              <ol className="gaa-fix-list">
                {result.fixes.map((f) => (
                  <li key={f.id}>
                    <p className="gaa-fix-q">
                      {f.question}
                      <span className={`gaa-tag gaa-tag--${answers[f.id]}`}>{answers[f.id] === "no" ? "No" : "Not sure"}</span>
                    </p>
                    <p className="gaa-fix-how"><strong>How to fix:</strong> {f.fix}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="gaa-band-text">Everything you answered is in place. Keep reviewing search terms and moving budget to what converts.</p>
            )}
          </div>
        </section>
      )}

      <section className="gaa-cta" id="expert-review">
        <div className="container gaa-cta-inner">
          <div className="gaa-cta-copy">
            <span className="section-label">Free expert review</span>
            <h2>Want us to check the account itself?</h2>
            <p>
              Send your details and we&apos;ll review your Google Ads account for tracking, targeting, search terms and
              landing pages, then send you the problems we find and what we&apos;d fix first. We reply within one business
              day to arrange read-only access. You never need to share your password.
            </p>
            <p className="gaa-small">
              Prefer to plan a budget first? Try the <Link href="/free-ppc-budget-template/">free PPC budget calculator</Link>.
            </p>
          </div>

          <div className="gaa-form-card">
            {status === "success" ? (
              <div className="gaa-success">
                <h3>Thanks, {form.name.split(" ")[0]}.</h3>
                <p>We&apos;ll email you within one business day to arrange read-only access to your account.</p>
                <p>Meanwhile, see how we run <Link href="/services/google-ads/">Google Ads management</Link>.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="gaa-form">
                <label htmlFor="gaa-name">Your name *</label>
                <input id="gaa-name" autoComplete="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
                <label htmlFor="gaa-email">Email *</label>
                <input id="gaa-email" type="email" autoComplete="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required />
                <label htmlFor="gaa-phone">Phone / WhatsApp</label>
                <input id="gaa-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
                <label htmlFor="gaa-website">Website *</label>
                <input id="gaa-website" inputMode="url" autoComplete="url" placeholder="yourbusiness.com" value={form.website} onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))} required />
                <label htmlFor="gaa-spend">Monthly Google Ads spend *</label>
                <select id="gaa-spend" value={form.spend} onChange={(e) => setForm((f) => ({ ...f, spend: e.target.value }))} required>
                  <option value="" disabled>Choose a range</option>
                  {AD_SPEND_OPTIONS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                <label htmlFor="gaa-manager">Who manages the account?</label>
                <select id="gaa-manager" value={form.manager} onChange={(e) => setForm((f) => ({ ...f, manager: e.target.value }))}>
                  <option value="">Choose one</option>
                  {ACCOUNT_MANAGERS.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                <TurnstileWidget onToken={setTurnstileToken} />
                {error && <p className="gaa-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
                  {status === "loading" ? "Sending…" : "Request my free Google Ads audit →"}
                </button>
                <p className="gaa-small">{result.answered > 0 ? `Your scorecard (${result.score}/100) is included so we can start where it matters.` : "Answering the scorecard first helps us start where it matters."}</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <style>{`
        .gaa-hero { padding: clamp(90px, 11vw, 120px) 0 clamp(28px, 4vw, 40px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .gaa-hero h1 { font-size: clamp(2rem, 4vw, 3rem); margin: 0.75rem 0 1rem; line-height: 1.15; text-wrap: balance; }
        .gaa-sub { max-width: 64ch; color: var(--color-text-secondary); line-height: 1.7; font-size: 1.05rem; margin: 0; }
        .gaa-body { padding: clamp(24px, 4vw, 40px) 0 clamp(40px, 6vw, 64px); }
        .gaa-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 2rem; align-items: start; }
        .gaa-section { margin-bottom: 2rem; }
        .gaa-section h2 { font-size: 1.15rem; margin: 0 0 0.75rem; }
        .gaa-check { border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-bg-card); padding: 1rem 1.1rem; margin: 0 0 0.75rem; }
        .gaa-check legend { font-weight: 600; color: var(--color-text-primary); line-height: 1.5; padding: 0; float: left; width: 100%; }
        .gaa-why { clear: both; margin: 0.35rem 0 0.75rem; color: var(--color-text-secondary); font-size: 0.9rem; line-height: 1.6; }
        .gaa-options { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .gaa-option { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.45rem 0.9rem; border-radius: 999px; border: 1px solid var(--color-border); cursor: pointer; font-size: 0.9rem; background: var(--color-bg-dark); }
        .gaa-option input { position: absolute; opacity: 0; pointer-events: none; }
        .gaa-option:has(input:focus-visible) { outline: 2px solid #2563EB; outline-offset: 2px; }
        .gaa-option--yes.is-on { background: #DCFCE7; border-color: #16A34A; color: #14532D; }
        .gaa-option--unsure.is-on { background: #FEF3C7; border-color: #D97706; color: #78350F; }
        .gaa-option--no.is-on { background: #FEE2E2; border-color: #DC2626; color: #7F1D1D; }
        .gaa-result { position: sticky; top: 96px; }
        .gaa-card { border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-card); padding: 1.25rem; }
        .gaa-progress { font-size: 0.85rem; color: var(--color-text-secondary); }
        .gaa-meter { height: 6px; border-radius: 99px; background: var(--color-border); margin: 0.5rem 0 1rem; overflow: hidden; }
        .gaa-meter span { display: block; height: 100%; background: #2563EB; transition: width .2s; }
        .gaa-score { margin: 0; font-variant-numeric: tabular-nums; }
        .gaa-score strong { font-size: 3rem; line-height: 1; }
        .gaa-score span { color: var(--color-text-secondary); margin-left: 0.2rem; }
        .gaa-band { font-weight: 700; margin: 0.5rem 0 0.25rem; }
        .gaa-band--attention { color: #B91C1C; }
        .gaa-band--gains { color: #B45309; }
        .gaa-band--solid { color: #15803D; }
        .gaa-band-text, .gaa-hint { color: var(--color-text-secondary); font-size: 0.9rem; line-height: 1.6; margin: 0.25rem 0 0; }
        .gaa-fixes { padding: clamp(32px, 5vw, 56px) 0; background: var(--color-bg-card); border-top: 1px solid var(--color-border); }
        .gaa-fixes h2 { font-size: clamp(1.4rem, 2.6vw, 1.9rem); margin: 0 0 1rem; }
        .gaa-fix-list { margin: 0; padding-left: 1.25rem; display: grid; gap: 1rem; max-width: 820px; }
        .gaa-fix-q { font-weight: 600; margin: 0 0 0.3rem; line-height: 1.5; }
        .gaa-fix-how { margin: 0; color: var(--color-text-secondary); line-height: 1.65; }
        .gaa-tag { display: inline-block; margin-left: 0.5rem; font-size: 0.72rem; font-weight: 700; padding: 1px 8px; border-radius: 99px; vertical-align: middle; }
        .gaa-tag--no { background: #FEE2E2; color: #7F1D1D; }
        .gaa-tag--unsure { background: #FEF3C7; color: #78350F; }
        .gaa-cta { padding: clamp(40px, 6vw, 72px) 0; }
        .gaa-cta-inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: 2.5rem; align-items: start; }
        .gaa-cta-copy h2 { font-size: clamp(1.5rem, 3vw, 2.2rem); margin: 0.5rem 0 1rem; }
        .gaa-cta-copy p { color: var(--color-text-secondary); line-height: 1.75; max-width: 60ch; }
        .gaa-small { font-size: 0.85rem; color: var(--color-text-secondary); }
        .gaa-form-card { border: 1px solid var(--color-border); border-radius: 18px; background: var(--color-bg-card); padding: 1.5rem; }
        .gaa-form { display: grid; gap: 0.4rem; }
        .gaa-form label { font-size: 0.85rem; font-weight: 600; margin-top: 0.4rem; }
        .gaa-form input, .gaa-form select { padding: 0.65rem 0.8rem; border-radius: 10px; border: 1px solid var(--color-border); font: inherit; background: #fff; color: var(--color-text-primary); }
        .gaa-form button { margin-top: 0.8rem; }
        .gaa-error { color: #B91C1C; font-size: 0.9rem; margin: 0.25rem 0 0; }
        .gaa-success h3 { margin-top: 0; }
        .gaa-success p { color: var(--color-text-secondary); line-height: 1.7; }
        @media (max-width: 900px) {
          .gaa-layout, .gaa-cta-inner { grid-template-columns: 1fr; }
          .gaa-result { position: static; order: -1; }
        }
      `}</style>
    </main>
  );
}

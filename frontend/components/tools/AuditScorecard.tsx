"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { getAttribution } from "@/lib/attribution";
import { trackAuditRequest } from "@/lib/analytics";
import TurnstileWidget from "@/components/common/TurnstileWidget";
import { scoreAudit, type Answer, type AuditSection, type Band } from "@/lib/audit-scorecard";

/**
 * Self-audit scorecard with an optional expert-review request.
 * Used by /free-google-ads-audit/ and /free-local-seo-audit/.
 * Answers stay in the browser unless the visitor submits the form.
 */
export interface ScorecardConfig {
  eyebrow: string;
  title: string;
  intro: string;
  sections: AuditSection[];
  bands: Record<Band, { title: string; text: string }>;
  lead: {
    sourceType: string;
    serviceInterest: string;
    goal: string;
    messageIntro: string;
    websiteRequired: boolean;
    selects: { id: string; label: string; required: boolean; options: readonly string[] }[];
    text?: { id: string; label: string; placeholder: string; required: boolean }[];
  };
  cta: { eyebrow: string; title: string; body: string; aside?: { prefix: string; href: string; label: string } };
  success: { body: string; linkPrefix: string; href: string; label: string };
  submitLabel: string;
  doneText: string;
}

const ANSWERS: { value: Answer; label: string }[] = [
  { value: "yes", label: "Yes" },
  { value: "unsure", label: "Not sure" },
  { value: "no", label: "No" },
];

export default function AuditScorecard({ config }: { config: ScorecardConfig }) {
  const [answers, setAnswers] = useState<Record<string, Answer | undefined>>({});
  const result = useMemo(() => scoreAudit(config.sections, answers), [config.sections, answers]);
  const complete = result.answered === result.total;

  const fields = [...config.lead.selects.map((s) => s.id), ...(config.lead.text ?? []).map((t) => t.id)];
  const [form, setForm] = useState<Record<string, string>>(() =>
    Object.fromEntries(["name", "email", "phone", "website", ...fields].map((k) => [k, ""])),
  );
  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const missing =
      !form.name || !form.email || (config.lead.websiteRequired && !form.website) ||
      config.lead.selects.some((s) => s.required && !form[s.id]) ||
      (config.lead.text ?? []).some((t) => t.required && !form[t.id]);
    if (missing) {
      setError("Please fill in the required fields marked *.");
      return;
    }
    setStatus("loading");
    setError("");
    const fixes = result.fixes.map((f) => `- ${f.question} (${answers[f.id] === "no" ? "no" : "not sure"})`).join("\n");
    const details = [
      ...config.lead.selects.map((s) => `${s.label}: ${form[s.id] || "not given"}.`),
      ...(config.lead.text ?? []).map((t) => `${t.label}: ${form[t.id] || "not given"}.`),
    ];
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...getAttribution(),
          name: form.name,
          email: form.email,
          phone: form.phone || undefined,
          website: form.website || undefined,
          goal: config.lead.goal,
          source_type: config.lead.sourceType,
          service_interest: config.lead.serviceInterest,
          message: [
            config.lead.messageIntro,
            ...details,
            `Scorecard: ${result.score}/100 (${result.answered} of ${result.total} checks answered).`,
            fixes ? `Checks answered no / not sure:\n${fixes}` : "No gaps flagged.",
          ].join("\n"),
          turnstile_token: turnstileToken,
        }),
      });
      if (!res.ok) throw new Error(`lead submit failed: ${res.status}`);
      const receipt = await res.json().catch(() => null);
      setStatus("success");
      trackAuditRequest(receipt, config.lead.sourceType);
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again, or WhatsApp us on +91 93542 23369.");
    }
  };

  const band = config.bands[result.band];

  return (
    <div className="asc">
      <section className="asc-hero">
        <div className="container">
          <span className="section-label">{config.eyebrow}</span>
          <h1>{config.title}</h1>
          <p className="asc-sub">{config.intro}</p>
        </div>
      </section>

      <section className="asc-body">
        <div className="container asc-layout">
          <div className="asc-checks">
            {config.sections.map((section) => (
              <div key={section.title} className="asc-section">
                <h2>{section.title}</h2>
                {section.checks.map((check) => (
                  <fieldset key={check.id} className="asc-check">
                    <legend>{check.question}</legend>
                    <p className="asc-why">{check.why}</p>
                    <div className="asc-options" role="radiogroup">
                      {ANSWERS.map((a) => {
                        const id = `${check.id}-${a.value}`;
                        return (
                          <label key={a.value} htmlFor={id} className={`asc-option${answers[check.id] === a.value ? " is-on" : ""} asc-option--${a.value}`}>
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

          <aside className="asc-result" aria-live="polite">
            <div className="asc-card">
              <span className="asc-progress">{result.answered} of {result.total} answered</span>
              <div className="asc-meter" aria-hidden="true">
                <span style={{ width: `${(result.answered / result.total) * 100}%` }} />
              </div>
              {result.answered === 0 ? (
                <p className="asc-hint">Your score appears here as you answer.</p>
              ) : (
                <>
                  <p className="asc-score"><strong>{result.score}</strong><span>/100</span></p>
                  <p className={`asc-band asc-band--${result.band}`}>{band.title}</p>
                  <p className="asc-band-text">{band.text}</p>
                  {!complete && <p className="asc-hint">Answer all {result.total} for the full picture.</p>}
                </>
              )}
            </div>
          </aside>
        </div>
      </section>

      {result.answered > 0 && (
        <section className="asc-fixes">
          <div className="container">
            <h2>{result.fixes.length ? `Your fix list (${result.fixes.length})` : "No gaps flagged"}</h2>
            {result.fixes.length ? (
              <ol className="asc-fix-list">
                {result.fixes.map((f) => (
                  <li key={f.id}>
                    <p className="asc-fix-q">
                      {f.question}
                      <span className={`asc-tag asc-tag--${answers[f.id]}`}>{answers[f.id] === "no" ? "No" : "Not sure"}</span>
                    </p>
                    <p className="asc-fix-how"><strong>How to fix:</strong> {f.fix}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="asc-band-text">{config.doneText}</p>
            )}
          </div>
        </section>
      )}

      <section className="asc-cta" id="expert-review">
        <div className="container asc-cta-inner">
          <div className="asc-cta-copy">
            <span className="section-label">{config.cta.eyebrow}</span>
            <h2>{config.cta.title}</h2>
            <p>{config.cta.body}</p>
            {config.cta.aside && (
              <p className="asc-small">
                {config.cta.aside.prefix} <Link href={config.cta.aside.href}>{config.cta.aside.label}</Link>.
              </p>
            )}
          </div>

          <div className="asc-form-card tgs-form-card">
            {status === "success" ? (
              <div className="asc-success">
                <h3>Thanks, {form.name.split(" ")[0]}.</h3>
                <p>{config.success.body}</p>
                <p>{config.success.linkPrefix} <Link href={config.success.href}>{config.success.label}</Link>.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="asc-form tgs-form">
                <label htmlFor="asc-name">Your name *</label>
                <input id="asc-name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
                <label htmlFor="asc-email">Email *</label>
                <input id="asc-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
                <label htmlFor="asc-phone">Phone / WhatsApp</label>
                <input id="asc-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                <label htmlFor="asc-website">Website{config.lead.websiteRequired ? " *" : ""}</label>
                <input id="asc-website" inputMode="url" autoComplete="url" placeholder="yourbusiness.com" value={form.website} onChange={(e) => set("website", e.target.value)} required={config.lead.websiteRequired} />
                {(config.lead.text ?? []).map((t) => (
                  <div key={t.id} className="asc-field">
                    <label htmlFor={`asc-${t.id}`}>{t.label}{t.required ? " *" : ""}</label>
                    <input id={`asc-${t.id}`} placeholder={t.placeholder} value={form[t.id]} onChange={(e) => set(t.id, e.target.value)} required={t.required} />
                  </div>
                ))}
                {config.lead.selects.map((s) => (
                  <div key={s.id} className="asc-field">
                    <label htmlFor={`asc-${s.id}`}>{s.label}{s.required ? " *" : ""}</label>
                    <select id={`asc-${s.id}`} value={form[s.id]} onChange={(e) => set(s.id, e.target.value)} required={s.required}>
                      <option value="" disabled={s.required}>{s.required ? "Choose one" : "Choose one (optional)"}</option>
                      {s.options.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
                <TurnstileWidget onToken={setTurnstileToken} />
                {error && <p className="asc-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
                  {status === "loading" ? "Sending…" : config.submitLabel}
                </button>
                <p className="asc-small">{result.answered > 0 ? `Your scorecard (${result.score}/100) is included so we can start where it matters.` : "Answering the scorecard first helps us start where it matters."}</p>
              </form>
            )}
          </div>
        </div>
      </section>

      <style>{`
        .asc-hero { padding: clamp(90px, 11vw, 120px) 0 clamp(28px, 4vw, 40px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); }
        .asc-hero h1 { font-size: clamp(2rem, 4vw, 3rem); margin: 0.75rem 0 1rem; line-height: 1.15; text-wrap: balance; }
        .asc-sub { max-width: 64ch; color: var(--color-text-secondary); line-height: 1.7; font-size: 1.05rem; margin: 0; }
        .asc-body { padding: clamp(24px, 4vw, 40px) 0 clamp(40px, 6vw, 64px); }
        .asc-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 2rem; align-items: start; }
        .asc-section { margin-bottom: 2rem; }
        .asc-section h2 { font-size: 1.15rem; margin: 0 0 0.75rem; }
        .asc-check { border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-bg-card); padding: 1rem 1.1rem; margin: 0 0 0.75rem; }
        .asc-check legend { font-weight: 600; color: var(--color-text-primary); line-height: 1.5; padding: 0; float: left; width: 100%; }
        .asc-why { clear: both; margin: 0.35rem 0 0.75rem; color: var(--color-text-secondary); font-size: 0.9rem; line-height: 1.6; }
        .asc-options { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .asc-option { position: relative; display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.45rem 0.9rem; border-radius: 999px; border: 1px solid var(--color-border); cursor: pointer; font-size: 0.9rem; background: var(--color-bg-dark); }
        .asc-option input { position: absolute; opacity: 0; pointer-events: none; }
        .asc-option:has(input:focus-visible) { outline: 2px solid #2563EB; outline-offset: 2px; }
        .asc-option--yes.is-on { background: #DCFCE7; border-color: #16A34A; color: #14532D; }
        .asc-option--unsure.is-on { background: #FEF3C7; border-color: #D97706; color: #78350F; }
        .asc-option--no.is-on { background: #FEE2E2; border-color: #DC2626; color: #7F1D1D; }
        .asc-result { position: sticky; top: 96px; }
        .asc-card { border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-bg-card); padding: 1.25rem; }
        .asc-progress { font-size: 0.85rem; color: var(--color-text-secondary); }
        .asc-meter { height: 6px; border-radius: 99px; background: var(--color-border); margin: 0.5rem 0 1rem; overflow: hidden; }
        .asc-meter span { display: block; height: 100%; background: #2563EB; transition: width .2s; }
        .asc-score { margin: 0; font-variant-numeric: tabular-nums; }
        .asc-score strong { font-size: 3rem; line-height: 1; }
        .asc-score span { color: var(--color-text-secondary); margin-left: 0.2rem; }
        .asc-band { font-weight: 700; margin: 0.5rem 0 0.25rem; }
        .asc-band--attention { color: #B91C1C; }
        .asc-band--gains { color: #B45309; }
        .asc-band--solid { color: #15803D; }
        .asc-band-text, .asc-hint { color: var(--color-text-secondary); font-size: 0.9rem; line-height: 1.6; margin: 0.25rem 0 0; }
        .asc-fixes { padding: clamp(32px, 5vw, 56px) 0; background: var(--color-bg-card); border-top: 1px solid var(--color-border); }
        .asc-fixes h2 { font-size: clamp(1.4rem, 2.6vw, 1.9rem); margin: 0 0 1rem; }
        .asc-fix-list { margin: 0; padding-left: 1.25rem; display: grid; gap: 1rem; max-width: 820px; }
        .asc-fix-q { font-weight: 600; margin: 0 0 0.3rem; line-height: 1.5; }
        .asc-fix-how { margin: 0; color: var(--color-text-secondary); line-height: 1.65; }
        .asc-tag { display: inline-block; margin-left: 0.5rem; font-size: 0.72rem; font-weight: 700; padding: 1px 8px; border-radius: 99px; vertical-align: middle; }
        .asc-tag--no { background: #FEE2E2; color: #7F1D1D; }
        .asc-tag--unsure { background: #FEF3C7; color: #78350F; }
        .asc-cta { padding: clamp(40px, 6vw, 72px) 0; }
        .asc-cta-inner { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 420px); gap: 2.5rem; align-items: start; }
        .asc-cta-copy h2 { font-size: clamp(1.5rem, 3vw, 2.2rem); margin: 0.5rem 0 1rem; }
        .asc-cta-copy p { color: var(--color-text-secondary); line-height: 1.75; max-width: 60ch; }
        .asc-small { font-size: 0.85rem; color: var(--color-text-secondary); }
        .asc-form-card { border: 1px solid var(--color-border); border-radius: 18px; background: var(--color-bg-card); padding: 1.5rem; }
        .asc-form, .asc-field { display: grid; gap: 0.4rem; }
        .asc-form label { font-size: 0.85rem; font-weight: 600; margin-top: 0.4rem; }
        .asc-form input, .asc-form select { padding: 0.65rem 0.8rem; border-radius: 10px; border: 1px solid var(--color-border); font: inherit; background: #fff; color: var(--color-text-primary); }
        .asc-form button { margin-top: 0.8rem; }
        .asc-error { color: #B91C1C; font-size: 0.9rem; margin: 0.25rem 0 0; }
        .asc-success h3 { margin-top: 0; }
        .asc-success p { color: var(--color-text-secondary); line-height: 1.7; }
        @media (max-width: 900px) {
          .asc-layout, .asc-cta-inner { grid-template-columns: 1fr; }
          .asc-result { position: static; order: -1; }
        }
      `}</style>
    </div>
  );
}

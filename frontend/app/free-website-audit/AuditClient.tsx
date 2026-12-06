"use client";
import { trackAuditRequest } from "@/lib/analytics";
import { hasAuditLeadReceipt } from "@/lib/audit-lead-receipt";
import { useEffect, useState } from "react";
import studyData from "@/lib/research/website-seo-basics-2026.json";
import { getAttribution } from "@/lib/attribution";
import TurnstileWidget from "@/components/common/TurnstileWidget";
import { useExperiment } from "@/components/common/Experiment";
import { trackExperimentClick } from "@/lib/analytics";

interface Check { category: string; label: string; status: "pass" | "warn" | "fail"; detail: string }
interface Report {
  url: string; score: number; grade: string;
  counts: { pass: number; warn: number; fail: number };
  checks: Check[]; title: string; summary: string;
}

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
const FREE_CHECKS = 3;

const STATUS_META: Record<Check["status"], { color: string; bg: string; icon: string }> = {
  pass: { color: "#2563EB", bg: "rgba(37,99,235,0.1)", icon: "✓" },
  warn: { color: "#FFB800", bg: "rgba(255,184,0,0.1)", icon: "!" },
  fail: { color: "#7C3AED", bg: "rgba(124,58,237,0.1)", icon: "✕" },
};

function gradeColor(score: number) {
  if (score >= 75) return "#2563EB";
  if (score >= 50) return "#FFB800";
  return "#7C3AED";
}

export default function AuditClient() {
  const [url, setUrl] = useState("");
  const [phase, setPhase] = useState<"idle" | "loading" | "done">("idle");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");

  const [unlocked, setUnlocked] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [captureFailed, setCaptureFailed] = useState(false);

  // Does hiding most of the report behind an email form win more leads than
  // showing everything and asking for the email afterwards? v1 shows the lot.
  const gate = useExperiment("audit_report_gate", ["control", "v1"]);
  const openReport = gate === "v1";

  const doAudit = async (target: string) => {
    if (!target.trim()) return;
    setPhase("loading"); setError(""); setReport(null); setUnlocked(false);
    try {
      const res = await fetch(`${BACKEND}/api/audit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.message || "Something went wrong. Please try another URL.");
        setPhase("idle");
        return;
      }
      setReport(data);
      setPhase("done");
    } catch {
      setError("We couldn't reach the audit service. Please try again in a moment.");
      setPhase("idle");
    }
  };

  const runAudit = (e: React.FormEvent) => { e.preventDefault(); void doAudit(url); };

  // The homepage hero captures the URL and sends the visitor here with ?url=,
  // so the audit starts on arrival instead of asking them to type it twice.
  useEffect(() => {
    const handed = new URLSearchParams(window.location.search).get("url");
    if (!handed) return;
    // The URL handoff is an intentional one-time hydration bridge from the homepage.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(handed);
    void doAudit(handed);
  }, []);

  const unlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@") || !name.trim() || !report) return;
    setSubmitting(true);
    trackExperimentClick("audit_report_gate", gate, "lead_submit");
    try {
      const res = await fetch(`${BACKEND}/api/leads`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...getAttribution(),
          name: name.trim(),
          email: email.trim(),
          source_type: "website_audit",
          message: `Requested full website audit for ${report.url} (score ${report.score}/100).`,
          turnstile_token: turnstileToken,
        }),
      });

      // Unlocking the report regardless is deliberate — the visitor earned it.
      // Silently DISCARDING the lead was not: this never checked res.ok, so a
      // 422 or a dropped request lost the lead with no record while the user
      // saw their report, invisible in every metric. Same fault as
      // ExitIntentPopup (641f2ef) and the PPC template. It also sent no
      // turnstile_token, so enabling Turnstile — still pending on the
      // activation runbook — would have made every capture here a silent 422.
      const receipt = res.ok ? await res.json().catch(() => null) : null;
      if (!hasAuditLeadReceipt(receipt)) throw new Error("Lead capture not confirmed");
      setCaptureFailed(false);
      trackAuditRequest(receipt, "website_audit");
    } catch {
      // Report still unlocks; we just know the lead did not land.
      setCaptureFailed(true);
    } finally {
      setUnlocked(true);
      setSubmitting(false);
    }
  };

  const visibleChecks = report ? (unlocked || openReport ? report.checks : report.checks.slice(0, FREE_CHECKS)) : [];
  const hiddenCount = report ? report.checks.length - FREE_CHECKS : 0;

  return (
    <div className="aud-wrap">
      <header className="aud-hero">
        <span className="aud-badge">⚡ Free · Instant · AI-Powered</span>
        <h1>Free <span className="aud-grad">AI Website Audit</span></h1>
        <p className="aud-sub">Enter a public webpage URL to get an automated SEO health score and a list of checks you can act on.</p>

        <form onSubmit={runAudit} className="aud-form tgs-form tgs-form-inline">
          <div className="tgs-field">
          <label htmlFor="instant-audit-url">Website URL</label>
          <input id="instant-audit-url" autoComplete="url"
            type="text"
            inputMode="url"
            placeholder="yourwebsite.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="aud-input"
          />
          </div>
          <button type="submit" className="aud-btn" disabled={phase === "loading"}>
            {phase === "loading" ? "Analyzing…" : "Audit my site →"}
          </button>
        </form>
        {error && <p className="aud-error" role="alert">{error}</p>}
        {phase === "loading" && <p className="aud-hint">Fetching your page and running checks…</p>}
      </header>

      {report && phase === "done" && (
        <section className="aud-report">
          {/* Score */}
          <div className="aud-scorecard">
            <div className="aud-score-ring" style={{ borderColor: gradeColor(report.score) }}>
              <div className="aud-score-num" style={{ color: gradeColor(report.score) }}>{report.score}</div>
              <div className="aud-score-grade">Grade {report.grade}</div>
            </div>
            <div className="aud-score-meta">
              <p className="aud-score-url">{report.url}</p>
              <div className="aud-counts">
                <span style={{ color: "#2563EB" }}>✓ {report.counts.pass} passed</span>
                <span style={{ color: "#FFB800" }}>! {report.counts.warn} to improve</span>
                <span style={{ color: "#7C3AED" }}>✕ {report.counts.fail} critical</span>
              </div>
              <p className="aud-summary">{report.summary}</p>
              <p className="aud-benchmark">
                For comparison, the median homepage in our{" "}
                <a href="/research/website-seo-basics-india-2026/">study of India&apos;s most-visited business websites</a>{" "}
                scored {studyData.score_median}.
              </p>
            </div>
          </div>

          {/* Checks */}
          <div className="aud-checks">
            {visibleChecks.map((c, i) => {
              const m = STATUS_META[c.status];
              return (
                <div key={i} className="aud-check" style={{ borderColor: `${m.color}33` }}>
                  <span className="aud-check-icon" style={{ color: m.color, background: m.bg }}>{m.icon}</span>
                  <div>
                    <div className="aud-check-label">{c.label} <span className="aud-check-cat">{c.category}</span></div>
                    <div className="aud-check-detail">{c.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Gate */}
          {!unlocked && (openReport || hiddenCount > 0) && (
            <div className="aud-gate tgs-form-card">
              <h3>{openReport ? "Want to discuss the results?" : "Unlock your full report"}</h3>
              <p>
                {openReport
                  ? `All ${report.checks.length} checks are shown above. Leave your details if you’d like us to follow up on the findings.`
                  : `See all ${report.checks.length} checks and exactly how to fix the ${hiddenCount} hidden items. You can also leave your details for follow-up.`}
              </p>
              <form onSubmit={unlock} className="aud-gate-form tgs-form tgs-form-actions">
                <div className="tgs-field"><label htmlFor="audit-gate-name">Name *</label><input id="audit-gate-name" autoComplete="name" type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required className="aud-input" /></div>
                <div className="tgs-field"><label htmlFor="audit-gate-email">Email address *</label><input id="audit-gate-email" autoComplete="email" type="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="aud-input" /></div>
                <TurnstileWidget onToken={setTurnstileToken} />
                <button type="submit" className="aud-btn" disabled={submitting}>{submitting ? "Sending…" : openReport ? "Request follow-up →" : "Unlock full report →"}</button>
              </form>
              <p className="aud-privacy">We use your details to follow up on this enquiry. <a href="/privacy-policy/">Privacy policy</a></p>
            </div>
          )}

          {unlocked && captureFailed && (
            <p className="aud-note" style={{ color: "#FF9800", fontSize: ".85rem", marginTop: ".5rem" }}>
              Your report is still available, but we couldn&apos;t save your details. If you&apos;d like to discuss the results, <a href="/contact/">contact us</a>.
            </p>
          )}

          {/* CTA after unlock */}
          {unlocked && (
            <div className="aud-cta">
              <h3>Want us to fix these for you?</h3>
              <p>We can review the findings with you and agree which fixes to prioritise.</p>
              <a href="/contact" className="aud-btn">Get a free strategy call →</a>
            </div>
          )}
        </section>
      )}

      <style>{`
        .aud-benchmark { font-size: 0.85rem; color: var(--color-text-secondary); margin: 0.5rem 0 0; }
        .aud-benchmark a { color: #2563EB; }
        .aud-wrap { max-width: 880px; margin: 0 auto; padding: 2rem 1.25rem 4rem; color: var(--color-text-primary); }
        .aud-hero { text-align: center; padding: 1.5rem 0 1rem; }
        .aud-badge { display: inline-block; background: rgba(37,99,235,0.1); color: #2563EB; border: 1px solid rgba(37,99,235,0.25); border-radius: 100px; padding: 0.3rem 0.9rem; font-size: 0.78rem; font-weight: 700; margin-bottom: 1rem; }
        .aud-hero h1 { font-size: clamp(2rem, 5vw, 3rem); margin: 0 0 0.75rem; }
        .aud-grad { background: linear-gradient(135deg, #4338CA, #2563EB); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
        .aud-sub { font-size: clamp(1rem, 2vw, 1.15rem); color: var(--color-text-secondary); max-width: 600px; margin: 0 auto 1.75rem; line-height: 1.6; }
        .aud-form { display: flex; gap: 0.6rem; max-width: 560px; margin: 0 auto; flex-wrap: wrap; }
        .aud-input { flex: 1; min-width: 200px; background: rgba(15, 23, 42, 0.05); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.15)); border-radius: 10px; padding: 0.85rem 1rem; color: var(--color-text-primary); font-size: 0.95rem; outline: none; }
        .aud-input:focus { border-color: #4338CA; }
        .aud-btn { background: linear-gradient(135deg, #4338CA, #2563EB); color: #fff; border: none; border-radius: 10px; padding: 0.85rem 1.5rem; font-weight: 700; font-size: 0.95rem; cursor: pointer; white-space: nowrap; text-decoration: none; display: inline-block; }
        .aud-btn:disabled { opacity: 0.6; cursor: default; }
        .aud-error { color: #7C3AED; font-size: 0.88rem; margin: 1rem auto 0; max-width: 560px; }
        .aud-hint { color: var(--color-text-muted); font-size: 0.85rem; margin-top: 1rem; }
        .aud-report { margin-top: 2.5rem; }
        .aud-scorecard { display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap; background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); border-radius: 16px; padding: 1.5rem; margin-bottom: 1.5rem; }
        .aud-score-ring { flex-shrink: 0; width: 110px; height: 110px; border-radius: 50%; border: 5px solid; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .aud-score-num { font-size: 2.4rem; font-weight: 800; line-height: 1; }
        .aud-score-grade { font-size: 0.72rem; color: var(--color-text-secondary); margin-top: 0.2rem; }
        .aud-score-meta { flex: 1; min-width: 240px; }
        .aud-score-url { font-weight: 700; word-break: break-all; margin: 0 0 0.5rem; }
        .aud-counts { display: flex; gap: 1rem; flex-wrap: wrap; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.75rem; }
        .aud-summary { font-size: 0.9rem; line-height: 1.6; color: var(--color-text-secondary); margin: 0; }
        .aud-checks { display: grid; gap: 0.6rem; }
        .aud-check { display: flex; gap: 0.85rem; align-items: flex-start; background: var(--color-bg-card, rgba(15, 23, 42, 0.03)); border: 1px solid; border-radius: 12px; padding: 0.9rem 1rem; }
        .aud-check-icon { flex-shrink: 0; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 0.85rem; }
        .aud-check-label { font-weight: 600; font-size: 0.92rem; }
        .aud-check-cat { font-size: 0.68rem; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.05em; margin-left: 0.4rem; }
        .aud-check-detail { font-size: 0.83rem; color: var(--color-text-secondary); line-height: 1.55; margin-top: 0.2rem; }
        .aud-gate, .aud-cta { text-align: center; margin-top: 1.5rem; background: linear-gradient(135deg, rgba(67,56,202,0.1), rgba(37,99,235,0.06)); border: 1px solid rgba(67,56,202,0.25); border-radius: 16px; padding: 1.75rem 1.5rem; }
        .aud-gate h3, .aud-cta h3 { font-size: 1.25rem; margin: 0 0 0.5rem; }
        .aud-gate p, .aud-cta p { font-size: 0.9rem; color: var(--color-text-secondary); margin: 0 0 1.25rem; }
        .aud-gate-form { display: flex; gap: 0.6rem; max-width: 520px; margin: 0 auto; flex-wrap: wrap; }
        .aud-privacy { font-size: 0.75rem; color: var(--color-text-muted); margin: 0.9rem 0 0; }
      `}</style>
    </div>
  );
}

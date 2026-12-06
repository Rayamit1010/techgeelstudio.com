"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { getAttribution } from "@/lib/attribution";
import { trackCalculatorUse, trackLeadFormSubmit } from "@/lib/analytics";
import TurnstileWidget from "@/components/common/TurnstileWidget";
import { HOSTINGER_REFERRAL_URL } from "@/components/common/HostingerPartner";
import { analyseScope, FEATURES, PLATFORMS, SITE_TYPES, type Platform, type Scope, type SiteType } from "@/lib/website-scope";

const TIMELINES = ["Within a month", "1–3 months", "3+ months", "Just exploring"] as const;
const BUDGETS = ["Under ₹25,000", "₹25,000 – ₹75,000", "₹75,000 – ₹2 lakh", "₹2 lakh+", "Not sure yet"] as const;
const SERVICE = "Website Design & Development";

export default function WebsiteCostClient() {
  const [scope, setScope] = useState<Scope>({
    type: "small",
    platform: "wordpress",
    templates: 4,
    pages: 8,
    copyPages: 0,
    products: 0,
    features: ["blog"],
    photos: false,
    seoSetup: true,
    migration: false,
    urgent: false,
  });
  const [touched, setTouched] = useState(false);
  const update = (patch: Partial<Scope>) => {
    setScope((s) => ({ ...s, ...patch }));
    if (!touched) {
      setTouched(true);
      trackCalculatorUse("website_cost");
    }
  };
  const toggleFeature = (id: string) =>
    update({ features: scope.features.includes(id) ? scope.features.filter((f) => f !== id) : [...scope.features, id] });

  const r = useMemo(() => analyseScope(scope), [scope]);
  const isLanding = scope.type === "landing";

  const [form, setForm] = useState({ name: "", email: "", phone: "", website: "", timeline: "", budget: "", notes: "" });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.timeline) {
      setError("Please fill in the required fields marked *.");
      return;
    }
    setStatus("loading");
    setError("");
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
          goal: "New website",
          source_type: "website_cost_calculator",
          service_interest: SERVICE,
          message: [
            "Website quote request from the website cost calculator.",
            ...r.summary,
            `Timeline: ${form.timeline}.`,
            `Budget in mind: ${form.budget || "not given"}.`,
            form.notes ? `Notes: ${form.notes}` : "",
          ].filter(Boolean).join("\n"),
          turnstile_token: turnstileToken,
        }),
      });
      if (!res.ok) throw new Error(`lead submit failed: ${res.status}`);
      const receipt = await res.json().catch(() => null);
      setStatus("success");
      trackLeadFormSubmit(receipt, "website_cost_calculator", SERVICE, form.budget || undefined, "quote_request");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again, or email hello@techgeekstudio.com.");
    }
  };

  return (
    <div>
      <section className="calc-hero">
        <div className="container">
          <span className="section-label">Free Tool</span>
          <h1>Website Cost <span className="gradient-text-mint">Calculator</span></h1>
          <p className="calc-sub">
            Describe the website you need and see what drives its cost, which of our published prices apply, and the
            one-time and yearly costs to budget for. Full websites are quoted per project, so you can send this exact
            scope for a quote.
          </p>
        </div>
      </section>

      <section className="calc-section">
        <div className="container calc-grid">
          <div className="calc-inputs">
            <fieldset className="wcc-group">
              <legend className="calc-field__label">What are you building?</legend>
              <div className="wcc-options">
                {SITE_TYPES.map((t) => (
                  <label key={t.id} htmlFor={`wcc-type-${t.id}`} className={`wcc-option${scope.type === t.id ? " is-on" : ""}`}>
                    <input id={`wcc-type-${t.id}`} type="radio" name="wcc-type" checked={scope.type === t.id}
                      onChange={() => update({ type: t.id as SiteType, ...(t.id === "store" && scope.products === 0 ? { products: 50 } : {}) })} />
                    <span><b>{t.label}</b><small>{t.hint}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="calc-field">
              <label className="calc-field__label" htmlFor="wcc-platform">Platform</label>
              <select id="wcc-platform" className="wcc-select" value={scope.platform} onChange={(e) => update({ platform: e.target.value as Platform })}>
                {PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </div>

            {!isLanding && (
              <>
                <NumberField id="wcc-templates" label="Unique page designs" hint="Pages that need their own layout" value={scope.templates} min={1} max={40}
                  onChange={(v) => update({ templates: v, pages: Math.max(v, scope.pages) })} />
                <NumberField id="wcc-pages" label="Total pages at launch" value={scope.pages} min={1} max={500}
                  onChange={(v) => update({ pages: v, templates: Math.min(v, scope.templates) })} />
              </>
            )}
            <NumberField id="wcc-copy" label="Pages you'd like us to write" hint="0 if you'll supply the text" value={scope.copyPages} min={0} max={isLanding ? 1 : 200}
              onChange={(v) => update({ copyPages: v })} />
            {scope.type === "store" && (
              <NumberField id="wcc-products" label="Products to upload" value={scope.products} min={0} max={20000}
                onChange={(v) => update({ products: v })} />
            )}

            {!isLanding && (
              <fieldset className="wcc-group">
                <legend className="calc-field__label">Features</legend>
                <div className="wcc-checks">
                  {FEATURES.map((f) => (
                    <label key={f.id} htmlFor={`wcc-f-${f.id}`}>
                      <input id={`wcc-f-${f.id}`} type="checkbox" checked={scope.features.includes(f.id)} onChange={() => toggleFeature(f.id)} />
                      {f.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset className="wcc-group">
              <legend className="calc-field__label">Also needed</legend>
              <div className="wcc-checks">
                <label htmlFor="wcc-photos"><input id="wcc-photos" type="checkbox" checked={scope.photos} onChange={(e) => update({ photos: e.target.checked })} />Photography or images</label>
                <label htmlFor="wcc-seo"><input id="wcc-seo" type="checkbox" checked={scope.seoSetup} onChange={(e) => update({ seoSetup: e.target.checked })} />SEO and conversion tracking setup</label>
                <label htmlFor="wcc-migration"><input id="wcc-migration" type="checkbox" checked={scope.migration} onChange={(e) => update({ migration: e.target.checked })} />It replaces an existing website</label>
                <label htmlFor="wcc-urgent"><input id="wcc-urgent" type="checkbox" checked={scope.urgent} onChange={(e) => update({ urgent: e.target.checked })} />Launch within a month</label>
              </div>
            </fieldset>
          </div>

          <aside className="calc-results wcc-results" aria-live="polite">
            <div className="calc-result calc-result--hero">
              <span className="calc-result__label">Scope complexity</span>
              <span className="calc-result__big">{r.complexity}</span>
              <span className="calc-result__note">
                {isLanding && r.published.length > 0 ? `Published price: ${r.published[0].price}` : "Quoted for this scope within one business day"}
              </span>
            </div>

            <div className="wcc-card">
              <h2>What drives the cost</h2>
              <ul className="wcc-drivers">
                {r.drivers.map((d) => (
                  <li key={d.label}>
                    <span className={`wcc-level wcc-level--${d.level.toLowerCase()}`}>{d.level}</span>
                    <span><b>{d.label}</b><small>{d.detail}</small></span>
                  </li>
                ))}
              </ul>
            </div>

            {r.published.length > 0 && (
              <div className="wcc-card">
                <h2>Our published prices that apply</h2>
                <ul className="wcc-prices">
                  {r.published.map((p) => <li key={p.label}><span>{p.label}</span><b>{p.price}</b></li>)}
                </ul>
                {!isLanding && <p className="wcc-note">The website build itself is quoted for your scope. See all prices on the <Link href="/pricing/">pricing page</Link>.</p>}
              </div>
            )}

            <div className="wcc-card wcc-two">
              <div>
                <h2>One-time costs</h2>
                <ul>{r.oneTime.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
              <div>
                <h2>Yearly and ongoing</h2>
                <ul>{r.recurring.map((x) => <li key={x}>{x}</li>)}</ul>
                {scope.platform !== "shopify" && (
                  <p className="wcc-note">
                    Need hosting? We&apos;re an official{" "}
                    <a href={HOSTINGER_REFERRAL_URL} target="_blank" rel="sponsored noopener noreferrer">Hostinger partner</a>.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        <div className="container wcc-quote" id="quote">
          <div className="wcc-quote__copy">
            <span className="section-label">Get a quote</span>
            <h2>Get a quote for this scope</h2>
            <p>
              We&apos;ll read your scope, ask anything that&apos;s unclear and send a quote within one business day. Your
              answers above are included automatically.
            </p>
            <p className="wcc-note">Prefer to talk it through? <a href="mailto:hello@techgeekstudio.com">Email us</a>.</p>
          </div>
          <div className="wcc-form-card tgs-form-card">
            {status === "success" ? (
              <div>
                <h3>Thanks, {form.name.split(" ")[0]}.</h3>
                <p>We have your scope and will reply within one business day. Meanwhile, see the <Link href="/portfolio/">websites we&apos;ve built</Link>.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="wcc-form tgs-form">
                <label htmlFor="wcc-name">Your name *</label>
                <input id="wcc-name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
                <label htmlFor="wcc-email">Email *</label>
                <input id="wcc-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} required />
                <label htmlFor="wcc-phone">Phone</label>
                <input id="wcc-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
                <label htmlFor="wcc-website">Current website, if any</label>
                <input id="wcc-website" inputMode="url" autoComplete="url" placeholder="yourbusiness.com" value={form.website} onChange={(e) => set("website", e.target.value)} />
                <label htmlFor="wcc-timeline">When do you need it? *</label>
                <select id="wcc-timeline" value={form.timeline} onChange={(e) => set("timeline", e.target.value)} required>
                  <option value="" disabled>Choose one</option>
                  {TIMELINES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <label htmlFor="wcc-budget">Budget in mind</label>
                <select id="wcc-budget" value={form.budget} onChange={(e) => set("budget", e.target.value)}>
                  <option value="">Choose one (optional)</option>
                  {BUDGETS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
                <label htmlFor="wcc-notes">Anything else we should know?</label>
                <textarea id="wcc-notes" rows={3} placeholder="Sites you like, integrations, deadlines…" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
                <TurnstileWidget onToken={setTurnstileToken} />
                {error && <p className="wcc-error" role="alert">{error}</p>}
                <button type="submit" className="btn btn-primary" disabled={status === "loading"}>
                  {status === "loading" ? "Sending…" : "Send my scope for a quote →"}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="container calc-explainer">
          <h2>Why this calculator doesn&apos;t show a single price</h2>
          <p>
            Two websites with the same number of pages can differ several times in cost, depending on how many unique
            designs they need, who writes the content, and features such as bookings, payments or logins. A number
            produced without those details would be a guess, so this tool shows what your scope contains and what each
            part involves, and we quote the real thing.
          </p>
          <p>
            Our one published website price is <b>₹15,000 one-time for a conversion-focused landing page</b>. For the
            full breakdown of website types, platforms and running costs, read{" "}
            <Link href="/blog/website-development-cost-in-india-2026-breakdown-by-website-type-BetW/">
              website development cost in India
            </Link>.
          </p>
        </div>
      </section>
      <style>{`
        .wcc-results { position: static; }
        .wcc-group { border: 0; padding: 0; margin: 0; display: grid; gap: 0.6rem; }
        .wcc-group legend { margin-bottom: 0.6rem; padding: 0; }
        .wcc-options { display: grid; gap: 0.5rem; }
        .wcc-option { display: flex; gap: 0.7rem; align-items: flex-start; padding: 0.7rem 0.85rem; border: 1px solid var(--color-border); border-radius: 12px; cursor: pointer; }
        .wcc-option.is-on { border-color: #2563EB; background: rgba(37,99,235,0.06); }
        .wcc-option input { margin-top: 0.25rem; accent-color: #2563EB; }
        .wcc-option b { display: block; font-size: 0.92rem; }
        .wcc-option small, .wcc-drivers small { display: block; color: var(--color-text-secondary); font-size: 0.8rem; line-height: 1.5; }
        .wcc-select, .wcc-form input, .wcc-form select, .wcc-form textarea { width: 100%; padding: 0.65rem 0.8rem; border-radius: 10px; border: 1px solid var(--color-border); font: inherit; font-size: 0.92rem; background: var(--color-bg-card); color: var(--color-text-primary); }
        .wcc-checks { display: grid; gap: 0.5rem; }
        .wcc-checks label { display: flex; gap: 0.6rem; align-items: center; font-size: 0.9rem; color: var(--color-text-primary); cursor: pointer; }
        .wcc-checks input { accent-color: #2563EB; width: 16px; height: 16px; flex-shrink: 0; }
        .wcc-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 14px; padding: 1.1rem 1.2rem; }
        .wcc-card h2 { font-size: 1rem; margin: 0 0 0.75rem; }
        .wcc-card ul { margin: 0; padding-left: 1.1rem; color: var(--color-text-secondary); font-size: 0.88rem; line-height: 1.7; }
        .wcc-drivers { list-style: none; padding: 0 !important; display: grid; gap: 0.7rem; }
        .wcc-drivers li { display: grid; grid-template-columns: 76px 1fr; gap: 0.6rem; align-items: start; }
        .wcc-drivers b { color: var(--color-text-primary); font-size: 0.88rem; }
        .wcc-level { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; text-align: center; padding: 0.2rem 0.3rem; border-radius: 999px; }
        .wcc-level--higher { background: #FDECEC; color: #B42318; }
        .wcc-level--moderate { background: #FFF4E0; color: #975A00; }
        .wcc-level--lower { background: #E7F6EE; color: #146C43; }
        .wcc-prices { list-style: none; padding: 0 !important; }
        .wcc-prices li { display: flex; justify-content: space-between; gap: 1rem; padding: 0.35rem 0; border-bottom: 1px solid var(--color-border); }
        .wcc-prices li:last-child { border-bottom: 0; }
        .wcc-prices b { color: var(--color-text-primary); white-space: nowrap; font-variant-numeric: tabular-nums; }
        .wcc-two { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
        @media (max-width: 480px) { .wcc-two { grid-template-columns: 1fr; } }
        .wcc-note { font-size: 0.82rem; color: var(--color-text-secondary); margin: 0.75rem 0 0; line-height: 1.6; }
        .wcc-note a { color: #2563EB; }
        .wcc-quote { display: grid; grid-template-columns: 1fr 1.1fr; gap: 2rem; align-items: start; margin-top: clamp(40px, 6vw, 64px); }
        @media (max-width: 880px) { .wcc-quote { grid-template-columns: 1fr; } }
        .wcc-quote__copy h2 { font-size: clamp(1.4rem, 2.6vw, 1.9rem); margin: 0.6rem 0 0.8rem; }
        .wcc-quote__copy p { color: var(--color-text-secondary); line-height: 1.7; }
        .wcc-form-card { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 18px; padding: 1.5rem; }
        .wcc-form { display: grid; gap: 0.4rem; }
        .wcc-form label { font-size: 0.85rem; font-weight: 600; margin-top: 0.4rem; }
        .wcc-form button { margin-top: 0.8rem; }
        .wcc-error { color: #B91C1C; font-size: 0.9rem; margin: 0.25rem 0 0; }
      `}</style>
    </div>
  );
}

function NumberField({ id, label, hint, value, min, max, onChange }: {
  id: string; label: string; hint?: string; value: number; min: number; max: number; onChange: (v: number) => void;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v || 0)));
  return (
    <div className="calc-field">
      <label className="calc-field__label" htmlFor={id}>
        {label}
        {hint && <span style={{ fontWeight: 400, color: "var(--color-text-secondary)" }}> · {hint}</span>}
      </label>
      <div className="calc-field__row">
        <input aria-label={`${label} slider`} type="range" min={min} max={max} step={1} value={value} onChange={(e) => onChange(clamp(parseFloat(e.target.value)))} />
        <div className="calc-field__num">
          <input id={id} type="number" min={min} max={max} step={1} value={value} onChange={(e) => onChange(clamp(parseFloat(e.target.value)))} />
        </div>
      </div>
    </div>
  );
}

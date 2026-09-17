"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { trackCalculatorUse } from "@/lib/analytics";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const num = (n: number) => Math.round(n).toLocaleString("en-IN");

export default function AdBudgetClient() {
  const tracked = useRef(false);
  const [budget, setBudget] = useState(100000);   // total monthly ad budget ₹
  const [googleShare, setGoogleShare] = useState(60); // % to Google
  const [gCpc, setGCpc] = useState(35);           // Google CPC ₹
  const [gCvr, setGCvr] = useState(5);            // Google landing conv %
  const [mCpc, setMCpc] = useState(12);           // Meta CPC ₹
  const [mCvr, setMCvr] = useState(2.5);          // Meta landing conv %

  const r = useMemo(() => {
    const gSpend = budget * (googleShare / 100);
    const mSpend = budget - gSpend;
    const gClicks = gCpc > 0 ? gSpend / gCpc : 0;
    const mClicks = mCpc > 0 ? mSpend / mCpc : 0;
    const gLeads = gClicks * (gCvr / 100);
    const mLeads = mClicks * (mCvr / 100);
    const gCpl = gLeads > 0 ? gSpend / gLeads : 0;
    const mCpl = mLeads > 0 ? mSpend / mLeads : 0;
    const totalLeads = gLeads + mLeads;
    const blendedCpl = totalLeads > 0 ? budget / totalLeads : 0;
    const cheaper = gCpl > 0 && mCpl > 0 ? (gCpl < mCpl ? "Google" : "Meta") : "—";
    return { gSpend, mSpend, gClicks, mClicks, gLeads, mLeads, gCpl, mCpl, totalLeads, blendedCpl, cheaper };
  }, [budget, googleShare, gCpc, gCvr, mCpc, mCvr]);

  const fields = [
    { label: "Total monthly ad budget (₹)", val: budget, set: setBudget, min: 10000, max: 2000000, step: 5000 },
    { label: "Share to Google Ads", val: googleShare, set: setGoogleShare, min: 0, max: 100, step: 5, unit: "%" },
    { label: "Google — avg cost per click (₹)", val: gCpc, set: setGCpc, min: 5, max: 500, step: 1 },
    { label: "Google — landing conversion rate", val: gCvr, set: setGCvr, min: 0.5, max: 25, step: 0.5, unit: "%" },
    { label: "Meta — avg cost per click (₹)", val: mCpc, set: setMCpc, min: 3, max: 300, step: 1 },
    { label: "Meta — landing conversion rate", val: mCvr, set: setMCvr, min: 0.5, max: 25, step: 0.5, unit: "%" },
  ];

  return (
    <main>
      <section className="calc-hero">
        <div className="container">
          <span className="section-label">Free Tool</span>
          <h1>Ad Budget <span className="gradient-text-mint">Split Calculator</span></h1>
          <p className="calc-sub">Split a monthly budget between Google Ads and Meta (Facebook/Instagram) and see the leads, cost per lead and blended CPL each way — so you fund the channel that actually pays back.</p>
        </div>
      </section>

      <section className="calc-section">
        <div className="container calc-grid">
          <div className="calc-inputs" onInput={() => { if (!tracked.current) { tracked.current = true; trackCalculatorUse("ad_budget"); } }}>
            {fields.map((f) => (
              <label key={f.label} className="calc-field">
                <span className="calc-field__label">{f.label}</span>
                <div className="calc-field__row">
                  <input type="range" min={f.min} max={f.max} step={f.step} value={f.val}
                    onChange={(e) => f.set(parseFloat(e.target.value))} />
                  <div className="calc-field__num">
                    <input type="number" min={f.min} max={f.max} step={f.step} value={f.val}
                      onChange={(e) => f.set(parseFloat(e.target.value) || 0)} />
                    {f.unit && <span className="calc-field__unit">{f.unit}</span>}
                  </div>
                </div>
              </label>
            ))}
          </div>

          <aside className="calc-results">
            <div className="calc-result calc-result--hero">
              <span className="calc-result__label">Total leads / month</span>
              <span className="calc-result__big pos">{num(r.totalLeads)}</span>
              <span className="calc-result__note">blended cost per lead {inr(r.blendedCpl)}</span>
            </div>

            <div className="abc-channels">
              <div className="abc-channel">
                <span className="abc-channel__name" style={{ color: "#2563EB" }}>Google Ads</span>
                <div className="abc-rows">
                  <div><span>Spend</span><b>{inr(r.gSpend)}</b></div>
                  <div><span>Clicks</span><b>{num(r.gClicks)}</b></div>
                  <div><span>Leads</span><b>{num(r.gLeads)}</b></div>
                  <div><span>Cost / lead</span><b>{inr(r.gCpl)}</b></div>
                </div>
              </div>
              <div className="abc-channel">
                <span className="abc-channel__name" style={{ color: "#7C3AED" }}>Meta Ads</span>
                <div className="abc-rows">
                  <div><span>Spend</span><b>{inr(r.mSpend)}</b></div>
                  <div><span>Clicks</span><b>{num(r.mClicks)}</b></div>
                  <div><span>Leads</span><b>{num(r.mLeads)}</b></div>
                  <div><span>Cost / lead</span><b>{inr(r.mCpl)}</b></div>
                </div>
              </div>
            </div>

            <div className="calc-cta">
              <p>At these numbers, <b>{r.cheaper}</b> gives you the lower cost per lead. Want us to build and manage both?</p>
              <Link href="/services/ppc" className="btn btn-primary">Explore PPC Management</Link>
            </div>
          </aside>
        </div>

        <div className="container calc-explainer">
          <h2>How to use the ad budget calculator</h2>
          <p>Start with your total monthly budget and a split — many lead-gen businesses begin around <span className="mono">60% Google / 40% Meta</span> because Google captures existing intent, while D2C and visual brands often flip it. Then enter realistic cost-per-click and landing-page conversion rates for each channel (your ad accounts report both; if you&apos;re planning, use conservative estimates).</p>
          <p>The calculator turns spend into clicks, clicks into leads, and shows the cost per lead for each channel plus a blended figure. The channel with the lower cost per lead deserves more budget — but don&apos;t starve the other entirely, since Meta builds the demand that Google later captures. Read our <Link href="/guides/google-ads-vs-meta-ads">Google Ads vs Meta Ads</Link> guide for the full strategy, and remember these are planning estimates, not guarantees — real performance depends on your offer, creative and targeting.</p>
        </div>
      </section>

      <style>{`
        .abc-channels { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-top: 0.9rem; }
        .abc-channel { background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 12px; padding: 0.9rem; }
        .abc-channel__name { font-size: 0.82rem; font-weight: 700; display: block; margin-bottom: 0.5rem; }
        .abc-rows { display: grid; gap: 0.35rem; }
        .abc-rows > div { display: flex; align-items: center; justify-content: space-between; font-size: 0.8rem; }
        .abc-rows span { color: var(--color-text-secondary); }
        .abc-rows b { color: var(--color-text-primary); font-weight: 700; }
        @media (max-width: 420px) { .abc-channels { grid-template-columns: 1fr; } }
      `}</style>
    </main>
  );
}

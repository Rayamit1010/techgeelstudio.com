"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { trackCalculatorUse } from "@/lib/analytics";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const num = (n: number) => Math.round(n).toLocaleString("en-IN");

export default function SeoRoiClient() {
  const tracked = useRef(false);
  const [searches, setSearches] = useState(5000);   // monthly searches for target keywords
  const [ctr, setCtr] = useState(18);               // % click-through at target position
  const [convRate, setConvRate] = useState(3);      // % of visitors who become leads
  const [closeRate, setCloseRate] = useState(20);   // % of leads that become customers
  const [dealValue, setDealValue] = useState(15000);// avg customer value ₹
  const [spend, setSpend] = useState(40000);        // monthly SEO investment ₹

  const r = useMemo(() => {
    const clicks = searches * (ctr / 100);
    const leads = clicks * (convRate / 100);
    const customers = leads * (closeRate / 100);
    const revenue = customers * dealValue;
    const profit = revenue - spend;
    const roi = spend > 0 ? (profit / spend) * 100 : 0;
    const cpl = leads > 0 ? spend / leads : 0;
    const cac = customers > 0 ? spend / customers : 0;
    return { clicks, leads, customers, revenue, profit, roi, cpl, cac };
  }, [searches, ctr, convRate, closeRate, dealValue, spend]);

  const fields = [
    { label: "Monthly searches (target keywords)", val: searches, set: setSearches, min: 100, max: 100000, step: 100 },
    { label: "Click-through rate at target rank", val: ctr, set: setCtr, min: 1, max: 40, step: 1, unit: "%" },
    { label: "Visitor → lead conversion rate", val: convRate, set: setConvRate, min: 0.5, max: 15, step: 0.5, unit: "%" },
    { label: "Lead → customer close rate", val: closeRate, set: setCloseRate, min: 1, max: 60, step: 1, unit: "%" },
    { label: "Average customer value (₹)", val: dealValue, set: setDealValue, min: 500, max: 500000, step: 500 },
    { label: "Monthly SEO investment (₹)", val: spend, set: setSpend, min: 5000, max: 500000, step: 1000 },
  ];

  return (
    <main>
      <section className="calc-hero">
        <div className="container">
          <span className="section-label">Free Tool</span>
          <h1>SEO ROI <span className="gradient-text-mint">Calculator</span></h1>
          <p className="calc-sub">Estimate the leads, customers, and revenue organic search can return on your SEO spend. Adjust the inputs to match your business — the numbers update instantly.</p>
        </div>
      </section>

      <section className="calc-section">
        <div className="container calc-grid">
          <div className="calc-inputs" onInput={() => { if (!tracked.current) { tracked.current = true; trackCalculatorUse("seo_roi"); } }}>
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
              <span className="calc-result__label">Estimated ROI</span>
              <span className={"calc-result__big " + (r.roi >= 0 ? "pos" : "neg")}>{r.roi >= 0 ? "+" : ""}{num(r.roi)}%</span>
              <span className="calc-result__note">on {inr(spend)}/mo invested</span>
            </div>
            <div className="calc-result-grid">
              <div className="calc-stat"><span className="calc-stat__v">{num(r.clicks)}</span><span className="calc-stat__l">Monthly clicks</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.leads)}</span><span className="calc-stat__l">Leads / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.customers)}</span><span className="calc-stat__l">Customers / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.revenue)}</span><span className="calc-stat__l">Revenue / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.cpl)}</span><span className="calc-stat__l">Cost per lead</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.cac)}</span><span className="calc-stat__l">Cost per customer</span></div>
            </div>
            <div className="calc-cta">
              <p>Want these numbers modelled on your real keywords and market?</p>
              <Link href="/free-audit" className="btn btn-primary">Get a Free SEO Audit</Link>
            </div>
          </aside>
        </div>

        <div className="container calc-explainer">
          <h2>How this SEO ROI calculator works</h2>
          <p>The model chains five conversion steps: <b>searches → clicks → leads → customers → revenue</b>. Monthly clicks are your target keywords&apos; search volume multiplied by the click-through rate you can expect at your target ranking. Those clicks convert to leads at your site&apos;s conversion rate, leads close into customers at your sales close rate, and each customer is worth your average customer value. ROI is <span className="mono">(revenue − SEO spend) ÷ SEO spend</span>.</p>
          <p>Two honest caveats: SEO builds up over months rather than switching on instantly, and click-through rate falls sharply below position 3. Use conservative inputs — a positive ROI on conservative numbers is the signal worth acting on. For real keyword volumes and ranking difficulty in your niche, request a free audit and we&apos;ll replace these estimates with your actual data.</p>
        </div>
      </section>
    </main>
  );
}

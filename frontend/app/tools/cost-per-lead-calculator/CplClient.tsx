"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { trackCalculatorUse } from "@/lib/analytics";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const num = (n: number) => Math.round(n).toLocaleString("en-IN");
const dec = (n: number) => (Math.round(n * 100) / 100).toLocaleString("en-IN");

export default function CplClient() {
  const tracked = useRef(false);
  const [spend, setSpend] = useState(60000);     // monthly ad spend ₹
  const [clicks, setClicks] = useState(2000);    // monthly clicks
  const [convRate, setConvRate] = useState(4);   // landing page conversion %
  const [closeRate, setCloseRate] = useState(25);// lead → customer %
  const [dealValue, setDealValue] = useState(12000); // avg customer value ₹

  const r = useMemo(() => {
    const leads = clicks * (convRate / 100);
    const customers = leads * (closeRate / 100);
    const cpl = leads > 0 ? spend / leads : 0;
    const cac = customers > 0 ? spend / customers : 0;
    const revenue = customers * dealValue;
    const roas = spend > 0 ? revenue / spend : 0;
    const profit = revenue - spend;
    return { leads, customers, cpl, cac, revenue, roas, profit };
  }, [spend, clicks, convRate, closeRate, dealValue]);

  const fields = [
    { label: "Monthly ad spend (₹)", val: spend, set: setSpend, min: 5000, max: 1000000, step: 1000 },
    { label: "Monthly clicks", val: clicks, set: setClicks, min: 50, max: 100000, step: 50 },
    { label: "Landing page conversion rate", val: convRate, set: setConvRate, min: 0.5, max: 20, step: 0.5, unit: "%" },
    { label: "Lead → customer close rate", val: closeRate, set: setCloseRate, min: 1, max: 60, step: 1, unit: "%" },
    { label: "Average customer value (₹)", val: dealValue, set: setDealValue, min: 500, max: 500000, step: 500 },
  ];

  return (
    <main>
      <section className="calc-hero">
        <div className="container">
          <span className="section-label">Free Tool</span>
          <h1>Cost Per Lead <span className="gradient-text-mint">Calculator</span></h1>
          <p className="calc-sub">See your true cost per lead, cost per customer (CAC), and return on ad spend from any paid campaign. Adjust the inputs and the numbers update live.</p>
        </div>
      </section>

      <section className="calc-section">
        <div className="container calc-grid">
          <div className="calc-inputs" onInput={() => { if (!tracked.current) { tracked.current = true; trackCalculatorUse("cost_per_lead"); } }}>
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
              <span className="calc-result__label">Cost Per Lead</span>
              <span className="calc-result__big">{inr(r.cpl)}</span>
              <span className="calc-result__note">{dec(r.roas)}× return on ad spend</span>
            </div>
            <div className="calc-result-grid">
              <div className="calc-stat"><span className="calc-stat__v">{num(r.leads)}</span><span className="calc-stat__l">Leads / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.customers)}</span><span className="calc-stat__l">Customers / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.cac)}</span><span className="calc-stat__l">Cost per customer</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.revenue)}</span><span className="calc-stat__l">Revenue / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.profit)}</span><span className="calc-stat__l">Gross profit / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{dec(r.roas)}×</span><span className="calc-stat__l">ROAS</span></div>
            </div>
            <div className="calc-cta">
              <p>Paying too much per lead? Check your Google Ads account for the usual causes in three minutes.</p>
              <Link href="/free-google-ads-audit/" className="btn btn-primary">Take the Google Ads Audit</Link>
            </div>
          </aside>
        </div>

        <div className="container calc-explainer">
          <h2>How cost per lead is calculated</h2>
          <p>Cost per lead is simply <span className="mono">total ad spend ÷ number of leads</span>. This tool works out the leads from your clicks and landing-page conversion rate, then extends the picture: leads close into customers at your close rate, giving <b>cost per customer (CAC)</b>, and each customer&apos;s value gives your <b>return on ad spend (ROAS)</b> and gross profit.</p>
          <p>The two biggest levers on CPL are landing-page conversion rate and click quality — doubling conversion rate halves your cost per lead without spending a rupee more. If your CAC is higher than your customer value, the campaign loses money on the first sale and needs repeat purchases or better targeting to work. To see where your own account may be losing money, take the free Google Ads audit scorecard.</p>
        </div>
      </section>
    </main>
  );
}

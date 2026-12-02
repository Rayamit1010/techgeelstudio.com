"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { PLAN_FEES } from "@/lib/calculators";
import { trackCalculatorUse } from "@/lib/analytics";

const inr = (n: number) => (n < 0 ? "−₹" : "₹") + Math.round(Math.abs(n)).toLocaleString("en-IN");
const num = (n: number) => (Math.round(n * 10) / 10).toLocaleString("en-IN");
const pct = (n: number) => `${n < 0 ? "−" : ""}${Math.round(Math.abs(n)).toLocaleString("en-IN")}%`;

type FeeSource = "starter" | "growth" | "scale" | "custom";

export default function MarketingRoiClient() {
  const [feeSource, setFeeSource] = useState<FeeSource>("starter");
  const [annual, setAnnual] = useState(false);
  const [customFee, setCustomFee] = useState(40000);
  const [adSpend, setAdSpend] = useState(30000);
  const [otherCosts, setOtherCosts] = useState(0);
  const [leads, setLeads] = useState(40);
  const [closeRate, setCloseRate] = useState(20);
  const [orderValue, setOrderValue] = useState(25000);
  const [margin, setMargin] = useState(40);
  const [purchases, setPurchases] = useState(2);
  const [touched, setTouched] = useState(false);

  const touch = () => {
    if (!touched) {
      setTouched(true);
      trackCalculatorUse("marketing_roi");
    }
  };

  const plan = PLAN_FEES.find((p) => p.id === feeSource);
  const fee = plan ? (annual ? plan.annual : plan.monthly) : customFee;

  const r = useMemo(() => {
    const investment = fee + adSpend + otherCosts;
    const customers = leads * (closeRate / 100);
    const revenue = customers * orderValue;
    const firstProfitPerCustomer = orderValue * (margin / 100);
    const grossProfit = customers * firstProfitPerCustomer;
    const lifetimeProfitPerCustomer = firstProfitPerCustomer * purchases;
    const lifetimeProfit = customers * lifetimeProfitPerCustomer;
    const cac = customers > 0 ? investment / customers : 0;
    return {
      investment,
      customers,
      revenue,
      grossProfit,
      roi: investment > 0 ? ((grossProfit - investment) / investment) * 100 : 0,
      lifetimeRoi: investment > 0 ? ((lifetimeProfit - investment) / investment) * 100 : 0,
      cac,
      cpl: leads > 0 ? investment / leads : 0,
      ltvToCac: cac > 0 ? lifetimeProfitPerCustomer / cac : 0,
      breakEvenFirst: firstProfitPerCustomer > 0 ? investment / firstProfitPerCustomer : 0,
      breakEvenLifetime: lifetimeProfitPerCustomer > 0 ? investment / lifetimeProfitPerCustomer : 0,
      revenueMultiple: investment > 0 ? revenue / investment : 0,
    };
  }, [fee, adSpend, otherCosts, leads, closeRate, orderValue, margin, purchases]);

  const fields = [
    { id: "mroi-ads", label: "Monthly ad spend (₹)", val: adSpend, set: setAdSpend, min: 0, max: 1000000, step: 1000 },
    { id: "mroi-other", label: "Other monthly marketing costs (₹)", hint: "Tools, content, freelancers", val: otherCosts, set: setOtherCosts, min: 0, max: 500000, step: 1000 },
    { id: "mroi-leads", label: "Leads per month", val: leads, set: setLeads, min: 1, max: 2000, step: 1 },
    { id: "mroi-close", label: "Leads that become customers", val: closeRate, set: setCloseRate, min: 1, max: 80, step: 1, unit: "%" },
    { id: "mroi-order", label: "Average first purchase or deal value (₹)", val: orderValue, set: setOrderValue, min: 100, max: 2000000, step: 100 },
    { id: "mroi-margin", label: "Gross margin on that sale", hint: "What's left after the cost of delivering it", val: margin, set: setMargin, min: 1, max: 100, step: 1, unit: "%" },
    { id: "mroi-repeat", label: "Purchases per customer over their lifetime", val: purchases, set: setPurchases, min: 1, max: 50, step: 1 },
  ];

  const losing = r.roi < 0;

  return (
    <main>
      <section className="calc-hero">
        <div className="container">
          <span className="section-label">Free Tool</span>
          <h1>Marketing ROI <span className="gradient-text-mint">Calculator</span></h1>
          <p className="calc-sub">
            See whether a marketing budget pays for itself: return on investment, cost per customer, payback and
            lifetime value, with agency fees counted, not just ad spend. The starting figures are examples; replace
            them with your own.
          </p>
        </div>
      </section>

      <section className="calc-section">
        <div className="container calc-grid">
          <div className="calc-inputs">
            <div className="calc-field">
              <label className="calc-field__label" htmlFor="mroi-fee-source">Agency or team cost per month</label>
              <select
                id="mroi-fee-source"
                className="mroi-select"
                value={feeSource}
                onChange={(e) => { setFeeSource(e.target.value as FeeSource); touch(); }}
              >
                {PLAN_FEES.map((p) => (
                  <option key={p.id} value={p.id}>
                    TechGeekStudio {p.label}: ₹{(annual ? p.annual : p.monthly).toLocaleString("en-IN")}/month
                  </option>
                ))}
                <option value="custom">Another agency or in-house team (enter amount)</option>
              </select>
              {plan ? (
                <label className="mroi-check" htmlFor="mroi-annual">
                  <input id="mroi-annual" type="checkbox" checked={annual} onChange={(e) => { setAnnual(e.target.checked); touch(); }} />
                  Billed annually (our published annual rate)
                </label>
              ) : (
                <div className="calc-field__row">
                  <input aria-label="Monthly agency or team cost slider" type="range" min={0} max={500000} step={1000} value={customFee}
                    onChange={(e) => { setCustomFee(parseFloat(e.target.value)); touch(); }} />
                  <div className="calc-field__num">
                    <input id="mroi-custom-fee" aria-label="Monthly agency or team cost (₹)" type="number" min={0} max={500000} step={1000} value={customFee}
                      onChange={(e) => { setCustomFee(parseFloat(e.target.value) || 0); touch(); }} />
                  </div>
                </div>
              )}
            </div>

            {fields.map((f) => (
              <div key={f.id} className="calc-field">
                <label className="calc-field__label" htmlFor={f.id}>
                  {f.label}
                  {f.hint && <span className="mroi-hint"> · {f.hint}</span>}
                </label>
                <div className="calc-field__row">
                  <input aria-label={`${f.label} slider`} type="range" min={f.min} max={f.max} step={f.step} value={f.val}
                    onChange={(e) => { f.set(parseFloat(e.target.value)); touch(); }} />
                  <div className="calc-field__num">
                    <input id={f.id} type="number" min={f.min} max={f.max} step={f.step} value={f.val}
                      onChange={(e) => { f.set(parseFloat(e.target.value) || 0); touch(); }} />
                    {f.unit && <span className="calc-field__unit">{f.unit}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="calc-results" aria-live="polite">
            <div className="calc-result calc-result--hero">
              <span className="calc-result__label">Return on first purchases</span>
              <span className={`calc-result__big${losing ? " neg" : ""}`}>{pct(r.roi)}</span>
              <span className="calc-result__note">
                {pct(r.lifetimeRoi)} once repeat purchases are counted
              </span>
            </div>
            <div className="calc-result-grid">
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.investment)}</span><span className="calc-stat__l">Total monthly investment</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.customers)}</span><span className="calc-stat__l">New customers / month</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.cac)}</span><span className="calc-stat__l">Cost per customer</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.cpl)}</span><span className="calc-stat__l">Cost per lead</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.grossProfit)}</span><span className="calc-stat__l">Gross profit / month</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.ltvToCac)} : 1</span><span className="calc-stat__l">Lifetime profit to cost per customer</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.breakEvenFirst)}</span><span className="calc-stat__l">Customers to break even</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.revenueMultiple)}×</span><span className="calc-stat__l">Revenue per ₹1 invested</span></div>
            </div>
            <div className="calc-cta">
              <p>
                {losing
                  ? `At these numbers you need about ${num(r.breakEvenFirst)} customers a month to break even on first purchases. Conversion rate and lead quality are usually the fastest levers.`
                  : "Want to check these assumptions against your real campaigns and sales data?"}
              </p>
              <Link href="/contact/?service=Lead%20Generation" className="btn btn-primary">Get a Free Growth Plan</Link>
            </div>
          </aside>
        </div>

        <div className="container calc-explainer">
          <h2>How marketing ROI is calculated</h2>
          <p>
            Marketing ROI compares the profit your marketing brings in with what it costs:
            <span className="mono"> (gross profit − marketing investment) ÷ marketing investment</span>. Investment here
            means everything you spend each month: agency or team fees, ad spend and other costs such as tools or content.
            Gross profit is revenue minus the cost of delivering what you sold, because revenue alone overstates the return.
          </p>
          <p>
            Many businesses lose money on a customer&apos;s first purchase and make it back on repeat purchases, so the
            calculator shows both. The <b>lifetime profit to cost per customer</b> ratio compares the gross profit a
            customer brings over their lifetime with what it cost to win them. The higher it is, the more you can afford
            to spend on growth.
          </p>
          <p>
            The TechGeekStudio plan fees in the first field are our published monthly prices from the{" "}
            <Link href="/pricing/">pricing page</Link>; ad spend is always paid to Google or Meta separately. The results
            are estimates from your inputs, not a forecast of what any campaign will achieve.
          </p>
        </div>
      </section>
      <style>{`
        .mroi-select { width: 100%; padding: 0.65rem 0.8rem; border-radius: 10px; border: 1px solid var(--color-border); font: inherit; font-size: 0.9rem; background: var(--color-bg-card); color: var(--color-text-primary); }
        .mroi-check { display: flex; align-items: center; gap: 0.5rem; font-size: 0.85rem; color: var(--color-text-secondary); cursor: pointer; }
        .mroi-hint { font-weight: 400; color: var(--color-text-secondary); }
        .calc-stat__v { font-variant-numeric: tabular-nums; }
      `}</style>
    </main>
  );
}

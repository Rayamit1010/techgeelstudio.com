"use client";

import { useMemo, useState } from "react";

const money = (value: number) => `₹${Math.round(value).toLocaleString("en-IN")}`;

export default function BreakEvenCalculator() {
  const [spend, setSpend] = useState(55000);
  const [dealValue, setDealValue] = useState(75000);
  const [margin, setMargin] = useState(50);
  const [closeRate, setCloseRate] = useState(20);
  const result = useMemo(() => {
    const contribution = dealValue * (margin / 100);
    const deals = contribution > 0 ? Math.ceil(spend / contribution) : 0;
    const leads = closeRate > 0 ? Math.ceil(deals / (closeRate / 100)) : 0;
    return { deals, leads, maxCac: contribution * (closeRate / 100) };
  }, [spend, dealValue, margin, closeRate]);

  const input = (label: string, value: number, set: (value: number) => void, min: number, max: number, step: number, suffix: string) => (
    <label style={{ display: "flex", flexDirection: "column", gap: "0.45rem", fontSize: "0.8rem", color: "var(--color-text-secondary)" }}>
      <span style={{ fontWeight: 700 }}>{label}</span>
      <input type="number" min={min} max={max} step={step} value={value} onChange={(event) => set(Number(event.target.value) || 0)} style={{ width: "100%", padding: "0.7rem", borderRadius: 8, border: "1px solid var(--color-border)", background: "var(--color-bg-card)", color: "var(--color-text-primary)" }} />
      <span style={{ fontSize: "0.72rem" }}>{suffix}</span>
    </label>
  );

  return (
    <section className="section-padding" style={{ background: "var(--color-bg-dark)" }} aria-labelledby="break-even-title">
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <span className="section-label">Planning calculator</span>
          <h2 id="break-even-title">Find Your <span className="gradient-text-mint">Break-even Point</span></h2>
          <p style={{ color: "var(--color-text-secondary)", maxWidth: 560, margin: "0.75rem auto 0" }}>Use your own numbers to estimate how many customers or leads a monthly marketing budget needs to recover. This is a planning tool, not a forecast or guarantee.</p>
        </div>
        <div style={{ background: "var(--color-bg-card)", border: "1px solid var(--color-border)", borderRadius: "var(--radius-xl)", padding: "clamp(1.25rem, 4vw, 2.5rem)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "1rem" }}>
            {input("Monthly marketing budget", spend, setSpend, 0, 100000000, 1000, money(spend))}
            {input("Average deal value", dealValue, setDealValue, 0, 100000000, 1000, money(dealValue))}
            {input("Gross margin", margin, setMargin, 0, 100, 1, `${margin}%`)}
            {input("Lead-to-customer rate", closeRate, setCloseRate, 0, 100, 1, `${closeRate}%`)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: "1rem", marginTop: "1.5rem" }}>
            {[{ label: "Break-even customers", value: result.deals.toLocaleString("en-IN") }, { label: "Estimated leads needed", value: result.leads.toLocaleString("en-IN") }, { label: "Maximum sustainable CAC", value: money(result.maxCac) }].map((item) => (
              <div key={item.label} style={{ textAlign: "center", padding: "1.25rem", borderRadius: 14, background: "rgba(37,99,235,.05)", border: "1px solid rgba(37,99,235,.14)" }}><div style={{ fontSize: ".75rem", color: "var(--color-text-secondary)", textTransform: "uppercase", letterSpacing: ".04em" }}>{item.label}</div><strong style={{ display: "block", fontSize: "clamp(1.5rem, 4vw, 2.1rem)", color: "#2563EB", marginTop: ".35rem" }}>{item.value}</strong></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

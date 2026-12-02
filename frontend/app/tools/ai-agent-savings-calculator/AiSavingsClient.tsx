"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { trackCalculatorUse } from "@/lib/analytics";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const num = (n: number) => Math.round(n).toLocaleString("en-IN");
const dec = (n: number) => (Math.round(n * 10) / 10).toLocaleString("en-IN");

export default function AiSavingsClient() {
  const tracked = useRef(false);
  const [staff, setStaff] = useState(3);          // FTEs on repetitive work
  const [salary, setSalary] = useState(35000);    // avg monthly salary ₹
  const [automatable, setAutomatable] = useState(60); // % of their tasks automatable
  const [aiCost, setAiCost] = useState(25000);    // monthly cost of AI solution ₹
  const [setup, setSetup] = useState(150000);     // one-time build cost ₹

  const r = useMemo(() => {
    const laborCost = staff * salary;
    const automatableCost = laborCost * (automatable / 100);
    const netMonthly = automatableCost - aiCost;
    const annual = netMonthly * 12;
    const payback = netMonthly > 0 ? setup / netMonthly : Infinity;
    const roiYear1 = (setup + aiCost * 12) > 0 ? ((automatableCost * 12 - aiCost * 12 - setup) / (setup + aiCost * 12)) * 100 : 0;
    const hoursFreed = staff * (automatable / 100) * 160; // ~160 productive hrs/mo per FTE
    return { laborCost, automatableCost, netMonthly, annual, payback, roiYear1, hoursFreed };
  }, [staff, salary, automatable, aiCost, setup]);

  const fields = [
    { label: "Staff doing repetitive work (FTE)", val: staff, set: setStaff, min: 1, max: 50, step: 1 },
    { label: "Average monthly salary (₹)", val: salary, set: setSalary, min: 10000, max: 300000, step: 1000 },
    { label: "Share of their tasks AI can automate", val: automatable, set: setAutomatable, min: 10, max: 90, step: 5, unit: "%" },
    { label: "Monthly cost of the AI solution (₹)", val: aiCost, set: setAiCost, min: 2000, max: 300000, step: 1000 },
    { label: "One-time build / setup cost (₹)", val: setup, set: setSetup, min: 0, max: 2000000, step: 10000 },
  ];

  return (
    <main>
      <section className="calc-hero">
        <div className="container">
          <span className="section-label">Free Tool</span>
          <h1>AI Automation <span className="gradient-text-mint">Savings Calculator</span></h1>
          <p className="calc-sub">Estimate how much an AI agent or automation could save by taking over repetitive work — net of its running and build cost — plus your payback period and hours freed.</p>
        </div>
      </section>

      <section className="calc-section">
        <div className="container calc-grid">
          <div className="calc-inputs" onInput={() => { if (!tracked.current) { tracked.current = true; trackCalculatorUse("ai_savings"); } }}>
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
              <span className="calc-result__label">Net savings / year</span>
              <span className={"calc-result__big " + (r.annual >= 0 ? "pos" : "neg")}>{inr(r.annual)}</span>
              <span className="calc-result__note">{Number.isFinite(r.payback) ? `payback in ${dec(r.payback)} months` : "does not pay back at these inputs"}</span>
            </div>
            <div className="calc-result-grid">
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.netMonthly)}</span><span className="calc-stat__l">Net savings / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{inr(r.automatableCost)}</span><span className="calc-stat__l">Automatable labour / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{num(r.hoursFreed)}</span><span className="calc-stat__l">Hours freed / mo</span></div>
              <div className="calc-stat"><span className="calc-stat__v">{dec(r.roiYear1)}%</span><span className="calc-stat__l">Year-1 ROI</span></div>
            </div>
            <div className="calc-cta">
              <p>Curious what an AI agent could take off your team&apos;s plate?</p>
              <Link href="/services/ai-agents" className="btn btn-primary">Explore AI Agents</Link>
            </div>
          </aside>
        </div>

        <div className="container calc-explainer">
          <h2>How the AI savings estimate works</h2>
          <p>The model values the <b>share of repetitive work AI can take over</b>, not whole salaries — AI augments people, it rarely replaces them outright. Automatable labour cost is <span className="mono">staff × salary × automatable %</span>. Net monthly saving subtracts the AI solution&apos;s running cost; payback divides the one-time build cost by that net saving; year-one ROI weighs a full year of savings against the build plus twelve months of running cost.</p>
          <p>This is a planning estimate, not a quote — real automation potential depends on how structured your workflows and data are. Common starting points are support replies, lead qualification and cross-system reporting. Want a realistic scope and number for your operation? Talk to us about AI agents.</p>
        </div>
      </section>
    </main>
  );
}

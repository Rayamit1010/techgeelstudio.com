'use client';
import { AgentWorkbench, AgentTab } from '@/components/agents/AgentWorkbench';

const TABS: AgentTab[] = [
  {
    id: 'forecast',
    label: 'Financial Forecast',
    fields: [
      { key: 'business', label: 'Business / Model', placeholder: 'SaaS with $9/29/99 tiers, 500 users, 5% monthly growth' },
      { key: 'assumptions', label: 'Assumptions', placeholder: 'CAC, churn, costs, runway...', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a startup CFO. Build a 12-month financial forecast for this business:
Business: ${v.business}
Assumptions: ${v.assumptions}

Provide: monthly revenue projection (MRR/ARR), cost breakdown, gross margin, burn rate, runway, break-even point, and 3 scenarios (conservative/base/aggressive). Present as clear tables with commentary.`,
  },
  {
    id: 'pricing',
    label: 'Pricing Strategy',
    fields: [
      { key: 'product', label: 'Product', placeholder: 'What are you selling and to whom?', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a pricing strategist. Design a pricing strategy for:
${v.product}

Provide: recommended pricing model (subscription/usage/tiered), 3-4 tier structure with prices and features, value-metric analysis, competitor positioning, psychological pricing tactics, and expected impact on conversion & ARPU.`,
  },
  {
    id: 'analysis',
    label: 'Financial Analysis',
    fields: [
      { key: 'data', label: 'Financials / Metrics', placeholder: 'Paste your P&L, metrics, or numbers to analyze', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a financial analyst. Analyze these financials/metrics:
${v.data}

Provide: key ratios and what they mean, trends and red flags, benchmark comparison, unit economics (LTV, CAC, payback), and 5 prioritized recommendations to improve financial health.`,
  },
];

export default function FinanceAgentPage() {
  return (
    <AgentWorkbench
      title="Finance Agent"
      subtitle="Powered by GPT-4o — forecasting, pricing strategy & financial analysis"
      tabs={TABS}
      provider="openai"
      model="gpt-4o"
    />
  );
}

'use client';
import { AgentWorkbench, AgentTab } from '@/components/agents/AgentWorkbench';

const TABS: AgentTab[] = [
  {
    id: 'contract',
    label: 'Contract Review',
    fields: [
      { key: 'contract', label: 'Contract / Clause Text', placeholder: 'Paste the contract or clause to review', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are an experienced commercial contracts lawyer. Review the following contract text and provide a structured analysis. IMPORTANT: begin with a clear disclaimer that this is informational and not legal advice.

${v.contract}

Provide: (1) Plain-English summary, (2) Key obligations for each party, (3) Risky or one-sided clauses with why they're risky, (4) Missing protections you'd expect, (5) Suggested redline edits. Be specific and practical.`,
  },
  {
    id: 'draft',
    label: 'Draft Document',
    fields: [
      { key: 'doctype', label: 'Document Type', placeholder: 'NDA, Service Agreement, Privacy Policy...' },
      { key: 'details', label: 'Key Details', placeholder: 'Parties, jurisdiction, term, key terms', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a legal document drafter. Draft a professional ${v.doctype}. Start with a disclaimer that this is a template requiring review by a licensed attorney.

Details:
${v.details}

Produce a clean, well-structured document with numbered clauses, defined terms, and standard boilerplate (governing law, severability, entire agreement).`,
  },
  {
    id: 'explain',
    label: 'Explain Terms',
    fields: [
      { key: 'terms', label: 'Legal Terms / Text', placeholder: 'Paste legal jargon or terms to explain', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a legal educator. Explain the following legal terms/text in plain English that a non-lawyer can understand. Add a short disclaimer that this is educational, not legal advice.

${v.terms}

For each term: give a simple definition, a real-world example, and why it matters.`,
  },
];

export default function LegalAgentPage() {
  return (
    <AgentWorkbench
      title="Legal Agent"
      subtitle="Powered by Claude — contract review, drafting & plain-English explanations"
      tabs={TABS}
      provider="anthropic"
      model="claude-sonnet-4-5"
    />
  );
}

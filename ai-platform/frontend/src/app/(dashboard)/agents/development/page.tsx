'use client';
import { AgentWorkbench, AgentTab } from '@/components/agents/AgentWorkbench';

const TABS: AgentTab[] = [
  {
    id: 'planning',
    label: 'Project Planning',
    fields: [
      { key: 'idea', label: 'Project Idea', placeholder: 'Describe what you want to build', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a senior product manager and tech lead. Create a complete Product Requirements Document (PRD) for this idea:
${v.idea}

Include: Problem statement, Target users, Core features (MoSCoW prioritized), User stories, Recommended tech stack (with justification), High-level milestones + timeline, Risks, and Success metrics.`,
  },
  {
    id: 'architecture',
    label: 'Architecture',
    fields: [
      { key: 'requirements', label: 'Requirements', placeholder: 'System requirements, expected scale, constraints', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a senior software architect. Design a system architecture for these requirements:
${v.requirements}

Provide: An ASCII architecture diagram, component breakdown, data flow, database choice + schema outline, API design approach, caching/queue strategy, scalability plan (to 100k+ users), and security considerations. Explain key trade-offs.`,
  },
  {
    id: 'api',
    label: 'API Design',
    fields: [
      { key: 'requirements', label: 'API Requirements', placeholder: 'What resources/endpoints does the API need?', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are an API design expert. Design a RESTful API for:
${v.requirements}

Provide: Resource models, complete endpoint list (method + path + purpose), request/response JSON examples for key endpoints, auth approach, error format, pagination/filtering strategy, and versioning. Format as clean reference documentation.`,
  },
  {
    id: 'review',
    label: 'Code Review',
    fields: [
      { key: 'code', label: 'Code to Review', placeholder: 'Paste your code here', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a staff engineer doing a thorough code review. Review this code:

\`\`\`
${v.code}
\`\`\`

Provide: Overall assessment, then categorized findings — Correctness bugs, Security issues, Performance concerns, Readability/maintainability, and Best-practice suggestions. For each, cite the line and give a concrete fix. End with prioritized action items.`,
  },
];

export default function DevelopmentAgentPage() {
  return (
    <AgentWorkbench
      title="Development Agent"
      subtitle="Powered by Claude — planning, architecture, API design & code review"
      tabs={TABS}
      provider="anthropic"
      model="claude-sonnet-4-5"
    />
  );
}

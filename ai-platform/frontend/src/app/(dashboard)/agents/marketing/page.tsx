'use client';
import { AgentWorkbench, AgentTab } from '@/components/agents/AgentWorkbench';

const TABS: AgentTab[] = [
  {
    id: 'adcopy',
    label: 'Ad Copy',
    fields: [
      { key: 'product', label: 'Product / Service', placeholder: 'Next.js development services' },
      { key: 'audience', label: 'Target Audience', placeholder: 'SaaS founders, CTOs' },
      { key: 'platform', label: 'Platform', placeholder: 'Google Ads / Facebook / LinkedIn' },
    ],
    buildPrompt: (v) =>
      `You are a world-class direct-response copywriter. Write 5 high-converting ad variations for:
Product: ${v.product}
Audience: ${v.audience}
Platform: ${v.platform}

For each ad provide: Headline (with char count), Primary text, Description, and CTA. Include a mix of angles (pain-point, benefit-driven, social proof, urgency, curiosity). Format clearly.`,
  },
  {
    id: 'email',
    label: 'Email Sequence',
    fields: [
      { key: 'product', label: 'Product / Offer', placeholder: 'Free SEO audit → paid retainer' },
      { key: 'goal', label: 'Goal', placeholder: 'Convert trial users to paid' },
    ],
    buildPrompt: (v) =>
      `You are an email marketing expert. Write a 6-email nurture sequence for:
Product/Offer: ${v.product}
Goal: ${v.goal}

For each email provide: send timing (Day X), subject line (+ alt subject), preview text, and full body copy with a clear CTA. Cover: welcome, value/education, social proof, objection-handling, offer, and final urgency.`,
  },
  {
    id: 'landing',
    label: 'Landing Page',
    fields: [
      { key: 'offer', label: 'Offer Details', placeholder: 'Describe the product, price, and key benefits', type: 'textarea' },
    ],
    buildPrompt: (v) =>
      `You are a conversion-focused landing page copywriter. Write complete landing page copy for this offer:
${v.offer}

Include: Hero headline + subheadline, 3-4 benefit sections (with headers + body), social proof section, FAQ (5 Qs), and a strong closing CTA section. Use persuasive, scannable copy.`,
  },
  {
    id: 'social',
    label: 'Social Content',
    fields: [
      { key: 'topic', label: 'Topic / Theme', placeholder: 'Web development tips for small businesses' },
      { key: 'platform', label: 'Platform', placeholder: 'LinkedIn / Instagram / X' },
    ],
    buildPrompt: (v) =>
      `You are a social media strategist. Create a 7-day content calendar on the topic "${v.topic}" for ${v.platform}.
For each day provide: post type, hook/first line, full caption, hashtags, and a visual suggestion. Vary formats (tips, story, poll, carousel idea, case study, question, CTA).`,
  },
];

export default function MarketingAgentPage() {
  return (
    <AgentWorkbench
      title="Marketing Agent"
      subtitle="Powered by GPT-4o — ad copy, email, landing pages & social content"
      tabs={TABS}
      provider="openai"
      model="gpt-4o-mini"
    />
  );
}

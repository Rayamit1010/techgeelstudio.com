// Curated service campaigns. No customer results, prices or delivery guarantees.
const CONTACT = 'https://techgeekstudio.com/contact/';
const SERVICES = {
  seo: { name: 'SEO', category: 'Local SEO', b2b: ['B2B services', 'Can buyers find your expertise?'], b2c: ['Clinics', 'Can nearby patients find your clinic?'], points: ['Review your search visibility', 'Check your business profile', 'Track calls and enquiries'], scope: 'Search visibility, local presence and enquiry tracking.', cta: 'Discuss your SEO goals' },
  ppc: { name: 'Paid advertising', category: 'Paid Ads', b2b: ['B2B services', 'Does your ad lead to a clear next step?'], b2c: ['Online stores', 'Does your ad match the product page?'], points: ['Connect the audience and offer', 'Test one landing-page change', 'Measure the enquiry or purchase'], scope: 'Campaign planning, landing pages and measurement.', cta: 'Discuss your ad campaign' },
  web: { name: 'Web design & development', category: 'Website Design', b2b: ['B2B services', 'Can your website explain why to choose you?'], b2c: ['Local businesses', 'Can customers use your website easily?'], points: ['Check the mobile visitor journey', 'Clarify the next page action', 'Review form and contact details'], scope: 'Website design, development and conversion journeys.', cta: 'Discuss your website' },
  automation: { name: 'AI & CRM automation', category: 'AI Automation', b2b: ['B2B teams', 'Your enquiry arrived. Who replies next?'], b2c: ['Local businesses', 'Who follows up your next customer enquiry?'], points: ['Capture the enquiry in one place', 'Assign a clear owner', 'Track the first reply'], scope: 'Website forms, CRM hand-offs and follow-up workflows.', cta: 'Discuss your workflow' },
  social: { name: 'Social media marketing', category: 'Social Media', b2b: ['B2B brands', 'Does your content explain your expertise?'], b2c: ['Consumer brands', 'Does your next post give customers a reason?'], points: ['Plan one useful customer message', 'Connect the post to one action', 'Review engagement and enquiries'], scope: 'Content planning, branded creatives and reporting.', cta: 'Discuss your social content' },
  content: { name: 'Content marketing', category: 'Content Strategy', b2b: ['B2B services', 'Does your content answer a buying question?'], b2c: ['Consumer brands', 'Can your content help customers choose?'], points: ['Plan around a customer question', 'Check the message and offer', 'Review the next action'], scope: 'Customer questions, useful content and clear next steps.', cta: 'Discuss your content plan' },
  email: { name: 'Email marketing', category: 'Email Strategy', b2b: ['B2B teams', 'Does your email make the next step clear?'], b2c: ['Online stores', 'Does your next email have one clear purpose?'], points: ['Plan one useful customer message', 'Check the campaign link', 'Measure replies and next actions'], scope: 'Email journeys, campaign content and measurement.', cta: 'Discuss your email journey' },
  design: { name: 'Creative design', category: 'Brand Strategy', b2b: ['B2B brands', 'Does your creative explain the offer?'], b2c: ['Consumer brands', 'Would customers recognise your next post?'], points: ['Check brand and message consistency', 'Choose one clear customer action', 'Review the design at phone size'], scope: 'Brand-aligned graphics, social creatives and campaign assets.', cta: 'Discuss your creative brief' },
};
function serviceTopic(serviceKey = 'automation', audience = 'b2b') {
  const service = Object.hasOwn(SERVICES, serviceKey) ? SERVICES[serviceKey] : null;
  if (!service || !['b2b', 'b2c'].includes(audience)) throw new Error('Unknown service campaign or audience');
  const [industry, headline] = service[audience];
  return { campaignKey: serviceKey, buyerAudience: audience, category: service.category,
    headline, hook: headline, subtext: 'TechGeekStudio: ' + service.scope, points: [...service.points], cta: service.cta,
    captions: { linkedin: headline + '\n\nFor ' + industry.toLowerCase() + '. ' + service.scope + '\n\n' + service.points.join('\n') + '\n\nIllustrative process, not client results. Discuss your project: ' + CONTACT } };
}
function campaignFor(raw) {
  const service = Object.hasOwn(SERVICES, raw.campaignKey) ? SERVICES[raw.campaignKey] : null;
  if (!service || !['b2b','b2c'].includes(raw.buyerAudience)) return null;
  return { service: service.name, industry: service[raw.buyerAudience][0], scope: service.scope,
    cta: service.cta, url: CONTACT, evidenceLabel: 'ILLUSTRATIVE PROCESS', ending: ['Let’s plan your', 'next step.'] };
}
module.exports = { SERVICES, CONTACT, serviceTopic, campaignFor };

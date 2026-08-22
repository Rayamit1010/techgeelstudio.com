export interface CaseStudy {
  slug: string;
  client: string;
  industry: string;
  service: string;
  serviceSlug: string;
  duration: string;
  color: string;
  tagline: string;
  heroHeadline: string;
  heroSub: string;
  challenge: string;
  approach: string[];
  results: { label: string; before: string; after: string; change: string; positive: boolean }[];
  timeline: { month: string; milestone: string; detail: string }[];
  testimonial: { quote: string; author: string; title: string };
  chartData: { label: string; before: number; after: number }[];
  metaTitle: string;
  metaDesc: string;
}

const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "d2c-skincare-seo-1433-percent-traffic",
    client: "D2C Skincare Brand",
    industry: "E-Commerce",
    service: "AI SEO + Content",
    serviceSlug: "seo",
    duration: "4 months",
    color: "#0AFF9D",
    tagline: "From 1,200 to 18,400 monthly visitors in 4 months",
    heroHeadline: "+1,433% Organic Traffic",
    heroSub: "How we turned a dead blog into a brand's #1 sales channel",
    challenge: "A D2C skincare brand was spending ₹4L/month on Meta ads but seeing diminishing returns. Their website received just 1,200 organic visitors per month despite having a quality product line. They had attempted blogging but the content had zero impact on search rankings. Core Web Vitals were poor, 22 keywords ranked mostly on page 4+, and the brand had no topical authority.",
    approach: [
      "Full technical SEO audit — identified 47 crawl errors and Core Web Vitals failures",
      "Built a topical authority map across 12 core ingredient/skin-concern clusters",
      "Rewrote all 18 existing blog posts using our AI + human editorial framework",
      "Created 34 new cluster articles targeting informational search intent",
      "Fixed site speed issues: reduced LCP from 4.8s to 1.9s",
      "Built 67 high-authority backlinks through digital PR and ingredient supplier roundups",
      "Implemented structured data (FAQ, Product, HowTo schema) across 140 pages",
    ],
    results: [
      { label: "Organic Traffic",     before: "1,200/mo",   after: "18,400/mo",  change: "+1,433%", positive: true },
      { label: "Keyword Rankings",    before: "22",          after: "340",        change: "+1,445%", positive: true },
      { label: "Monthly Revenue",     before: "₹3.8L",      after: "₹17.2L",    change: "+353%",   positive: true },
      { label: "Organic Conversion",  before: "0.8%",        after: "2.4%",       change: "+200%",   positive: true },
      { label: "Meta Ad Spend",       before: "₹4L/mo",    after: "₹1.2L/mo",  change: "-70%",    positive: true },
      { label: "Core Web Vitals LCP", before: "4.8s",        after: "1.9s",       change: "-60%",    positive: true },
    ],
    timeline: [
      { month: "Month 1", milestone: "Technical Foundation", detail: "Full audit, Core Web Vitals fix, structured data, crawl errors resolved" },
      { month: "Month 2", milestone: "Content Engine Launch", detail: "12 cluster articles published, 18 existing posts rewritten, internal linking overhauled" },
      { month: "Month 3", milestone: "Authority Building", detail: "34 new articles, 67 backlinks acquired, featured snippets captured for 8 keywords" },
      { month: "Month 4", milestone: "Compounding Growth", detail: "Traffic milestone hit, organic now #1 revenue channel, Meta ad spend cut by 70%" },
    ],
    testimonial: {
      quote: "TechGeekStudio turned our dead blog into our #1 sales channel. In 4 months we went from spending ₹4L/mo on Meta ads to barely needing them. The ROI is unbelievable.",
      author: "Nidhi S.",
      title: "Founder, D2C Skincare Brand",
    },
    chartData: [
      { label: "Month 0", before: 1200, after: 1200 },
      { label: "Month 1", before: 1200, after: 2800 },
      { label: "Month 2", before: 1200, after: 6400 },
      { label: "Month 3", before: 1200, after: 12500 },
      { label: "Month 4", before: 1200, after: 18400 },
    ],
    metaTitle: "Case Study: +1,433% Organic Traffic for D2C Skincare Brand | TechGeekStudio",
    metaDesc: "How TechGeekStudio increased organic traffic by 1,433% and monthly revenue from ₹3.8L to ₹17.2L in 4 months using AI SEO and content marketing.",
  },
  {
    slug: "real-estate-ppc-8x-roas",
    client: "Real Estate Developer",
    industry: "Real Estate",
    service: "Google Ads + PPC",
    serviceSlug: "ppc",
    duration: "3 months",
    color: "#7B2FFF",
    tagline: "₹4,200 cost-per-lead down to ₹680 — 8.2x ROAS in 90 days",
    heroHeadline: "8.2x ROAS in 90 Days",
    heroSub: "Transforming a struggling real estate ad account into a lead generation machine",
    challenge: "A mid-size real estate developer in Delhi NCR was burning ₹8L/month on Google Ads with a CPL of ₹4,200 and only 18 qualified leads per month. Their ROAS was 1.8x — barely covering ad spend. The account had been managed by a freelancer for 2 years with poor campaign structure, no negative keywords, and broad match keywords bleeding budget.",
    approach: [
      "Full account audit: paused 73 underperforming keywords wasting ₹2.4L/mo",
      "Rebuilt campaign structure by project type, location, and buyer intent stage",
      "Implemented 480+ negative keywords to eliminate irrelevant traffic",
      "Created separate campaigns for brand vs. competitor vs. generic vs. retargeting",
      "Built 14 dedicated landing pages (one per project) with optimised conversion elements",
      "Set up lead scoring integration to distinguish project inquiries from window shoppers",
      "Implemented smart bidding with custom conversion actions weighted by lead quality",
    ],
    results: [
      { label: "Cost per Lead",     before: "₹4,200",     after: "₹680",     change: "-83%",   positive: true },
      { label: "Monthly Leads",     before: "18",          after: "145",       change: "+706%",  positive: true },
      { label: "ROAS",              before: "1.8x",        after: "8.2x",      change: "+356%",  positive: true },
      { label: "Monthly Ad Spend",  before: "₹8L",        after: "₹5L",      change: "-37%",   positive: true },
      { label: "Qualified Lead %",  before: "22%",         after: "68%",       change: "+209%",  positive: true },
      { label: "Site Walk-ins",     before: "3/month",     after: "41/month",  change: "+1,267%", positive: true },
    ],
    timeline: [
      { month: "Week 1–2",  milestone: "Account Triage",       detail: "Full audit, paused wasted keywords, emergency negative keyword list deployed" },
      { month: "Month 1",   milestone: "Rebuild",              detail: "New campaign structure live, 14 landing pages created, conversion tracking fixed" },
      { month: "Month 2",   milestone: "Optimise",             detail: "Smart bidding trained, ad creative testing, CPL dropped to ₹1,200" },
      { month: "Month 3",   milestone: "Scale",                detail: "CPL at ₹680, 145 qualified leads, ROAS at 8.2x, budget reduced by 37%" },
    ],
    testimonial: {
      quote: "Our entire marketing team said it couldn't be done. TechGeekStudio restructured the account, built proper landing pages, and delivered 145 leads at ₹680 each — in 90 days. Remarkable.",
      author: "Pradeep R.",
      title: "CMO, Real Estate Developer",
    },
    chartData: [
      { label: "Month 0", before: 4200, after: 4200 },
      { label: "Month 1", before: 4200, after: 2800 },
      { label: "Month 2", before: 4200, after: 1200 },
      { label: "Month 3", before: 4200, after: 680 },
    ],
    metaTitle: "Case Study: 8.2x ROAS for Real Estate Developer in 90 Days | TechGeekStudio",
    metaDesc: "How TechGeekStudio cut cost-per-lead from ₹4,200 to ₹680 and grew monthly leads from 18 to 145 for a Delhi NCR real estate developer using Google Ads.",
  },
  {
    slug: "b2b-saas-seo-pipeline-growth",
    client: "B2B SaaS Startup",
    industry: "Technology",
    service: "AI SEO + LinkedIn",
    serviceSlug: "seo",
    duration: "6 months",
    color: "#FF3CAC",
    tagline: "From 11 to 94 MQLs/month — pipeline 4× in 6 months",
    heroHeadline: "4× Pipeline in 6 Months",
    heroSub: "How a B2B SaaS startup cut CAC by 77% and became a category authority",
    challenge: "A B2B SaaS startup (HR tech, SMB market) had just raised a seed round and needed to build a demand generation engine without a large team. They were generating 11 MQLs/month from a combination of paid LinkedIn and cold outreach at a CAC of ₹82,000. Their domain authority was DA 12, they had no content strategy, and their ICP targeting was too broad.",
    approach: [
      "ICP refinement workshop — identified 3 high-value segments most likely to convert",
      "Built a 90-day SEO content plan targeting 180 bottom-of-funnel keywords",
      "Created 24 comparison pages (vs. competitor) capturing high-intent search traffic",
      "LinkedIn thought leadership program: 2 executive posts/week + comment strategy",
      "Implemented product-led SEO: free tools and calculators targeting ICP search terms",
      "Guest posting on 12 HR and business software publications (DA 40–80)",
      "Built an automated nurture sequence triggered by content engagement",
    ],
    results: [
      { label: "MQLs per Month",      before: "11",        after: "94",        change: "+754%",  positive: true },
      { label: "CAC",                  before: "₹82,000",  after: "₹18,500",  change: "-77%",   positive: true },
      { label: "Domain Authority",     before: "DA 12",     after: "DA 41",     change: "+242%",  positive: true },
      { label: "Organic Trial Signups",before: "4/month",   after: "67/month",  change: "+1,575%", positive: true },
      { label: "LinkedIn Impressions", before: "2K/mo",     after: "180K/mo",   change: "+8,900%", positive: true },
      { label: "Pipeline Value",       before: "₹18L/mo",  after: "₹72L/mo",  change: "+300%",  positive: true },
    ],
    timeline: [
      { month: "Month 1", milestone: "Strategy & ICP",     detail: "ICP workshop, keyword research, content architecture, LinkedIn profile optimisation" },
      { month: "Month 2", milestone: "Content Foundation", detail: "12 bottom-of-funnel articles, 6 comparison pages, 2 free calculators launched" },
      { month: "Month 3", milestone: "Authority Building", detail: "Guest posts live, LinkedIn programme gaining traction, first organic MQLs arrive" },
      { month: "Month 4", milestone: "Acceleration",       detail: "Organic overtakes paid as #1 lead source, 48 MQLs generated" },
      { month: "Month 5", milestone: "Scale",              detail: "72 MQLs, CAC drops to ₹24K, LinkedIn thought-leadership drives executive inbound" },
      { month: "Month 6", milestone: "Compounding",        detail: "94 MQLs, CAC ₹18,500 — content engine self-sustaining, team hiring from organic applications" },
    ],
    testimonial: {
      quote: "We 4x'd pipeline in 6 months. The AI content strategy alone paid for itself 20 times over. TechGeekStudio essentially built our entire demand-gen engine.",
      author: "Arvind M.",
      title: "CEO, B2B SaaS Startup",
    },
    chartData: [
      { label: "Month 0", before: 11,  after: 11 },
      { label: "Month 2", before: 11,  after: 18 },
      { label: "Month 3", before: 11,  after: 32 },
      { label: "Month 4", before: 11,  after: 48 },
      { label: "Month 5", before: 11,  after: 72 },
      { label: "Month 6", before: 11,  after: 94 },
    ],
    metaTitle: "Case Study: 754% MQL Growth for B2B SaaS in 6 Months | TechGeekStudio",
    metaDesc: "How TechGeekStudio grew a B2B SaaS startup's MQLs from 11 to 94/month, cut CAC by 77%, and built a DA 41 content engine in 6 months.",
  },
];

export function getAllCaseStudies(): CaseStudy[] {
  return CASE_STUDIES;
}

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

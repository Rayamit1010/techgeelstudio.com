export interface CityData {
  slug: string;
  name: string;
  country: string;
  countryCode: string;
  region: string;
  regionLabel: string;
  lat: string;
  lng: string;
  population: string;
  currency: string;
  language: string;
  timezone: string;
  heroHeadline: string;
  heroSubline: string;
  marketInsight: string;
  whyUs: string;
  stats: { value: string; label: string }[];
  services: { icon: string; name: string; desc: string }[];
  industries: string[];
  localChallenges?: { title: string; description: string }[];
  growthMoves?: { title: string; description: string }[];
  commercialHubs?: string[];
  faqs?: { question: string; answer: string }[];
  relatedLinks?: { label: string; href: string }[];
  /** Where clients can meet us. Only set where it is true. */
  officeNote?: string;
  /** Real client sites in or near this city, from /portfolio/. */
  localProof?: { name: string; href: string; note: string }[];
  /** Hub page only: no service × city pages are generated for this city. */
  hubOnly?: boolean;
}

const CITIES: Record<string, CityData> = {
  // ─── INDIA ──────────────────────────────────────────────────────────────────
  mumbai: {
    slug: "mumbai",
    name: "Mumbai",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "19.0760",
    lng: "72.8777",
    population: "21M+",
    currency: "INR",
    language: "English, Hindi, Marathi",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Mumbai",
    heroSubline:
      "AI-assisted SEO, PPC, social media, and web design support for Mumbai brands.",
    marketInsight:
      "Mumbai is India's financial and media capital, so search and ad auctions for finance, real estate, retail and professional services are among the most contested in the country. Neighbourhood intent matters too: buyers in Andheri, Powai or Navi Mumbai often search differently from buyers in South Mumbai.",
    whyUs:
      "From Bandra startups to BKC teams, we build practical search, paid media, and conversion systems around Mumbai's competitive demand patterns.",
    stats: [
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Media" },
      { value: "CRO", label: "Lead Flow" },
      { value: "Local", label: "City Context" },
    ],
    services: [
      { icon: "🔍", name: "Mumbai SEO Services", desc: "Improve visibility for high-intent Mumbai and neighborhood-level search demand." },
      { icon: "📣", name: "Google Ads Mumbai", desc: "Performance Max, Search & Shopping campaigns optimized for Mumbai's competitive ad landscape." },
      { icon: "📱", name: "Social Media Mumbai", desc: "Instagram, LinkedIn & Facebook campaigns that resonate with Mumbai's cosmopolitan audience." },
      { icon: "🌐", name: "Web Design Mumbai", desc: "Custom, fast-loading websites built for Mumbai businesses that convert visitors into clients." },
      { icon: "✍️", name: "Content Marketing Mumbai", desc: "SEO-rich content strategies crafted for Mumbai's finance, real estate, and e-commerce sectors." },
      { icon: "📊", name: "Analytics & Reporting", desc: "Transparent dashboards tracking every rupee of your Mumbai marketing investment." },
    ],
    industries: ["Finance & Banking", "Real Estate", "E-commerce", "Fashion", "Hospitality", "Healthcare", "Media & Entertainment", "IT & SaaS"],
    localChallenges: [
      {
        title: "High CPCs in finance, property, and healthcare",
        description: "Mumbai clicks get expensive fast. We narrow campaigns by locality, intent, and funnel stage so brands stop paying premium rates for unqualified traffic.",
      },
      {
        title: "Crowded SERPs in commercial districts",
        description: "From BKC to Andheri, most categories already have established advertisers. We win by building service pages, city pages, and bottom-funnel content around local demand patterns.",
      },
      {
        title: "Lead quality drops when scale increases",
        description: "Mumbai campaigns often look healthy on volume but weak on sales readiness. We track booked calls, site visits, and deal quality instead of celebrating cheap leads.",
      },
    ],
    growthMoves: [
      {
        title: "Local-intent SEO clusters",
        description: "We pair service pages with Mumbai-specific blog topics and neighborhood references so the site ranks for both high-volume and high-intent searches.",
      },
      {
        title: "Call-heavy PPC landing pages",
        description: "For urgent services, we build fast mobile pages with WhatsApp, click-to-call, and trust proof above the fold to match how Mumbai users actually convert.",
      },
      {
        title: "Retargeting for long consideration cycles",
        description: "Real estate, legal, healthcare, and B2B buyers rarely convert on first click. We use remarketing flows that keep your brand visible without wasting budget.",
      },
    ],
    commercialHubs: ["BKC", "Andheri", "Powai", "Lower Parel", "Navi Mumbai", "Thane"],
    faqs: [
      {
        question: "What types of Mumbai businesses get the best ROI from digital marketing?",
        answer: "We usually see the fastest returns for professional services, healthcare clinics, real estate brands, education companies, and D2C businesses that already have some product-market fit. Mumbai is competitive, so clear positioning matters as much as media spend.",
      },
      {
        question: "Do you build campaigns for specific Mumbai localities?",
        answer: "Yes. We regularly shape SEO content and ad targeting around areas like BKC, Andheri, Powai, Thane, Navi Mumbai, and Lower Parel so the messaging matches local intent instead of sounding generic city-wide.",
      },
      {
        question: "How much should a Mumbai business budget for SEO or Google Ads?",
        answer: "Most Mumbai SMEs start between ₹15,000 and ₹60,000 per month depending on competition, website readiness, and lead value. High-CPC sectors often need stronger landing pages before they need bigger budgets.",
      },
      {
        question: "Can TechGeekStudio help if our current agency is generating poor-quality leads?",
        answer: "Yes. One of our first fixes is to audit lead quality by keyword, ad set, geography, and landing page. In Mumbai, that usually reveals budget being wasted on broad targeting or weak conversion journeys.",
      },
    ],
    relatedLinks: [
      { label: "Google Ads for Mumbai small businesses", href: "/blog/google-ads-agency-mumbai-under-15000-guide" },
      { label: "Explore our PPC services", href: "/services/ppc" },
      { label: "Book a strategy call", href: "/contact" },
    ],
  },
  delhi: {
    slug: "delhi",
    name: "Delhi",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "28.6139",
    lng: "77.2090",
    population: "33M+",
    currency: "INR",
    language: "English, Hindi",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Delhi",
    heroSubline:
      "A Delhi-based, AI-powered digital marketing studio for businesses across Delhi NCR — SEO, Google Ads, websites and lead tracking from a team in your own city.",
    marketInsight:
      "Delhi NCR is one of India's largest and most varied business markets, from government suppliers and education to healthcare, retail and professional services. Buyers in Delhi, Noida and Gurugram search and convert differently, so one page or one campaign rarely serves the whole region well.",
    whyUs:
      "Delhi NCR is our home market. We work from East Delhi, build search, paid media and lead-tracking systems for NCR businesses, and meet clients in person when a project needs it.",
    officeNote:
      "Our office is at E-23, Harijan Basti, Delhi 110096, in East Delhi near the Noida border. Clients across Delhi NCR can meet us in person by appointment; clients elsewhere work with us remotely on the same process.",
    localProof: [
      { name: "ROF Gurugram", href: "https://rofgurugram.in", note: "Search-ready project site for a Gurugram real estate group" },
      { name: "M3M The Line", href: "https://m3m-theline.in", note: "Website for a commercial project in Sector 72, Gurugram" },
      { name: "Ganga Developers", href: "https://gangadevelopers.in", note: "Website for a Gurugram residential developer" },
      { name: "AutoNexus", href: "https://autonexus.in", note: "Website for a car detailing and PPF studio in Gurugram" },
    ],
    stats: [
      { value: "Local", label: "Home Base" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Media" },
      { value: "CRO", label: "Lead Flow" },
    ],
    services: [
      { icon: "🔍", name: "Delhi SEO Services", desc: "Dominate Google for 'best SEO company Delhi' and NCR's most competitive search terms." },
      { icon: "📣", name: "PPC Advertising Delhi", desc: "Meta, Google & LinkedIn ads targeting Delhi's B2B decision-makers and B2C shoppers." },
      { icon: "📱", name: "Social Media Delhi", desc: "Campaigns built for Delhi's politically-aware, brand-conscious audience on Instagram & X." },
      { icon: "🌐", name: "Web Design Delhi NCR", desc: "Enterprise-grade websites for Delhi's corporate sector and government contractors." },
      { icon: "✍️", name: "Content Marketing Delhi", desc: "Thought leadership content for Delhi's education, healthcare, and consulting industries." },
      { icon: "📊", name: "Performance Marketing", desc: "Full-funnel attribution reporting for every rupee spent across Delhi campaigns." },
    ],
    industries: ["Government & PSU", "Education & EdTech", "Healthcare", "Automobile", "Real Estate", "IT & SaaS", "Retail & D2C"],
    localChallenges: [
      {
        title: "One market, multiple buyer behaviors",
        description: "Delhi, Noida, and Gurugram do not convert the same way. We split campaigns by audience maturity, geography, and service line so enterprise and local buyers are not forced into one funnel.",
      },
      {
        title: "Heavy competition on commercial keywords",
        description: "Delhi NCR agencies often chase the same vanity terms. We build coverage around bottom-funnel searches, neighborhood modifiers, and niche service combinations that convert faster.",
      },
      {
        title: "Slow enterprise sales cycles",
        description: "B2B and institutional deals in NCR need trust, not just traffic. We use case-study content, remarketing, and CRM-ready lead handling to support longer decision windows.",
      },
    ],
    growthMoves: [
      {
        title: "NCR keyword segmentation",
        description: "We separate Delhi, Noida, Gurugram, and pan-NCR search intent so landing pages and ads sound locally relevant instead of broad and interchangeable.",
      },
      {
        title: "Thought-leadership content for B2B buyers",
        description: "For consulting, SaaS, and enterprise services, we publish content that answers procurement-stage questions and supports sales conversations.",
      },
      {
        title: "Speed-to-lead automation",
        description: "When inbound volume rises, we connect forms, WhatsApp, and follow-up workflows so hot NCR leads do not go cold waiting for manual response.",
      },
    ],
    commercialHubs: ["Connaught Place", "Nehru Place", "Gurugram Cyber City", "Noida Sector 62", "Aerocity", "South Delhi"],
    faqs: [
      {
        question: "Do you work across Delhi, Noida, and Gurugram?",
        answer: "Yes. We treat Delhi NCR as a connected market but still build separate targeting, landing pages, and content for Delhi, Noida, Gurugram, and other high-intent pockets where buyer behavior differs.",
      },
      {
        question: "Is Delhi SEO different from national SEO?",
        answer: "Usually yes. Delhi SEO needs a stronger local angle, better internal linking between service and location pages, and a content strategy that reflects the industries and neighborhoods you actually sell into.",
      },
      {
        question: "What channels work best for Delhi NCR B2B brands?",
        answer: "SEO, LinkedIn content, Google Search, and remarketing usually work best for B2B in NCR. The right mix depends on deal size, sales cycle length, and whether the brand needs awareness or qualified pipeline first.",
      },
      {
        question: "Can you help with both lead generation and brand positioning?",
        answer: "Yes. For Delhi brands, we often run performance campaigns and authority-building content in parallel so the business can generate leads now while improving long-term brand trust.",
      },
      {
        question: "Where is your office, and can we meet in person?",
        answer: "We're at E-23, Harijan Basti, Delhi 110096, in East Delhi near the Noida border. Clients anywhere in Delhi NCR can meet us in person by appointment. Call or WhatsApp +91 93542 23369 to arrange a time.",
      },
      {
        question: "How much does digital marketing cost for a Delhi business?",
        answer: "Our monthly plans start at ₹25,000 for Starter, ₹55,000 for Growth and ₹1,20,000 for Scale, with lower monthly rates when billed annually. Ad spend is paid directly to Google or Meta and is separate from our fee. The pricing page has the details of each plan.",
      },
      {
        question: "Can you help my Delhi shop, clinic or service business show up on Google Maps?",
        answer: "Yes. Local SEO covers your Google Business Profile, reviews, listings and website. Start with our free local SEO audit scorecard to see where the gaps are, and ask us for a free review of your local presence.",
      },
    ],
    relatedLinks: [
      { label: "Take the free local SEO audit", href: "/free-local-seo-audit/" },
      { label: "Local SEO services", href: "/services/local-seo/" },
      { label: "Digital marketing in Noida", href: "/locations/noida/" },
      { label: "Digital marketing in Gurugram", href: "/locations/gurugram/" },
      { label: "View pricing options", href: "/pricing/" },
    ],
  },
  bangalore: {
    slug: "bangalore",
    name: "Bangalore",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "12.9716",
    lng: "77.5946",
    population: "13M+",
    currency: "INR",
    language: "English, Kannada, Hindi",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Bangalore",
    heroSubline:
      "India's Silicon Valley deserves the best digital marketing. We power growth for Bangalore startups, SaaS companies, and tech enterprises.",
    marketInsight:
      "Bengaluru is India's biggest startup and technology market, so SaaS, fintech and IT services brands compete for the same buyers and the same keywords. Content that shows real expertise and a clear point of view usually does better here than generic service pages.",
    whyUs:
      "From Koramangala startups to Whitefield enterprises — we understand Bangalore's tech-first audience and engineer growth with data and AI.",
    stats: [
      { value: "SaaS", label: "Market Context" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Testing" },
      { value: "CRO", label: "Lead Flow" },
    ],
    services: [
      { icon: "🔍", name: "Bangalore SEO Services", desc: "SaaS SEO, product-led growth content, and technical SEO for Bangalore's competitive tech market." },
      { icon: "📣", name: "LinkedIn Ads Bangalore", desc: "B2B lead generation targeting Bangalore's CXOs, VCs, and tech decision-makers on LinkedIn." },
      { icon: "📱", name: "Social Media Bangalore", desc: "Startup-friendly social strategies on Instagram, Twitter/X, and YouTube for Bangalore brands." },
      { icon: "🌐", name: "Web Design Bangalore", desc: "SaaS landing pages, portfolio sites, and e-commerce platforms for Bangalore's digital-first businesses." },
      { icon: "✍️", name: "Content Marketing Bangalore", desc: "Long-form SaaS content, case studies, and whitepapers for Bangalore's enterprise market." },
      { icon: "🤖", name: "AI Marketing Automation", desc: "Marketing automation pipelines powered by AI — built specifically for Bangalore's SaaS and tech companies." },
    ],
    industries: ["SaaS & Cloud", "FinTech", "HealthTech", "EdTech", "AI & ML", "E-commerce", "Gaming", "IoT & Hardware"],
    localChallenges: [
      {
        title: "Lots of traffic, not enough product-qualified leads",
        description: "Bangalore startups often scale channels before tightening messaging. We focus on ICP-fit queries, demo intent, and conversion paths that attract buyers instead of students or job seekers.",
      },
      {
        title: "SaaS competitors dominate category terms",
        description: "Generic software keywords are expensive and slow to rank. We target use-case, industry, and comparison content that is easier to win and far more likely to convert.",
      },
      {
        title: "Founders need speed, but data still matters",
        description: "Teams in Bangalore move quickly. We launch lean experiments fast, but we still validate what improves activation, demo quality, and CAC payback before scaling spend.",
      },
    ],
    growthMoves: [
      {
        title: "Problem-aware content clusters",
        description: "We create landing pages and blog content around the real pains your users search for, not just broad category phrases that every competitor targets.",
      },
      {
        title: "Demo-focused PPC architecture",
        description: "Campaigns are structured around lead quality, not vanity CPL. That means tighter keyword themes, stronger qualification on landing pages, and CRM feedback loops.",
      },
      {
        title: "Founder-brand + demand capture",
        description: "Bangalore buyers respond well when expertise is visible. We combine authority content with search and retargeting so the brand feels credible before the sales call.",
      },
    ],
    commercialHubs: ["Koramangala", "HSR Layout", "Indiranagar", "Whitefield", "Electronic City", "Outer Ring Road"],
    faqs: [
      {
        question: "Do you specialize in SaaS and startup marketing in Bangalore?",
        answer: "Yes. Bangalore is one of our strongest fits because many of the same growth problems repeat across SaaS, fintech, AI, and B2B services: weak ICP targeting, broad paid acquisition, and content that does not convert. We build around those realities.",
      },
      {
        question: "What is the best channel for Bangalore SaaS companies?",
        answer: "Usually a mix of SEO, bottom-funnel content, Google Search, remarketing, and founder-led authority building. The right mix depends on ACV, sales cycle, and whether the product is self-serve or demo-led.",
      },
      {
        question: "Can you improve lead quality, not just traffic?",
        answer: "Absolutely. For Bangalore startups, lead quality is often the real bottleneck. We optimize targeting, landing pages, qualification steps, and reporting around demos booked, SQLs, and revenue influence.",
      },
      {
        question: "How quickly can a Bangalore startup launch with TechGeekStudio?",
        answer: "Most teams can launch within one to two weeks if the offer, website access, and tracking stack are ready. We usually start with the channels that can produce learning fastest without locking the team into wasteful spend.",
      },
    ],
    relatedLinks: [
      { label: "PPC playbook for SaaS startups in Bangalore", href: "/blog/ppc-agency-for-saas-startups-bangalore-guide" },
      { label: "Shopify SEO growth playbook", href: "/blog/shopify-seo-agency-india-growth-playbook" },
      { label: "Explore our AI automation services", href: "/services/ai-automation" },
    ],
  },
  hyderabad: {
    slug: "hyderabad",
    name: "Hyderabad",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "17.3850",
    lng: "78.4867",
    population: "10M+",
    currency: "INR",
    language: "English, Telugu, Urdu",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Hyderabad",
    heroSubline:
      "AI-assisted digital marketing support for Hyderabad startups, service businesses, and local brands.",
    marketInsight:
      "Hyderabad combines a large IT and global capability centre base with strong pharma, life sciences and real estate sectors. B2B buyers here research carefully, so technical depth, evidence of past work and fast, credible websites carry real weight.",
    whyUs:
      "We help Hyderabad businesses improve search visibility, paid-media efficiency, social content systems, and lead tracking.",
    stats: [
      { value: "SEO", label: "Technical Cleanup" },
      { value: "Ads", label: "Budget Control" },
      { value: "Content", label: "Demand Capture" },
      { value: "Reports", label: "Weekly Signals" },
    ],
    services: [
      { icon: "🔍", name: "Hyderabad SEO Services", desc: "Local and national SEO for Hyderabad's pharma, IT, and real estate industries." },
      { icon: "📣", name: "Google Ads Hyderabad", desc: "High-conversion PPC campaigns for Hyderabad's competitive digital advertising landscape." },
      { icon: "📱", name: "Social Media Hyderabad", desc: "Telangana-focused social campaigns blending regional culture with global brand standards." },
      { icon: "🌐", name: "Web Design Hyderabad", desc: "Professional websites for Hyderabad's IT parks, pharma companies, and luxury brands." },
      { icon: "✍️", name: "Content Marketing", desc: "Bilingual content strategies (English + Telugu) for authentic Hyderabad audience connection." },
      { icon: "📊", name: "Analytics & ROI Tracking", desc: "Real-time dashboards showing exactly how your Hyderabad marketing budget performs." },
    ],
    industries: ["Pharma & Life Sciences", "IT & SaaS", "Real Estate", "Pearls & Jewelry", "F&B", "Healthcare", "Education"],
    localChallenges: [
      {
        title: "Pharma and IT buyers use completely different channels",
        description: "Hyderabad's economy runs on two very different buyer types. Pharma procurement teams research on Google and respond to LinkedIn. IT decision-makers in HITEC City prioritize case studies and referral trust. Running one campaign for both wastes budget on both sides.",
      },
      {
        title: "HITEC City keyword competition has intensified",
        description: "As more Hyderabad IT companies go digital, the same category terms get crowded fast. We focus on use-case keywords, comparison pages, and bottom-funnel intent that established competitors have not yet claimed.",
      },
      {
        title: "Telugu-language content gaps are leaving demand on the table",
        description: "Most agencies produce only English content for Hyderabad. But a significant share of local search and social engagement comes from Telugu speakers. Brands that fill this gap build trust and ranking advantages competitors cannot easily copy.",
      },
    ],
    growthMoves: [
      {
        title: "Industry-specific content clusters by vertical",
        description: "We build separate content clusters for pharma, IT, real estate, and healthcare — each mapped to its own buyer journey, search intent, and conversion path so Hyderabad brands stop trying to reach everyone with the same page.",
      },
      {
        title: "WhatsApp-first lead capture for local conversions",
        description: "Hyderabad's business community converts heavily on WhatsApp rather than web forms. We integrate WhatsApp Business into landing pages and ad campaigns so inbound intent reaches your team in the channel where they actually close.",
      },
      {
        title: "HITEC City B2B targeting via LinkedIn and Google",
        description: "For Hyderabad IT and SaaS companies, we combine LinkedIn lead gen ads targeting job titles at HITEC City addresses with Google Search campaigns aimed at procurement-stage queries — two channels that reinforce each other without duplicating spend.",
      },
    ],
    commercialHubs: ["HITEC City", "Banjara Hills", "Jubilee Hills", "Gachibowli", "Secunderabad", "Kukatpally"],
    faqs: [
      {
        question: "What industries does TechGeekStudio serve in Hyderabad?",
        answer: "We work across Hyderabad's major sectors: pharma and life sciences, IT and SaaS, real estate, healthcare, and education. Each vertical gets a tailored strategy rather than a generic digital marketing package because buyer behavior and conversion paths differ significantly between them.",
      },
      {
        question: "Can you help with Telugu-language SEO content?",
        answer: "Yes. We produce bilingual content strategies combining English and Telugu to capture a wider share of Hyderabad's search demand. Telugu-language content is particularly effective for local service businesses that want to build trust with customers who prefer their native language.",
      },
      {
        question: "How competitive is Google Ads in Hyderabad compared to Mumbai or Delhi?",
        answer: "Hyderabad CPCs are generally lower than Mumbai and Delhi for most categories, which means your budget stretches further if campaigns are built well. The exception is pharma and real estate, where national brands inflate costs. We manage around this by focusing on city-level and intent-specific keywords where competition is thinner.",
      },
      {
        question: "What is a realistic digital marketing budget for a Hyderabad SME?",
        answer: "Most Hyderabad businesses start between ₹15,000 and ₹40,000 per month for combined SEO and PPC, depending on category competition and target geography. Pharma and real estate typically need higher budgets due to competition, while IT services and education often see strong returns at the lower end if the offer is clear.",
      },
    ],
    relatedLinks: [
      { label: "Explore our SEO services", href: "/services/seo" },
      { label: "Google Ads management", href: "/services/ppc" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },
  chennai: {
    slug: "chennai",
    name: "Chennai",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "13.0827",
    lng: "80.2707",
    population: "11M+",
    currency: "INR",
    language: "English, Tamil",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Chennai",
    heroSubline:
      "Chennai's trusted AI-powered digital marketing partner for manufacturing, auto, IT, and healthcare brands.",
    marketInsight:
      "Chennai is a major centre for automotive manufacturing, IT services and healthcare, and many buyers search in both English and Tamil. Industrial and B2B brands here often win with detailed product and application content rather than broad awareness campaigns.",
    whyUs:
      "From Anna Nagar to OMR tech corridor — we deliver measurable growth for Chennai's diverse industrial and digital economy.",
    stats: [
      { value: "Auto", label: "Market Context" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Budget Control" },
      { value: "Reports", label: "Clear Tracking" },
    ],
    services: [
      { icon: "🔍", name: "Chennai SEO Services", desc: "Tamil-market SEO and national rankings for Chennai's manufacturing and IT sector." },
      { icon: "📣", name: "PPC Ads Chennai", desc: "Google and Meta PPC campaigns targeting Chennai's industrial decision-makers." },
      { icon: "📱", name: "Social Media Chennai", desc: "Tamil-audience-aware social media strategies blending culture with commerce." },
      { icon: "🌐", name: "Web Design Chennai", desc: "Responsive, conversion-optimized websites for Chennai's B2B and B2C businesses." },
      { icon: "✍️", name: "Content Marketing", desc: "Tamil + English content strategies for maximum reach across Tamil Nadu." },
      { icon: "📊", name: "Analytics & Growth", desc: "Monthly growth reports with actionable insights for Chennai market expansion." },
    ],
    industries: ["Automotive", "Manufacturing", "IT & BPO", "Healthcare", "Textiles", "Retail", "Real Estate"],
    localChallenges: [
      {
        title: "Manufacturing and B2B buyers research deeply before engaging",
        description: "Chennai's industrial and auto sector buyers compare three to five vendors before making contact. Thin landing pages and generic service descriptions lose them before a conversation even starts. We build content that answers procurement-stage questions and positions your offer clearly against alternatives.",
      },
      {
        title: "National auto and retail brands dominate category search terms",
        description: "Generic searches like 'car dealer Chennai' or 'IT company Chennai' are owned by national brands with large budgets. Local businesses win by ranking for neighborhood-specific and service-specific queries where intent is higher and competition is thinner.",
      },
      {
        title: "Tamil-language content is underused by most competitors",
        description: "Most digital agencies in Chennai produce only English content, leaving a large share of Tamil-language search demand unclaimed. Brands that invest in Tamil SEO and social content build a trust and visibility advantage that pure English competitors cannot quickly replicate.",
      },
    ],
    growthMoves: [
      {
        title: "Tamil and English dual-language content strategy",
        description: "We develop parallel content tracks in Tamil and English, each optimized for the search behavior and platform preferences of its audience. This doubles the footprint without doubling the workload, because the underlying research and structure is shared.",
      },
      {
        title: "Neighborhood and locality SEO for Chennai service businesses",
        description: "For businesses serving specific areas — Anna Nagar clinics, OMR IT companies, T. Nagar retailers — we build location-level pages and locally-referenced blog content that ranks for the searches your most accessible customers are already making.",
      },
      {
        title: "Export-facing content for Chennai's manufacturing sector",
        description: "Many Chennai manufacturers want to reach international buyers but have websites built only for domestic visitors. We create export-product pages, category content, and international SEO structures that help these businesses surface in global procurement searches.",
      },
    ],
    commercialHubs: ["Anna Nagar", "T. Nagar", "OMR (Old Mahabalipuram Road)", "Porur", "Guindy", "Ambattur Industrial Estate"],
    faqs: [
      {
        question: "Do you create Tamil-language SEO content for Chennai brands?",
        answer: "Yes. We build bilingual content strategies that cover both Tamil and English search demand. Tamil-language content is particularly effective for local service businesses, healthcare providers, and educational institutions where the primary customer speaks Tamil and trusts brands that communicate in their language.",
      },
      {
        question: "What channels work best for Chennai manufacturing and B2B companies?",
        answer: "For Chennai B2B, we typically recommend SEO for long-term category ownership, Google Search for active procurement demand, and LinkedIn for reaching senior decision-makers at target accounts. Email with a well-segmented database also performs well once you have the right inbound motion established.",
      },
      {
        question: "How do you help Chennai auto dealers compete with national brands online?",
        answer: "We shift focus from generic category terms — which national brands dominate — to locality-specific searches, inventory-level content, service booking pages, and Google Business Profile optimization. These create strong local visibility without needing national-level advertising budgets.",
      },
      {
        question: "What SEO timeline should Chennai businesses expect?",
        answer: "For competitive categories in Chennai, organic ranking improvements typically become visible within three to five months. Local-intent searches and long-tail content often move faster. We report monthly so you can see what is building even before rankings significantly shift.",
      },
    ],
    relatedLinks: [
      { label: "Explore our SEO services", href: "/services/seo" },
      { label: "Content marketing services", href: "/services/content-marketing" },
      { label: "Get a free consultation", href: "/contact" },
    ],
  },
  pune: {
    slug: "pune",
    name: "Pune",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "18.5204",
    lng: "73.8567",
    population: "7M+",
    currency: "INR",
    language: "English, Marathi, Hindi",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Pune",
    heroSubline:
      "AI-assisted digital marketing support for Pune startups, SaaS companies, education brands, and manufacturing firms.",
    marketInsight:
      "Pune mixes IT, automotive and manufacturing with a large education sector and an active startup scene. Education and B2B brands compete hard during admission and enquiry seasons, which makes campaign timing and landing-page quality especially important.",
    whyUs:
      "From Hinjewadi IT parks to FC Road restaurants, we support Pune businesses with practical search, paid media, content, and conversion systems.",
    stats: [
      { value: "SaaS", label: "Market Context" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Testing" },
      { value: "CRO", label: "Lead Flow" },
    ],
    services: [
      { icon: "🔍", name: "Pune SEO Services", desc: "Improve visibility for Pune business searches and high-intent local demand." },
      { icon: "📣", name: "Google Ads Pune", desc: "Optimized PPC campaigns for Pune's competitive education, IT, and auto sectors." },
      { icon: "📱", name: "Social Media Pune", desc: "Youth-focused campaigns for Pune's massive student and young professional demographic." },
      { icon: "🌐", name: "Web Design Pune", desc: "Startup-grade websites with conversion optimization for Pune's entrepreneurial ecosystem." },
      { icon: "✍️", name: "Content Marketing", desc: "Educational content, blogs, and case studies that position Pune brands as industry leaders." },
      { icon: "📊", name: "Performance Marketing", desc: "Full-funnel Pune marketing with transparent ROI tracking and weekly reports." },
    ],
    industries: ["Education & Coaching", "Automotive", "IT & SaaS", "Manufacturing", "Healthcare", "F&B", "Real Estate"],
    localChallenges: [
      {
        title: "Pune's student population dilutes B2B and premium lead quality",
        description: "Campaigns targeting 'digital marketing' or 'MBA course Pune' attract a mix of genuine buyers and students researching for projects. Without careful negative keyword work, audience segmentation, and qualification steps in the conversion path, ad budgets burn on unqualified clicks.",
      },
      {
        title: "Hinjewadi and Kharadi IT companies need a fundamentally different strategy than Pune retail",
        description: "IT park professionals in Pune are digitally sophisticated, skeptical of generic ads, and respond to proof and specificity. Retail and food-and-beverage brands in Koregaon Park and FC Road need completely different creative, tone, and channel mix. Treating the city as one market causes both to underperform.",
      },
      {
        title: "Education sector competition floods Pune's paid search landscape",
        description: "During admissions season, Pune coaching institutes and universities push CPCs to levels that make ROI difficult for smaller players. We help education brands shift budget toward SEO, social, and conversion-optimized landing pages that reduce dependence on auction-driven ad spend.",
      },
    ],
    growthMoves: [
      {
        title: "Segment campaigns by buyer type — student, professional, B2B",
        description: "We build separate keyword themes, landing pages, and audience lists for Pune's three main buyer groups. Students see one message. Working professionals researching upskilling see another. B2B buyers evaluating vendors see something entirely different. The segmentation improves conversion rates without increasing budgets.",
      },
      {
        title: "LinkedIn targeting for Hinjewadi and Kharadi IT professionals",
        description: "Pune's IT corridors contain a dense concentration of senior professionals who respond to LinkedIn content and lead gen campaigns. We build employer brand, thought leadership, and lead generation strategies specifically for this audience segment, which is underserved by most local agencies.",
      },
      {
        title: "Education admission-season SEO to reduce paid dependency",
        description: "For Pune's education brands, we build topical content clusters around course comparisons, career outcomes, and admission guides so the brand ranks organically during peak season. This reduces the pressure to outbid competitors in expensive paid auctions when everyone is chasing the same traffic.",
      },
    ],
    commercialHubs: ["Hinjewadi IT Park", "Kharadi", "Koregaon Park", "FC Road", "Viman Nagar", "Baner"],
    faqs: [
      {
        question: "How do you separate student traffic from qualified leads in Pune campaigns?",
        answer: "We use negative keyword lists, audience exclusions, and conversion path design to filter out research and student traffic. Qualifying questions on landing pages, intent-based bidding, and age or professional targeting on social platforms help ensure budget reaches people who are actually ready to buy or enroll.",
      },
      {
        question: "What digital channels work best for Pune's IT park companies?",
        answer: "For B2B IT companies in Hinjewadi and Kharadi, LinkedIn content and lead gen campaigns combined with Google Search for bottom-funnel queries typically produce the best pipeline quality. We often pair this with case study content that supports the longer enterprise sales cycles Pune's IT sector typically involves.",
      },
      {
        question: "Is SEO in Pune significantly different from Mumbai SEO?",
        answer: "The technical approach is the same, but keyword strategy, content topics, and competitive context differ. Pune has its own commercial clusters, industries, and local search patterns. A Mumbai-first content strategy transplanted to Pune will miss the specific demand signals that Pune buyers generate.",
      },
      {
        question: "Do you help Pune education brands with admissions lead generation?",
        answer: "Yes. We work with coaching institutes, universities, and professional training brands across Pune. The focus is always on qualified inquiries, not just volume — because education brands need enrolled students, not curious browsers. We build campaigns, landing pages, and lead qualification flows designed for that conversion goal specifically.",
      },
    ],
    relatedLinks: [
      { label: "Explore our PPC services", href: "/services/ppc" },
      { label: "Content marketing for education brands", href: "/services/content-marketing" },
      { label: "Book a strategy call", href: "/contact" },
    ],
  },
  ahmedabad: {
    slug: "ahmedabad",
    name: "Ahmedabad",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "23.0225",
    lng: "72.5714",
    population: "8M+",
    currency: "INR",
    language: "English, Gujarati, Hindi",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Ahmedabad",
    heroSubline:
      "Digital marketing support for Gujarat textile, diamond, pharma, and B2B brands going digital.",
    marketInsight:
      "Ahmedabad is Gujarat's commercial centre, with strong textile, chemical, pharma and trading businesses, many of them family-run and selling across India and abroad. Export-focused brands benefit from search and content that work for international buyers as well as local ones.",
    whyUs:
      "We understand Ahmedabad's business culture — relationship-first, ROI-focused, and results-driven. That's exactly how we market.",
    stats: [
      { value: "B2B", label: "Lead Quality" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Testing" },
      { value: "Reports", label: "Clear Tracking" },
    ],
    services: [
      { icon: "🔍", name: "Ahmedabad SEO", desc: "Improve visibility for Gujarat business keywords and B2B search intent." },
      { icon: "📣", name: "Google Ads Ahmedabad", desc: "Targeted PPC for Ahmedabad's export-focused businesses and domestic retailers." },
      { icon: "📱", name: "Social Media Ahmedabad", desc: "Gujarati-language social campaigns reaching Ahmedabad's business community." },
      { icon: "🌐", name: "Web Design Ahmedabad", desc: "B2B-focused websites for textile, pharma, and manufacturing companies in Gujarat." },
      { icon: "✍️", name: "Export Marketing", desc: "International-facing content marketing for Ahmedabad's export businesses." },
      { icon: "📊", name: "Analytics & Growth", desc: "Clear reporting showing exactly how digital marketing grows your Ahmedabad business." },
    ],
    industries: ["Textiles & Garments", "Diamonds & Jewelry", "Pharma & Chemicals", "Auto Ancillary", "FMCG", "Real Estate"],
    localChallenges: [
      {
        title: "Ahmedabad B2B buyers want proof before they engage",
        description: "Textile, pharma, and chemical buyers in Gujarat compare suppliers carefully and rarely fill out generic contact forms. Trust signals — certifications, export records, client logos, product specifications — need to be visible on the first page they land on. Without these, traffic leaves without converting.",
      },
      {
        title: "Export marketing needs two different audiences simultaneously",
        description: "Many Ahmedabad businesses want both domestic buyers and international importers. These audiences have different search behavior, language preferences, and buying signals. A single website and content strategy rarely serves both well without deliberate segmentation.",
      },
      {
        title: "Digital marketing adoption is uneven across industries",
        description: "Ahmedabad's younger founders in SaaS and consumer brands are digital-first. But traditional textile and chemical businesses often have strong products with weak digital presence. The opportunity is significant, but it requires building from scratch rather than optimizing an existing digital foundation.",
      },
    ],
    growthMoves: [
      {
        title: "B2B catalogue pages with export-focused SEO",
        description: "We build structured product and capability pages with specifications, certifications, MOQ information, and export experience signals so Ahmedabad manufacturers appear in international procurement searches. This is category-level content most competitors have not invested in.",
      },
      {
        title: "WhatsApp Business integration for trade inquiry conversion",
        description: "Ahmedabad's B2B community closes business heavily on WhatsApp. We integrate WhatsApp Business into landing pages, Google Business Profiles, and ad campaigns so trade inquiries reach your team in the fastest, most trusted channel for Gujarat's business culture.",
      },
      {
        title: "Gujarati and English content for local brand trust",
        description: "Publishing Gujarati-language content alongside English builds credibility with local buyers and creates search visibility that purely English-language competitors cannot capture. We create this content efficiently by building shared research foundations and publishing in both languages from the same brief.",
      },
    ],
    commercialHubs: ["GIFT City", "Maninagar", "CG Road", "Navrangpura", "Satellite", "Gandhinagar"],
    faqs: [
      {
        question: "Do you work with Ahmedabad export and manufacturing businesses?",
        answer: "Yes. We support textile, pharma, chemical, and auto ancillary exporters in Ahmedabad with B2B content strategies, product-level SEO, and Google Ads campaigns that reach both domestic buyers and international importers. The approach differs significantly from consumer-facing campaigns and we treat it accordingly.",
      },
      {
        question: "Can you create Gujarati-language digital marketing content?",
        answer: "Yes. We produce bilingual Gujarati and English content for Ahmedabad brands targeting local buyers, regional distributors, and Gujarat-based decision-makers. Gujarati content builds trust and search visibility that most agencies are not providing, which creates a meaningful advantage for early movers.",
      },
      {
        question: "What digital channels work best for Ahmedabad B2B companies?",
        answer: "Google Search for procurement-intent queries, SEO for product and capability pages, WhatsApp Business for inquiry handling, and LinkedIn for reaching decision-makers at target accounts typically perform best. Email marketing also works well for existing customer retention and cross-sell once you have a clean list.",
      },
      {
        question: "How does GIFT City's growth affect digital marketing opportunities in Ahmedabad?",
        answer: "GIFT City is attracting fintech, banking, and financial services firms that have strong digital marketing budgets and relatively low local competition for search terms. For these businesses, early SEO investment and Google Ads presence can establish category ownership before the market fills with well-funded competitors.",
      },
    ],
    relatedLinks: [
      { label: "Explore our SEO services", href: "/services/seo" },
      { label: "Web design for B2B businesses", href: "/services/web-design" },
      { label: "Get a free consultation", href: "/contact" },
    ],
  },
  kolkata: {
    slug: "kolkata",
    name: "Kolkata",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "22.5726",
    lng: "88.3639",
    population: "15M+",
    currency: "INR",
    language: "English, Bengali, Hindi",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Kolkata",
    heroSubline:
      "Kolkata's rising AI-powered digital marketing agency. Helping Bengal's jute, tea, IT, and retail brands conquer digital.",
    marketInsight:
      "Kolkata is eastern India's main commercial hub, with established trading, manufacturing, education and healthcare businesses and a growing IT sector. Bengali and English search both matter, and many categories are less crowded online than in Mumbai or Bengaluru.",
    whyUs:
      "From Park Street startups to Salt Lake IT companies, we support Kolkata brands with practical SEO, content, ads, and reporting systems.",
    stats: [
      { value: "Local", label: "Search Context" },
      { value: "Content", label: "Bengali + English" },
      { value: "PPC", label: "Budget Control" },
      { value: "CRO", label: "Lead Flow" },
    ],
    services: [
      { icon: "🔍", name: "Kolkata SEO Services", desc: "Bengali-market SEO and national rankings for Kolkata's growing digital economy." },
      { icon: "📣", name: "PPC Ads Kolkata", desc: "Cost-effective Google and Meta campaigns for Kolkata's price-conscious market." },
      { icon: "📱", name: "Social Media Kolkata", desc: "Bengali-culture-aware campaigns that genuinely resonate with Kolkata's audience." },
      { icon: "🌐", name: "Web Design Kolkata", desc: "Modern, fast websites for Kolkata's traditional businesses going digital." },
      { icon: "✍️", name: "Content Marketing", desc: "Bengali and English content strategies for authentic Kolkata audience engagement." },
      { icon: "📊", name: "Growth Analytics", desc: "Data-first reporting with insights specific to the Kolkata market." },
    ],
    industries: ["Jute & Textiles", "Tea Industry", "IT & BPO", "Healthcare", "Retail & FMCG", "Education", "Real Estate"],
    localChallenges: [
      {
        title: "Kolkata buyers respond to trust signals, not pressure tactics",
        description: "Kolkata's business community values relationships, quality, and credibility over urgency-driven marketing. Hard-sell copy and aggressive retargeting tend to underperform here. Content that demonstrates expertise, shows real results, and builds familiarity over time converts better than short-cycle acquisition funnels.",
      },
      {
        title: "Bengali-language content is almost entirely absent from competitors",
        description: "Despite Bengali being the primary language for a large share of Kolkata's population, very few businesses invest in Bengali-language digital content. This creates significant organic and social visibility opportunities for brands willing to build in their customers' native language.",
      },
      {
        title: "Salt Lake's IT sector is talent-competitive, not just client-competitive",
        description: "For Kolkata's IT and technology companies, digital marketing is as much about attracting and retaining skilled professionals as it is about winning clients. Employer brand content, culture storytelling, and LinkedIn presence matter as much as lead generation in this market.",
      },
    ],
    growthMoves: [
      {
        title: "Review-driven trust building for Kolkata's credibility-first buyers",
        description: "We prioritize building review volume across Google Business Profile, Justdial, and sector-specific platforms. In Kolkata's market, a strong review presence often does more conversion work than a larger ad budget, because buyers check social proof before they pick up the phone.",
      },
      {
        title: "Bengali-first content for authentic audience connection",
        description: "We produce Bengali-language blog posts, social captions, and landing pages for Kolkata businesses that want to speak to their local audience in the language they trust most. This content builds ranking advantages that competitors cannot replicate without making the same long-term investment.",
      },
      {
        title: "Employer brand and culture content for Salt Lake tech companies",
        description: "For Kolkata IT and service firms competing for skilled talent, we build content that showcases team culture, project quality, and growth opportunities. LinkedIn is the primary channel, supported by career-focused SEO content that attracts candidates who research employers before applying.",
      },
    ],
    commercialHubs: ["Park Street", "Salt Lake Sector V", "Rajarhat New Town", "Esplanade", "Dalhousie Square", "Behala"],
    faqs: [
      {
        question: "Do you create Bengali-language digital marketing content for Kolkata businesses?",
        answer: "Yes. We build bilingual Bengali and English content strategies for Kolkata brands targeting local buyers, community audiences, and regional customers across West Bengal. Bengali content performs particularly well for healthcare, retail, education, and local service businesses where trust and language familiarity drive conversion.",
      },
      {
        question: "Which Kolkata industries typically see the strongest digital marketing results?",
        answer: "We see strong returns in healthcare, education, retail, professional services, and IT services. Real estate and hospitality also perform well when campaigns are structured around neighborhood-level intent and qualified inquiry generation rather than raw traffic volume.",
      },
      {
        question: "Is PPC cost-effective in Kolkata compared to Mumbai or Delhi?",
        answer: "Generally yes. Kolkata CPCs are lower across most categories, which means the same budget produces more clicks and more data for optimization. The key is ensuring landing pages and conversion flows are strong enough to turn that traffic advantage into actual leads and sales.",
      },
      {
        question: "How do you build trust with Kolkata's traditional business community?",
        answer: "We focus on content depth, transparent communication, and results-based reporting rather than quick wins and vanity metrics. For traditional businesses, case studies, client references, and consistent reporting over a three to six month horizon build the kind of relationship that sustains long-term marketing partnerships.",
      },
    ],
    relatedLinks: [
      { label: "Content marketing services", href: "/services/content-marketing" },
      { label: "Social media marketing", href: "/services/social-media" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },

  noida: {
    slug: "noida",
    name: "Noida",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "28.5355",
    lng: "77.3910",
    population: "6.4M+",
    currency: "INR",
    language: "English, Hindi",
    timezone: "IST (UTC+5:30)",
    heroHeadline: "Digital Marketing Agency in Noida",
    heroSubline:
      "Noida's AI-powered digital marketing partner. Helping IT companies, startups, and D2C brands dominate search, paid, and social in NCR's fastest-growing tech corridor.",
    marketInsight:
      "Noida and Greater Noida combine IT parks, electronics and manufacturing units, large real estate projects and a growing startup base, alongside residential sectors that search for everyday local services. Many Noida businesses compete with Delhi-branded results, so Noida-specific pages and profiles matter.",
    whyUs:
      "Our office in East Delhi is a short drive from Noida, so Noida is part of our home market. From Sector 62's IT parks to Greater Noida's new commercial zones, we build search-first strategies for Noida's tech-savvy buyers.",
    officeNote:
      "We work from East Delhi, near the Noida border and a short drive from Sector 18 and Sector 62, so Noida clients can meet us in person by appointment.",
    localProof: [
      { name: "ROF Gurugram", href: "https://rofgurugram.in", note: "Search-ready project site for a Gurugram real estate group" },
      { name: "M3M The Line", href: "https://m3m-theline.in", note: "Website for a commercial project in Sector 72, Gurugram" },
      { name: "Ganga Developers", href: "https://gangadevelopers.in", note: "Website for a Gurugram residential developer" },
      { name: "AutoNexus", href: "https://autonexus.in", note: "Website for a car detailing and PPF studio in Gurugram" },
    ],
    stats: [
      { value: "IT", label: "Market Context" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Media" },
      { value: "CRO", label: "Lead Flow" },
    ],
    services: [
      { icon: "🔍", name: "Noida SEO Services", desc: "Rank for high-intent keywords like 'digital marketing agency Noida' and tech service terms across the NCR corridor." },
      { icon: "📣", name: "PPC Advertising Noida", desc: "Google, Meta & LinkedIn campaigns built for Noida's IT procurement teams and B2C audiences in Sector 18 and beyond." },
      { icon: "📱", name: "Social Media Noida", desc: "Campaigns that resonate with Noida's young professional and startup crowd across LinkedIn, Instagram, and WhatsApp." },
      { icon: "🌐", name: "Web Design Noida", desc: "Conversion-focused websites for IT firms, real estate developers, and D2C brands operating out of Noida." },
      { icon: "✍️", name: "Content Marketing Noida", desc: "Thought-leadership and pillar content for SaaS, fintech, and edtech companies targeting national buyers from a Noida base." },
      { icon: "🤖", name: "AI Automation Noida", desc: "CRM workflows, lead scoring, and chatbot systems for Noida's IT and startup ecosystem." },
    ],
    industries: ["IT & ITeS", "SaaS & Startups", "Real Estate", "Manufacturing", "Film & Media", "EdTech", "D2C & E-Commerce"],
    localChallenges: [
      {
        title: "Standing out in a saturated IT market",
        description: "Noida has a dense cluster of IT services companies. Generic positioning and templated websites produce near-zero differentiation. We build content strategies that highlight unique delivery models, client outcomes, and tech specializations — making Noida IT brands visible and credible to national and global buyers.",
      },
      {
        title: "Delhi overshadowing Noida search presence",
        description: "Many Noida businesses lose search traffic to Delhi-branded competitors even when buyers are physically in Sector 62 or Greater Noida. We build dedicated Noida-specific landing pages, local citation networks, and geo-targeted campaigns so your brand captures NCR intent at every sub-market level.",
      },
      {
        title: "Long B2B decision cycles in enterprise IT",
        description: "Enterprise procurement in Noida's IT sector involves multiple stakeholders and long sales cycles. We build content and remarketing workflows that keep your brand present throughout the evaluation window — so when the decision is made, you're the recognized choice.",
      },
    ],
    growthMoves: [
      {
        title: "Sector-specific landing pages",
        description: "We create dedicated pages targeting Noida's commercial micro-markets — Sector 62 IT corridor, Sector 18 retail, Greater Noida West, and Film City — so your brand appears hyper-relevant regardless of where in Noida your buyer is searching from.",
      },
      {
        title: "LinkedIn-first B2B pipeline for IT firms",
        description: "Noida's IT companies have outsized opportunity on LinkedIn given the density of CTOs, procurement heads, and decision-makers in the area. We combine thought leadership, outreach sequences, and lead gen forms to build a consistent B2B pipeline.",
      },
      {
        title: "Performance automation for high-volume leads",
        description: "For real estate and D2C brands in Noida where lead volume is high, we implement AI-based lead scoring, WhatsApp automation, and CRM routing so no hot lead goes cold waiting for manual response.",
      },
    ],
    commercialHubs: ["Sector 62 IT Corridor", "Sector 18 Shopping District", "Sector 63 Tech Park", "Greater Noida West", "Film City Sector 16A", "Sector 135 New Commercial"],
    faqs: [
      {
        question: "Do you serve both Noida and Greater Noida clients?",
        answer: "Yes. We work across the entire Noida–Greater Noida belt including Sector 62/63 IT parks, Sector 18 commercial zone, Knowledge Park in Greater Noida, and Noida Expressway business corridors. Campaigns are geo-targeted to the specific sub-market each client serves.",
      },
      {
        question: "How competitive is SEO for digital marketing terms in Noida?",
        answer: "It depends on the term. Searches that name Noida or a specific sector are usually less contested than Delhi-wide or national terms, so they are often where a well-structured campaign makes progress first. We target both Noida-specific long-tail searches and broader NCR terms, and report on what is moving each month.",
      },
      {
        question: "What works best for Noida IT companies trying to win national clients?",
        answer: "A combination of SEO-optimized case study content, LinkedIn thought leadership, and Google Search campaigns targeting national service keywords performs consistently well. Social proof in the form of named client results converts better than generic claims in this highly competitive vertical.",
      },
      {
        question: "Can you help a Noida startup with both growth marketing and brand building?",
        answer: "Yes. Many Noida startups need both immediate lead generation and longer-term brand recognition. We typically structure an engagement with performance campaigns running in parallel with content and SEO so the business generates revenue now while building compounding organic authority.",
      },
      {
        question: "Can we meet you in person in Noida?",
        answer: "Yes. Our office is in East Delhi, near the Noida border, so meetings in Noida or at our office are easy to arrange. Call or WhatsApp +91 93542 23369 to set a time.",
      },
      {
        question: "How much does digital marketing cost for a Noida business?",
        answer: "Our monthly plans start at ₹25,000 for Starter, ₹55,000 for Growth and ₹1,20,000 for Scale, with lower monthly rates when billed annually. Ad spend is paid directly to Google or Meta and is separate from our fee. The pricing page has the details of each plan.",
      },
    ],
    relatedLinks: [
      { label: "Take the free local SEO audit", href: "/free-local-seo-audit/" },
      { label: "Digital marketing in Delhi", href: "/locations/delhi/" },
      { label: "Digital marketing in Gurugram", href: "/locations/gurugram/" },
      { label: "AI agent development", href: "/services/ai-agents/" },
      { label: "View our pricing", href: "/pricing/" },
    ],
  },

  gurugram: {
    slug: "gurugram",
    name: "Gurugram",
    country: "India",
    countryCode: "IN",
    region: "india",
    regionLabel: "India",
    lat: "28.4595",
    lng: "77.0266",
    population: "NCR",
    currency: "INR",
    language: "English, Hindi",
    timezone: "IST (UTC+5:30)",
    hubOnly: true,
    heroHeadline: "Digital Marketing Agency in Gurugram",
    heroSubline:
      "SEO, Google Ads, websites and lead tracking for Gurugram businesses, from a Delhi NCR team that has built sites for Gurugram developers and service brands.",
    marketInsight:
      "Gurugram is NCR's corporate centre, home to many multinational offices, consulting firms and startups, and one of India's most active real estate markets. Property, automotive and premium service brands compete for the same buyers, so both paid search costs and the quality of landing pages matter.",
    whyUs:
      "We've designed and built websites for Gurugram real estate developers and service businesses, and we work from East Delhi, so a meeting in Gurugram is a normal part of a project rather than a special trip.",
    officeNote:
      "We work from East Delhi and meet Gurugram clients in person when a project needs it. Day-to-day work runs on shared reports, calls and WhatsApp, the same way it does for our clients elsewhere.",
    localProof: [
      { name: "Ganga Developers", href: "https://gangadevelopers.in", note: "Website for a Gurugram residential developer" },
      { name: "ROF Gurugram", href: "https://rofgurugram.in", note: "Search-ready project site for a Gurugram real estate group" },
      { name: "M3M Antalya Hills", href: "https://m3mantalyahills.in", note: "Project website for a Gurugram villa and apartment development" },
      { name: "M3M The Line", href: "https://m3m-theline.in", note: "Website for a commercial project in Sector 72" },
      { name: "Smartworld Developers", href: "https://smartworld-developers.in", note: "Brand site for projects across Gurugram sectors" },
      { name: "AutoNexus", href: "https://autonexus.in", note: "Website for a car detailing and PPF studio" },
    ],
    stats: [
      { value: "NCR", label: "Home Region" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Media" },
      { value: "CRO", label: "Lead Flow" },
    ],
    services: [
      { icon: "🏙️", name: "Real Estate Marketing Gurugram", desc: "Project websites, launch landing pages and Google Ads built around specific sectors, budgets and buyer questions." },
      { icon: "🔍", name: "Gurugram SEO Services", desc: "Service and location pages, technical fixes and content for searches that name Gurugram, its sectors and nearby areas." },
      { icon: "📣", name: "Google Ads Gurugram", desc: "Search and Performance Max campaigns with tight location targeting, call tracking and regular search-term reviews." },
      { icon: "📍", name: "Local SEO Gurugram", desc: "Google Business Profile setup, reviews routine and consistent listings for clinics, studios and service businesses." },
      { icon: "🌐", name: "Web Design Gurugram", desc: "Fast, mobile-first websites with clear enquiry paths, built for teams that need to update them without a developer." },
      { icon: "📊", name: "Lead Tracking & CRM", desc: "Forms, calls and WhatsApp enquiries tracked to their source and routed to your team, so every lead gets a reply." },
    ],
    industries: ["Real Estate", "Automotive", "Consulting & Professional Services", "SaaS & Startups", "Healthcare & Clinics", "Hospitality", "Retail & D2C"],
    localChallenges: [
      {
        title: "Expensive, crowded real estate searches",
        description: "Project and builder searches in Gurugram attract portals, channel partners and developers at once. We focus on project-specific pages, sector-level searches and landing pages that answer pricing, possession and location questions, so paid clicks have somewhere useful to land.",
      },
      {
        title: "Lead quality, not just lead volume",
        description: "Cheap lead forms bring in people who never pick up the phone. We add qualifying questions, call tracking and quick follow-up so your sales team spends time on buyers who are ready to talk.",
      },
      {
        title: "Delhi and portal results crowding out local brands",
        description: "Many Gurugram searches show Delhi agencies, listing portals and directories first. Gurugram-specific pages, a complete Business Profile and consistent listings help a local business show up for the searches that name its area.",
      },
    ],
    growthMoves: [
      {
        title: "Sector and project landing pages",
        description: "Separate pages for key sectors, projects or service areas, such as Golf Course Extension Road or Sohna Road, with details a buyer actually checks before calling.",
      },
      {
        title: "Tracked calls and WhatsApp enquiries",
        description: "Every call and WhatsApp click is recorded against the campaign or page that produced it, so budget moves toward what brings real conversations.",
      },
      {
        title: "Local profile and reviews routine",
        description: "For clinics, studios and service businesses, a complete Google Business Profile and a steady routine for asking customers for reviews.",
      },
    ],
    commercialHubs: ["Cyber City", "Golf Course Road", "Golf Course Extension Road", "Sohna Road", "Udyog Vihar", "Dwarka Expressway"],
    faqs: [
      {
        question: "Have you worked with Gurugram businesses before?",
        answer: "Yes. We've designed and built websites for Gurugram real estate developers and projects, including Ganga Developers, ROF Gurugram, M3M Antalya Hills, M3M The Line and Smartworld Developers, and for AutoNexus, a car detailing studio. You can open the live sites from this page or our portfolio.",
      },
      {
        question: "Can we meet you in Gurugram?",
        answer: "Yes. We work from East Delhi and meet Gurugram clients in person when a project needs it, for example at kickoff or for a strategy review. Everyday work runs on calls, shared reports and WhatsApp.",
      },
      {
        question: "Do you run Google Ads for real estate projects in Gurugram?",
        answer: "Yes. We build project landing pages, set up conversion and call tracking, target the right locations and review search terms regularly so budget isn't spent on job seekers, rental searches or portal traffic you don't want.",
      },
      {
        question: "How much does digital marketing cost for a Gurugram business?",
        answer: "Our monthly plans start at ₹25,000 for Starter, ₹55,000 for Growth and ₹1,20,000 for Scale, with lower monthly rates when billed annually. Ad spend is paid directly to Google or Meta and is separate from our fee. The pricing page has the details of each plan.",
      },
      {
        question: "Can you help a Gurugram clinic or service business show up on Google Maps?",
        answer: "Yes. Local SEO covers your Google Business Profile, reviews, listings and website. You can start with our free local SEO audit scorecard to see where the gaps are, and ask us for a free review.",
      },
    ],
    relatedLinks: [
      { label: "Take the free local SEO audit", href: "/free-local-seo-audit/" },
      { label: "Digital marketing for real estate", href: "/industries/real-estate/" },
      { label: "Digital marketing in Delhi", href: "/locations/delhi/" },
      { label: "Digital marketing in Noida", href: "/locations/noida/" },
      { label: "View pricing options", href: "/pricing/" },
    ],
  },

  // ─── MIDDLE EAST ──────────────────────────────────────────────────────────────
  dubai: {
    slug: "dubai",
    name: "Dubai",
    country: "United Arab Emirates",
    countryCode: "AE",
    region: "middle-east",
    regionLabel: "Middle East",
    lat: "25.2048",
    lng: "55.2708",
    population: "3.6M+",
    currency: "AED",
    language: "English, Arabic",
    timezone: "GST (UTC+4)",
    heroHeadline: "Digital Marketing Agency in Dubai",
    heroSubline:
      "AI-assisted digital marketing support for UAE startups, luxury brands, and e-commerce businesses.",
    marketInsight:
      "Dubai's digital ad market reached AED 5.2B in 2024. With 99% internet penetration and a tech-savvy expat population, Dubai offers exceptional digital marketing ROI.",
    whyUs:
      "From DIFC fintech companies to JBR luxury teams, we build practical SEO, PPC, social, and conversion systems for UAE market complexity.",
    stats: [
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Spend Control" },
      { value: "Luxury", label: "Positioning" },
      { value: "Bilingual", label: "Content Support" },
    ],
    services: [
      { icon: "🔍", name: "Dubai SEO Services", desc: "Improve visibility for Dubai and UAE commercial search terms." },
      { icon: "📣", name: "Google Ads Dubai", desc: "UAE-market optimized Google and Meta campaigns targeting Dubai's premium demographics." },
      { icon: "📱", name: "Social Media Dubai", desc: "Instagram, Snapchat & TikTok campaigns for Dubai's trend-conscious, affluent audience." },
      { icon: "🌐", name: "Web Design Dubai", desc: "Luxury-grade websites with Arabic RTL support for Dubai's premium market." },
      { icon: "✍️", name: "Content Marketing Dubai", desc: "Bilingual (English/Arabic) content strategies for Dubai's multicultural market." },
      { icon: "📊", name: "Performance Marketing", desc: "Transparent ROI reporting in AED/USD for every Dubai campaign we run." },
    ],
    industries: ["Luxury & Fashion", "Real Estate", "Hospitality & Tourism", "FinTech", "E-commerce", "Healthcare", "F&B"],
    localChallenges: [
      {
        title: "Dubai CPCs in luxury, real estate, and legal are among the highest globally",
        description: "Keywords like 'Dubai property investment' or 'luxury villa Dubai' regularly see CPCs above AED 50. Without precise audience targeting, tight negative keyword management, and landing pages built for premium buyers, budgets disappear without producing qualified pipeline.",
      },
      {
        title: "Arabic and English content require very different brand tone management",
        description: "Brands that simply translate English content into Arabic miss the cultural expectations that Arabic-speaking buyers have for communication style, trust signals, and visual presentation. Authentic bilingual marketing in Dubai requires separate content briefs, not just translation of the English versions.",
      },
      {
        title: "Expat-first and local-first strategies produce completely different results",
        description: "Dubai's population is roughly 85% expatriates with diverse nationalities, languages, and buying behaviors. A campaign targeting Emirati luxury buyers requires entirely different creative, messaging, and channels than one targeting South Asian expat entrepreneurs or European high-net-worth individuals.",
      },
    ],
    growthMoves: [
      {
        title: "Luxury-grade landing pages built for Dubai's premium buyer expectations",
        description: "Dubai's high-value buyers judge credibility instantly from page quality. We design and build landing pages with premium aesthetics, social proof from credible sources, and conversion journeys that match the slow, considered decision-making process of large purchases — not generic CTAs built for impulse buys.",
      },
      {
        title: "Bilingual SEO and content strategy for Dubai's dual-language market",
        description: "We build separate Arabic and English content tracks, each with its own keyword research, on-page structure, and publication cadence. This doubles organic visibility without requiring twice the budget, because the research and planning infrastructure is shared across both language streams.",
      },
      {
        title: "WhatsApp and Instagram-first conversion paths for the UAE market",
        description: "Dubai buyers — especially in real estate, hospitality, and luxury retail — prefer WhatsApp for initial inquiries and Instagram for discovery. We build campaigns with these channel preferences wired in from the start, using WhatsApp Business API integration and Instagram-native creative that actually converts.",
      },
    ],
    commercialHubs: ["DIFC", "Downtown Dubai", "Business Bay", "Dubai Marina", "JBR (Jumeirah Beach Residence)", "Jumeirah"],
    faqs: [
      {
        question: "Can an India-based agency effectively market to Dubai's premium audience?",
        answer: "Yes, when the strategy is built specifically for the UAE market. We adapt messaging, design standards, cultural references, content tone, and landing page structure to what Dubai buyers actually expect. We have worked with UAE-facing brands and understand the difference between India-market defaults and what builds credibility in the Emirates.",
      },
      {
        question: "Do you create Arabic-language content for UAE campaigns?",
        answer: "Yes. We produce bilingual Arabic and English content for Dubai brands that want to reach both expatriate and Emirati audiences. Arabic content is written with authentic cultural tone rather than direct translation, which is the difference between content that builds trust and content that signals it was made by someone who doesn't understand the market.",
      },
      {
        question: "What industries see the strongest digital marketing ROI in Dubai?",
        answer: "Real estate, hospitality, luxury retail, healthcare, and financial services consistently produce strong ROI when campaigns are structured correctly. E-commerce is growing fast. Legal and professional services have high CPCs but also high lifetime customer value, which makes the economics work if qualification is handled well.",
      },
      {
        question: "How much should a Dubai SME budget for Google Ads?",
        answer: "Most Dubai businesses start at AED 5,000 to AED 15,000 per month in ad spend, depending on industry and competition. Real estate and luxury categories often need higher investment. The key is ensuring landing pages and follow-up systems convert the traffic before scaling spend — Dubai clicks are too expensive to waste on weak conversion journeys.",
      },
    ],
    relatedLinks: [
      { label: "PPC and Google Ads management", href: "/services/ppc" },
      { label: "Web design services", href: "/services/web-design" },
      { label: "Book a consultation", href: "/contact" },
    ],
  },

  // ─── USA & CANADA ──────────────────────────────────────────────────────────────
  "new-york": {
    slug: "new-york",
    name: "New York",
    country: "United States",
    countryCode: "US",
    region: "usa-canada",
    regionLabel: "USA & Canada",
    lat: "40.7128",
    lng: "-74.0060",
    population: "8.3M+",
    currency: "USD",
    language: "English",
    timezone: "EST (UTC-5)",
    heroHeadline: "Digital Marketing Agency in New York",
    heroSubline:
      "New York's AI-powered digital marketing partner. Helping NYC businesses rank, convert, and scale in the world's most competitive market.",
    marketInsight:
      "NYC's digital advertising market exceeds $12B annually. With 220,000+ businesses competing online, expert digital marketing isn't optional — it's survival.",
    whyUs:
      "From Manhattan startups to Brooklyn e-commerce brands, we support search, paid ads, and conversion optimization with clear priorities and reporting.",
    stats: [
      { value: "SEO", label: "Search Strategy" },
      { value: "PPC", label: "Paid Testing" },
      { value: "CRO", label: "Conversion Flow" },
      { value: "Reports", label: "Market Signals" },
    ],
    services: [
      { icon: "🔍", name: "New York SEO", desc: "Competitive NYC SEO strategies to rank above your Manhattan and Brooklyn competitors." },
      { icon: "📣", name: "PPC Advertising NYC", desc: "Google and Meta campaigns built for New York's premium, high-intent audiences." },
      { icon: "📱", name: "Social Media NYC", desc: "NYC-culture-driven social strategies for Instagram, LinkedIn, and TikTok." },
      { icon: "🌐", name: "Web Design New York", desc: "World-class web design for NYC's demanding, design-conscious market." },
      { icon: "✍️", name: "Content Marketing NYC", desc: "Authority-building content that positions NYC brands as industry leaders." },
      { icon: "📊", name: "Data-Driven Analytics", desc: "Full-funnel attribution reporting in USD with weekly performance insights." },
    ],
    industries: ["Finance & FinTech", "Fashion & Luxury", "Media & Entertainment", "Real Estate", "Healthcare", "E-commerce", "SaaS"],
    localChallenges: [
      {
        title: "NYC CPCs are three to five times India averages across most categories",
        description: "Manhattan-area Google Ads campaigns regularly see CPCs above $15 for competitive service categories. Every dollar of budget must be allocated to the tightest possible keyword themes, strongest landing pages, and highest-intent audiences — there is no room for the exploratory waste that lower-cost markets absorb.",
      },
      {
        title: "NYC buyers check everything before they trust anyone",
        description: "Reviews, case studies, LinkedIn presence, team credentials, press mentions, and client logos all factor into whether a New York buyer takes the next step. Generic websites and thin social profiles kill conversion rates in a market where credibility signals are scrutinized more carefully than almost anywhere else.",
      },
      {
        title: "Audience diversity requires hyper-segmented creative and messaging",
        description: "New York is not one market. Brooklyn's creative economy, Manhattan's finance and law sector, and Queens' immigrant business community each respond to different value propositions, communication styles, and trust signals. One campaign message trying to reach all of them typically fails all of them.",
      },
    ],
    growthMoves: [
      {
        title: "Neighborhood-level SEO for hyper-local NYC service businesses",
        description: "We build borough and neighborhood-specific landing pages and content clusters so NYC service businesses appear in the local searches their most accessible customers are actually making — searches like 'digital marketing agency Brooklyn' or 'SEO consultant Midtown Manhattan' that have high intent and lower competition than city-wide terms.",
      },
      {
        title: "LinkedIn-first pipeline building for Manhattan B2B buyers",
        description: "New York's dense concentration of corporate buyers, investors, and decision-makers makes LinkedIn exceptionally effective for B2B pipeline generation. We combine thought leadership content with targeted lead gen campaigns to build awareness and generate qualified conversations in the markets where your best clients are already spending time.",
      },
      {
        title: "Case-study-led website architecture for NYC's credibility-conscious market",
        description: "We restructure websites around results evidence — detailed case studies, specific metrics, client outcomes, and named references where possible. In New York, the question 'have you done this for someone like me?' is asked before any conversation about price or process, and the answer needs to be visible immediately.",
      },
    ],
    commercialHubs: ["Midtown Manhattan", "Financial District", "Brooklyn DUMBO", "Silicon Alley (Chelsea/Flatiron)", "Long Island City", "Jersey City"],
    faqs: [
      {
        question: "Can an India-based agency effectively handle New York digital marketing?",
        answer: "Yes, when the work is built for the US market specifically. We adapt keyword strategy, content tone, pricing references, cultural context, and landing page standards to what New York buyers expect. Time zone overlap during US morning hours is manageable, and many deliverables operate asynchronously without requiring real-time coordination.",
      },
      {
        question: "What is a realistic SEO timeline and budget for a New York business?",
        answer: "For NYC markets, meaningful organic ranking progress typically takes four to eight months for competitive categories. Monthly retainers for combined SEO and content work start around $1,500 to $4,000 USD depending on scope. Faster results usually require paid search in parallel while organic authority builds — we often recommend both for New York's highly competitive landscape.",
      },
      {
        question: "What channels work best for NYC B2B companies?",
        answer: "LinkedIn is the highest-quality lead source for most New York B2B brands. Google Search captures active procurement intent. Thought leadership content on LinkedIn and a well-structured website with strong case studies sustain pipeline between active campaigns. Email works well for nurturing once you have a warm list from these primary channels.",
      },
      {
        question: "How do you manage the time zone difference for US clients?",
        answer: "We schedule strategy calls, campaign reviews, and delivery milestones around US Eastern business hours. Day-to-day execution, reporting, and campaign management happen continuously. Most clients find the model works smoothly because major decisions are made during overlap windows and execution operates on deliverable timelines rather than hour-by-hour check-ins.",
      },
    ],
    relatedLinks: [
      { label: "SEO services overview", href: "/services/seo" },
      { label: "Google Ads management", href: "/services/ppc" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },
  toronto: {
    slug: "toronto",
    name: "Toronto",
    country: "Canada",
    countryCode: "CA",
    region: "usa-canada",
    regionLabel: "USA & Canada",
    lat: "43.6532",
    lng: "-79.3832",
    population: "6.2M+",
    currency: "CAD",
    language: "English, French",
    timezone: "EST (UTC-5)",
    heroHeadline: "Digital Marketing Agency in Toronto",
    heroSubline:
      "Toronto's AI-powered digital marketing studio. Helping Canadian businesses scale with SEO, paid ads, and social media strategies.",
    marketInsight:
      "Toronto is Canada's business capital with 100,000+ SMBs. Canada's digital ad market reached CAD 12B in 2024 with Toronto leading at 45% of national spend.",
    whyUs:
      "From Bay Street financial firms to Scarborough e-commerce shops, we support Toronto businesses with SEO, ads, and conversion systems.",
    stats: [
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Budget Control" },
      { value: "AODA", label: "UX Readiness" },
      { value: "Reports", label: "Clear Tracking" },
    ],
    services: [
      { icon: "🔍", name: "Toronto SEO Services", desc: "Canadian-market SEO strategies targeting Toronto and all of Ontario." },
      { icon: "📣", name: "Google Ads Toronto", desc: "Bilingual (EN/FR) PPC campaigns for Toronto's diverse, multicultural market." },
      { icon: "📱", name: "Social Media Toronto", desc: "Instagram and LinkedIn strategies for Toronto's professional and consumer market." },
      { icon: "🌐", name: "Web Design Toronto", desc: "AODA-compliant, high-performance websites for Toronto's business community." },
      { icon: "✍️", name: "Content Marketing", desc: "Canadian SEO content strategies with bilingual support for Toronto brands." },
      { icon: "📊", name: "Analytics Toronto", desc: "CAD-denominated ROI reporting with full Google Analytics 4 integration." },
    ],
    industries: ["Finance & Banking", "Real Estate", "Healthcare", "Retail & E-commerce", "SaaS", "Media", "Hospitality"],
    localChallenges: [
      {
        title: "AODA and accessibility compliance affects web design and campaign decisions",
        description: "Ontario's Accessibility for Ontarians with Disabilities Act (AODA) imposes compliance requirements on websites serving Canadian customers. Non-compliant sites face legal exposure and also tend to perform worse on Core Web Vitals, which affects both SEO and paid landing page quality scores.",
      },
      {
        title: "CASL shapes email marketing and lead generation strategy significantly",
        description: "Canada's Anti-Spam Legislation requires express consent for commercial email and imposes strict record-keeping requirements. Marketing programs designed for US audiences often violate CASL without realizing it. We build compliant email and nurture flows from the start rather than retrofitting compliance after the fact.",
      },
      {
        title: "Toronto's multicultural market requires cultural sensitivity across creative and messaging",
        description: "Toronto is one of the most diverse cities on earth. A single creative brief built for one demographic routinely misses large segments of the market. The brands that build inclusive, culturally aware messaging — without being tokenistic — earn loyalty and word-of-mouth in communities that respond to authenticity.",
      },
    ],
    growthMoves: [
      {
        title: "CASL-compliant email and lead nurturing sequences",
        description: "We design consent-first lead capture flows with proper documentation, suppression lists, and unsubscribe management built in. This protects Toronto businesses from compliance risk while also improving list quality — because opt-in lists consistently outperform purchased or scraped contact databases.",
      },
      {
        title: "Google.ca SEO with Canadian-English content and references",
        description: "We write content using Canadian spelling, Canadian idioms, locally relevant examples, and references to Canadian institutions and market context. This content performs better in Google.ca rankings than US-market content repurposed for Canadian audiences, which Google often signals as less locally relevant.",
      },
      {
        title: "Multicultural creative testing for Toronto's diverse neighborhoods",
        description: "We run structured A/B tests across creative variables — imagery, cultural references, spokesperson diversity, language choices — to find the messaging combinations that perform best across Toronto's varied audience segments. This data-driven approach to inclusion produces better results than guesswork-based creative decisions.",
      },
    ],
    commercialHubs: ["Bay Street Financial District", "Yorkville", "King West", "North York", "Scarborough", "Mississauga"],
    faqs: [
      {
        question: "Do you understand CASL compliance for Canadian email marketing?",
        answer: "Yes. We build email marketing programs for Canadian clients with CASL compliance integrated from the start — express consent documentation, functional unsubscribe mechanisms, sender identification requirements, and record retention. This protects clients from penalties while also producing higher-quality subscriber lists than non-compliant programs generate.",
      },
      {
        question: "Is your SEO specifically optimized for Google.ca results?",
        answer: "Yes. For Toronto and Canadian clients, we write content with Canadian English spelling, local market references, and structured signals that help Google correctly identify the content as Canadian-market relevant. We also set up Google Search Console for the .ca property separately and monitor Canadian ranking performance specifically.",
      },
      {
        question: "What Toronto industries do you have the most experience with?",
        answer: "We have worked most extensively with finance and professional services, real estate, healthcare, SaaS, retail, and hospitality brands in the Toronto market. Each has distinct search behavior and conversion patterns, and we bring that category-specific experience rather than applying generic digital marketing frameworks.",
      },
      {
        question: "Can you handle French-language marketing for bilingual Canadian brands?",
        answer: "We can support bilingual English and French content strategies for brands that need to reach Quebec and French-speaking communities. For French-market campaigns specifically targeting Quebec, we involve qualified French-language content specialists to ensure both language accuracy and cultural appropriateness.",
      },
    ],
    relatedLinks: [
      { label: "Web design services", href: "/services/web-design" },
      { label: "SEO services", href: "/services/seo" },
      { label: "Book a consultation", href: "/contact" },
    ],
  },

  // ─── EUROPE ──────────────────────────────────────────────────────────────────
  london: {
    slug: "london",
    name: "London",
    country: "United Kingdom",
    countryCode: "GB",
    region: "europe",
    regionLabel: "Europe",
    lat: "51.5074",
    lng: "-0.1278",
    population: "9.6M+",
    currency: "GBP",
    language: "English",
    timezone: "GMT (UTC+0)",
    heroHeadline: "Digital Marketing Agency in London",
    heroSubline:
      "London's AI-powered digital marketing partner. Driving growth for UK startups, enterprises, and e-commerce brands.",
    marketInsight:
      "London's digital advertising market is the largest in Europe at £23B annually. With 1.1M businesses competing online, expert digital marketing delivers 5-10x better ROI than in-house teams.",
    whyUs:
      "From Shoreditch startups to Canary Wharf teams, we build London-market-specific SEO, PPC, and conversion strategies.",
    stats: [
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Testing" },
      { value: "GDPR", label: "UX Readiness" },
      { value: "Reports", label: "Clear Tracking" },
    ],
    services: [
      { icon: "🔍", name: "London SEO Services", desc: "UK-market SEO for London's competitive business landscape and national search rankings." },
      { icon: "📣", name: "Google Ads London", desc: "GBP-optimized Google and Meta campaigns for London's premium B2B and B2C markets." },
      { icon: "📱", name: "Social Media London", desc: "LinkedIn, Instagram, and TikTok campaigns for London's sophisticated, digital-native audience." },
      { icon: "🌐", name: "Web Design London", desc: "GDPR-compliant, accessibility-first websites for London's business community." },
      { icon: "✍️", name: "Content Marketing UK", desc: "UK-tone content strategies that rank in Google.co.uk and build domain authority." },
      { icon: "📊", name: "Analytics & Reporting", desc: "GBP-denominated performance reports with UK market benchmarks every month." },
    ],
    industries: ["FinTech", "Luxury & Fashion", "Media & AdTech", "Healthcare", "Real Estate", "Legal & Professional Services", "SaaS"],
    localChallenges: [
      {
        title: "Search is expensive and trust takes longer to earn",
        description: "London buyers compare more options before converting. We build stronger proof, clearer positioning, and higher-intent journeys so the traffic you pay for has a real chance to close.",
      },
      {
        title: "Compliance and accessibility expectations are higher",
        description: "For UK-facing brands, page quality matters beyond aesthetics. We account for GDPR, accessibility, content clarity, and conversion friction together because they influence both trust and performance.",
      },
      {
        title: "Founders need UK relevance without bloated agency retainers",
        description: "Many London businesses want strategic depth but not enterprise overhead. We focus on the highest-leverage channels and content first so the growth model stays efficient.",
      },
    ],
    growthMoves: [
      {
        title: "Commercial-intent SEO for Google.co.uk",
        description: "We prioritize keywords tied to service demand, comparisons, and buying intent rather than chasing broad traffic that never reaches pipeline.",
      },
      {
        title: "Landing pages built for proof and clarity",
        description: "London prospects expect polish, specificity, and confidence. We structure pages around outcomes, case proof, and sharp offers rather than agency buzzwords.",
      },
      {
        title: "Remarketing for complex B2B and premium offers",
        description: "When decisions take time, staying visible matters. We use remarketing sequences to keep your brand in consideration without spamming cold audiences.",
      },
    ],
    commercialHubs: ["Shoreditch", "Canary Wharf", "Soho", "King's Cross", "South Bank", "Croydon"],
    faqs: [
      {
        question: "Can an India-based agency effectively support London businesses?",
        answer: "Yes, if the strategy is built around the UK market instead of copied from India-focused campaigns. We adapt messaging, search intent, content tone, reporting, and landing page structure to what London buyers actually expect.",
      },
      {
        question: "Do you create Google.co.uk-focused SEO content?",
        answer: "Yes. For London campaigns, we write and optimize for UK spelling, search behavior, and commercial intent so the content feels local and performs better in Google.co.uk results.",
      },
      {
        question: "What types of London brands are the best fit?",
        answer: "We are strongest with fintech, SaaS, professional services, healthcare, and premium service businesses that need qualified demand rather than cheap, low-intent traffic.",
      },
      {
        question: "How do you report results for UK clients?",
        answer: "We provide clear reporting tied to enquiries, booked calls, SQLs, and revenue influence, with GBP-based performance context where paid media is involved.",
      },
    ],
    relatedLinks: [
      { label: "Explore our web design services", href: "/services/web-design" },
      { label: "Digital marketing blog", href: "/blog" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },
  frankfurt: {
    slug: "frankfurt",
    name: "Frankfurt",
    country: "Germany",
    countryCode: "DE",
    region: "europe",
    regionLabel: "Europe",
    lat: "50.1109",
    lng: "8.6821",
    population: "2.6M+",
    currency: "EUR",
    language: "German, English",
    timezone: "CET (UTC+1)",
    heroHeadline: "Digital Marketing Agency in Frankfurt",
    heroSubline:
      "Frankfurt's AI-powered digital marketing studio. Helping German businesses rank on Google.de and scale across Europe.",
    marketInsight:
      "Frankfurt is Europe's financial heart and Germany's e-commerce hub. Germany's digital advertising market reached €15B in 2024 with Frankfurt driving 20% of national spend.",
    whyUs:
      "German markets demand precision, compliance, and measurable decision-making. We operate with transparent planning, careful tracking, and GDPR-aware execution.",
    stats: [
      { value: "DACH", label: "Market Context" },
      { value: "SEO", label: "Search Strategy" },
      { value: "GDPR", label: "Tracking Care" },
      { value: "Reports", label: "Clear Signals" },
    ],
    services: [
      { icon: "🔍", name: "Frankfurt SEO / SEO Deutschland", desc: "German-language SEO for Frankfurt and all DACH region markets." },
      { icon: "📣", name: "Google Ads Frankfurt", desc: "EUR-optimized campaigns targeting Germany's high-purchasing-power B2B and B2C audience." },
      { icon: "📱", name: "Social Media Germany", desc: "XING, LinkedIn, and Instagram strategies tailored to German business culture." },
      { icon: "🌐", name: "Web Design Frankfurt", desc: "GDPR-compliant, accessibility-standard (WCAG) websites for German businesses." },
      { icon: "✍️", name: "Multilingual Content", desc: "German and English content strategies for European market expansion." },
      { icon: "📊", name: "Analytics & GDPR Compliance", desc: "GDPR-safe analytics with Matomo/GA4 alternatives and EUR reporting." },
    ],
    industries: ["Finance & Banking", "Automotive", "Logistics", "Pharmaceutical", "SaaS & Enterprise Software", "Manufacturing", "Legal"],
    localChallenges: [
      {
        title: "GDPR compliance affects tracking architecture from the ground up",
        description: "German businesses face some of Europe's strictest GDPR enforcement. Standard GA4 configurations often violate German data protection requirements without proper consent mode setup. Remarketing audiences, cross-site tracking, and third-party pixels need careful architectural decisions before campaigns go live.",
      },
      {
        title: "German buyers expect thoroughness and evidence — thin content loses trust fast",
        description: "Unlike markets where punchy copy and emotional appeals drive conversions, German B2B and high-consideration buyers expect detailed information, documented specifications, and credible evidence before they engage. Short-form, claim-heavy marketing typical of other markets actively reduces trust in Germany.",
      },
      {
        title: "DACH search behavior differs significantly from UK and US patterns",
        description: "Keyword intent, content length preferences, review platform importance (Trusted Shops, Kununu), and social platform behavior all differ across the DACH market. Strategies built for English-language markets often underperform in Germany because the research habits and trust-building patterns are fundamentally different.",
      },
    ],
    growthMoves: [
      {
        title: "GDPR-compliant tracking with consent-mode GA4 or Matomo",
        description: "We configure analytics and advertising tracking with full GDPR compliance — server-side tagging, consent mode v2, and documentation that satisfies German data protection requirements. This protects clients from regulatory risk while preserving the conversion data needed to optimize campaigns effectively.",
      },
      {
        title: "German-language long-form content that earns technical trust",
        description: "We produce detailed German-language content — technical articles, case studies, guides, and product comparisons — written with the thoroughness that German B2B buyers expect. This content builds organic visibility on Google.de while establishing the credibility that drives conversion in Germany's high-consideration market.",
      },
      {
        title: "XING and LinkedIn dual-strategy for Frankfurt's B2B decision-makers",
        description: "XING remains influential in the German B2B market alongside LinkedIn. We build presence on both platforms with content tailored to each platform's professional culture, using LinkedIn for international reach and XING for domestic German business development within Frankfurt and the DACH region.",
      },
    ],
    commercialHubs: ["Frankfurt City Centre (Innenstadt)", "Sachsenhausen", "Westend", "Bockenheim", "Niederrad", "Eschborn"],
    faqs: [
      {
        question: "How do you handle GDPR-compliant tracking for German clients?",
        answer: "We configure analytics and ad tracking using consent mode v2, server-side tagging where appropriate, and GDPR-safe measurement approaches that preserve campaign optimization signals while meeting German data protection requirements. We document the setup so clients can demonstrate compliance to supervisory authorities if required.",
      },
      {
        question: "Do you write German-language SEO content?",
        answer: "Yes. We produce German-language content with native-level quality and the technical depth that German audiences expect. This includes blog articles, service pages, case studies, and product content written in standard German with appropriate localization for Frankfurt and the broader DACH market.",
      },
      {
        question: "What digital channels work best for Frankfurt's financial services and enterprise sector?",
        answer: "For Frankfurt's finance, banking, and enterprise markets, LinkedIn and XING for thought leadership and direct outreach, Google Search for procurement-intent queries, and long-form content for category authority building typically produce the strongest results. Email marketing performs well for existing relationship management with documented consent.",
      },
      {
        question: "How does the DACH market differ from UK or US digital marketing?",
        answer: "Content depth expectations, trust-building sequences, review platform preferences, GDPR constraints, and conversion journey length all differ significantly. German buyers take longer to convert and research more thoroughly. This means digital marketing in DACH requires more patience, more detailed content, and stronger social proof than equivalent campaigns in the UK or US typically need.",
      },
    ],
    relatedLinks: [
      { label: "SEO services", href: "/services/seo" },
      { label: "Web design for European markets", href: "/services/web-design" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },

  // ─── ASIA PACIFIC ──────────────────────────────────────────────────────────────
  singapore: {
    slug: "singapore",
    name: "Singapore",
    country: "Singapore",
    countryCode: "SG",
    region: "asia-pacific",
    regionLabel: "Asia Pacific",
    lat: "1.3521",
    lng: "103.8198",
    population: "6M+",
    currency: "SGD",
    language: "English, Mandarin, Malay",
    timezone: "SGT (UTC+8)",
    heroHeadline: "Digital Marketing Agency in Singapore",
    heroSubline:
      "Singapore's AI-powered digital marketing studio. Scaling startups and enterprises across Southeast Asia from Singapore's thriving tech hub.",
    marketInsight:
      "Singapore's digital economy contributes 17% of GDP. With 99% internet penetration and ASEAN's highest digital ad spend per capita, Singapore is the gateway to Southeast Asian growth.",
    whyUs:
      "From Marina Bay startups to Orchard Road luxury brands, we support Singapore teams with precise SEO, PPC, content, and reporting systems.",
    stats: [
      { value: "ASEAN", label: "Market Context" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Spend Control" },
      { value: "PDPA", label: "UX Readiness" },
    ],
    services: [
      { icon: "🔍", name: "Singapore SEO Services", desc: "Multi-language SEO (EN/ZH/MS) for Singapore and ASEAN market visibility." },
      { icon: "📣", name: "Google Ads Singapore", desc: "SGD-optimized campaigns targeting Singapore's affluent, high-converting audience." },
      { icon: "📱", name: "Social Media Singapore", desc: "Singapore-specific campaigns on Instagram, LinkedIn, TikTok, and Xiaohongshu." },
      { icon: "🌐", name: "Web Design Singapore", desc: "PDPA-compliant websites for Singapore's finance, tech, and luxury sectors." },
      { icon: "✍️", name: "Multilingual Content", desc: "English, Mandarin, and Bahasa content for Singapore's multicultural market." },
      { icon: "📊", name: "ASEAN Analytics", desc: "Multi-market performance reporting in SGD with ASEAN competitive benchmarks." },
    ],
    industries: ["FinTech", "E-commerce", "Logistics", "Healthcare", "Luxury", "SaaS", "Education"],
    localChallenges: [
      {
        title: "PDPA compliance shapes data collection and remarketing strategy",
        description: "Singapore's Personal Data Protection Act imposes consent and data handling requirements that affect lead capture forms, remarketing audience building, and email marketing. Campaigns designed for markets with looser privacy requirements often need significant rearchitecting to operate compliantly in Singapore.",
      },
      {
        title: "Multilingual audiences require culturally nuanced creative, not just translated copy",
        description: "Singapore's Chinese, Malay, Indian, and expat communities each have distinct platform preferences, creative sensitivities, and trust signals. Content that resonates with one community frequently underperforms with another. Simple translation of English materials into Mandarin or Bahasa Melayu typically produces weak results.",
      },
      {
        title: "ASEAN expansion ambitions require market-specific strategy beyond Singapore",
        description: "Many Singapore businesses want to expand into Indonesia, Malaysia, Thailand, or Vietnam, but apply their Singapore playbook directly to new markets with inconsistent results. Each ASEAN market has different digital infrastructure, platform dominance, language requirements, and buyer behavior that needs a tailored approach.",
      },
    ],
    growthMoves: [
      {
        title: "PDPA-compliant lead capture and CRM integration",
        description: "We build consent-first lead capture flows with proper documentation, data retention policies, and suppression management that meet PDPA requirements. This protects Singapore businesses from regulatory exposure while improving lead database quality — compliant lists consistently outperform unconsented contact databases in conversion rate and deliverability.",
      },
      {
        title: "English and Mandarin dual-channel SEO for Singapore's search market",
        description: "We develop parallel SEO strategies in English for Singapore's international business community and Mandarin for the Chinese-speaking market segment. Each track has its own keyword research, on-page structure, and content calendar, effectively doubling organic visibility without doubling the research and planning investment.",
      },
      {
        title: "ASEAN market expansion using Singapore as the regional digital hub",
        description: "For Singapore businesses expanding into Southeast Asia, we build region-aware content architectures, multi-market Google Ads structures, and social strategies adapted for each target country's dominant platforms and languages. Singapore serves as the established brand base from which market-specific campaigns deploy.",
      },
    ],
    commercialHubs: ["Marina Bay", "Orchard Road", "one-north Biopolis", "Jurong East", "Tampines Regional Centre", "Bugis"],
    faqs: [
      {
        question: "Do you understand PDPA requirements for Singapore digital marketing?",
        answer: "Yes. We build Singapore campaigns with PDPA compliance integrated from the start — consent documentation, data minimization principles, access request handling procedures, and compliant email marketing flows. This protects clients from regulatory exposure and also improves the quality and engagement rates of their contact databases.",
      },
      {
        question: "Can you support English and Mandarin SEO campaigns simultaneously?",
        answer: "Yes. We build parallel SEO programs for Singapore's English-language and Mandarin-language search markets, with separate keyword research, content strategy, and performance tracking for each. This dual approach is particularly effective for Singapore financial services, e-commerce, and professional services brands targeting both business communities.",
      },
      {
        question: "What is the best digital marketing strategy for Singapore SaaS companies targeting Southeast Asia?",
        answer: "For ASEAN expansion, we typically start with a strong Singapore English SEO base, then layer in market-specific landing pages and Google Search campaigns for priority target countries like Malaysia and Indonesia. LinkedIn covers regional B2B buyers effectively across ASEAN. The approach is staged so each new market gets proper localization rather than a copy-paste of the Singapore campaign.",
      },
      {
        question: "How do you support ASEAN expansion from a Singapore base?",
        answer: "We build market-entry digital strategies for Singapore companies expanding regionally — covering platform selection, language requirements, search behavior analysis, and campaign architecture for each target market. We work sequentially through markets by revenue opportunity rather than launching everywhere at once, which produces better results and clearer attribution.",
      },
    ],
    relatedLinks: [
      { label: "SEO services", href: "/services/seo" },
      { label: "AI marketing services", href: "/services/ai-marketing" },
      { label: "Talk to our team", href: "/contact" },
    ],
  },
  sydney: {
    slug: "sydney",
    name: "Sydney",
    country: "Australia",
    countryCode: "AU",
    region: "asia-pacific",
    regionLabel: "Asia Pacific",
    lat: "-33.8688",
    lng: "151.2093",
    population: "5.4M+",
    currency: "AUD",
    language: "English",
    timezone: "AEDT (UTC+11)",
    heroHeadline: "Digital Marketing Agency in Sydney",
    heroSubline:
      "Sydney's AI-powered digital marketing studio. Helping Australian businesses rank on Google.com.au and scale nationally.",
    marketInsight:
      "Australia's digital advertising market reached AUD 16B in 2024 with Sydney accounting for 42% of national spend. E-commerce grew 22% year-on-year.",
    whyUs:
      "From the CBD to Bondi Beach businesses, we support Australian-specific SEO, PPC, and conversion journeys with remote execution.",
    stats: [
      { value: "AU", label: "Market Context" },
      { value: "SEO", label: "Search Demand" },
      { value: "PPC", label: "Paid Testing" },
      { value: "CRO", label: "Lead Flow" },
    ],
    services: [
      { icon: "🔍", name: "Sydney SEO Services", desc: "Australian-market SEO targeting Google.com.au and Sydney's competitive local searches." },
      { icon: "📣", name: "Google Ads Sydney", desc: "AUD-optimized PPC campaigns for Sydney's high-intent business and consumer searches." },
      { icon: "📱", name: "Social Media Sydney", desc: "Instagram, Facebook, and LinkedIn campaigns aligned with Sydney's lifestyle culture." },
      { icon: "🌐", name: "Web Design Sydney", desc: "WCAG-compliant, fast websites optimized for Australian hosting and performance." },
      { icon: "✍️", name: "Content Marketing AUS", desc: "Australian-English content strategies building Google.com.au authority." },
      { icon: "📊", name: "Analytics & Reporting", desc: "AUD-denominated reports with Australian market benchmarks and weekly insights." },
    ],
    industries: ["Tourism & Hospitality", "Real Estate", "Healthcare", "Finance", "E-commerce", "Mining & Resources", "Education"],
    localChallenges: [
      {
        title: "Google.com.au rewards Australian-specific content signals",
        description: "Generic content sourced from US or UK markets consistently underperforms in Australian organic search. Google's algorithms increasingly favor locally relevant content with Australian English, Australian market references, and local schema signals. Brands that invest in genuinely Australian content build ranking advantages that imported content cannot replicate.",
      },
      {
        title: "Australia's Privacy Act amendments are tightening data collection requirements",
        description: "The Australian Privacy Act is being updated with requirements that affect website tracking, remarketing architecture, and data retention practices. Businesses that have not reviewed their data collection practices face both legal exposure and reduced campaign performance as consent-mode adoption becomes standard.",
      },
      {
        title: "Australian consumers research longer on high-value purchases",
        description: "In categories like real estate, financial advice, healthcare, and major retail, Australian buyers typically conduct extensive research across multiple sessions before converting. Marketing systems built for quick-conversion funnels often lose these buyers at the second or third visit. Retargeting, email nurturing, and multi-touch attribution are essential for managing longer consideration cycles.",
      },
    ],
    growthMoves: [
      {
        title: "Google.com.au-first content with Australian English and local context",
        description: "We write content using Australian spelling, Australian cultural references, locally relevant examples, and structures that signal Australian market intent to search engines. This systematically improves Google.com.au performance compared to US-sourced or generic content, building a compounding organic advantage over competitors who do not invest in genuine localization.",
      },
      {
        title: "Australian Privacy Act-aligned data collection and consent flows",
        description: "We configure website tracking, consent banners, and data collection forms to comply with Australian privacy requirements. This includes GA4 consent mode, proper data retention settings, and privacy policy alignment that reduces legal exposure while preserving the measurement accuracy needed for campaign optimization.",
      },
      {
        title: "Lifestyle-brand alignment for Sydney's premium consumer segments",
        description: "Sydney's premium consumers — in real estate, hospitality, fitness, travel, and lifestyle categories — respond to brand aesthetics, social proof, and community alignment as much as functional benefits. We build campaigns that match the visual and tonal standards Sydney's high-value customers expect, because brand presentation directly influences conversion rates in premium categories.",
      },
    ],
    commercialHubs: ["Sydney CBD", "North Sydney", "Parramatta", "Bondi", "Chatswood", "Macquarie Park"],
    faqs: [
      {
        question: "Do you create Google.com.au-focused SEO content for Australian brands?",
        answer: "Yes. We write all Australian client content with Google.com.au performance as the primary SEO objective — Australian English spelling, locally relevant market references, Australian schema markup, and content topics mapped to Australian search intent. This produces meaningfully better organic performance than content repurposed from US or UK markets.",
      },
      {
        question: "How do you handle Australian privacy compliance for tracking and advertising?",
        answer: "We configure GA4 with consent mode, set up compliant cookie consent banners, review data retention settings, and align form data collection with Australian Privacy Act obligations. For advertising, we build first-party data strategies that reduce dependence on third-party cookies as privacy restrictions continue tightening across all markets.",
      },
      {
        question: "What channels work best for Sydney e-commerce businesses?",
        answer: "For Sydney e-commerce, Google Shopping and Search capture active purchase intent most efficiently. Meta (Facebook and Instagram) drives discovery and retargeting for lifestyle and fashion categories. TikTok is increasingly effective for younger demographics. Email marketing remains high-ROI for retention and repeat purchase once the customer list is established.",
      },
      {
        question: "Can you support national Australian campaigns from a Sydney base?",
        answer: "Yes. While Sydney is our primary Australian market focus, we build national campaigns that extend coverage to Melbourne, Brisbane, Perth, and Adelaide when the business opportunity justifies it. We adapt targeting, content references, and seasonal contexts for each Australian state while maintaining consistent brand standards across the national campaign.",
      },
    ],
    relatedLinks: [
      { label: "SEO services", href: "/services/seo" },
      { label: "E-commerce and Shopify development", href: "/services/shopify" },
      { label: "Book a consultation", href: "/contact" },
    ],
  },
};

/**
 * Cities we no longer publish pages for.
 *
 * Measured in Search Console over the 90 days to 2026-08-23, these seven
 * produced 652 impressions and ZERO clicks, at average positions of 75-90.
 * new-york was not indexed at all. They were also the least credible pages on
 * the site: a Delhi agency does not service Frankfurt or Toronto, and a reader
 * who landed on one would know it.
 *
 * Their data is deliberately left in CITIES below, so restoring one is a
 * matter of deleting a line here rather than rewriting a profile. Removing a
 * slug from this list and rebuilding brings the pages back.
 *
 * Retired URLs are 301'd to the parent service page in .htaccess — the build
 * output is additive on deploy, so the old files linger on the server and the
 * redirect is what actually retires them.
 */
const RETIRED_CITIES = new Set([
  "dubai",
  "frankfurt",
  "london",
  "new-york",
  "singapore",
  "sydney",
  "toronto",
]);

export function getCityData(slug: string): CityData | null {
  return CITIES[slug] || null;
}

/**
 * Slugs we generate pages and sitemap entries for.
 *
 * Single source of truth: /locations/[city], /services/[service]/[city] and
 * sitemap.ts all read this, so retiring a city here removes it everywhere at
 * once and cannot leave a page orphaned in the sitemap.
 */
export function getAllCitySlugs(): string[] {
  return Object.keys(CITIES).filter((slug) => !RETIRED_CITIES.has(slug));
}

/** Retired slugs, for redirect generation and tests. */
export function getRetiredCitySlugs(): string[] {
  return Array.from(RETIRED_CITIES);
}

export default CITIES;

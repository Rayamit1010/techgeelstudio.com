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
  testimonial: { quote: string; author: string; company: string };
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
      "Mumbai's most result-driven AI-powered digital marketing studio. SEO, PPC, Social Media & Web Design for Mumbai brands.",
    marketInsight:
      "Mumbai is India's financial capital with over 800,000 registered businesses. The digital ad spend in Mumbai grew 42% in 2024, making it the highest-spend city in India.",
    whyUs:
      "From Bandra startups to BKC corporates — we've helped 100+ Mumbai brands dominate Google SERP, scale ad ROI, and build digital authority.",
    stats: [
      { value: "100+", label: "Mumbai Clients" },
      { value: "3.2x", label: "Avg. ROI Delivered" },
      { value: "#1", label: "Google Rankings Won" },
      { value: "98%", label: "Client Retention" },
    ],
    services: [
      { icon: "🔍", name: "Mumbai SEO Services", desc: "Rank #1 on Google for 'digital marketing agency Mumbai' and high-intent local keywords." },
      { icon: "📣", name: "Google Ads Mumbai", desc: "Performance Max, Search & Shopping campaigns optimized for Mumbai's competitive ad landscape." },
      { icon: "📱", name: "Social Media Mumbai", desc: "Instagram, LinkedIn & Facebook campaigns that resonate with Mumbai's cosmopolitan audience." },
      { icon: "🌐", name: "Web Design Mumbai", desc: "Custom, fast-loading websites built for Mumbai businesses that convert visitors into clients." },
      { icon: "✍️", name: "Content Marketing Mumbai", desc: "SEO-rich content strategies crafted for Mumbai's finance, real estate, and e-commerce sectors." },
      { icon: "📊", name: "Analytics & Reporting", desc: "Transparent dashboards tracking every rupee of your Mumbai marketing investment." },
    ],
    industries: ["Finance & Banking", "Real Estate", "E-commerce", "Fashion", "Hospitality", "Healthcare", "Media & Entertainment", "IT & SaaS"],
    testimonial: {
      quote: "TechGeekStudio took our Mumbai real estate brand from page 3 to rank #1 in 4 months. Incredible ROI.",
      author: "Rohan Mehta",
      company: "Premium Properties Mumbai",
    },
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
      "Delhi NCR's leading AI-powered digital marketing studio. Trusted by government clients, enterprises, and D2C brands across the capital.",
    marketInsight:
      "Delhi-NCR is India's largest business hub with 1.2M+ registered businesses. It accounts for 28% of India's total digital advertising spend.",
    whyUs:
      "From Connaught Place to Cyber City Gurugram — we've helped Delhi brands rank higher, convert more, and scale faster with AI-driven strategies.",
    stats: [
      { value: "80+", label: "Delhi NCR Clients" },
      { value: "4.1x", label: "Avg. ROAS" },
      { value: "500%", label: "Organic Traffic Boost" },
      { value: "48hr", label: "Campaign Launch Time" },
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
    testimonial: {
      quote: "Our Gurugram fintech startup went from zero visibility to 12,000 monthly organic visitors in 6 months.",
      author: "Priya Sharma",
      company: "FinStart Delhi",
    },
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
      "Bangalore hosts 12,000+ tech startups and 400+ global MNCs. Digital marketing spend in Bangalore grew 55% in 2024, driven by SaaS and fintech.",
    whyUs:
      "From Koramangala startups to Whitefield enterprises — we understand Bangalore's tech-first audience and engineer growth with data and AI.",
    stats: [
      { value: "120+", label: "Bangalore Tech Clients" },
      { value: "6.2x", label: "Avg. Lead Quality Score" },
      { value: "850%", label: "SaaS Traffic Growth" },
      { value: "4.8★", label: "Google Rating" },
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
    testimonial: {
      quote: "Our Bangalore SaaS product went from 200 to 8,000 signups/month after 3 months with TechGeekStudio.",
      author: "Arjun Nair",
      company: "CloudBase Bangalore",
    },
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
      "Hyderabad's fastest-growing AI-powered digital marketing studio. From HITEC City startups to Banjara Hills luxury brands.",
    marketInsight:
      "Hyderabad's IT sector generated $22B+ in exports in 2024. The city is rapidly becoming India's second Silicon Valley with 5,000+ tech companies.",
    whyUs:
      "We've helped 60+ Hyderabad businesses dominate Google, scale on social, and build brand authority across India's rising tech capital.",
    stats: [
      { value: "60+", label: "Hyderabad Clients" },
      { value: "3.8x", label: "Avg. Campaign ROI" },
      { value: "450%", label: "Search Traffic Growth" },
      { value: "30 Days", label: "Avg. First Results" },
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
    testimonial: {
      quote: "TechGeekStudio helped our Hyderabad pharma brand reach 50,000+ monthly visitors from organic search.",
      author: "Dr. Suresh Reddy",
      company: "MedTech Hyderabad",
    },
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
      "Chennai is India's automobile capital and a major IT hub with 40% of India's automobile industry. Digital marketing ROI in Chennai is among the highest in South India.",
    whyUs:
      "From Anna Nagar to OMR tech corridor — we deliver measurable growth for Chennai's diverse industrial and digital economy.",
    stats: [
      { value: "50+", label: "Chennai Clients" },
      { value: "4.0x", label: "Avg. Lead Value" },
      { value: "300%", label: "Organic Traffic Growth" },
      { value: "24hr", label: "Response Time" },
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
    testimonial: {
      quote: "Our Chennai auto dealership saw 4x more qualified leads after TechGeekStudio's PPC optimization.",
      author: "Karthik Iyer",
      company: "AutoPrime Chennai",
    },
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
      "Pune's go-to AI-powered digital marketing studio for startups, SaaS companies, education brands, and manufacturing firms.",
    marketInsight:
      "Pune is India's fastest-growing tier-1 city with 8,000+ startups. The education sector alone spends ₹200Cr+ annually on digital marketing.",
    whyUs:
      "From Hinjewadi IT parks to FC Road restaurants — we've scaled 50+ Pune businesses with precision digital marketing.",
    stats: [
      { value: "50+", label: "Pune Clients" },
      { value: "5.1x", label: "Avg. Return on Spend" },
      { value: "700%", label: "Social Media Growth" },
      { value: "90 Days", label: "SEO Results Timeline" },
    ],
    services: [
      { icon: "🔍", name: "Pune SEO Services", desc: "Rank for 'digital marketing Pune' and dominate Pune's growing search landscape." },
      { icon: "📣", name: "Google Ads Pune", desc: "Optimized PPC campaigns for Pune's competitive education, IT, and auto sectors." },
      { icon: "📱", name: "Social Media Pune", desc: "Youth-focused campaigns for Pune's massive student and young professional demographic." },
      { icon: "🌐", name: "Web Design Pune", desc: "Startup-grade websites with conversion optimization for Pune's entrepreneurial ecosystem." },
      { icon: "✍️", name: "Content Marketing", desc: "Educational content, blogs, and case studies that position Pune brands as industry leaders." },
      { icon: "📊", name: "Performance Marketing", desc: "Full-funnel Pune marketing with transparent ROI tracking and weekly reports." },
    ],
    industries: ["Education & Coaching", "Automotive", "IT & SaaS", "Manufacturing", "Healthcare", "F&B", "Real Estate"],
    testimonial: {
      quote: "Our Pune coaching institute's online admissions tripled after implementing TechGeekStudio's digital strategy.",
      author: "Meera Kulkarni",
      company: "EduPrime Pune",
    },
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
      "Ahmedabad's most trusted digital marketing partner. Helping Gujarat's textile, diamond, and pharma brands go digital.",
    marketInsight:
      "Ahmedabad's GDP crossed $68B in 2024. The city's textile, diamond, and chemical industries are rapidly adopting digital marketing to reach global buyers.",
    whyUs:
      "We understand Ahmedabad's business culture — relationship-first, ROI-focused, and results-driven. That's exactly how we market.",
    stats: [
      { value: "40+", label: "Ahmedabad Clients" },
      { value: "3.5x", label: "Avg. ROI" },
      { value: "200%", label: "B2B Lead Growth" },
      { value: "₹10Cr+", label: "Revenue Generated" },
    ],
    services: [
      { icon: "🔍", name: "Ahmedabad SEO", desc: "Rank for Gujarat's most competitive business keywords and B2B searches." },
      { icon: "📣", name: "Google Ads Ahmedabad", desc: "Targeted PPC for Ahmedabad's export-focused businesses and domestic retailers." },
      { icon: "📱", name: "Social Media Ahmedabad", desc: "Gujarati-language social campaigns reaching Ahmedabad's business community." },
      { icon: "🌐", name: "Web Design Ahmedabad", desc: "B2B-focused websites for textile, pharma, and manufacturing companies in Gujarat." },
      { icon: "✍️", name: "Export Marketing", desc: "International-facing content marketing for Ahmedabad's export businesses." },
      { icon: "📊", name: "Analytics & Growth", desc: "Clear reporting showing exactly how digital marketing grows your Ahmedabad business." },
    ],
    industries: ["Textiles & Garments", "Diamonds & Jewelry", "Pharma & Chemicals", "Auto Ancillary", "FMCG", "Real Estate"],
    testimonial: {
      quote: "Our Ahmedabad textile brand now gets 300+ B2B inquiries monthly from Google. TechGeekStudio made it happen.",
      author: "Chirag Patel",
      company: "FabIndia Textiles",
    },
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
      "Kolkata's IT sector employs 500,000+ professionals. The city's e-commerce adoption grew 65% in 2024, creating massive digital marketing opportunities.",
    whyUs:
      "From Park Street startups to Salt Lake IT companies — we've scaled Kolkata brands with authentic, results-driven digital marketing.",
    stats: [
      { value: "35+", label: "Kolkata Clients" },
      { value: "4.2x", label: "Avg. Campaign ROI" },
      { value: "600%", label: "E-commerce Growth" },
      { value: "60 Days", label: "To First SERP Results" },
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
    testimonial: {
      quote: "Our Kolkata retail chain saw 5x more online orders after TechGeekStudio's digital marketing overhaul.",
      author: "Sourav Banerjee",
      company: "BengalRetail Co.",
    },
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
      "Dubai's top-rated AI-powered digital marketing agency. Driving growth for UAE startups, luxury brands, and e-commerce businesses.",
    marketInsight:
      "Dubai's digital ad market reached AED 5.2B in 2024. With 99% internet penetration and a tech-savvy expat population, Dubai offers exceptional digital marketing ROI.",
    whyUs:
      "From DIFC fintech companies to JBR luxury hotels — we've helped 40+ Dubai brands dominate UAE's competitive digital landscape with measurable results.",
    stats: [
      { value: "40+", label: "UAE Clients" },
      { value: "5.8x", label: "Avg. Campaign ROAS" },
      { value: "300%", label: "Lead Volume Growth" },
      { value: "AED 50M+", label: "Revenue Generated" },
    ],
    services: [
      { icon: "🔍", name: "Dubai SEO Services", desc: "Rank #1 for 'digital marketing agency Dubai' and UAE's most competitive search terms." },
      { icon: "📣", name: "Google Ads Dubai", desc: "UAE-market optimized Google and Meta campaigns targeting Dubai's premium demographics." },
      { icon: "📱", name: "Social Media Dubai", desc: "Instagram, Snapchat & TikTok campaigns for Dubai's trend-conscious, affluent audience." },
      { icon: "🌐", name: "Web Design Dubai", desc: "Luxury-grade websites with Arabic RTL support for Dubai's premium market." },
      { icon: "✍️", name: "Content Marketing Dubai", desc: "Bilingual (English/Arabic) content strategies for Dubai's multicultural market." },
      { icon: "📊", name: "Performance Marketing", desc: "Transparent ROI reporting in AED/USD for every Dubai campaign we run." },
    ],
    industries: ["Luxury & Fashion", "Real Estate", "Hospitality & Tourism", "FinTech", "E-commerce", "Healthcare", "F&B"],
    testimonial: {
      quote: "TechGeekStudio's Dubai SEO campaign put our real estate brand on Page 1 for 50+ UAE keywords in 90 days.",
      author: "Ahmed Al-Rashid",
      company: "Prime Properties Dubai",
    },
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
      "From Manhattan startups to Brooklyn e-commerce brands — we engineer NYC-level results with AI-powered SEO, paid ads, and conversion optimization.",
    stats: [
      { value: "25+", label: "NYC Clients" },
      { value: "8.2x", label: "Avg. Paid Ad ROAS" },
      { value: "450%", label: "Organic Traffic Growth" },
      { value: "$5M+", label: "Revenue Generated" },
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
    testimonial: {
      quote: "TechGeekStudio grew our NYC SaaS platform to 25,000 monthly organic visitors in under 6 months. Outstanding work.",
      author: "Jessica Chen",
      company: "TechStartup NYC",
    },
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
      "From Bay Street financial firms to Scarborough e-commerce shops — we deliver measurable digital marketing growth for all Toronto businesses.",
    stats: [
      { value: "20+", label: "Toronto Clients" },
      { value: "4.9x", label: "Avg. ROAS" },
      { value: "350%", label: "Organic Traffic Lift" },
      { value: "CAD 3M+", label: "Revenue Generated" },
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
    testimonial: {
      quote: "Our Toronto law firm's website went from 50 to 3,000 monthly visitors after TechGeekStudio's SEO campaign.",
      author: "Michael Thompson",
      company: "Thompson & Associates",
    },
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
      "From Shoreditch startups to Canary Wharf corporates — we deliver London-market-specific digital strategies that compete at world-class level.",
    stats: [
      { value: "30+", label: "London Clients" },
      { value: "7.5x", label: "Avg. Paid Ad ROAS" },
      { value: "500%", label: "SEO Traffic Growth" },
      { value: "£10M+", label: "Revenue Generated" },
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
    testimonial: {
      quote: "Our London FinTech startup gained 15,000 organic monthly visitors and 200 qualified leads after TechGeekStudio's SEO.",
      author: "Sarah Mitchell",
      company: "FinTech London",
    },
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
      "German markets demand precision, compliance, and measurable ROI. That's exactly how we operate — transparent, data-driven, and GDPR-compliant.",
    stats: [
      { value: "15+", label: "DACH Region Clients" },
      { value: "6.1x", label: "Avg. Paid Ad ROAS" },
      { value: "400%", label: "Organic Traffic Growth" },
      { value: "€5M+", label: "Revenue Generated" },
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
    testimonial: {
      quote: "TechGeekStudio helped our Frankfurt logistics company rank #1 in Germany for key logistics search terms.",
      author: "Klaus Weber",
      company: "EuroLogistics GmbH",
    },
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
      "From Marina Bay startups to Orchard Road luxury brands — we deliver Singapore-grade digital precision with ASEAN-scale reach.",
    stats: [
      { value: "20+", label: "Singapore Clients" },
      { value: "6.8x", label: "Avg. Campaign ROAS" },
      { value: "350%", label: "SEO Traffic Growth" },
      { value: "SGD 4M+", label: "Revenue Generated" },
    ],
    services: [
      { icon: "🔍", name: "Singapore SEO Services", desc: "Multi-language SEO (EN/ZH/MS) for Singapore and ASEAN market domination." },
      { icon: "📣", name: "Google Ads Singapore", desc: "SGD-optimized campaigns targeting Singapore's affluent, high-converting audience." },
      { icon: "📱", name: "Social Media Singapore", desc: "Singapore-specific campaigns on Instagram, LinkedIn, TikTok, and Xiaohongshu." },
      { icon: "🌐", name: "Web Design Singapore", desc: "PDPA-compliant websites for Singapore's finance, tech, and luxury sectors." },
      { icon: "✍️", name: "Multilingual Content", desc: "English, Mandarin, and Bahasa content for Singapore's multicultural market." },
      { icon: "📊", name: "ASEAN Analytics", desc: "Multi-market performance reporting in SGD with ASEAN competitive benchmarks." },
    ],
    industries: ["FinTech", "E-commerce", "Logistics", "Healthcare", "Luxury", "SaaS", "Education"],
    testimonial: {
      quote: "Our Singapore FinTech app grew from 500 to 15,000 users in 4 months with TechGeekStudio's growth marketing.",
      author: "Wei Chen",
      company: "PayNow Solutions",
    },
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
      "From the CBD to Bondi Beach businesses — we understand Sydney's market and deliver Australian-specific digital marketing that outperforms local agencies.",
    stats: [
      { value: "15+", label: "Sydney Clients" },
      { value: "5.5x", label: "Avg. Paid Ad ROAS" },
      { value: "420%", label: "Organic Traffic Growth" },
      { value: "AUD 8M+", label: "Revenue Generated" },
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
    testimonial: {
      quote: "Our Sydney property portal tripled in organic traffic after TechGeekStudio's 6-month Australian SEO campaign.",
      author: "James Wilson",
      company: "AusProperty Hub",
    },
  },
};

export function getCityData(slug: string): CityData | null {
  return CITIES[slug] || null;
}

export function getAllCitySlugs(): string[] {
  return Object.keys(CITIES);
}

export default CITIES;

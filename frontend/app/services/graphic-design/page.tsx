import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Graphic Design Services India | Brand & Creative", // template adds brand
  description: "Logo design, brand identity, social media creatives, pitch decks and ad creatives. Consistent visuals that build brand recognition and drive engagement.",
  keywords: ["graphic design India", "logo design agency", "brand identity design", "social media graphic design", "creative design agency India"],
  alternates: { canonical: "https://techgeekstudio.com/services/graphic-design" },
  openGraph: {
    title: "Graphic Design Services India | Brand & Creative | TechGeekStudio",
    description: "Logo design, brand identity, social media creatives, pitch decks and ad creatives. Consistent visuals that build brand recognition and drive engagement.",
    url: "https://techgeekstudio.com/services/graphic-design",
    images: [{ url: "https://techgeekstudio.com/og/graphic-design.png", width: 1200, height: 630, alt: "TechGeekStudio Graphic Design" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Graphic Design Services India | Brand & Creative | TechGeekStudio",
    description: "Logo design, brand identity, social media creatives, pitch decks and ad creatives. Consistent visuals that build brand recognition.",
    images: ["https://techgeekstudio.com/og/graphic-design.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Graphic Design & Branding Services",
  description: "Professional graphic design including logos, brand identity, social media graphics, marketing collateral, and motion graphics for businesses across India.",
  url: "https://techgeekstudio.com/services/graphic-design",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "8000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Graphic Design", item: "https://techgeekstudio.com/services/graphic-design" },
  ],
};

const data = {
  hideSchemas: true,
  color: "#FF3CAC",
  badge: "Graphic Design",
  title: "Design That",
  titleHighlight: "Speaks Before You Do.",
  subtitle:
    "From logos to social media graphics, we craft visual identities and creative systems that make your brand easier to recognize and trust.",
  heroStats: [
    { value: "Brand", label: "Identity Systems" },
    { value: "Social", label: "Creative Formats" },
    { value: "Ads", label: "Campaign Assets" },
  ],
  services: [
    {
      title: "Logo & Brand Identity",
      desc: "Full brand identity systems — logo, color palette, typography, brand guidelines — crafted to represent your vision and resonate with your target audience.",
    },
    {
      title: "Social Media Graphics",
      desc: "Eye-catching post templates, story graphics, carousel designs, and ad creatives for Instagram, Facebook, LinkedIn, and all major platforms.",
    },
    {
      title: "Marketing Collateral",
      desc: "Business cards, brochures, flyers, banners, pitch decks, and presentation templates that represent your brand professionally at every touchpoint.",
    },
    {
      title: "UI Mockups & Wireframes",
      desc: "High-fidelity website and app mockups, wireframes, and clickable prototypes that validate design decisions before development begins.",
    },
    {
      title: "Infographics & Data Visualization",
      desc: "Complex data transformed into compelling, shareable visual stories. Perfect for reports, blogs, and educational content that needs to engage.",
    },
    {
      title: "Ad Creative Design",
      desc: "Conversion-tested ad visuals for Google Display, Meta, YouTube, and programmatic campaigns. Design built to stop the scroll and drive the click.",
    },
    {
      title: "Packaging Design",
      desc: "Product packaging that stands out on shelves and screens — from concept to print-ready files with full bleed and dieline specifications.",
    },
    {
      title: "Motion Graphics & Reels",
      desc: "Animated logos, GIF banners, short-form video graphics, and Instagram/YouTube Reel overlays that bring your brand to life.",
    },
  ],
  process: [
    { step: "01", title: "Brief & Discovery", desc: "We learn your brand, audience, goals, and preferences through a structured design brief." },
    { step: "02", title: "Concept Development", desc: "2–3 initial concepts with different directions so you can see the possibilities before committing." },
    { step: "03", title: "Refinement", desc: "Structured feedback rounds to refine the design until it matches the agreed direction." },
    { step: "04", title: "Final Delivery", desc: "Production-ready files in all formats: PNG, SVG, PDF, AI, EPS — ready for web, print, and social." },
  ],
  faq: [],
  longForm: [
    {
      heading: "Design That Works as Hard as It Looks",
      body: [
        "Good design is not decoration — it is communication. The right visual identity makes a brand instantly recognizable, builds trust before a word is read, and nudges people toward action. We approach graphic design as a business tool: every logo, layout, and asset is created to make your brand clearer, more credible, and more persuasive, not just prettier.",
        "That mindset shows in the work. Whether we are designing a logo, a social campaign, or a pitch deck, we start from what the design needs to achieve — recognition, trust, a click, a sale — and design backward from that goal. The result is creative that looks excellent and earns its place in your marketing. We hold that standard whether the project is a single logo or a full brand rollout across dozens of touchpoints, because the brands that look consistently sharp are the ones customers remember and trust — and trust is what design ultimately exists to build.",
      ],
    },
    {
      heading: "Brand Identity and Logo Design",
      body: [
        "Your brand identity is the foundation everything else is built on. We design logos and identity systems that are distinctive, versatile, and built to last — not trend-chasing marks that look dated in a year. The process starts with understanding your positioning, audience, and competitors, then exploring directions before refining the strongest into a complete identity.",
        "You receive a logo in all the formats and variations you need — full, compact, monochrome, and favicon — so your brand stays consistent everywhere it appears, from a business card to a billboard to an app icon.",
      ],
    },
    {
      heading: "Visual Systems and Brand Guidelines",
      body: [
        "A logo alone is not a brand. We build the full visual system around it — colour palettes, typography, iconography, imagery style, and layout principles — and document it in clear brand guidelines. This system is what makes every touchpoint feel like it belongs to the same brand, whether it is created by us, your team, or another agency.",
        "Consistent visual systems do more than look professional; they compound brand recognition over time, so every piece of marketing reinforces the last instead of starting from scratch.",
      ],
    },
    {
      heading: "Marketing and Social Media Creative",
      body: [
        "Most brands need a steady stream of creative for ads, social posts, and campaigns, and quality cannot slip just because volume is high. We produce scroll-stopping social graphics, carousels, ad creative, and campaign assets that are on-brand and built for the platform and goal at hand. Strong creative is often the single biggest driver of ad and social performance.",
        "We can work as your ongoing creative partner, turning around assets quickly while keeping every piece consistent with your brand system, so your marketing always looks sharp and cohesive.",
      ],
    },
    {
      heading: "Packaging and Print Design",
      body: [
        "For product brands, packaging is the moment of truth — it is the last thing a customer sees before buying and the first thing they experience after. We design packaging that stands out on the shelf, communicates value instantly, and reflects your brand, while accounting for the practical realities of print production, materials, and regulatory requirements.",
        "We also handle the full range of print collateral — brochures, flyers, stationery, signage, and trade-show graphics — designed and prepared correctly for professional printing so the final result matches the design exactly.",
      ],
    },
    {
      heading: "Pitch Decks and Sales Collateral",
      body: [
        "A great idea presented badly loses to a mediocre idea presented well. We design pitch decks, sales presentations, proposals, and one-pagers that make your case clearly and look credible to investors, clients, and partners. Beyond aesthetics, we help structure the narrative so the design supports the story rather than distracting from it.",
        "Well-designed sales collateral signals competence and seriousness, giving your team a real edge in the rooms and inboxes where deals are won.",
      ],
    },
    {
      heading: "Web and Interface Graphics",
      body: [
        "Modern websites and apps live or die on their visual quality. We design the graphics that bring digital products to life — hero illustrations, icons, infographics, custom imagery, and UI elements — crafted to load fast and look crisp on every screen. These assets make digital experiences feel polished and trustworthy.",
        "Because we understand both design and development, our digital graphics are not just beautiful in a mockup; they are practical to implement and optimized for real-world performance on the web.",
      ],
    },
    {
      heading: "Design for Conversion, Not Just Applause",
      body: [
        "Design that wins awards but does not move the needle is a missed opportunity. We design with conversion in mind — using visual hierarchy, contrast, and clarity to direct attention to what matters and guide people toward action. On landing pages, ads, and packaging alike, we balance creative ambition with the discipline of measurable results.",
        "This commercial focus is what separates design that simply looks good from design that actively grows your business — and it is the lens we bring to every project.",
      ],
    },
    {
      heading: "Our Collaborative Design Process",
      body: [
        "We keep the process collaborative and predictable. It starts with a brief and discovery to understand your goals, audience, and preferences. We then explore concepts, share work early for feedback, and refine through structured revision rounds rather than endless back-and-forth. You always know where a project stands and what comes next.",
        "Clear briefs, early alignment, and focused revisions mean you get design you love faster, without the frustration of guesswork or scope creep.",
      ],
    },
    {
      heading: "Built for Speed and Iteration",
      body: [
        "Marketing moves fast, and your design partner needs to keep up. We are set up to turn around quality work quickly and to iterate as campaigns and needs evolve. For brands with ongoing needs, we operate as an embedded creative team — responsive, consistent, and familiar with your brand — so you are not re-briefing a new freelancer every time.",
        "This combination of speed and consistency means your brand always has the creative it needs, when it needs it, without sacrificing quality.",
      ],
    },
    {
      heading: "Why Brands Choose Our Design Team",
      body: [
        "We combine strong visual craft with a genuine understanding of marketing and business outcomes, which means our design does more than look good — it performs. We are reliable, fast, and easy to work with, and we keep your brand consistent across every asset and channel. You own all the final files and assets we create for you, with no strings attached.",
        "Whether you need a complete brand identity, a steady flow of marketing creative, or a single high-stakes deck, we bring the same standard of craft and commercial thinking to every project.",
      ],
    },
    {
      heading: "Consistent Design Across Every Channel",
      body: [
        "Your brand shows up in dozens of places — website, social media, ads, email, packaging, presentations, and print — and inconsistency anywhere erodes trust. We design with the full ecosystem in mind, adapting your identity to each channel and format while keeping it unmistakably yours. A customer should recognize your brand instantly whether they see an Instagram story, a billboard, or an invoice.",
        "Managing design across channels through one creative partner also saves you time and money: there is no re-explaining your brand to a new vendor, and every asset is produced to the same standard and style, so your brand presents as one coherent, professional whole everywhere it appears. That consistency, sustained across every channel and every piece over time, is what slowly turns a logo into a brand people recognize, remember, and choose.",
      ],
    },
  ],
};

export default function GraphicDesignPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate {...data} />
      <FAQSection
        pageSlug="services/graphic-design"
        title="Graphic Design FAQs"
        subtitle="Everything you need to know about our creative design process, turnaround times, and deliverables."
      />
    </>
  );
}

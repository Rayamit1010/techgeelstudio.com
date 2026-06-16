import type { Metadata } from "next";
import ServiceDetailTemplate from "@/components/templates/ServiceDetailTemplate";
import FAQSection from "@/components/sections/FAQSection";

export const metadata: Metadata = {
  title: "Social Media Marketing Services India", // template adds brand
  description: "Strategy, content creation, community management & paid social for Instagram, LinkedIn & YouTube. We grow audiences that convert — not just vanity followers.",
  alternates: { canonical: "https://techgeekstudio.com/services/social-media" },
  openGraph: {
    title: "Social Media Marketing Services India | TechGeekStudio",
    description: "Strategy, content creation, community management & paid social for Instagram, LinkedIn & YouTube. We grow audiences that convert — not just vanity followers.",
    url: "https://techgeekstudio.com/services/social-media",
    images: [{ url: "https://techgeekstudio.com/og/social-media.png", width: 1200, height: 630, alt: "TechGeekStudio Social Media" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Social Media Marketing Services India | TechGeekStudio",
    description: "Strategy, content creation, community management & paid social for Instagram, LinkedIn & YouTube. Audiences that convert.",
    images: ["https://techgeekstudio.com/og/social-media.png"],
  },
};

const serviceJsonLd = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Social Media Marketing Services",
  description: "Social media strategy, content creation, community management, and paid social advertising for growing brands across India.",
  url: "https://techgeekstudio.com/services/social-media",
  provider: { "@type": "Organization", "@id": "https://techgeekstudio.com/#organization", name: "TechGeekStudio" },
  areaServed: { "@type": "Country", name: "India" },
  offers: { "@type": "Offer", price: "15000", priceCurrency: "INR", availability: "https://schema.org/InStock" },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://techgeekstudio.com" },
    { "@type": "ListItem", position: 2, name: "Services", item: "https://techgeekstudio.com/services" },
    { "@type": "ListItem", position: 3, name: "Social Media Marketing", item: "https://techgeekstudio.com/services/social-media" },
  ],
};

export default function SocialMediaServicePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      <ServiceDetailTemplate
        hideSchemas={true}
        color="#FF3CAC"
        badge="Social Media Marketing"
        title="Followers Don't Pay Bills."
        titleHighlight="Revenue Does."
        subtitle="Social media built around useful content systems, community engagement, lead generation, and measurable campaign learning."
        heroStats={[
          { value: "Content", label: "Pillar Strategy" },
          { value: "Creative", label: "Testing Rhythm" },
          { value: "Leads", label: "Conversion Path" },
        ]}
        services={[
          { title: "Social Media Strategy", desc: "Platform selection, content pillars, tone of voice, and competitive positioning tailored to your brand and audience." },
          { title: "Content Creation", desc: "Scroll-stopping graphics, carousels, Reels scripts, and copy created by our in-house creative team." },
          { title: "Community Management", desc: "Daily monitoring, responding to comments and DMs, and community building to drive engagement and loyalty." },
          { title: "Instagram Growth", desc: "Hashtag strategy, Reels optimization, story tactics, and engagement pods to grow your Instagram organically." },
          { title: "LinkedIn Marketing", desc: "B2B-focused LinkedIn strategy for thought leadership, lead generation, and professional brand building." },
          { title: "Paid Social Advertising", desc: "Meta, Instagram, LinkedIn, and Twitter/X paid campaigns that amplify organic content and drive conversions." },
          { title: "Influencer Marketing", desc: "Micro and macro influencer identification, outreach, campaign management, and ROI tracking." },
          { title: "Social Analytics", desc: "Monthly reports tracking reach, engagement, follower growth, website traffic from social, and revenue attribution." },
        ]}
        process={[
          { step: "01", title: "Brand Audit", desc: "Review current social presence, competitor analysis, and audience persona research." },
          { step: "02", title: "Content Strategy", desc: "Build content pillars, posting calendar, and creative templates aligned with brand identity." },
          { step: "03", title: "Content Production", desc: "Weekly content creation, scheduling, and publishing across chosen platforms." },
          { step: "04", title: "Engage & Grow", desc: "Daily community management, hashtag optimization, and engagement tactics." },
          { step: "05", title: "Analyse & Scale", desc: "Monthly performance review with content refresh and new growth tactics each cycle." },
        ]}
        faq={[]}
        longForm={[
          {
            heading: "Social Media That Builds Pipeline, Not Just Followers",
            body: [
              "Follower counts and likes feel good but rarely pay the bills. The brands that win on social media treat it as a system for building audience, trust, and demand — not a popularity contest. Our social media marketing is built around that distinction: useful content that earns attention, community engagement that builds relationships, and a clear path from a scroll to a lead or sale.",
              "That means every post has a job. Some build awareness, some demonstrate expertise, some drive traffic, and some convert. We plan content as a portfolio that moves people through that journey, and we measure success by reach to the right audience, engagement that signals genuine interest, and the leads and revenue that follow — not vanity metrics that look impressive but mean little. Because we tie content back to business goals from the outset, your social media stops being a cost you justify with screenshots of likes and becomes a channel you can defend with pipeline, enquiries, and revenue — the numbers that actually matter to the people funding your marketing.",
            ],
          },
          {
            heading: "Strategy and Content Pillars Come First",
            body: [
              "Random posting produces random results. We start with a strategy: who your audience is, which platforms they actually use, what they care about, and how your brand can be genuinely useful or entertaining to them. From there we define content pillars — the recurring themes that give your feed coherence and make your brand recognizable.",
              "We also choose platforms deliberately rather than trying to be everywhere. For B2B brands that usually means a LinkedIn-led strategy; for lifestyle and D2C brands, Instagram and short-form video; for others, a focused mix. Concentrating effort where your audience and buyers actually are beats spreading thin across every network.",
            ],
          },
          {
            heading: "Content and Creative That Stops the Scroll",
            body: [
              "Attention is the currency of social media, and you have a fraction of a second to earn it. Our in-house creative team produces scroll-stopping graphics, carousels, and video — designed for each platform's format and algorithm rather than recycled across all of them. Strong hooks, clear visual hierarchy, and on-brand design turn a passive scroll into a pause, a read, and an action.",
              "We pair creative quality with consistency. A steady cadence of well-crafted posts keeps your brand present in the feed and signals to both the audience and the algorithm that you are active and worth following.",
            ],
          },
          {
            heading: "Short-Form Video and Reels",
            body: [
              "Short-form video is the fastest-growing and highest-reach content format across Instagram, YouTube, and beyond. We script, produce, and edit Reels and short videos optimized for each platform — with the hooks, captions, pacing, and sound that the algorithm rewards. For brands that can provide raw footage, we handle full editing; for others, we plan and produce from scratch.",
              "Done consistently, short-form video is often the single most effective way to grow reach and attract new followers organically, because it is the format platforms push hardest to non-followers.",
            ],
          },
          {
            heading: "Community Management and Engagement",
            body: [
              "Social media is a two-way channel, and the brands that engage outperform the ones that only broadcast. We manage your community — responding to comments and direct messages promptly, joining relevant conversations, and nurturing the relationships that turn followers into advocates and customers. Quick, genuine responses also improve your visibility, because engagement signals matter to the algorithm.",
              "This ongoing engagement protects and grows your brand reputation, surfaces customer questions and objections we can address in content, and turns your social presence into a genuine community rather than a billboard.",
            ],
          },
          {
            heading: "Paid Social That Amplifies What Works",
            body: [
              "Organic builds the foundation; paid social pours fuel on it. We run Meta, Instagram, and LinkedIn campaigns that amplify your best-performing organic content, reach precise audiences, and retarget people who have already engaged with your brand. Because we can see which organic posts resonate, we put budget behind proven winners rather than guessing.",
              "Paid and organic work best together: organic tells us what the audience loves, paid extends that reach to new prospects, and retargeting converts the warm audiences both create.",
            ],
          },
          {
            heading: "Influencer Marketing Done Right",
            body: [
              "Influencer marketing works when it is built on fit and authenticity, not just follower count. We identify creators whose audience genuinely overlaps with your target market, vet engagement quality, and manage the entire collaboration — outreach, briefing, content review, and performance tracking. We often favour micro-influencers, who tend to deliver higher engagement and trust at a fraction of the cost of celebrity endorsements.",
              "Handled this way, influencer campaigns put your brand in front of warm, relevant audiences with the credibility of a trusted recommendation — far more persuasive than an ad alone.",
            ],
          },
          {
            heading: "Measuring What Actually Matters",
            body: [
              "We report on the metrics that connect social media to business outcomes: reach and impressions to the right audience, engagement rate, click-through to your site, lead generation, and revenue influenced. Vanity numbers like raw follower count are context, not the goal.",
              "Every month you get a clear picture of what worked, what did not, and what we are changing next — so your social media investment keeps improving rather than coasting on autopilot.",
            ],
          },
          {
            heading: "Building for B2B and B2C Audiences",
            body: [
              "B2B and B2C social media are different disciplines, and treating them the same is a common, costly mistake. For B2C and D2C brands, the work centres on visual storytelling, short-form video, community, and creating desire — meeting people in their downtime with content that entertains and inspires. For B2B brands, social is a credibility and lead-generation channel, led by LinkedIn thought leadership, case studies, employee advocacy, and content that helps a buying committee build confidence in your expertise.",
              "We tailor platform mix, content style, tone, and cadence to your model. A SaaS company and a fashion label both belong on social media, but almost nothing about their strategies should look the same — and we build each from its own first principles rather than a one-size-fits-all template.",
            ],
          },
          {
            heading: "Turning Social Proof Into Sales",
            body: [
              "Social media is where modern buyers check whether a brand is real and trustworthy before they buy. We make that work in your favour by surfacing the proof that builds confidence — customer results, reviews, user-generated content, behind-the-scenes credibility, and testimonials — woven naturally into your content rather than bolted on as obvious advertising.",
              "This steady drumbeat of social proof shortens the distance between discovery and purchase. By the time a prospect reaches your website or sales team, they have already seen evidence that other people like them chose you and were glad they did.",
            ],
          },
          {
            heading: "Consistency and the Content Calendar",
            body: [
              "Sporadic posting kills momentum on every platform, because algorithms and audiences both reward brands that show up reliably. We plan content ahead with a monthly calendar covering every post — date, platform, format, copy, and visual — and share it for your approval before anything goes live, so you always have full visibility and control over what your brand publishes.",
              "This calendar discipline keeps your presence consistent through busy periods, prevents last-minute scrambles, and ensures your content ladders up to a coherent strategy rather than reacting day to day. Consistency, sustained over months, is what compounds a social presence into a genuine audience and a dependable source of demand.",
            ],
          },
        ]}
      />
      <FAQSection pageSlug="services/social-media" title="Social Media Marketing FAQs" subtitle="Common questions about our social media management, content creation, and growth strategy." />
    </>
  );
}

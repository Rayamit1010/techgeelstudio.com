import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HeroSection from "@/components/sections/HeroSection";
import EditorialProjectLink from "@/components/sections/EditorialProjectLink";
import FAQSection from "@/components/sections/FAQSection";
import { publishedHomeProjects } from "@/lib/home-redesign";
import styles from "./StudioHome.module.css";

export const metadata: Metadata = {
  title: {
    absolute: "AI-Powered Digital Marketing Agency India | TechGeekStudio",
  },
  description:
    "SEO, Google Ads, websites and lead tracking from a Delhi-based team. Published prices from ₹25,000/month, with clear scope and practical next steps.",
  alternates: { canonical: "https://techgeekstudio.com" },
  openGraph: {
    title: "AI-Powered Digital Marketing Agency India | TechGeekStudio",
    description: "SEO, Google Ads, websites and lead tracking from a Delhi-based team. Published prices from ₹25,000/month, with selected websites you can inspect.",
    type: "website",
    images: [
      {
        url: "https://techgeekstudio.com/og/home.png",
        width: 1200,
        height: 630,
        alt: "TechGeekStudio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["https://techgeekstudio.com/og/home.png"],
  },
};

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  // Same @id as the layout's organisation node, so search engines read one
  // business, not two entities with the same name and address.
  "@id": "https://techgeekstudio.com/#organization",
  name: "TechGeekStudio",
  image: "https://techgeekstudio.com/og/home.png",
  url: "https://techgeekstudio.com",
  telephone: "+91-93542-23369",
  email: "hello@techgeekstudio.com",
  priceRange: "₹₹",
  currenciesAccepted: "INR",
  paymentAccepted: "Cash, Credit Card, Bank Transfer, UPI",
  address: {
    "@type": "PostalAddress",
    streetAddress: "E-23, Harijan Basti",
    addressLocality: "Delhi",
    addressRegion: "Delhi",
    postalCode: "110096",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 28.6063,
    longitude: 77.3152,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "10:00",
      closes: "19:00",
    },
  ],
};

const capabilities = [
  { name: "Websites & Commerce", detail: "Marketing sites, landing pages and Shopify storefronts built around what buyers need to find and do.", links: [
    { href: "/services/web-design/", label: "Website design" },
    { href: "/services/shopify/", label: "Shopify development" },
  ] },
  { name: "SEO & Paid Media", detail: "Help the right people find you through organic search and Google Ads, then tie their visits to real enquiries.", links: [
    { href: "/services/seo/", label: "SEO services" },
    { href: "/services/google-ads/", label: "Google Ads" },
  ] },
  { name: "Automation & Follow-up", detail: "Connect enquiry forms to the team that handles follow-up. Keep a person in charge of exceptions and important decisions.", links: [
    { href: "/services/ai-automation/", label: "Workflow automation" },
    { href: "/services/crm/", label: "CRM integration" },
  ] },
] as const;

const process = [
  { title: "Understand", detail: "Agree on the audience, the job the site needs to do, and what a useful enquiry looks like." },
  { title: "Design & build", detail: "Review a prototype, then develop the pages and check the experience on mobile." },
  { title: "Launch & measure", detail: "Verify that links and enquiry delivery work. Review what visitors do after launch." },
] as const;

export default function HomePage() {
  return (
    <div className={styles.home}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <HeroSection />
      <section className={styles.section} aria-labelledby="selected-work">
        <div className={styles.container}>
          <header className={styles.sectionHeader}>
            <div><p className={styles.kicker}>02 / Selected work</p><h2 id="selected-work">Selected websites</h2></div>
            <Link className={styles.textLink} href="/portfolio/">View all work <span aria-hidden="true">↗</span></Link>
          </header>
          <div className={styles.work}>
            {publishedHomeProjects.map((project) => (
              <article key={project.slug} className={styles.workCard}>
                <EditorialProjectLink project={project} className={styles.cardLink}>
                  <div className={styles.projectImage}><Image src={project.image} alt={project.imageAlt}
                    width={640} height={400} sizes="(max-width: 640px) 90vw, 32vw" unoptimized /></div>
                  <p className={styles.kicker}>{project.sector} / {project.role}</p>
                  <h3>{project.name}</h3>
                  <p>{project.scope}</p>
                </EditorialProjectLink>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="capabilities">
        <div className={styles.container}>
          <p className={styles.kicker}>03 / Capabilities</p>
          <h2 id="capabilities">How we can help</h2>
          <div className={styles.capabilities}>
            {capabilities.map((group) => (
              <article key={group.name}>
                <h3>{group.name}</h3>
                <p>{group.detail}</p>
                <ul>{group.links.map((link) => <li key={link.href}><Link className={styles.textLink} href={link.href}>{link.label} <span aria-hidden="true">↗</span></Link></li>)}</ul>
              </article>
            ))}
          </div>
          <Link href="/services/" className={styles.textLink}>Explore all services <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="process">
        <div className={styles.container}>
          <div className={styles.process}>
            <div>
              <p className={styles.kicker}>04 / Process &amp; people</p>
              <h2 id="process">From brief to launch</h2>
              <p>TechGeekStudio is a Delhi-based studio led by founder Amit Ray. When we use AI in a project, the team reviews the work before it goes to a customer.</p>
              <Link href="/about/" className={styles.textLink}>Meet the studio <span aria-hidden="true">↗</span></Link>
            </div>
            <ol>{process.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.detail}</p></li>)}</ol>
          </div>
        </div>
      </section>
      <section className={styles.enquiry} aria-labelledby="start-project">
        <div className={styles.container}>
          <p className={styles.kicker}>05 / Enquiry</p>
          <h2 id="start-project">Tell us what you’re working on.</h2>
          <p>Start with what you need and what you want to improve. The team will review your message and get back to you about the next step.</p>
          <div className={styles.finalActions}>
            <Link href="/contact/#enquiry" className={styles.primary}>Discuss your project</Link>
            <Link href="/pricing/" className={styles.textLink}>Review pricing</Link>
            <Link href="/free-website-audit/" className={styles.textLink}>Run the instant audit</Link>
          </div>
        </div>
      </section>
      <div className={styles.afterword} aria-label="More from TechGeekStudio">
        <div className={styles.container}><Link href="/blog/" className={styles.textLink}>Insights</Link><Link href="/resources/" className={styles.textLink}>Resources &amp; tools</Link><Link href="/locations/" className={styles.textLink}>Where we work</Link></div>
      </div>
      <FAQSection pageSlug="home" />
    </div>
  );
}

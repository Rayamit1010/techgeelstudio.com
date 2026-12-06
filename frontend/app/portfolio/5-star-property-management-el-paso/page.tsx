import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import { elPasoCasePath, elPasoCaseSummary, elPasoCaseTitle } from "@/lib/el-paso-case";
import { US_INDUSTRY_AUDIT_REQUEST } from "@/lib/us-lead-context";
import styles from "./case-study.module.css";

const site = "https://techgeekstudio.com";
const url = site + elPasoCasePath;
export const metadata: Metadata = {
  title: elPasoCaseTitle, description: elPasoCaseSummary,
  alternates: { canonical: url },
  openGraph: {
    type: "article", locale: "en_US", title: elPasoCaseTitle,
    description: elPasoCaseSummary, url, images: [site + "/og/portfolio.png"],
  },
  twitter: { card: "summary_large_image", title: elPasoCaseTitle, description: elPasoCaseSummary, images: [site + "/og/portfolio.png"] },
};

const stats = [
  { value: "3 → 47", label: "Indexed pages", definition: "June 2025 baseline to June 2026" },
  { value: "152K", label: "Google Search impressions", definition: "During the annual reporting period" },
  { value: "7.4K", label: "Google Search clicks", definition: "During the same period" },
];
export default function ElPasoCaseStudy() {
  return (
    <article className={styles.page} lang="en-US" aria-labelledby="case-title">
      <BreadcrumbSchema items={[
        { name: "Home", url: site + "/" }, { name: "Portfolio", url: site + "/portfolio/" },
        { name: "5 Star Property Management", url },
      ]} />
      <header className={styles.hero}>
        <div className="container">
          <Link className={styles.back} href="/portfolio/">← All case studies</Link>
          <p className={styles.kicker}>Client work · El Paso, Texas</p>
          <h1 id="case-title">{elPasoCaseTitle}</h1>
          <p className={styles.dek}>5 Star Property Management already had a website. The job was to make it easier to find in local search and easier to keep accurate as the business changed.</p>
          <div className={styles.details}><span>June 2025 to July 2026</span><span>SEO and reporting by Amit Ray</span></div>
        </div>
      </header>
      <section className={styles.section} aria-labelledby="case-results">
        <div className="container">
          <p className={styles.kicker}>What the reporting showed</p>
          <h2 id="case-results">More of the site appeared in search</h2>
          <dl className={styles.stats}>
            {stats.map(({ value, label, definition }) => <div key={label}><dt>{label}</dt><dd>{value}<small>{definition}</small></dd></div>)}
          </dl>
          <p className={styles.note}>Source: project SEO reporting, June 23, 2025 to June 23, 2026. The Search Console totals are rounded. Clicks and impressions show search visibility and visits, not qualified owner inquiries, signed contracts, or revenue.</p>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="case-work">
        <div className="container">
          <h2 id="case-work">What we worked on</h2>
          <div className={styles.body}>
            <h3>Start with the pages Google can reach</h3>
            <p>The starting report showed three indexed pages. Before making more pages, we worked on the site that was already there: access and server errors, redirects, pages that weren’t indexed, and the sitemap and robots.txt. We also reviewed internal links so people and search engines could find the relevant pages.</p>
            <h3>Keep local business information accurate</h3>
            <p>When the company moved offices, the new address needed to show up consistently on the site. One page didn’t update as expected: Contact. We fixed it and checked the accessible pages for old address references. It was a small detail with a practical consequence: people use that page to decide where to go.</p>
            <h3>Explain what changed, not just what went up</h3>
            <p>We tracked search performance monthly and shared a link audit. In the last monthly report, Google Search impressions increased, but clicks were lower than in the previous report. Better visibility hadn’t produced more visits that month. The report pointed to a specific next step: review the titles and descriptions on pages already gaining impressions.</p>
          </div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="case-next">
        <div className="container">
          <h2 id="case-next">What we’d check on another property management site</h2>
          <p>Start with the pages owners use to decide whether to hire you. Check that Google can find them, that service areas and contact details are accurate, and that a request for a management proposal is measured separately from a resident support request.</p>
          <div className={styles.actions}>
            <Link className="btn btn-primary" href={`/contact/?topic=us-property-management&request=${US_INDUSTRY_AUDIT_REQUEST}#strategy-call`}>Request an Owner Lead Audit</Link>
            <Link className="btn btn-outline" href="/industries/property-management/">Explore property management marketing</Link>
          </div>
        </div>
      </section>
    </article>
  );
}

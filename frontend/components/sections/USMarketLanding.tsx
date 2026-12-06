import type { Metadata } from "next";
import Link from "next/link";
import { elPasoCasePath } from "@/lib/el-paso-case";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import PageSectionLinks from "@/components/sections/PageSectionLinks";
import { propertyMaintenance, propertyManagement, usMarket, type USLanding } from "@/lib/us-market";
import { US_INDUSTRY_AUDIT_REQUEST } from "@/lib/us-lead-context";
import styles from "./USMarketLanding.module.css";

const site = "https://techgeekstudio.com";
export function marketMetadata(data: USLanding): Metadata {
  const url = site + data.path;
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: url },
    openGraph: { title: data.title + " | TechGeekStudio", description: data.description, url, locale: "en_US", type: "website", images: [site + "/og/home.png"] },
    twitter: { card: "summary_large_image", title: data.title + " | TechGeekStudio", description: data.description, images: [site + "/og/home.png"] },
  };
}
const sections = [{ id: "market-services", label: "Services" }, { id: "market-plan", label: "How we work" }, { id: "market-questions", label: "Common questions" }];
export default function USMarketLanding({ data }: { data: USLanding }) {
  const contactHref = "/contact/?topic=" + data.leadTopic;
  const quoteHref = contactHref + "&request=usd-quote";
  const primaryHref = data.offer ? `${contactHref}&request=${US_INDUSTRY_AUDIT_REQUEST}#strategy-call` : contactHref;
  const market = data.path === usMarket.path;
  const showElPasoProof = market || data.path === propertyManagement.path;
  const siblings = [usMarket, propertyManagement, propertyMaintenance].filter((page) => page.path !== data.path);
  const parent = market ? { text: "Locations", href: "/locations/" } : { text: "Industries", href: "/industries/" };
  return (
    <article className={styles.page} lang="en-US">
      <BreadcrumbSchema items={[{ name: "Home", url: site + "/" }, { name: parent.text, url: site + parent.href }, { name: data.title, url: site + data.path }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "Service", name: data.title, description: data.description,
        url: site + data.path, provider: { "@id": site + "/#organization" }, areaServed: { "@type": "Country", name: "United States" },
      }) }} />
      <header className={styles.hero}>
        <div className="container">
          <nav aria-label="Breadcrumb" className={styles.crumbs}><Link href="/">Home</Link><span aria-hidden="true"> / </span><Link href={parent.href}>{parent.text}</Link></nav>
          <span className="section-label">{data.kicker}</span>
          <h1>{data.heading}</h1>
          <p>{data.intro}</p>
          <div className={styles.actions}>
            <Link href={primaryHref} className={styles.action}>{data.cta} <span aria-hidden="true">→</span></Link>
            <Link href={quoteHref} className={styles.quote}>Request a scoped quote in USD</Link>
          </div>
          {showElPasoProof && <aside className={styles.proof} aria-label="Property management case study">
            <p><strong>El Paso, Texas: 3 to 47 indexed pages</strong><br />
              Search indexing for 5 Star Property Management, June 2025 to June 2026. This measures visibility, not leads.</p>
            <Link href={elPasoCasePath}>Read the El Paso SEO case study <span aria-hidden="true">→</span></Link>
          </aside>}
          <p>Work with our team in Delhi. We coordinate calls in your U.S. time zone.</p>
          <PageSectionLinks sections={data.offer || market ? [{ id: "market-audit", label: "Start with an audit" }, ...sections] : sections} />
        </div>
      </header>
      {(data.offer || market) && <section id="market-audit" className={styles.section}><div className="container">
        {data.offer ? <>
          <h2>{data.offer.name}</h2>
          <p>{data.offer.review}</p>
          <p>{data.offer.outcome}</p>
          <ul className={styles.auditOutputs}>{data.offer.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
          <Link href={primaryHref} className={styles.action}>{data.cta} <span aria-hidden="true">→</span></Link>
        </> : <>
          <h2>Start with the audit that fits your business</h2>
          <div className={styles.grid}>{[propertyManagement, propertyMaintenance].map(({ path, offer }) => (
            <div key={path} className={styles.card}><h3>{offer?.name}</h3><p>{offer?.review}</p><Link href={path + "#market-audit"}>Explore this audit <span aria-hidden="true">→</span></Link></div>
          ))}</div>
        </>}
      </div></section>}
      <section id="market-services" className={styles.section}><div className="container">
        <h2>Services we can scope</h2>
        <div className={styles.grid}>
          {data.services.map((item) => <div key={item.title} className={styles.card}><h3>{item.title}</h3><p>{item.body}</p><Link href={item.href}>{item.label} <span aria-hidden="true">→</span></Link></div>)}
        </div>
      </div></section>
      <section id="market-plan" className={styles.section}><div className="container">
        <h2>{data.planTitle}</h2>
        <ol className={styles.steps}>{data.plan.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.body}</p></li>)}</ol>
      </div></section>
      <section id="market-questions" className={styles.section}><div className="container">
        <h2>Common questions</h2>
        <div className={styles.questions}>{data.faqs.map(({ question, answer }) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
      </div></section>
      <section className={styles.section}><div className="container">
        <h2>{market ? "Explore our U.S. property industry services" : "Explore related U.S. services"}</h2>
        <ul className={styles.related}>{siblings.map((page) => <li key={page.path}><Link href={page.path}>{page.title} <span aria-hidden="true">→</span></Link></li>)}</ul>
        <Link href={primaryHref} className={styles.action}>{data.cta} <span aria-hidden="true">→</span></Link>
      </div></section>
    </article>
  );
}

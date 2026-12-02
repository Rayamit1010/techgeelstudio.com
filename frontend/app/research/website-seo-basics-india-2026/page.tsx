import type { Metadata } from "next";
import Link from "next/link";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import data from "@/lib/research/website-seo-basics-2026.json";

const SITE = "https://techgeekstudio.com";
const PATH = "/research/website-seo-basics-india-2026";
const PAGE_URL = `${SITE}${PATH}`;
const TITLE = "SEO Basics on India's Most-Visited Business Websites (2026 Study)";

const s = data.study;
const check = (id: string) => data.checks.find((c) => c.id === id)!;
const fmt = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)}%`;
const count = (n: number) => n.toLocaleString("en-IN");
const monthYear = new Date(`${s.run_date}T00:00:00Z`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "UTC" });
const blocked = (s.excluded as Record<string, number>)["blocked automated request (4xx/5xx)"] ?? 0;

export const metadata: Metadata = {
  title: "SEO Basics on India's Top Business Websites: 2026 Study",
  description: `We checked the homepages of the ${count(s.sample)} most-visited commercial .in domains for titles, meta descriptions, H1s, canonical tags, structured data and more. Only ${fmt(data.all_basics)} passed all five basics.`,
  keywords: "seo study india, website seo statistics india, meta description statistics, indian websites seo audit, seo research 2026",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "article",
    title: TITLE,
    description: `Only ${fmt(data.all_basics)} of ${count(s.audited)} audited homepages passed all five on-page SEO basics.`,
    url: PAGE_URL,
    images: [{ url: `${SITE}/og/research-website-seo-basics.png`, width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: `Only ${fmt(data.all_basics)} of ${count(s.audited)} audited homepages passed all five on-page SEO basics.`,
    images: [`${SITE}/og/research-website-seo-basics.png`],
  },
};

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  datePublished: s.run_end,
  dateModified: s.run_end,
  author: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio" },
  publisher: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio" },
  mainEntityOfPage: PAGE_URL,
  image: `${SITE}/og/research-website-seo-basics.png`,
};

const datasetSchema = {
  "@context": "https://schema.org",
  "@type": "Dataset",
  name: "On-page SEO basics on the most-visited commercial .in websites, 2026",
  description: `Aggregate results of 13 on-page checks run on the homepages of the top ${s.sample} commercial .in domains in the Tranco list (${s.list}), ${monthYear}.`,
  url: PAGE_URL,
  creator: { "@type": "Organization", "@id": `${SITE}/#organization`, name: "TechGeekStudio" },
  license: "https://creativecommons.org/licenses/by/4.0/",
  isAccessibleForFree: true,
  temporalCoverage: s.run_date === s.run_end ? s.run_date : `${s.run_date}/${s.run_end}`,
  spatialCoverage: "India",
  variableMeasured: data.checks.map((c) => c.label),
  distribution: {
    "@type": "DataDownload",
    encodingFormat: "application/json",
    contentUrl: `${SITE}/research/website-seo-basics-india-2026.json`,
  },
};

const FINDINGS = [
  {
    value: fmt(data.all_basics),
    text: "passed all five basics: a title, a meta description, exactly one H1, a mobile viewport tag and a canonical tag.",
  },
  {
    value: fmt(100 - check("meta").pct),
    text: "have no meta description, so search engines write their snippet for them.",
  },
  {
    value: fmt(data.h1.none + data.h1.multiple),
    text: `don't have exactly one H1 heading in their HTML: ${fmt(data.h1.none)} have none and ${fmt(data.h1.multiple)} have more than one.`,
  },
  {
    value: fmt(check("title_len").pct),
    text: `have a title between 30 and 60 characters. The median title is ${data.title_length_median} characters long.`,
  },
  {
    value: fmt(check("schema").pct),
    text: "use structured data (JSON-LD), which search engines use to understand a business and show rich results.",
  },
  {
    value: fmt(check("alt90").pct),
    text: `of the ${count(data.sites_with_images)} homepages with images add alt text to at least 90% of them.`,
    base: "with_images",
  },
];

export default function ResearchPage() {
  const rows = [...data.checks].sort((a, b) => b.pct - a.pct);
  const gradeTotal = Object.values(data.grades).reduce((x, y) => x + y, 0);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }} />
      <BreadcrumbSchema items={[
        { name: "Home", url: SITE },
        { name: "Research", url: `${SITE}/research` },
        { name: "SEO Basics Study 2026", url: PAGE_URL },
      ]} />
      <main className="rs">
        <header className="rs-hero">
          <div className="container rs-narrow">
            <nav className="rs-crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link> / <Link href="/research/">Research</Link>
            </nav>
            <span className="section-label">Original research · {monthYear}</span>
            <h1>{TITLE}</h1>
            <p className="rs-dek">
              We ran the checks from our free website audit on the homepages of the {count(s.sample)} most-visited
              commercial <code>.in</code> domains. {count(s.audited)} returned a page we could check. Here is how many get
              the on-page basics right.
            </p>
          </div>
        </header>

        <section className="container rs-narrow rs-section">
          <h2>Key findings</h2>
          <p className="rs-note">Share of the {count(s.audited)} audited homepages, except where noted.</p>
          <ol className="rs-findings">
            {FINDINGS.map((f) => (
              <li key={f.text}>
                <span className="rs-findings__v">{f.value}</span>
                <span>{f.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="container rs-narrow rs-section">
          <h2>Every check, ranked</h2>
          <p className="rs-note">Share of audited homepages that pass each check.</p>
          <div className="rs-bars" role="table" aria-label="Share of homepages passing each check">
            {rows.map((c) => (
              <div key={c.id} className="rs-bar" role="row">
                <span className="rs-bar__label" role="rowheader">{c.label}{c.base === "with_images" ? " *" : ""}</span>
                <span className="rs-bar__track" role="cell" aria-label={fmt(c.pct)}>
                  <span className="rs-bar__fill" style={{ width: `${c.pct}%` }} />
                </span>
                <span className="rs-bar__v" role="cell">{fmt(c.pct)}</span>
              </div>
            ))}
          </div>
          <p className="rs-note">* Scored on the {count(data.sites_with_images)} homepages whose HTML contained images; {count(data.audited_without_images)} had none.</p>
        </section>

        <section className="container rs-narrow rs-section">
          <h2>Do the very top sites do better?</h2>
          <p>
            We split the audited sites by their position in the ranking: the {count(s.top_bucket_size)} audited sites from
            the top 250 domains in our sample, and the {count(s.rest_bucket_size)} from the rest.
          </p>
          <div className="rs-table-wrap">
            <table className="rs-table">
              <thead>
                <tr><th scope="col">Check</th><th scope="col">Top 250</th><th scope="col">Ranks 251–{count(s.sample)}</th></tr>
              </thead>
              <tbody>
                {data.checks.map((c) => (
                  <tr key={c.id}>
                    <th scope="row">{c.label}{c.base === "with_images" ? " *" : ""}</th>
                    <td>{c.top === null ? "–" : fmt(c.top)}</td>
                    <td>{c.rest === null ? "–" : fmt(c.rest)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="container rs-narrow rs-section">
          <h2>Audit scores</h2>
          <p>
            Our website audit starts each page at 100 and takes off 10 points for each failed check and 4 for each
            warning. The median homepage scored <b>{data.score_median}</b>.
          </p>
          <div className="rs-grades">
            {(Object.entries(data.grades) as [string, number][]).map(([g, n]) => (
              <div key={g} className="rs-grade">
                <span className="rs-grade__g">{g}</span>
                <span className="rs-grade__n">{fmt(Math.round((1000 * n) / gradeTotal) / 10)}</span>
                <span className="rs-grade__c">{count(n)} sites</span>
              </div>
            ))}
          </div>
          <p className="rs-note">Grades: A 90+, B 75–89, C 60–74, D 40–59, F below 40.</p>
        </section>

        <section className="container rs-narrow rs-section">
          <h2>What this means for your website</h2>
          <p>
            These are some of India&apos;s best-resourced websites, and many still miss basics that take minutes to fix.
            A smaller business that gets them right removes easy reasons for search engines to misread its pages:
          </p>
          <ul className="rs-list">
            <li><b>Write a title and meta description for every important page.</b> Put the service and place people search for near the start of the title.</li>
            <li><b>Use one H1 that says what the page is about.</b> Many homepages in the study had none in their HTML. A heading added only by JavaScript, or large text that isn&apos;t marked up as a heading, doesn&apos;t count.</li>
            <li><b>Add a canonical tag</b> so search engines know which address to index when the same page is reachable in several ways.</li>
            <li><b>Add structured data</b> for your business, services and FAQs, and keep it consistent with your Google Business Profile.</li>
            <li><b>Describe your images</b> with alt text. It helps screen-reader users and image search.</li>
          </ul>
          <div className="rs-cta">
            <p>See how your own homepage does on the same checks.</p>
            <div className="rs-cta__row">
              <Link href="/free-website-audit/" className="btn btn-primary">Run the free website audit</Link>
              <Link href="/services/technical-seo/" className="btn btn-outline">Technical SEO services</Link>
            </div>
          </div>
        </section>

        <section className="container rs-narrow rs-section" id="methodology">
          <h2>Methodology</h2>
          <dl className="rs-method">
            <dt>Sample</dt>
            <dd>
              The {count(s.sample)} highest-ranked domains ending in <code>.in</code> in the{" "}
              <a href={s.list_url} rel="noopener noreferrer" target="_blank">Tranco research ranking</a> ({s.list}),
              excluding government, education, research and other non-commercial second-level domains
              (<code>.gov.in</code>, <code>.nic.in</code>, <code>.ac.in</code>, <code>.edu.in</code>, <code>.res.in</code>,{" "}
              <code>.org.in</code>, <code>.net.in</code> and similar). Tranco ranks domains by combining several
              popularity lists, so the sample leans towards large brands, media and platforms rather than small businesses.
            </dd>
            <dt>What we fetched</dt>
            <dd>
              Each domain&apos;s homepage, once, on {s.run_date === s.run_end ? s.run_date : `${s.run_date} to ${s.run_end}`}, trying{" "}
              <code>https://domain/</code>, then the <code>www</code> address, then plain http. We followed up to three
              redirects and identified ourselves with the audit tool&apos;s user agent. The checks read the HTML as served,
              before any JavaScript runs, so sites that build their pages in the browser can fail checks their finished
              page would pass.
            </dd>
            <dt>What we checked</dt>
            <dd>
              The same rules as our <Link href="/free-website-audit/">free website audit</Link>: HTTPS, title tag and
              length, meta description and length, H1 count, viewport, canonical, Open Graph, JSON-LD structured data,
              image alt text, the <code>lang</code> attribute and the amount of text. Detection uses pattern matching on the
              HTML, not a full browser.
            </dd>
            <dt>Excluded</dt>
            <dd>
              {count(s.sample - s.audited)} of {count(s.sample)} domains returned no checkable page:
              <ul className="rs-excluded">
                {(Object.entries(s.excluded) as [string, number][]).map(([reason, n]) => (
                  <li key={reason}>{reason}: {count(n)}</li>
                ))}
              </ul>
              Many domains in popularity rankings are used for apps, APIs or content delivery rather than websites, and{" "}
              {count(blocked)} sites refused automated requests.
            </dd>
            <dt>Limits</dt>
            <dd>
              Homepages only, one fetch per site, from one location in Delhi. Response times ({count(data.response_ms_median)} ms
              median) depend on our connection, so we don&apos;t rank sites by speed. No results are published for individual
              websites.
            </dd>
            <dt>Data and reuse</dt>
            <dd>
              Download the <a href="/research/website-seo-basics-india-2026.json">aggregate results (JSON)</a>. You&apos;re
              welcome to use the figures with a link to this page (CC BY 4.0).
            </dd>
          </dl>
          <div className="rs-cite">
            <b>Cite this study</b>
            <p>TechGeekStudio ({new Date(`${s.run_date}T00:00:00Z`).getUTCFullYear()}). <i>{TITLE}</i>. {PAGE_URL}</p>
          </div>
        </section>
      </main>
      <style>{`
        .rs { padding-bottom: clamp(56px, 8vw, 96px); }
        .rs-narrow { max-width: 820px; }
        .rs-hero { padding: clamp(90px, 11vw, 124px) 0 clamp(24px, 4vw, 40px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); border-bottom: 1px solid var(--color-border); }
        .rs-crumbs { font-size: 0.85rem; color: var(--color-text-secondary); margin-bottom: 1rem; }
        .rs-crumbs a { color: inherit; }
        .rs-hero h1 { font-size: clamp(1.9rem, 4.2vw, 2.9rem); line-height: 1.15; margin: 0.75rem 0 1rem; text-wrap: balance; letter-spacing: -0.02em; }
        .rs-dek { font-size: 1.1rem; line-height: 1.7; color: var(--color-text-secondary); max-width: 66ch; margin: 0; }
        .rs code { font-family: var(--font-mono, monospace); font-size: 0.9em; }
        .rs-section { padding-top: clamp(40px, 6vw, 60px); }
        .rs-section h2 { font-size: clamp(1.4rem, 2.8vw, 1.9rem); margin: 0 0 0.75rem; text-wrap: balance; }
        .rs-section > p, .rs-method dd { color: var(--color-text-secondary); line-height: 1.75; max-width: 68ch; }
        .rs-note { font-size: 0.85rem; color: var(--color-text-secondary); margin: 0 0 1.25rem; }
        .rs-findings { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.75rem; }
        .rs-findings li { display: grid; grid-template-columns: 5.5rem 1fr; gap: 1rem; align-items: baseline; padding: 1rem 1.1rem; border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-bg-card); line-height: 1.6; color: var(--color-text-secondary); }
        .rs-findings__v { font-size: 1.6rem; font-weight: 800; color: #2563EB; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; }
        .rs-bars { display: grid; gap: 0.55rem; }
        .rs-bar { display: grid; grid-template-columns: minmax(0, 15rem) 1fr 3.6rem; gap: 0.9rem; align-items: center; }
        .rs-bar__label { font-size: 0.9rem; color: var(--color-text-primary); }
        .rs-bar__track { height: 12px; border-radius: 999px; background: rgba(37,99,235,0.1); overflow: hidden; }
        .rs-bar__fill { display: block; height: 100%; border-radius: 999px; background: #2563EB; }
        .rs-bar__v { text-align: right; font-weight: 700; font-size: 0.9rem; font-variant-numeric: tabular-nums; }
        @media (max-width: 560px) { .rs-bar { grid-template-columns: 1fr 3.4rem; } .rs-bar__label { grid-column: 1 / -1; } .rs-findings li { grid-template-columns: 1fr; gap: 0.2rem; } }
        .rs-table-wrap { overflow-x: auto; border: 1px solid var(--color-border); border-radius: 14px; }
        .rs-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; min-width: 420px; }
        .rs-table th, .rs-table td { padding: 0.6rem 0.9rem; border-bottom: 1px solid var(--color-border); text-align: left; }
        .rs-table td { text-align: right; font-variant-numeric: tabular-nums; }
        .rs-table thead th { background: var(--color-bg-card); font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.05em; }
        .rs-table thead th:not(:first-child) { text-align: right; }
        .rs-table tbody th { font-weight: 500; }
        .rs-table tr:last-child th, .rs-table tr:last-child td { border-bottom: 0; }
        .rs-grades { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.6rem; margin: 1.25rem 0 0.75rem; }
        @media (max-width: 480px) { .rs-grades { grid-template-columns: repeat(3, 1fr); } }
        .rs-grade { display: flex; flex-direction: column; align-items: center; gap: 0.15rem; padding: 0.9rem 0.5rem; border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-bg-card); }
        .rs-grade__g { font-size: 1.5rem; font-weight: 800; }
        .rs-grade__n { font-weight: 700; font-variant-numeric: tabular-nums; }
        .rs-grade__c { font-size: 0.75rem; color: var(--color-text-secondary); }
        .rs-list { color: var(--color-text-secondary); line-height: 1.75; padding-left: 1.2rem; max-width: 68ch; }
        .rs-list b { color: var(--color-text-primary); }
        .rs-cta { margin-top: 1.5rem; padding: 1.4rem; border-radius: 16px; border: 1px solid var(--color-border); background: var(--color-bg-card); }
        .rs-cta p { margin: 0 0 1rem; font-weight: 600; }
        .rs-cta__row { display: flex; flex-wrap: wrap; gap: 0.75rem; }
        .rs-method { margin: 0; }
        .rs-method dt { font-weight: 700; margin-top: 1.25rem; }
        .rs-method dd { margin: 0.35rem 0 0; }
        .rs-method a, .rs-section > p a { color: #2563EB; }
        .rs-excluded { margin: 0.4rem 0 0.6rem; padding-left: 1.2rem; }
        .rs-cite { margin-top: 2rem; padding: 1.1rem 1.25rem; border-left: 3px solid #2563EB; background: var(--color-bg-card); border-radius: 0 12px 12px 0; }
        .rs-cite p { margin: 0.35rem 0 0; color: var(--color-text-secondary); font-size: 0.92rem; overflow-wrap: anywhere; }
      `}</style>
    </>
  );
}

import Link from "next/link";
import { customSoftwarePath, dashboardsPath, technologiesPath } from "@/lib/technology-services";
import { contactPath, SolutionCTA, SolutionLayout, solutionMetadata } from "@/components/solutions/SolutionLayout";
import styles from "@/components/solutions/solutions.module.css";

const title = "Custom Dashboards, CRM & CMS Development";
const description = "TechGeekStudio builds reporting dashboards, lead management CRMs, and custom CMSs around your team’s workflow, data, and permissions.";
export const metadata = solutionMetadata(title, description, customSoftwarePath);

const solutions = [
  { title:"Custom dashboards", mark:"DB", description:"Give operations, finance, or sales teams one place to see the numbers they act on.", features:["Connect approved sources and document how KPIs are calculated","Filter by team, location, date, or client","Set access rules for sensitive reports and exports"], href:dashboardsPath, link:"Explore dashboard development" },
  { title:"Custom CRM development", mark:"CRM", description:"Put leads, owners, follow-ups, and sales stages in one place instead of passing spreadsheets around.", features:["Capture and deduplicate leads from agreed sources","Assign owners, tasks, reminders, and pipeline stages","Plan imports and integrations around your existing tools"], href:"/services/crm/", link:"Explore CRM development" },
  { title:"Custom CMS development", mark:"CMS", description:"Give editors control over content, with guardrails for layout, approvals, and publishing.", features:["Model content such as listings, products, and resource libraries","Set contributor, reviewer, and publisher roles","Add previews, scheduled publishing, or a headless API when needed"], href:"/services/cms-development/", link:"Explore CMS development" },
];

export default function CustomBusinessSoftware() {
  return (
    <SolutionLayout trail={[{name:"Services",path:"/services/"},{name:"Custom Business Software",path:customSoftwarePath}]} label="Custom business software" title="Custom Dashboards, CRMs & CMSs" intro={description}
      actions={<><Link className={styles.primary} href={contactPath}>Discuss your workflow <span aria-hidden="true">↗</span></Link><a className={styles.textLink} href="#what-we-build">See what we build</a></>}
      visual={<figure className={styles.workflow}>
        <figcaption className={styles.flowLabel}>Example · Lead to follow-up</figcaption>
        <ol className={styles.flowRows}>
          <li><span aria-hidden="true">01</span> An enquiry comes in from a website form</li>
          <li><span aria-hidden="true">02</span> The CRM routes it to the right owner</li>
          <li><span aria-hidden="true">03</span> The owner logs the next step</li>
          <li><span aria-hidden="true">04</span> The dashboard shows unassigned leads and overdue follow-ups</li>
        </ol>
      </figure>}>
      <section id="what-we-build" className={styles.section} aria-labelledby="custom-solutions-title">
        <h2 id="custom-solutions-title">Three ways to fix a workflow</h2>
        <div className={styles.cards}>{solutions.map((s) => (
          <article className={styles.card} key={s.mark}>
            <span className={styles.mark} aria-hidden="true">{s.mark}</span><h3>{s.title}</h3><p>{s.description}</p>
            <ul>{s.features.map((f) => <li key={f}>{f}</li>)}</ul>
            {s.href && <Link className={styles.textLink} href={s.href}>{s.link} →</Link>}
          </article>
        ))}</div>
      </section>
      <section className={styles.section} aria-labelledby="delivery-title">
        <div className={styles.split}>
          <div><p className={styles.flowLabel}>How we work</p><h2 id="delivery-title">Start with the work, not the software</h2></div>
          <ol className={styles.steps}>
            <li><strong>Map the handoffs.</strong> Identify who does what, where the data lives, and what keeps getting missed.</li>
            <li><strong>Prototype the busiest screen.</strong> Test it with the people who will use it daily.</li>
            <li><strong>Build and verify.</strong> Test roles, integrations, and sample data before any production migration.</li>
            <li><strong>Hand it over.</strong> Document how to run it, what it costs to host, and who owns support.</li>
          </ol>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="software-faq">
        <h2 id="software-faq">Before you choose a custom build</h2>
        <div className={styles.faq}>
          <details><summary>Can we keep our existing CRM or CMS?</summary><p>Often, yes. We check what the current tool can do and where the gap is. A custom dashboard, integration, or editor workflow may solve it without a replacement.</p></details>
          <details><summary>Can you migrate data from spreadsheets or another tool?</summary><p>We first check export and API access, map the fields, and test an import on sample data. We agree on cleanup, cutover, and rollback before moving production records.</p></details>
          <details><summary>How do you scope the project?</summary><p>We estimate from the roles, screens, integrations, migration needs, and reporting requirements. We can start with one workflow and expand after your team has tried it.</p></details>
        </div>
        <div className={styles.actions}><Link className={styles.textLink} href={technologiesPath}>Explore our technologies →</Link></div>
      </section>
      <SolutionCTA title="Which task is still stuck in a spreadsheet?" description="Tell us who does it, what tools they use, and where the process breaks. We’ll start there." />
    </SolutionLayout>
  );
}

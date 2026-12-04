import Link from "next/link";
import { customSoftwarePath, dashboardsPath, technologiesPath } from "@/lib/technology-services";
import { studioWork } from "@/lib/solution-work";
import { ActionArrow, contactPath, SolutionCTA, SolutionLayout, solutionMetadata } from "@/components/solutions/SolutionLayout";
import ProjectEvidence from "@/components/solutions/ProjectEvidence";
import styles from "@/components/solutions/solutions.module.css";

const description = "Custom dashboard development for operations, sales, and client reporting. Connect your data, agree how to measure it, and give each team the right view.";
export const metadata = solutionMetadata("Custom Dashboard Development & Reporting", description, dashboardsPath);

const useCases = [
  { title: "Operations dashboards", mark: "Ops", body: "See workloads, exceptions, and overdue actions by owner or location. Start with the blockers your team reviews every morning." },
  { title: "Sales dashboards", mark: "CRM", body: "Track new leads, stage changes, and ageing opportunities. Separate lead volume from qualification and won deals so teams know what to act on." },
  { title: "Client reporting portals", mark: "Rpt", body: "Give each client access to their own reports, with agreed filters, data freshness, and exports that don’t expose another client’s data." },
];

export default function DashboardDevelopmentPage() {
  return (
    <SolutionLayout trail={[{name:"Services",path:"/services/"},{name:"Custom Business Software",path:customSoftwarePath},{name:"Dashboard Development",path:dashboardsPath}]} label="Custom dashboard development" title="Know what needs attention." intro={description}
      actions={<><Link className={styles.primary} href={contactPath}>Discuss your dashboard <ActionArrow /></Link><a className={styles.textLink} href="#dashboard-options">Explore dashboard types</a></>}
      visual={<figure className={styles.workflow}>
        <figcaption className={styles.flowLabel}>Illustrative dashboard · Sample data</figcaption>
        <div className={styles.kpis}>
          <div><strong>12</strong><span>Open enquiries</span></div>
          <div><strong>3</strong><span>Need a follow-up</span></div>
        </div>
        <p className={styles.flowLabel}>Action queue</p>
        <ul className={styles.flowRows}>
          <li><span aria-hidden="true">01</span> Review unassigned enquiries</li>
          <li><span aria-hidden="true">02</span> Follow up with pending proposals</li>
          <li><span aria-hidden="true">03</span> Check last data refresh</li>
        </ul>
      </figure>}>
      <section id="dashboard-options" className={styles.section} aria-labelledby="dashboard-types">
        <h2 id="dashboard-types">Dashboards we design and build</h2>
        <div className={styles.cards}>{useCases.map((x) => <article className={styles.card} key={x.mark}><span className={styles.mark} aria-hidden="true">{x.mark}</span><h3>{x.title}</h3><p>{x.body}</p></article>)}</div>
      </section>
      <section className={styles.section} aria-labelledby="dashboard-scope">
        <div className={styles.split}>
          <div><p className={styles.flowLabel}>Build scope</p><h2 id="dashboard-scope">Make the numbers dependable</h2></div>
          <ul className={styles.steps}>
            <li><strong>Sources:</strong> Connect approved CRM, spreadsheet, database, or API feeds; label gaps and refresh times.</li>
            <li><strong>KPI definitions:</strong> Agree date ranges, counting rules, and the source of truth before drawing charts.</li>
            <li><strong>Views and access:</strong> Build role-based views, useful filters, drill-downs, and accessible table alternatives.</li>
            <li><strong>Delivery:</strong> Reconcile test figures with the source, check isolation and exports, and hand over setup and maintenance notes.</li>
          </ul>
        </div>
      </section>
      <ProjectEvidence work={[studioWork.dashboard]} subject="dashboard development" />
      <section className={styles.section} aria-labelledby="dashboard-faq">
        <h2 id="dashboard-faq">Common dashboard questions</h2>
        <div className={styles.faq}>
          <details><summary>Can we keep our CRM or spreadsheets?</summary><p>Yes, if there is a dependable way to read the required data. We agree who maintains the source and what should happen when it’s unavailable.</p></details>
          <details><summary>Does my dashboard need live data?</summary><p>Only if the workflow needs it. A scheduled daily refresh often costs less and is easier to monitor. Alerts and in-session operations may need more frequent updates.</p></details>
          <details><summary>How much will it cost?</summary><p>Scope depends on the number and quality of sources, roles, refresh requirements, and workflow features. Start with the main view and a sample export so we can scope it realistically.</p></details>
        </div>
        <div className={styles.actions}><Link className={styles.textLink} href={technologiesPath}>Explore the technology options →</Link> <Link className={styles.textLink} href="/services/crm/">Explore CRM development →</Link></div>
      </section>
      <SolutionCTA title="What decision should your dashboard make easier?" description="Share the measures you already track and where the data sits. We’ll identify what can make a useful first version." />
    </SolutionLayout>
  );
}

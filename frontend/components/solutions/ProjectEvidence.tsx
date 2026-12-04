import Link from "next/link";
import type { WorkExample } from "@/lib/solution-work";
import styles from "./solutions.module.css";

export default function ProjectEvidence({ work, subject, embedded = false }: { work: readonly WorkExample[]; subject: string; embedded?: boolean }) {
  const content = (
    <section className={styles.section} aria-labelledby="project-evidence">
      <h2 id="project-evidence">Relevant work</h2>
      {work.length ? (
        <div className={styles.cards}>{work.map((item) => (
          <article className={styles.card} key={item.title}>
            <p className={styles.flowLabel}>{item.context}</p>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            {item.link && <a href={item.link} className={styles.textLink}>Visit {item.title} ↗</a>}
          </article>
        ))}</div>
      ) : (
        <div className={styles.actions}><p>We haven’t published a {subject} case study. The examples above show the kind of work we can scope, not client results.</p></div>
      )}
      <div className={styles.actions}><Link className={styles.textLink} href="/portfolio/">Browse the full TechGeekStudio portfolio →</Link></div>
    </section>
  );
  return embedded ? <div className={styles.embedded}><div className={styles.wrap}>{content}</div></div> : content;
}

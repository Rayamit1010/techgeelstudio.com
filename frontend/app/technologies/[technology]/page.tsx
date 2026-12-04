import Link from "next/link";
import { notFound } from "next/navigation";
import { ActionArrow, contactPath, SolutionCTA, SolutionLayout, solutionMetadata } from "@/components/solutions/SolutionLayout";
import ProjectEvidence from "@/components/solutions/ProjectEvidence";
import { technologySearch } from "@/lib/technology-search";
import { technologyWork } from "@/lib/solution-work";
import styles from "@/components/solutions/solutions.module.css";
import { technologiesPath, technologyGroups, technologyPages } from "@/lib/technology-services";

type Props = { params: Promise<{ technology: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return technologyPages.map(({ slug }) => ({ technology: slug }));
}

async function resolveTechnology(params: Props["params"]) {
  const { technology } = await params;
  return technologyPages.find((t) => t.slug === technology) ?? notFound();
}

export async function generateMetadata({ params }: Props) {
  const t = await resolveTechnology(params);
  return solutionMetadata(technologySearch[t.slug].primary, t.summary, technologiesPath + t.slug + "/");
}

const relatedServices = {
  "wordpress-development": "WordPress development",
  "cms-development": "CMS development",
  "web-development": "web development",
  "app-development": "mobile app development",
  "custom-business-software": "custom dashboards, CRMs and CMSs",
} as const;

export default async function TechnologyPage({ params }: Props) {
  const t = await resolveTechnology(params);
  const seo = technologySearch[t.slug];
  const label = technologyGroups.find(({ id }) => id === t.group)?.label ?? "Development technology";
  return (
    <SolutionLayout trail={[{name:"Technologies",path:technologiesPath},{name:t.name,path:technologiesPath + t.slug + "/"}]}
      label={label} title={seo.primary} intro={t.summary}
      actions={<><Link className={styles.primary} href={contactPath}>Discuss your {t.name} project <ActionArrow /></Link><Link className={styles.textLink} href={technologiesPath}>Compare technologies →</Link></>}
      visual={<aside className={styles.workflow} aria-labelledby="tech-project-scope">
        <p className={styles.flowLabel}>Example deliverables</p><h2 id="tech-project-scope">{t.headline}</h2>
        <ul className={styles.flowRows} style={{ marginTop: "1rem" }}>
          {t.deliverables.map((d, i) => <li key={d}><span aria-hidden="true">0{i + 1}</span>{d}</li>)}
        </ul>
      </aside>}>
      <section className={styles.section} aria-labelledby="technology-fit">
        <div className={styles.split}>
          <h2 id="technology-fit">When to choose {t.name}</h2>
          <div><p>{t.fit}</p><div className={styles.actions}><Link className={styles.textLink} href={"/services/" + t.related + "/"}>Explore {relatedServices[t.related]} →</Link></div></div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="technology-example">
        <div className={styles.split}>
          <div><p className={styles.flowLabel}>Illustrative project scope</p><h2 id="technology-example">What we’d check before building</h2></div>
          <p>{seo.scenario}</p>
        </div>
      </section>
      <ProjectEvidence work={technologyWork(t.slug)} subject={t.name} />
      <section className={styles.section} aria-labelledby="technology-faq">
        <h2 id="technology-faq">A common question about {t.name}</h2>
        <div className={styles.faq}>
          <details><summary>{seo.question}</summary><p>{seo.answer}</p></details>
        </div>
      </section>
      <SolutionCTA title={"Planning a build or upgrade with " + t.name + "?"} description="Tell us what exists today, what you need to change, and what has to keep working during the transition." />
    </SolutionLayout>
  );
}

import Link from "next/link";
import { ActionArrow, SolutionCTA, SolutionLayout, solutionMetadata } from "@/components/solutions/SolutionLayout";
import styles from "@/components/solutions/solutions.module.css";
import { customSoftwarePath, existingTechnologies, technologiesPath, technologyGroups, technologyPages } from "@/lib/technology-services";

const description = "Explore the platforms, coding languages, frameworks, and databases TechGeekStudio uses to build websites, stores, and custom business applications.";
export const metadata = solutionMetadata("Web Development Technologies & Platforms", description, technologiesPath);

export default function TechnologiesPage() {
  return (
    <SolutionLayout trail={[{ name: "Technologies", path: technologiesPath }]} label="Development technologies" title="Choose a stack that fits the work" intro={description}
      actions={<><a className={styles.primary} href="#platforms">Explore technologies <ActionArrow down /></a><Link className={styles.textLink} href={customSoftwarePath}>See what we build →</Link></>}>
      <nav className={styles.jump} aria-label="Technology categories">
        {technologyGroups.map(({ id, label }) => <a key={id} href={"#" + id}>{label}</a>)}
      </nav>
      {technologyGroups.map(({ id, label }) => {
        const rows = [
          ...(id === "platforms" ? existingTechnologies : []),
          ...technologyPages.filter((t) => t.group === id).map((t) => ({ ...t, href: technologiesPath + t.slug + "/" })),
        ];
        return (
          <section id={id} className={styles.section} aria-labelledby={id + "-title"} key={id}>
            <h2 id={id + "-title"}>{label}</h2>
            <div className={styles.cards}>
              {rows.map((t) => (
                <Link className={styles.cardLink} key={t.href} href={t.href} aria-label={"Explore " + t.name + " development"}>
                  <span className={styles.mark} aria-hidden="true">{t.mark}</span><h3>{t.name}</h3>
                  <p>{t.summary}</p><span className={styles.textLink} aria-hidden="true">Explore {t.name} →</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      <SolutionCTA title="Not sure what to build with?" description="Share the project, who will maintain it, and what it needs to connect to. We’ll compare the options against that brief." />
    </SolutionLayout>
  );
}

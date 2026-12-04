import Image from "next/image";
import Link from "next/link";
import { ActionArrow, SolutionCTA, SolutionLayout, solutionMetadata } from "@/components/solutions/SolutionLayout";
import styles from "@/components/solutions/solutions.module.css";
import directory from "./technologies.module.css";
import { customSoftwarePath, existingTechnologies, technologiesPath, technologyGroups, technologyPages } from "@/lib/technology-services";

const description = "Explore the platforms, coding languages, frameworks, and databases TechGeekStudio uses to build websites, stores, and custom business applications.";
export const metadata = solutionMetadata("Web Development Technologies & Platforms", description, technologiesPath);

// Map by canonical destination, not display name. Files and usage notes are local.
const technologyMarks: Readonly<Partial<Record<string, readonly string[]>>> = {
  "/services/wordpress-development/": ["wordpress.png"],
  "/technologies/html-css/": ["html5.svg", "css.svg"],
  "/technologies/typescript/": ["typescript.svg"],
  "/technologies/react/": ["react.svg"],
  "/technologies/nextjs/": ["nextjs.svg"],
  "/technologies/php/": ["php.svg"],
  "/technologies/python/": ["python.svg"],
};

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
              {rows.map((t) => {
                const marks = technologyMarks[t.href];
                return <Link className={styles.cardLink} key={t.href} href={t.href} aria-label={"Explore " + t.name + " development"}>
                  {marks && (
                    <span className={directory.logoFrame} aria-hidden="true">
                      {marks.map((mark) => (
                        <Image key={mark} className={directory.logo} src={"/technologies/marks/" + mark} alt="" width={44} height={36} unoptimized />
                      ))}
                    </span>
                  )}
                  <h3>{t.name}</h3>
                  <p>{t.summary}</p><span className={styles.textLink} aria-hidden="true">Explore {t.name} →</span>
                </Link>;
              })}
            </div>
          </section>
        );
      })}
      <p className={directory.credits}>
        Logos identify the technologies we work with. They do not imply sponsorship or endorsement.
        PHP logo by <a href="https://www.php.net/download-logos.php">Colin Viebrock</a>, under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        HTML5 logo by <a href="https://www.w3.org/html/logo/">W3C</a>, under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.
        Python and the Python logo are trademarks of the Python Software Foundation; TechGeekStudio is not affiliated with it.
      </p>
      <SolutionCTA title="Not sure what to build with?" description="Share the project, who will maintain it, and what it needs to connect to. We’ll compare the options against that brief." />
    </SolutionLayout>
  );
}

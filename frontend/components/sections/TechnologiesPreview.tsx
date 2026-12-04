import Image from "next/image";
import Link from "next/link";
import { technologiesPath } from "@/lib/technology-services";
import styles from "./TechnologiesPreview.module.css";

type TechnologyTile = { name: string; href: string; detail: string; logo?: string };
const featured: readonly TechnologyTile[] = [
  { name: "WordPress", logo: "/technologies/marks/wordpress.png", href: "/services/wordpress-development/", detail: "Editable business websites and custom themes." },
  { name: "Shopify", href: "/services/shopify/", detail: "Online stores and commerce integrations." },
  { name: "React", logo: "/technologies/marks/react.svg", href: technologiesPath + "react/", detail: "Interactive dashboards and client portals." },
  { name: "Next.js", logo: "/technologies/marks/nextjs.svg", href: technologiesPath + "nextjs/", detail: "Content-led websites and web applications." },
  { name: "PHP", logo: "/technologies/marks/php.svg", href: technologiesPath + "php/", detail: "Application upgrades and integrations." },
  { name: "Laravel", href: technologiesPath + "laravel/", detail: "Custom CRMs, workflows and APIs." },
] as const;

export default function TechnologiesPreview() {
  return (
    <section id="technologies" className={styles.section} aria-labelledby="home-technologies-title">
      <div className="container">
        <div className={styles.layout}>
          <div>
            <p className={styles.eyebrow}>Our development stack</p>
            <h2 id="home-technologies-title">Technologies we use</h2>
            <p className={styles.copy}>Whether you need an editable website, an online store, or a tool your team uses every day, start with what the software has to do.</p>
            <Link className={styles.cta} href={technologiesPath}>Explore all technologies <span aria-hidden="true">→</span></Link>
          </div>
          <ul className={styles.grid}>
            {featured.map((tech) => <li key={tech.name}>
              <Link className={styles.card} href={tech.href}>
                <div className={styles.logoFrame}>
                  {tech.logo ? <Image className={styles.logo} src={tech.logo} alt="" width={112} height={64} unoptimized /> : <span className={styles.plainMark} aria-hidden="true">{tech.name}</span>}
                </div>
                <strong>{tech.name}</strong>
                <span className={styles.detail}>{tech.detail}</span>
              </Link>
            </li>)}
          </ul>
        </div>
        <p className={styles.credits}>
          Technology names identify the tools we work with, not sponsorship or endorsement.
          PHP logo by <a href="https://www.php.net/download-logos.php">Colin Viebrock</a>, used unmodified under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        </p>
      </div>
    </section>
  );
}

import Link from "next/link";
import { technologiesPath } from "@/lib/technology-services";
import styles from "./TechnologiesPreview.module.css";

const featured = [
  { name: "WordPress", href: "/services/wordpress-development/", detail: "Editable business websites and custom themes." },
  { name: "Shopify", href: "/services/shopify/", detail: "Online stores and commerce integrations." },
  { name: "React", href: technologiesPath + "react/", detail: "Interactive dashboards and client portals." },
  { name: "Next.js", href: technologiesPath + "nextjs/", detail: "Content-led websites and web applications." },
  { name: "PHP", href: technologiesPath + "php/", detail: "Application upgrades and integrations." },
  { name: "Laravel", href: technologiesPath + "laravel/", detail: "Custom CRMs, workflows and APIs." },
] as const;

export default function TechnologiesPreview() {
  return (
    <section id="technologies" className={styles.section} aria-labelledby="home-technologies-title">
      <div className="container">
        <div className={styles.layout}>
          <div>
            <p className={styles.eyebrow}>Development technologies</p>
            <h2 id="home-technologies-title">Find the right stack for your project</h2>
            <p className={styles.copy}>Whether you need an editable website, an online store, or a tool your team uses every day, start with what the software has to do.</p>
            <Link className={styles.cta} href={technologiesPath}>Explore all technologies <span aria-hidden="true">→</span></Link>
          </div>
          <ul className={styles.grid}>
            {featured.map((tech) => <li key={tech.name}>
              <Link className={styles.card} href={tech.href}>
                <strong>{tech.name}</strong><span>{tech.detail}</span>
              </Link>
            </li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}

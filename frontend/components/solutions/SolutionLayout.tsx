import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import styles from "./solutions.module.css";

const origin = "https://techgeekstudio.com";
export const contactPath = "/contact/";

export function solutionMetadata(title: string, description: string, path: string): Metadata {
  const url = origin + path;
  return {
    title, description, alternates: { canonical: url },
    openGraph: { title: title + " | TechGeekStudio", description, url, images: ["/og/home.png"] },
    twitter: { card: "summary_large_image", title: title + " | TechGeekStudio", description, images: ["/og/home.png"] },
  };
}

export function ActionArrow({ down = false }: { down?: boolean }) {
  return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d={down ? "M10 4v11m-4-4 4 4 4-4" : "M5 15 15 5m-7 0h7v7"} />
  </svg>;
}

type Crumb = { name: string; path: string };

export function SolutionLayout({ trail, label, title, intro, visual, actions, children }: {
  trail: Crumb[]; label: string; title: string; intro: string; visual?: ReactNode;
  actions: ReactNode; children: ReactNode;
}) {
  const crumbs = [{ name: "Home", path: "/" }, ...trail];
  return (
    <div className={styles.page}>
      <BreadcrumbSchema items={crumbs.map(({ name, path }) => ({ name, url: origin + path }))} />
      <div className={styles.wrap}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <ol>{crumbs.map(({ name, path }, i) => (
            <li key={path}>{i === crumbs.length - 1 ? <span aria-current="page">{name}</span> : <Link href={path}>{name}</Link>}</li>
          ))}</ol>
        </nav>
        <header className={visual ? styles.heroSplit : styles.hero}>
          <div>
            <p className={styles.eyebrow}>{label}</p>
            <h1>{title}</h1>
            <p className={styles.intro}>{intro}</p>
            <div className={styles.actions}>{actions}</div>
          </div>
          {visual}
        </header>
        {children}
      </div>
    </div>
  );
}

export function SolutionCTA({ title, description, label = "Tell us about your project" }: {
  title: string; description: string; label?: string;
}) {
  return (
    <section className={styles.cta} aria-labelledby="solution-cta">
      <div><h2 id="solution-cta">{title}</h2><p>{description}</p></div>
      <Link className={styles.primary} href={contactPath}>{label} <ActionArrow /></Link>
    </section>
  );
}

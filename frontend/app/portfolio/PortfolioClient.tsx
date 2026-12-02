"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { projectContactHref, workProjects } from "@/lib/work-proof";
import { illustrativeCases, type WorkCase } from "./work-cases";
import styles from "./work.module.css";

const tabs = [
  { id: "websites", title: "Website showcase" },
  { id: "methodology", title: "Methodology examples" },
] as const;
type Tab = (typeof tabs)[number]["id"];
const services = Array.from(new Set(workProjects.map(({ category }) => category))).sort();
const industries = Array.from(new Set(workProjects.map(({ businessCategory }) => businessCategory))).sort();
const primaryProjects = ["opulent-echoes", "monk-mei", "lets-blujam"];

function openProject(projectSlug: string) {
  try {
    window.gtag?.("event", "work_project_open", { project: projectSlug });
  } catch {
    // Tracking must never prevent navigating to a project.
  }
}

export default function PortfolioClient({ initialCases }: { initialCases: WorkCase[] }) {
  const [tab, setTab] = useState<Tab>("websites");
  const [service, setService] = useState("");
  const [industry, setIndustry] = useState("");
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const publicCases = initialCases.filter((item) => item.is_illustrative === false);
  const examples = [...initialCases.filter((item) => item.is_illustrative === true)];
  if (!examples.length) examples.push(...illustrativeCases);
  const projects = [...workProjects].sort((a, b) => {
    const order = (slug: string) => primaryProjects.includes(slug) ? primaryProjects.indexOf(slug) : primaryProjects.length;
    return order(a.slug) - order(b.slug);
  }).filter((project) => (!service || project.category === service) && (!industry || project.businessCategory === industry));

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowRight": next = (index + 1) % tabs.length; break;
      case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
      case "Home": next = 0; break;
      case "End": next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    const id = tabs[next].id;
    setTab(id);
    tabRefs.current[id]?.focus();
  }

  return (
    <div className={styles.work}>
      <div className={styles.shell}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Portfolio / Selected work</p>
          <h1>Work you can<br className={styles.titleBreak} /> see for yourself.</h1>
          <p>Explore real websites from our portfolio. Open the live projects, or see how we approach a brief in the separately labelled methodology examples.</p>
        </header>

        <div className={styles.tabs} role="tablist" aria-label="Portfolio views">
          {tabs.map(({ id, title }, index) => (
            <button
              key={id}
              id={`work-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={tab === id}
              aria-controls={`work-panel-${id}`}
              tabIndex={tab === id ? 0 : -1}
              ref={(node) => { tabRefs.current[id] = node; }}
              onClick={() => setTab(id)}
              onKeyDown={(event) => moveTab(event, index)}
            >{title}</button>
          ))}
        </div>

        <section className={styles.panel} id="work-panel-websites" role="tabpanel" aria-labelledby="work-tab-websites" hidden={tab !== "websites"} tabIndex={0}>
          <div className={styles.tools}>
            <div>
              <h2>Website projects</h2>
              <p className={styles.muted} role="status" aria-live="polite">{projects.length} {projects.length === 1 ? "project" : "projects"}</p>
            </div>
            <div className={styles.filters}>
              <label><span id="work-service-label">Service</span><select aria-labelledby="work-service-label" value={service} onChange={(event) => setService(event.target.value)}>
                <option value="">All services</option>
                {services.map((value) => <option key={value}>{value}</option>)}
              </select></label>
              <label><span id="work-industry-label">Industry</span><select aria-labelledby="work-industry-label" value={industry} onChange={(event) => setIndustry(event.target.value)}>
                <option value="">All industries</option>
                {industries.map((value) => <option key={value}>{value}</option>)}
              </select></label>
            </div>
          </div>
          {!projects.length && (
            <div className={styles.empty}>
              <h3>No projects match those filters.</h3>
              <p>Try another service or industry, or show the full portfolio.</p>
              <button type="button" className={styles.action} onClick={() => { setIndustry(""); setService(""); }}>Clear filters</button>
            </div>
          )}
          <div className={styles.grid}>
            {projects.map((project) => (
              <article id={project.slug} key={project.id} className={styles.card}>
                {project.cover ? (
                  <div className={styles.cover}>
                    <Image src={project.cover} width={640} height={400} sizes="(max-width: 600px) 100vw, (max-width: 970px) 50vw, 33vw" alt={`${project.name} website preview`} unoptimized />
                  </div>
                ) : (
                  <div className={styles.fallback} aria-hidden="true">
                    <span>Website project</span>
                    <span>{new URL(project.url).hostname}</span>
                  </div>
                )}
                <div className={styles.cardBody}>
                  <p className={styles.eyebrow}>{project.businessCategory} / {project.category}</p>
                  <h3>{project.name}</h3>
                  <p>{project.description}</p>
                  <div className={styles.actions}>
                    <a href={project.url} target="_blank" rel="noopener noreferrer" className={styles.action} onClick={() => { openProject(project.slug); }} aria-label={`Open ${project.name} website in a new tab`}>Visit site <span aria-hidden="true">↗</span></a>
                    <Link href={projectContactHref(project.slug)} className={styles.action} aria-label={`Discuss a project like ${project.name}`}>Discuss similar work <span aria-hidden="true">→</span></Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {publicCases.length > 0 && (
            <div className={styles.caseList}>
              <h2>Published case studies</h2>
              {publicCases.map((item) => <CaseRow item={item} key={item.slug} />)}
            </div>
          )}
        </section>

        <section className={styles.panel} id="work-panel-methodology" role="tabpanel" aria-labelledby="work-tab-methodology" hidden={tab !== "methodology"} tabIndex={0}>
          <h2>Methodology examples</h2>
          <p className={styles.guide}>These fictional scenarios illustrate how we work. They do not represent client engagements, testimonials, or measured results.</p>
          <div className={styles.caseList}>{examples.map((item) => <CaseRow item={item} key={item.slug} illustrative />)}</div>
        </section>

        <aside className={styles.end}>
          <div><h2>Planning a website or redesign?</h2><p>Tell us what you want to make easier for your customers.</p></div>
          <Link href={projectContactHref()} className={styles.primary}>Discuss your project <span aria-hidden="true">→</span></Link>
        </aside>
      </div>
    </div>
  );
}

function CaseRow({ item, illustrative }: { item: WorkCase; illustrative?: boolean }) {
  return (
    <article className={styles.caseRow}>
      <p className={styles.eyebrow}>{illustrative ? `Illustrative / ${item.category}` : item.category}</p>
      <h3><Link href={`/portfolio/${item.slug}/`} className={styles.action} onClick={illustrative ? undefined : () => { if (workProjects.some(({ slug }) => slug === item.slug)) openProject(item.slug); }}>{item.title} <span aria-hidden="true">→</span></Link></h3>
      <p>{item.short_description}</p>
    </article>
  );
}

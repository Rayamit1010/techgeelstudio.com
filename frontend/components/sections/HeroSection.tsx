"use client";

import Link from "next/link";
import BrandLogo from "@/components/layout/BrandLogo";
import { trackBookCall, trackExperimentClick } from "@/lib/analytics";
import styles from "./HeroSection.module.css";

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={diagonal ? "M6 18 18 6M7 6h11v11" : "M4 12h16m-6-6 6 6-6 6"} />
    </svg>
  );
}

const services = [
  { title: "Attract", detail: "SEO & paid media", href: "/services/seo/", icon: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 5 5M8 10.5h5" /></> },
  { title: "Convert", detail: "Web design & development", href: "/services/web-development/", icon: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18m-12 4 4 3-4 3" /></> },
  { title: "Scale", detail: "AI & workflow automation", href: "/services/ai-automation/", icon: <><rect x="8" y="8" width="8" height="8" rx="2" /><path d="M12 3v5m0 8v5M3 12h5m8 0h5M6 6l2 2m8 8 2 2M18 6l-2 2m-8 8-2 2" /></> },
];

/** Rendered at build time; no JS or animation is required to see the hero or use its links. */
export default function HeroSection() {
  return (
    <section id="hero" aria-labelledby="home-hero-title" className={styles.hero}>
      <div className={styles.wrap}>
        <div className={styles.layout}>
          <div className={styles.copy}>
            <p className={styles.eyebrow}><span aria-hidden="true" /> DIGITAL MARKETING · WEB DEVELOPMENT · AI</p>
            <h1 id="home-hero-title" className={styles.title}>
              Grow your business.<br className={styles.desktopBreak} /> <span>Not just your traffic.</span>
            </h1>
            <p className={styles.intro}>
              Get more qualified leads from local search, Google Ads and a better website. We help U.S. businesses see which calls and inquiries turn into real opportunities.
            </p>
            <div className={styles.actions}>
              <Link href="/free-website-audit/" onClick={() => trackExperimentClick("hero_redesign_20261201", "growth", "cta_click")} className={styles.primary}>
                Get a free website audit <Arrow />
              </Link>
              <Link href="/contact/" onClick={() => trackBookCall("home_hero")} className={styles.secondary}>
                Request a strategy call <Arrow diagonal />
              </Link>
            </div>
            <p className={styles.reassurance}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></svg>
              Free instant audit · No signup required
            </p>
          </div>

          <div className={styles.visual}>
            <div className={styles.panel}>
              <div className={styles.motionArt} data-studio-hero-art aria-hidden="true">
                <svg viewBox="0 0 420 510" fill="none" preserveAspectRatio="xMidYMid slice">
                  <g data-studio-radar stroke="#d2ecb0">
                    <circle cx="267" cy="125" r="76" opacity=".37" />
                    <circle cx="267" cy="125" r="96" strokeDasharray="2 7" opacity=".46" />
                    <path d="M267 27v196m-98-98h196" strokeDasharray="3 8" opacity=".38" />
                    <path d="M267 125l61-46" opacity=".68" />
                    <circle cx="328" cy="79" r="4" fill="#e5f2aa" />
                  </g>
                  <path data-studio-trace d="M407 72H379l-54 66h-55l-78 88v67l-82 95H30"
                    pathLength="1" stroke="#dcf09c" strokeWidth="1.6" strokeDasharray="1" opacity=".6" />
                </svg>
              </div>
              <div className={styles.panelHeader}>
                <BrandLogo className={styles.panelBrand} surface="dark" alt="TechGeekStudio" />
                <span className={styles.panelTag}>OUR APPROACH</span>
              </div>
              <p className={styles.panelTitle}>One connected<br />growth engine.</p>
              <p className={styles.panelIntro}>A practical system for getting found, converting interest and improving follow-up.</p>
              <ol className={styles.services} aria-label="Our growth strategy">
                {services.map((service, i) => (
                  <li key={service.href}>
                    <Link href={service.href} className={styles.service}>
                      <span className={styles.icon}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{service.icon}</svg>
                      </span>
                      <span className={styles.serviceText}>
                        <span className={styles.serviceTitle}>{service.title}</span>
                        <span className={styles.serviceDetail}>{service.detail}</span>
                      </span>
                      <span className={styles.step} aria-hidden="true">0{i + 1}</span>
                      <Arrow diagonal />
                    </Link>
                  </li>
                ))}
              </ol>
              <div className={styles.measure}>
                <span className={styles.measureIcon} aria-hidden="true">
                  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19V5m0 14h16M8 14l4-4 3 3 5-7m-4 0h4v4" /></svg>
                </span>
                <span><strong>Measure what matters.</strong><span>Track enquiries, conversions and channel performance.</span></span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.proof} aria-label="Explore TechGeekStudio">
          <Link href="/portfolio/" className={styles.proofLink}><span><strong>Real client websites</strong><small>Explore our selected work</small></span><Arrow diagonal /></Link>
          <Link href="/us/" className={styles.proofLink}><span><strong>For U.S. businesses</strong><small>Explore property and local lead generation</small></span><Arrow diagonal /></Link>
          <Link href="/about/" className={styles.proofLink}><span><strong>Serving the U.S. from Delhi</strong><small>Meet the team behind the work</small></span><Arrow diagonal /></Link>
        </div>
      </div>
    </section>
  );
}

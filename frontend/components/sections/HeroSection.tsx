import Image from "next/image";
import Link from "next/link";
import EditorialProjectLink from "./EditorialProjectLink";
import { publishedHomeProjects } from "@/lib/home-redesign";
import styles from "./HeroSection.module.css";

export default function HeroSection() {
  const featured = publishedHomeProjects[0];

  return (
    <section id="hero" aria-labelledby="home-hero-title" className={styles.hero}>
      <div className={styles.inner}>
        <div>
          <p className={styles.eyebrow}>Independent web &amp; marketing studio</p>
          <h1 id="home-hero-title" className={styles.title}>Websites built to win more enquiries.</h1>
          <p className={styles.intro}>TechGeekStudio designs and builds websites, then helps businesses bring in the right visitors through SEO and Google Ads.</p>
          <div className={styles.actions}>
            <Link href="/contact/#enquiry" className={styles.primary}>Discuss your project</Link>
            <Link href="/portfolio/" className={styles.secondary}>See our work <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <div className={styles.feature}>
          <EditorialProjectLink project={featured} className={styles.featureLink}>
            <div className={styles.cover}>
              <Image src={featured.image} alt={featured.imageAlt} width={640} height={400}
                sizes="(max-width: 900px) 92vw, 46vw" unoptimized fetchPriority="high" />
            </div>
            <div className={styles.caption}>
              <span className={styles.index}>01 / Selected work</span>
              <span className={styles.name}>{featured.name}</span>
              <span className={styles.scope}>{featured.role} · {featured.sector}</span>
            </div>
          </EditorialProjectLink>
        </div>
      </div>
    </section>
  );
}

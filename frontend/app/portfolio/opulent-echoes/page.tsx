import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BreadcrumbSchema from "@/components/common/BreadcrumbSchema";
import { opulentEchoesCasePath } from "@/lib/proof-data";
import styles from "../5-star-property-management-el-paso/case-study.module.css";

const site = "https://techgeekstudio.com";
const url = site + opulentEchoesCasePath;
const title = "Opulent Echoes: Shopify Jewelry Storefront";
const description = "A Shopify storefront for handcrafted jewelry. Explore the collection structure, occasion-based navigation, and product discovery work by TechGeekStudio.";
const cover = "/clients/opulent-echoes.webp";

export const metadata: Metadata = {
  title, description, alternates: { canonical: url },
  openGraph: { type: "website", title, description, url, images: [{ url: site + cover, width: 640, height: 400, alt: "Opulent Echoes website preview" }] },
};

export default function OpulentEchoesProject() {
  return (
    <article className={styles.page} aria-labelledby="opulent-title">
      <BreadcrumbSchema items={[
        { name: "Home", url: site + "/" },
        { name: "Portfolio", url: site + "/portfolio/" },
        { name: "Opulent Echoes", url },
      ]} />
      <header className={styles.hero}>
        <div className="container">
          <Link className={styles.back} href="/portfolio/">← Back to portfolio</Link>
          <p className={styles.kicker}>Selected client work · Jewelry e-commerce</p>
          <h1 id="opulent-title">{title}</h1>
          <p className={styles.dek}>For a handcrafted jewelry brand, the storefront needs to help people browse by collection or occasion and move from discovery to a product without getting lost.</p>
          <div className={styles.details}><span>Shopify storefront</span><span>Collection navigation and product discovery</span></div>
        </div>
      </header>
      <section className={styles.section} aria-labelledby="opulent-work">
        <div className="container">
          <h2 id="opulent-work">What you can see in the work</h2>
          <div className={styles.body}>
            <Image src={cover} alt="Opulent Echoes Shopify storefront preview" width={640} height={400}
              sizes="(max-width: 720px) 100vw, 640px" style={{ maxWidth: "100%", height: "auto", display: "block", borderRadius: 12 }} />
            <p>TechGeekStudio’s published project work includes themed collections, occasion-based navigation and the path from collection to product. The public storefront is the evidence for this project. We are not reporting sales, revenue or conversion improvements.</p>
            <p>For a similar store, start by deciding whether buyers browse by occasion, collection or product type. Test that path on mobile before rebuilding the rest of the storefront.</p>
          </div>
          <div className={styles.actions}>
            <a className="btn btn-primary" href="https://opulentechoes.com/" target="_blank" rel="noopener noreferrer">Visit the client storefront</a>
            <Link className="btn btn-outline" href="/services/shopify/">Explore Shopify development</Link>
          </div>
        </div>
      </section>
    </article>
  );
}

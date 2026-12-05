import Link from "next/link";
import { elPasoCasePath } from "@/lib/el-paso-case";
import USMarketLanding, { marketMetadata } from "@/components/sections/USMarketLanding";
import { propertyManagement } from "@/lib/us-market";

export const metadata = marketMetadata(propertyManagement);

export default function Page() {
  return (
    <>
      <USMarketLanding data={propertyManagement} />
      <section className="section-padding" id="el-paso-work-example" aria-labelledby="el-paso-work-heading">
        <div className="container">
          <span className="section-label">Selected work · El Paso, Texas</span>
          <h2 id="el-paso-work-heading">Local SEO support for 5 Star Property Management</h2>
          <p style={{ maxWidth: "65ch", marginTop: "1rem" }}>
            Amit Ray provided SEO support and performance reporting for the El Paso property management business
            from June 2025 to July 2026, including monthly SEO reports and an annual review.
          </p>
          <p style={{ marginTop: ".65rem" }}>
            <Link className="btn btn-outline" href={elPasoCasePath}>Read the 5 Star case study</Link>
          </p>
        </div>
      </section>
    </>
  );
}

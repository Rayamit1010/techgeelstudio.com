import Link from "next/link";
import { propertyMaintenance, propertyManagement, usMarket } from "@/lib/us-market";

const content = {
  search: ["U.S. local search and paid campaigns", "We separate landlord searches from tenant requests for property managers, and quote requests from out-of-area calls for maintenance contractors."],
  website: ["Web projects for U.S. property businesses", "Property management website design needs a clear route for owner leads and a separate resident portal path. Maintenance websites need clear coverage, work examples, and a simple quote request."],
  lead: ["Track U.S. property leads to the next step", "Route property-owner inquiries to leasing or management teams, and maintenance estimates to whoever owns quotes and dispatch. Agree which outcomes this workflow should report."],
} as const;

export default function USServiceLinks({ type }: { type: keyof typeof content }) {
  const [title, copy] = content[type];
  return <section className="section-padding" aria-labelledby="us-service-context"><div className="container">
    <h2 id="us-service-context">{title}</h2>
    <p style={{ maxWidth: "70ch", marginBlock: "1rem" }}>{copy}</p>
    <ul style={{ display: "flex", flexWrap: "wrap", listStyle: "none", gap: "1rem", padding: 0 }}>
      <li><Link className="btn btn-outline" href={usMarket.path}>U.S. services</Link></li>
      <li><Link className="btn btn-outline" href={propertyManagement.path}>Property management marketing</Link></li>
      <li><Link className="btn btn-outline" href={propertyMaintenance.path}>Property maintenance marketing</Link></li>
    </ul>
  </div></section>;
}

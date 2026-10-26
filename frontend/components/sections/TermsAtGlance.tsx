import { businessTerms } from "@/lib/business-terms";

export default function TermsAtGlance() {
  return (
    <aside className="card" aria-label="Terms at a glance" style={{ padding: "1.5rem", margin: "2rem auto", maxWidth: 960 }}>
      <h2 style={{ fontSize: "1.25rem", marginBottom: "1rem" }}>Terms at a glance</h2>
      <ul style={{ paddingLeft: "1.25rem", lineHeight: 1.8, color: "var(--color-text-secondary)" }}>
        {Object.values(businessTerms).map(term => <li key={term}>{term}</li>)}
      </ul>
    </aside>
  );
}

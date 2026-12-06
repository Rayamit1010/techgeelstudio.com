"use client";
import Link from "next/link";

interface MidPageCtaProps {
  heading: string;
  sub: string;
  primaryLabel: string;
  primaryHref: string;
}

export default function MidPageCta({ heading, sub, primaryLabel, primaryHref }: MidPageCtaProps) {

  return (
    <section className="studio-audit-strip" style={{
      background: "linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(67,56,202,0.06) 100%)",
      borderTop: "1px solid rgba(37,99,235,0.12)",
      borderBottom: "1px solid rgba(37,99,235,0.12)",
      padding: "48px 24px",
      textAlign: "center",
    }}>
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "clamp(1.25rem,3vw,1.75rem)", fontWeight: 700, color: "#0F172A", marginBottom: "10px" }}>
          {heading}
        </h2>
        <p style={{ color: "rgba(15, 23, 42, 0.6)", marginBottom: "24px", fontSize: "1rem" }}>{sub}</p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            href={primaryHref}
            style={{
              display: "inline-flex", alignItems: "center", gap: "8px",
              background: "linear-gradient(135deg,#2563EB,#4338CA)",
              color: "#F8F9FA", padding: "13px 28px", borderRadius: "8px",
              textDecoration: "none", fontWeight: 700, fontSize: "0.95rem",
            }}
          >
            {primaryLabel}
          </Link>
        </div>
        <p style={{ fontSize: "0.78rem", color: "rgba(15, 23, 42, 0.35)", marginTop: "14px" }}>
          No lock-in contracts · Free audit included · Response within one business day
        </p>
      </div>
    </section>
  );
}

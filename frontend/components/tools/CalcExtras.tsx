import Link from "next/link";
import { CALCULATORS } from "@/lib/calculators";

interface FaqEntity {
  name: string;
  acceptedAnswer: { text: string };
}

/**
 * Visible FAQs for a calculator page, from the same array as its FAQPage
 * schema (Google requires marked-up questions to be visible), plus links to
 * the other calculators.
 */
export default function CalcExtras({ current, faqs }: { current: string; faqs: FaqEntity[] }) {
  const others = CALCULATORS.filter((c) => c.href !== current);
  return (
    <section className="cx">
      <div className="container cx__inner">
        {faqs.length > 0 && (
          <div className="cx__faq">
            <h2>Frequently asked questions</h2>
            {faqs.map((f) => (
              <details key={f.name}>
                <summary>{f.name}</summary>
                <p>{f.acceptedAnswer.text}</p>
              </details>
            ))}
          </div>
        )}
        <div>
          <h2>More free calculators</h2>
          <div className="cx__grid">
            {others.map((c) => (
              <Link key={c.href} href={c.href} className="cx__card">
                <span aria-hidden="true">{c.icon}</span>
                <span>
                  <b>{c.title}</b>
                  <small>{c.desc}</small>
                </span>
              </Link>
            ))}
          </div>
          <p className="cx__all"><Link href="/tools/">See all free tools →</Link></p>
        </div>
      </div>
      <style>{`
        .cx { padding: 0 0 clamp(56px, 8vw, 88px); }
        .cx__inner { max-width: 760px; display: grid; gap: clamp(32px, 5vw, 48px); }
        .cx h2 { font-size: clamp(1.3rem, 2.4vw, 1.7rem); margin: 0 0 1rem; }
        .cx details { border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-bg-card); padding: 0.9rem 1.1rem; margin-bottom: 0.6rem; }
        .cx summary { cursor: pointer; font-weight: 600; color: var(--color-text-primary); }
        .cx details p { color: var(--color-text-secondary); line-height: 1.7; margin: 0.6rem 0 0; font-size: 0.95rem; }
        .cx__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 0.75rem; }
        .cx__card { display: flex; gap: 0.75rem; align-items: flex-start; padding: 0.9rem 1rem; border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-bg-card); text-decoration: none; color: var(--color-text-primary); font-size: 1.3rem; }
        .cx__card:hover, .cx__card:focus-visible { border-color: #2563EB; }
        .cx__card b { display: block; font-size: 0.95rem; }
        .cx__card small { display: block; color: var(--color-text-secondary); font-size: 0.8rem; line-height: 1.5; margin-top: 0.2rem; }
        .cx__all { margin: 1rem 0 0; font-weight: 600; }
        .cx__all a { color: #2563EB; }
      `}</style>
    </section>
  );
}

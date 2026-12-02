import Link from "next/link";
import { calculatorsFor } from "@/lib/calculators";

/**
 * "Run the numbers" block for service pages and blog posts. Renders nothing
 * when no calculator fits the service. No hooks, so it works in server and
 * client components alike.
 */
export default function CalculatorPromo({ service, heading }: { service?: string; heading?: string }) {
  const tools = calculatorsFor(service);
  if (tools.length === 0) return null;
  return (
    <section className="cpromo">
      <div className="container">
        <span className="section-label">Free Calculators</span>
        <h2 className="cpromo__title">{heading ?? "Run the numbers before you decide"}</h2>
        <div className="cpromo__grid">
          {tools.map((t) => (
            <Link key={t.href} href={t.href} className="cpromo__card">
              <span className="cpromo__icon" aria-hidden="true">{t.icon}</span>
              <span className="cpromo__name">{t.title}</span>
              <span className="cpromo__desc">{t.desc}</span>
              <span className="cpromo__go">Open the calculator →</span>
            </Link>
          ))}
        </div>
      </div>
      <style>{`
        .cpromo { padding: clamp(40px, 6vw, 64px) 0; border-top: 1px solid var(--color-border); background: var(--color-bg); }
        .cpromo__title { font-size: clamp(1.4rem, 3vw, 2rem); font-weight: 800; margin: 0.75rem 0 1.5rem; text-wrap: balance; }
        .cpromo__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
        .cpromo__card { display: flex; flex-direction: column; gap: 0.4rem; padding: 1.25rem 1.35rem; border-radius: 16px; border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); text-decoration: none; transition: border-color 0.2s, transform 0.2s; }
        .cpromo__card:hover, .cpromo__card:focus-visible { border-color: #2563EB; transform: translateY(-2px); }
        .cpromo__icon { font-size: 1.5rem; }
        .cpromo__name { font-weight: 700; font-size: 1.02rem; }
        .cpromo__desc { color: var(--color-text-secondary); font-size: 0.9rem; line-height: 1.6; }
        .cpromo__go { color: #2563EB; font-weight: 600; font-size: 0.85rem; margin-top: 0.2rem; }
        @media (prefers-reduced-motion: reduce) { .cpromo__card { transition: none; } .cpromo__card:hover { transform: none; } }
      `}</style>
    </section>
  );
}

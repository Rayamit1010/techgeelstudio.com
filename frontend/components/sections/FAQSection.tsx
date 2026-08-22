"use client";
import { useState, useEffect } from "react";
import { faqData, type FAQ } from "@/lib/faq-data";

interface FAQSectionProps {
  pageSlug: string;
  title?: string;
  subtitle?: string;
  faqs?: FAQ[]; // optional override
}

export default function FAQSection({ pageSlug, title, subtitle, faqs: faqsProp }: FAQSectionProps) {
  // Start with static fallback so the section renders immediately
  const [faqs, setFaqs] = useState<FAQ[]>(faqsProp || faqData[pageSlug] || []);
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    if (faqsProp) return; // caller supplied data — skip API call
    // If static data is rich (5+ entries) keep it — don't degrade with shorter API data
    const staticFaqs = faqData[pageSlug] || [];
    if (staticFaqs.length >= 5) return;

    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    // For pages without rich static data, fetch from API
    // Strip 'services/' prefix — DB stores slugs without it
    const apiSlug = pageSlug.replace(/^services\//, "");
    fetch(`${BACKEND}/api/faq?page_slug=${apiSlug}`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        const items: { question: string; answer: string }[] = data?.data || [];
        if (items.length > 0) setFaqs(items);
      })
      .catch(() => {/* keep static fallback */});
  }, [pageSlug, faqsProp]);

  if (!faqs.length) return null;

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const toggle = (i: number) => setOpenIdx(openIdx === i ? null : i);

  // Split FAQs into two columns
  const col1 = faqs.filter((_, i) => i % 2 === 0);
  const col2 = faqs.filter((_, i) => i % 2 === 1);
  // Flatten back with original indices for toggling
  const col1Indices = faqs.map((_, i) => i).filter((i) => i % 2 === 0);
  const col2Indices = faqs.map((_, i) => i).filter((i) => i % 2 !== 0);

  return (
    <section className="faq-section section" id="faq" aria-labelledby="faq-heading">
      {/* FAQ Schema JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
      />

      <div className="container">
        <div className="section-label">FAQ</div>
        <h2 className="section-title" id="faq-heading">
          {title || "Frequently Asked Questions"}
        </h2>
        <p className="section-subtitle">
          {subtitle || "Everything you need to know. Can't find an answer? " +
            "Reach out to us at info@techgeekstudio.in"}
        </p>

        <div className="faq-grid">
          {/* Column 1 */}
          <div className="faq-col">
            {col1.map((faq, ci) => {
              const idx = col1Indices[ci];
              const isOpen = openIdx === idx;
              return (
                <div key={idx} className={`faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    className="faq-question"
                    onClick={() => toggle(idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    <span className="faq-icon" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Column 2 */}
          <div className="faq-col">
            {col2.map((faq, ci) => {
              const idx = col2Indices[ci];
              const isOpen = openIdx === idx;
              return (
                <div key={idx} className={`faq-item ${isOpen ? "open" : ""}`}>
                  <button
                    className="faq-question"
                    onClick={() => toggle(idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{faq.question}</span>
                    <span className="faq-icon" aria-hidden="true">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="faq-answer">
                      <p>{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="faq-cta">
          <p>Still have questions?</p>
          <a href="/contact" className="btn btn-primary">Talk to Our Team →</a>
        </div>
      </div>

      <style>{`
        .faq-section { padding: var(--section-padding) 0; background: var(--color-bg-dark); }
        .faq-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0 2.5rem;
          margin-top: 3rem;
          align-items: start;
        }
        .faq-col { display: flex; flex-direction: column; gap: 0; }
        .faq-item {
          border-bottom: 1px solid var(--color-border);
          transition: background 0.2s;
        }
        .faq-item:first-child { border-top: 1px solid var(--color-border); }
        .faq-item.open { background: rgba(10,255,157,0.03); }
        .faq-question {
          width: 100%;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          padding: 1.25rem 0;
          background: transparent;
          border: none;
          cursor: pointer;
          text-align: left;
          color: var(--color-text-primary);
          font-family: var(--font-body);
          font-size: 0.9375rem;
          font-weight: 600;
          line-height: 1.5;
          transition: color 0.2s;
        }
        .faq-question:hover { color: var(--color-mint); }
        .faq-item.open .faq-question { color: var(--color-mint); }
        .faq-icon {
          font-size: 1.25rem;
          font-weight: 300;
          color: var(--color-mint);
          flex-shrink: 0;
          line-height: 1;
          margin-top: 0.1rem;
          width: 20px;
          text-align: center;
        }
        .faq-answer {
          padding: 0 1.5rem 1.25rem 0;
          animation: faq-fade 0.2s ease;
        }
        .faq-answer p {
          font-size: 0.9rem;
          color: var(--color-text-secondary);
          line-height: 1.75;
          margin: 0;
        }
        @keyframes faq-fade {
          from { opacity: 0; transform: translateY(-6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .faq-cta {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          margin-top: 3rem;
          padding-top: 2rem;
          border-top: 1px solid var(--color-border);
          flex-wrap: wrap;
        }
        .faq-cta p {
          color: var(--color-text-secondary);
          font-size: 0.9375rem;
          margin: 0;
        }
        @media (max-width: 900px) {
          .faq-grid { grid-template-columns: 1fr; gap: 0; }
          .faq-col:first-child .faq-item:first-child { border-top: 1px solid var(--color-border); }
          .faq-col:nth-child(2) .faq-item:first-child { border-top: none; }
        }
        @media (max-width: 600px) {
          .faq-question { font-size: 0.875rem; padding: 1rem 0; }
          .faq-answer p { font-size: 0.85rem; }
          .faq-cta { flex-direction: column; align-items: flex-start; gap: 1rem; }
        }
      `}</style>
    </section>
  );
}

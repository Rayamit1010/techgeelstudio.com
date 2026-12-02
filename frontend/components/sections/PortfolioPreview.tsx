"use client";
import React, { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useGSAPWithRef, gsap } from "@/hooks/useGSAP";
import { homeSelectedWork } from "@/lib/proof-data";

const projectCovers: Record<string, string> = {
  "Opulent Echoes": "/clients/opulent-echoes.webp",
  "Monk & Mei": "/clients/monk-mei.webp",
  "Let's Blujam": "/clients/let-s-blujam.webp",
};

export default function PortfolioPreview() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAPWithRef(
    () => {
      gsap.from(".portfolio-header", {
        opacity: 0, y: 30, duration: 0.6, ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 80%",
          toggleActions: "play none none none",
        },
      });
      gsap.from(".case-study-card", {
        opacity: 0, y: 50, duration: 0.55, ease: "power3.out",
        stagger: { amount: 0.35 },
        scrollTrigger: {
          trigger: sectionRef.current!,
          start: "top 72%",
          toggleActions: "play none none none",
        },
      });
    },
    sectionRef,
    []
  );

  return (
    <section
      className="section-padding atlas-work"
      ref={sectionRef}
      style={{ background: "var(--color-bg-dark)" }}
    >
      <div className="container">
        <div className="portfolio-header">
          <div>
            <span className="section-label">Selected Work</span>
            <h2>Websites we <span className="gradient-text-pink">built and run</span></h2>
            <p style={{ color: "var(--color-text-secondary)", marginTop: "0.75rem", maxWidth: 500 }}>
              A few real websites from sectors we actively work in, shown without inflated metrics or manufactured claims.
            </p>
          </div>
          <Link href="/portfolio" className="btn btn-outline">
            Explore Portfolio →
          </Link>
        </div>

        <div className="portfolio-grid">
          {homeSelectedWork.map((item) => (
            <div key={item.name}>
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="case-study-card lift"
              >
                <div
                  className="case-study-bg"
                  style={{ background: `linear-gradient(135deg, ${item.accent}20 0%, transparent 60%)` }}
                />
                {projectCovers[item.name] && (
                  <div className="atlas-work-cover" aria-hidden="true">
                    <Image
                      src={projectCovers[item.name]}
                      alt=""
                      width={640}
                      height={400}
                      sizes="(max-width: 680px) 90vw, (max-width: 1024px) 45vw, 29vw"
                    />
                  </div>
                )}
                <div className="case-study-top">
                  <span className="case-tag" style={{ color: item.accent, background: `${item.accent}18` }}>{item.service}</span>
                  <span className="case-industry">{item.sector}</span>
                </div>
                <h3 className="case-title">{item.name}</h3>
                <p className="case-summary">{item.summary}</p>
                <div className="case-proof">
                  <div className="case-proof__stack" style={{ color: item.accent }}>{item.stack}</div>
                  <div className="case-proof__text">{item.proof}</div>
                </div>
                <span className="case-cta" style={{ color: item.accent }}>Visit Live Site →</span>
              </a>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        .portfolio-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          margin-bottom: 3rem;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .portfolio-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }
        .case-study-card {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          padding: 2rem;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          text-decoration: none;
          overflow: hidden;
          transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
        }
        .case-study-card:hover {
          border-color: var(--color-border-glow);
          transform: translateY(-6px);
          box-shadow: 0 8px 20px rgba(15,23,42,0.07), 0 22px 52px rgba(15,23,42,0.12);
        }
        .case-study-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
        }
        .case-study-top {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          position: relative;
        }
        .case-tag {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 0.25rem 0.6rem;
          border-radius: 100px;
        }
        .case-industry {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }
        .case-title {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text-primary);
          line-height: 1.4;
          position: relative;
        }
        .case-summary {
          font-size: 0.85rem;
          line-height: 1.65;
          color: var(--color-text-secondary);
          position: relative;
        }
        .case-proof {
          position: relative;
          padding-top: 1rem;
          border-top: 1px solid var(--color-border);
        }
        .case-proof__stack {
          font-size: 0.74rem;
          font-weight: 700;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          margin-bottom: 0.5rem;
        }
        .case-proof__text {
          font-size: 0.8rem;
          color: var(--color-text-muted);
          line-height: 1.6;
        }
        .case-cta {
          font-size: 0.8rem;
          font-weight: 600;
          position: relative;
        }
        @media(max-width: 900px) { .portfolio-grid { grid-template-columns: 1fr; } }
        @media(max-width: 600px) {
          .portfolio-header { flex-direction: column; align-items: flex-start; }
          .case-study-card { padding: 1.5rem; }
        }
        @media(max-width: 480px) {
          .case-study-card { padding: 1.25rem; gap: 1rem; }
        }
      `}</style>
    </section>
  );
}

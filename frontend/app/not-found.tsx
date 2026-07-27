import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  // absolute → root layout's "%s | TechGeekStudio" template isn't appended (avoids double-brand)
  title: { absolute: "404 — Page Not Found | TechGeekStudio" },
  description:
    "The page you're looking for doesn't exist or has been moved. Explore our services or head back home.",
  robots: { index: false, follow: false },
};

const quickLinks = [
  { href: "/", label: "Home", icon: "⌂", desc: "Back to start" },
  { href: "/services/", label: "Services", icon: "⚡", desc: "What we do" },
  { href: "/blog/", label: "Blog", icon: "✍", desc: "Expert insights" },
  { href: "/portfolio/", label: "Portfolio", icon: "◈", desc: "Our work" },
  { href: "/about/", label: "About", icon: "◎", desc: "Our story" },
  { href: "/contact/", label: "Contact", icon: "✉", desc: "Get in touch" },
];

export default function NotFound() {
  return (
    <>
      <style>{`
        @keyframes floatUp {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-18px); }
        }
        @keyframes glowPulse {
          0%, 100% { text-shadow: 0 0 20px #2563EB, 0 0 40px #2563EB, 0 0 80px #2563EB33; }
          50% { text-shadow: 0 0 40px #4338CA, 0 0 80px #4338CA, 0 0 120px #4338CA55; }
        }
        @keyframes scanLine {
          0% { top: -2px; }
          100% { top: 100%; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes borderGlow {
          0%, 100% { border-color: #2563EB44; box-shadow: 0 0 12px #2563EB22; }
          50% { border-color: #4338CA66; box-shadow: 0 0 20px #4338CA33; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes counterSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(-360deg); }
        }
        @keyframes particleFloat {
          0% { opacity: 0; transform: translateY(0) scale(0); }
          20% { opacity: 1; transform: translateY(-20px) scale(1); }
          80% { opacity: 1; }
          100% { opacity: 0; transform: translateY(-80px) scale(0.5); }
        }

        .not-found-wrap {
          min-height: 100vh;
          background: #F8F9FA;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem 1.5rem;
          position: relative;
          overflow: hidden;
          font-family: system-ui, -apple-system, sans-serif;
        }
        .not-found-wrap::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse 60% 40% at 30% 20%, #4338CA18 0%, transparent 60%),
            radial-gradient(ellipse 50% 35% at 75% 75%, #7C3AED14 0%, transparent 55%),
            radial-gradient(ellipse 40% 30% at 60% 10%, #2563EB10 0%, transparent 50%);
          pointer-events: none;
        }
        .grid-bg {
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(#2563EB08 1px, transparent 1px),
            linear-gradient(90deg, #2563EB08 1px, transparent 1px);
          background-size: 60px 60px;
          pointer-events: none;
        }
        .four-o-four {
          font-size: clamp(7rem, 22vw, 16rem);
          font-weight: 900;
          line-height: 1;
          letter-spacing: -0.04em;
          color: transparent;
          -webkit-text-stroke: 2px #2563EB;
          animation: floatUp 4s ease-in-out infinite, glowPulse 3s ease-in-out infinite;
          position: relative;
          user-select: none;
        }
        .four-o-four::after {
          content: '404';
          position: absolute;
          inset: 0;
          color: #2563EB;
          opacity: 0.05;
          filter: blur(12px);
          transform: scale(1.02);
        }
        .scanner-box {
          position: relative;
          display: inline-block;
          overflow: hidden;
        }
        .scan-line {
          position: absolute;
          left: 0;
          right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, #2563EB, transparent);
          animation: scanLine 2.5s linear infinite;
          pointer-events: none;
        }
        .orbit-ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid #4338CA33;
          pointer-events: none;
        }
        .orbit-ring-1 {
          width: 400px; height: 400px;
          top: 50%; left: 50%;
          margin-top: -200px; margin-left: -200px;
          animation: spin 20s linear infinite;
        }
        .orbit-ring-2 {
          width: 600px; height: 600px;
          top: 50%; left: 50%;
          margin-top: -300px; margin-left: -300px;
          border-color: #7C3AED18;
          animation: counterSpin 30s linear infinite;
        }
        .orbit-dot {
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #2563EB;
          top: -3px;
          left: 50%;
          margin-left: -3px;
          box-shadow: 0 0 8px #2563EB;
        }
        .content-block {
          text-align: center;
          z-index: 10;
          animation: fadeInUp 0.7s ease-out both;
        }
        .badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #2563EB15;
          border: 1px solid #2563EB40;
          border-radius: 50px;
          padding: 6px 16px;
          font-size: 0.78rem;
          color: #2563EB;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          margin-bottom: 1.5rem;
        }
        .badge-dot {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: #2563EB;
          display: inline-block;
          box-shadow: 0 0 6px #2563EB;
        }
        .headline {
          font-size: clamp(1.5rem, 4vw, 2.25rem);
          font-weight: 700;
          color: #fff;
          margin: 1rem 0 0.75rem;
          line-height: 1.2;
          animation: fadeInUp 0.7s ease-out 0.1s both;
        }
        .sub {
          color: #6b7280;
          font-size: 1rem;
          max-width: 480px;
          margin: 0 auto 2.5rem;
          line-height: 1.6;
          animation: fadeInUp 0.7s ease-out 0.2s both;
        }
        .cta-row {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 3rem;
          animation: fadeInUp 0.7s ease-out 0.3s both;
        }
        .btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: linear-gradient(135deg, #2563EB, #00cc7a);
          color: #F8F9FA;
          font-weight: 700;
          font-size: 0.95rem;
          padding: 12px 28px;
          border-radius: 10px;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 4px 20px #2563EB44;
        }
        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px #2563EB66;
        }
        .btn-secondary {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: transparent;
          color: #e5e7eb;
          font-weight: 600;
          font-size: 0.95rem;
          padding: 12px 28px;
          border-radius: 10px;
          border: 1px solid #374151;
          text-decoration: none;
          transition: border-color 0.2s, color 0.2s, transform 0.2s;
        }
        .btn-secondary:hover {
          border-color: #4338CA88;
          color: #c084fc;
          transform: translateY(-2px);
        }
        .quick-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 0.75rem;
          max-width: 560px;
          width: 100%;
          margin: 0 auto;
          animation: fadeInUp 0.7s ease-out 0.4s both;
        }
        @media (max-width: 480px) {
          .quick-grid { grid-template-columns: repeat(2, 1fr); }
        }
        .quick-card {
          background: #F1F5F9;
          border: 1px solid #1f2937;
          border-radius: 12px;
          padding: 14px 12px;
          text-decoration: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          transition: border-color 0.25s, transform 0.2s, background 0.25s;
          text-align: center;
        }
        .quick-card:hover {
          border-color: #2563EB55;
          background: #2563EB08;
          transform: translateY(-3px);
          animation: borderGlow 2s ease-in-out infinite;
        }
        .quick-icon {
          font-size: 1.4rem;
          line-height: 1;
          margin-bottom: 2px;
        }
        .quick-label {
          font-size: 0.85rem;
          font-weight: 600;
          color: #e5e7eb;
        }
        .quick-desc {
          font-size: 0.7rem;
          color: #4b5563;
        }
        .error-code {
          margin-top: 3rem;
          font-family: monospace;
          font-size: 0.72rem;
          color: #1f2937;
          animation: fadeInUp 0.7s ease-out 0.5s both;
        }
      `}</style>

      <div className="not-found-wrap">
        <div className="grid-bg" />

        {/* Orbit rings — decorative */}
        <div className="orbit-ring orbit-ring-1">
          <div className="orbit-dot" />
        </div>
        <div className="orbit-ring orbit-ring-2" />

        {/* Main content */}
        <div className="content-block">
          {/* Badge */}
          <div className="badge">
            <span className="badge-dot" />
            Error 404
          </div>

          {/* Giant 404 */}
          <div className="scanner-box">
            <div className="scan-line" />
            <div className="four-o-four" aria-hidden="true">404</div>
          </div>

          {/* Headline */}
          <h1 className="headline">
            Lost in the{" "}
            <span style={{ color: "#2563EB" }}>Digital Space?</span>
          </h1>

          <p className="sub">
            The page you&apos;re looking for doesn&apos;t exist or may have been
            moved. Let us guide you back to something useful.
          </p>

          {/* CTAs */}
          <div className="cta-row">
            <Link href="/" className="btn-primary">
              ⌂ Go Home
            </Link>
            <Link href="/contact/" className="btn-secondary">
              ✉ Contact Us
            </Link>
          </div>

          {/* Quick navigation grid */}
          <nav aria-label="Quick navigation">
            <div className="quick-grid">
              {quickLinks.map((link) => (
                <Link key={link.href} href={link.href} className="quick-card">
                  <span className="quick-icon" aria-hidden="true">
                    {link.icon}
                  </span>
                  <span className="quick-label">{link.label}</span>
                  <span className="quick-desc">{link.desc}</span>
                </Link>
              ))}
            </div>
          </nav>

          {/* Footer hint */}
          <p className="error-code">
            TechGeekStudio · HTTP 404 · Page not found
          </p>
        </div>
      </div>
    </>
  );
}

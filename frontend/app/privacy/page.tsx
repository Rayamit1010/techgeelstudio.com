import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | TechGeekStudio",
  description: "Learn how TechGeekStudio collects, uses, and protects your personal data. We are committed to transparency and your privacy.",
  alternates: { canonical: "https://techgeekstudio.com/privacy/" },
  robots: { index: true, follow: true },
};

const lastUpdated = "9 May 2026";

export default function PrivacyPage() {
  return (
    <>
      <section className="policy-hero">
        <div className="container">
          <span className="section-label">Legal</span>
          <h1>Privacy <span className="gradient-text-mint">Policy</span></h1>
          <p className="policy-lead">
            We respect your privacy. This policy explains exactly what data we collect, why, and how it&apos;s protected.
          </p>
          <p className="policy-date">Last updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="policy-body">
        <div className="container policy-container">
          <div className="policy-toc">
            <h3>Contents</h3>
            <ol>
              <li><a href="#who-we-are">Who We Are</a></li>
              <li><a href="#data-we-collect">Data We Collect</a></li>
              <li><a href="#how-we-use">How We Use Your Data</a></li>
              <li><a href="#data-storage">Data Storage &amp; Security</a></li>
              <li><a href="#third-parties">Third-Party Services</a></li>
              <li><a href="#cookies">Cookies</a></li>
              <li><a href="#your-rights">Your Rights</a></li>
              <li><a href="#contact">Contact Us</a></li>
            </ol>
          </div>

          <div className="policy-content">
            <section id="who-we-are" className="policy-section">
              <h2>1. Who We Are</h2>
              <p>
                TechGeekStudio (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is an AI-powered digital marketing agency
                headquartered in Delhi NCR, India. We operate the website{" "}
                <a href="https://techgeekstudio.com">techgeekstudio.com</a> and provide SEO, PPC, social
                media marketing, web design, and AI automation services to businesses across India and globally.
              </p>
              <div className="policy-highlight">
                <strong>Data Controller:</strong> TechGeekStudio<br />
                <strong>Email:</strong>{" "}
                <a href="mailto:hello@techgeekstudio.com">hello@techgeekstudio.com</a><br />
                <strong>Phone:</strong> +91 93542 23369
              </div>
            </section>

            <section id="data-we-collect" className="policy-section">
              <h2>2. Data We Collect</h2>
              <p>We collect only what we need to serve you well:</p>
              <h3>a) Information You Provide Directly</h3>
              <ul>
                <li><strong>Contact form submissions:</strong> Name, email address, phone number, company name, service interest, budget range, and your message.</li>
                <li><strong>Chatbot conversations:</strong> Messages you send to our AI chatbot, optionally your name and email if you choose to share them.</li>
                <li><strong>Account data (dashboard users only):</strong> Email, password (hashed — never stored in plain text), profile name.</li>
              </ul>
              <h3>b) Information Collected Automatically</h3>
              <ul>
                <li><strong>Usage data:</strong> Pages visited, time on site, referral source, browser type, and device type — used in aggregate form only.</li>
                <li><strong>IP address:</strong> Logged temporarily for security and rate-limiting purposes; not linked to your identity.</li>
                <li><strong>Cookies:</strong> See section 6 below.</li>
              </ul>
              <p>We do <strong>not</strong> collect sensitive personal data (health, financial, biometric, or government ID information).</p>
            </section>

            <section id="how-we-use" className="policy-section">
              <h2>3. How We Use Your Data</h2>
              <table className="policy-table">
                <thead>
                  <tr><th>Purpose</th><th>Legal Basis</th></tr>
                </thead>
                <tbody>
                  <tr><td>Responding to your enquiry or booking a strategy call</td><td>Legitimate interest / Contract performance</td></tr>
                  <tr><td>Sending you the requested audit, report, or proposal</td><td>Consent / Contract performance</td></tr>
                  <tr><td>Occasional follow-up marketing (with your consent)</td><td>Consent — you can unsubscribe anytime</td></tr>
                  <tr><td>Improving our website and services (aggregate analytics only)</td><td>Legitimate interest</td></tr>
                  <tr><td>Fraud prevention and security (rate limiting, spam detection)</td><td>Legitimate interest</td></tr>
                </tbody>
              </table>
              <p>We will never sell, rent, or trade your personal data to third parties for their marketing purposes.</p>
            </section>

            <section id="data-storage" className="policy-section">
              <h2>4. Data Storage &amp; Security</h2>
              <ul>
                <li>All data is stored on servers hosted in the EU/India region via our cloud provider.</li>
                <li>Our website enforces HTTPS (TLS 1.2+) with HSTS. All API communications are encrypted in transit.</li>
                <li>Passwords are hashed with bcrypt. We never store passwords in plain text.</li>
                <li>Contact form data is retained for 24 months, after which it is deleted or anonymised.</li>
                <li>You may request deletion of your data at any time — see &quot;Your Rights&quot; below.</li>
              </ul>
            </section>

            <section id="third-parties" className="policy-section">
              <h2>5. Third-Party Services</h2>
              <p>We use the following trusted third-party services. Each has its own privacy policy:</p>
              <ul>
                <li><strong>Anthropic / OpenAI</strong> — Powers our AI chatbot and content generation. Conversations may be processed by their APIs. No identifiable user data is permanently stored by these providers beyond their standard retention windows.</li>
                <li><strong>Google Fonts</strong> — Loads web fonts. Google may log the request IP. We use <code>display=swap</code> with preconnect.</li>
                <li><strong>WhatsApp (Meta)</strong> — If you click our WhatsApp link, you are subject to Meta&apos;s privacy policy.</li>
                <li><strong>Calendly</strong> — If you book via our Calendly link, Calendly collects booking data under their own privacy policy.</li>
                <li><strong>Hostinger</strong> — Our hosting provider. They process server logs as a data processor under a data processing agreement.</li>
              </ul>
            </section>

            <section id="cookies" className="policy-section">
              <h2>6. Cookies</h2>
              <p>We use minimal cookies:</p>
              <table className="policy-table">
                <thead>
                  <tr><th>Cookie</th><th>Purpose</th><th>Duration</th></tr>
                </thead>
                <tbody>
                  <tr><td><code>tgs_chat_v2</code></td><td>Saves your chatbot conversation history locally (localStorage, not a cookie)</td><td>Session / until cleared</td></tr>
                  <tr><td><code>tgs_exit_shown</code></td><td>Remembers if you&apos;ve seen the exit-intent popup (localStorage)</td><td>7 days</td></tr>
                  <tr><td>Session cookies</td><td>Laravel session for authenticated dashboard users only</td><td>Session</td></tr>
                </tbody>
              </table>
              <p>
                We do <strong>not</strong> use advertising cookies, third-party tracking pixels, or Google Analytics
                without explicit consent. You can clear browser storage at any time from your browser settings.
              </p>
            </section>

            <section id="your-rights" className="policy-section">
              <h2>7. Your Rights</h2>
              <p>
                Under the Digital Personal Data Protection Act 2023 (India) and, where applicable, GDPR, you have the right to:
              </p>
              <ul>
                <li><strong>Access</strong> — request a copy of the personal data we hold about you.</li>
                <li><strong>Correction</strong> — request correction of inaccurate data.</li>
                <li><strong>Erasure</strong> — request deletion of your data (subject to legal obligations).</li>
                <li><strong>Portability</strong> — receive your data in a machine-readable format.</li>
                <li><strong>Withdraw consent</strong> — unsubscribe from marketing at any time via the link in our emails.</li>
                <li><strong>Complain</strong> — lodge a complaint with the Data Protection Board of India or your local supervisory authority.</li>
              </ul>
              <p>
                To exercise any right, email us at{" "}
                <a href="mailto:hello@techgeekstudio.com">hello@techgeekstudio.com</a> with the subject
                line &quot;Privacy Request&quot;. We will respond within 30 days.
              </p>
            </section>

            <section id="contact" className="policy-section">
              <h2>8. Contact Us</h2>
              <p>Questions about this policy? Reach us at:</p>
              <div className="policy-highlight">
                <strong>TechGeekStudio</strong><br />
                Delhi NCR, India<br />
                <a href="mailto:hello@techgeekstudio.com">hello@techgeekstudio.com</a><br />
                +91 93542 23369
              </div>
              <p>This policy may be updated from time to time. We will post the &quot;Last updated&quot; date at the top when changes are made. Continued use of our site after changes constitutes acceptance.</p>
            </section>
          </div>
        </div>
      </section>

      <style>{`
        .policy-hero { padding: 7rem 0 3rem; background: var(--color-bg-dark); }
        .policy-hero h1 { font-size: clamp(2rem, 4vw, 3rem); font-weight: 800; margin: 1rem 0 0.75rem; }
        .policy-lead { font-size: 1.05rem; color: var(--color-text-secondary); max-width: 600px; line-height: 1.7; margin-bottom: 0.5rem; }
        .policy-date { font-size: 0.78rem; color: var(--color-text-muted); }

        .policy-body { padding: 4rem 0 6rem; background: var(--color-bg); }
        .policy-container { display: grid; grid-template-columns: 220px 1fr; gap: 4rem; align-items: start; }

        .policy-toc { position: sticky; top: 100px; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 1.5rem; }
        .policy-toc h3 { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--color-text-muted); margin-bottom: 1rem; }
        .policy-toc ol { list-style: none; counter-reset: toc; display: flex; flex-direction: column; gap: 0.5rem; }
        .policy-toc ol li::before { counter-increment: toc; content: counter(toc) ". "; color: var(--color-primary); font-size: 0.72rem; font-weight: 700; }
        .policy-toc a { color: var(--color-text-secondary); text-decoration: none; font-size: 0.8rem; transition: color 0.2s; }
        .policy-toc a:hover { color: var(--color-primary); }

        .policy-content { display: flex; flex-direction: column; gap: 0; }
        .policy-section { padding: 2rem 0; border-bottom: 1px solid var(--color-border); }
        .policy-section:last-child { border-bottom: none; }
        .policy-section h2 { font-size: 1.3rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: 1rem; }
        .policy-section h3 { font-size: 0.95rem; font-weight: 600; color: var(--color-text-primary); margin: 1rem 0 0.5rem; }
        .policy-section p { font-size: 0.93rem; color: var(--color-text-secondary); line-height: 1.8; margin-bottom: 0.75rem; }
        .policy-section ul { list-style: disc; padding-left: 1.5rem; display: flex; flex-direction: column; gap: 0.4rem; }
        .policy-section li { font-size: 0.9rem; color: var(--color-text-secondary); line-height: 1.7; }
        .policy-section a { color: var(--color-primary); text-decoration: none; }
        .policy-section a:hover { text-decoration: underline; }
        .policy-section code { background: rgba(255,255,255,0.06); padding: 1px 6px; border-radius: 4px; font-size: 0.82rem; font-family: 'JetBrains Mono', monospace; }

        .policy-highlight { background: rgba(10,255,157,0.05); border: 1px solid rgba(10,255,157,0.15); border-radius: var(--radius-md); padding: 1rem 1.25rem; font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.8; margin-top: 0.75rem; }
        .policy-highlight strong { color: var(--color-text-primary); }
        .policy-highlight a { color: var(--color-primary); text-decoration: none; }

        .policy-table { width: 100%; border-collapse: collapse; margin: 0.75rem 0; font-size: 0.85rem; }
        .policy-table th { text-align: left; padding: 0.6rem 0.9rem; background: rgba(255,255,255,0.04); color: var(--color-text-primary); font-weight: 600; border-bottom: 1px solid var(--color-border); }
        .policy-table td { padding: 0.6rem 0.9rem; color: var(--color-text-secondary); border-bottom: 1px solid rgba(255,255,255,0.04); vertical-align: top; line-height: 1.6; }
        .policy-table code { background: rgba(255,255,255,0.06); padding: 1px 5px; border-radius: 4px; font-size: 0.78rem; font-family: 'JetBrains Mono', monospace; }

        @media (max-width: 900px) { .policy-container { grid-template-columns: 1fr; } .policy-toc { position: static; } }
        @media (max-width: 600px) { .policy-table { display: block; overflow-x: auto; } }
      `}</style>
    </>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | TechGeekStudio",
  description: "Read TechGeekStudio's Terms of Service — the legal agreement governing our digital marketing and AI automation services.",
  alternates: { canonical: "https://techgeekstudio.com/terms/" },
  robots: { index: true, follow: true },
};

const lastUpdated = "9 May 2026";

export default function TermsPage() {
  return (
    <>
      <section className="policy-hero">
        <div className="container">
          <span className="section-label">Legal</span>
          <h1>Terms of <span className="gradient-text">Service</span></h1>
          <p className="policy-lead">
            These terms govern your use of TechGeekStudio&apos;s website and services. Please read them carefully.
          </p>
          <p className="policy-date">Last updated: {lastUpdated}</p>
        </div>
      </section>

      <section className="policy-body">
        <div className="container policy-container">
          <div className="policy-toc">
            <h3>Contents</h3>
            <ol>
              <li><a href="#acceptance">Acceptance</a></li>
              <li><a href="#services">Services</a></li>
              <li><a href="#payments">Payments &amp; Refunds</a></li>
              <li><a href="#ip">Intellectual Property</a></li>
              <li><a href="#confidentiality">Confidentiality</a></li>
              <li><a href="#warranties">Warranties &amp; Liability</a></li>
              <li><a href="#termination">Termination</a></li>
              <li><a href="#governing-law">Governing Law</a></li>
              <li><a href="#contact">Contact</a></li>
            </ol>
          </div>

          <div className="policy-content">
            <section id="acceptance" className="policy-section">
              <h2>1. Acceptance of Terms</h2>
              <p>
                By accessing <a href="https://techgeekstudio.com">techgeekstudio.com</a> or engaging TechGeekStudio
                for any service, you agree to these Terms of Service (&quot;Terms&quot;). If you are entering into
                these Terms on behalf of a company or other legal entity, you represent that you have authority to
                bind that entity.
              </p>
              <p>
                If you do not agree to these Terms, please do not use our website or services. We reserve the
                right to update these Terms at any time — continued use of our services after changes constitutes acceptance.
              </p>
            </section>

            <section id="services" className="policy-section">
              <h2>2. Services Description</h2>
              <p>TechGeekStudio provides digital marketing and technology services including but not limited to:</p>
              <ul>
                <li>Search Engine Optimisation (SEO) and content marketing</li>
                <li>Pay-Per-Click advertising (Google Ads, Meta Ads)</li>
                <li>Social media management and strategy</li>
                <li>Web design, development, and e-commerce solutions</li>
                <li>AI automation, chatbot development, and AI marketing tools</li>
                <li>Graphic design and branding</li>
                <li>CRM and CMS development</li>
              </ul>
              <p>
                Specific deliverables, timelines, and pricing for each engagement are detailed in the individual
                Service Agreement or Proposal provided to you. These Terms apply to all such engagements.
              </p>
              <div className="policy-highlight">
                <strong>Results Disclaimer:</strong> While we stand behind our work, digital marketing outcomes depend
                on many external factors including market competition, algorithm updates, and client-side factors.
                Our &quot;results guaranteed or free month&quot; offer is subject to the conditions stated in your individual
                Service Agreement.
              </div>
            </section>

            <section id="payments" className="policy-section">
              <h2>3. Payments &amp; Refunds</h2>
              <h3>Payment Terms</h3>
              <ul>
                <li>Invoices are due within <strong>7 calendar days</strong> of issue unless otherwise agreed in writing.</li>
                <li>Monthly retainer fees are billed at the start of each service month.</li>
                <li>Late payments (beyond 14 days) may attract a 2% per month late fee and suspension of services.</li>
                <li>All prices are in Indian Rupees (INR) and exclusive of GST unless stated otherwise.</li>
              </ul>
              <h3>Refund Policy</h3>
              <ul>
                <li>Setup fees and one-time project payments are non-refundable once work has commenced.</li>
                <li>Monthly retainers may be cancelled with 30 days&apos; written notice; no refund for the current billing period.</li>
                <li>Disputes must be raised within 14 days of invoice date. We will work in good faith to resolve them.</li>
              </ul>
            </section>

            <section id="ip" className="policy-section">
              <h2>4. Intellectual Property</h2>
              <h3>Your Content</h3>
              <p>
                You retain all rights to content, brand assets, and materials you provide to us (&quot;Client Materials&quot;).
                You grant TechGeekStudio a non-exclusive, royalty-free licence to use Client Materials solely
                to perform the agreed services.
              </p>
              <h3>Our Work Product</h3>
              <p>
                Upon receipt of full payment, you own the final deliverables created specifically for your project
                (e.g., website code, copy, graphics). We retain ownership of our pre-existing tools, frameworks,
                templates, and proprietary AI systems used to create those deliverables.
              </p>
              <h3>Portfolio Rights</h3>
              <p>
                Unless you notify us in writing, we reserve the right to reference your brand name and
                anonymised campaign results in our portfolio, case studies, and marketing materials.
              </p>
            </section>

            <section id="confidentiality" className="policy-section">
              <h2>5. Confidentiality</h2>
              <p>
                Both parties agree to keep confidential any non-public business information shared during the
                engagement (&quot;Confidential Information&quot;), including but not limited to pricing, strategies,
                financial data, and technical details.
              </p>
              <p>
                This obligation does not apply to information that: (a) is or becomes publicly known through no
                fault of the receiving party; (b) was already known prior to disclosure; or (c) is required to
                be disclosed by law or court order.
              </p>
              <p>Confidentiality obligations survive termination of the engagement for a period of <strong>2 years</strong>.</p>
            </section>

            <section id="warranties" className="policy-section">
              <h2>6. Warranties &amp; Limitation of Liability</h2>
              <h3>Our Warranties</h3>
              <p>
                We warrant that: (a) we have the right to enter into these Terms; (b) our services will be
                performed in a professional and workmanlike manner; and (c) we will not knowingly infringe
                third-party intellectual property rights.
              </p>
              <h3>Disclaimer</h3>
              <p>
                Except as expressly stated, our services are provided &quot;as is&quot;. We make no warranty regarding
                specific rankings, traffic numbers, or revenue outcomes, as these depend on factors beyond
                our control (search engine algorithm changes, market conditions, competitor activity, etc.).
              </p>
              <h3>Limitation of Liability</h3>
              <p>
                To the maximum extent permitted by applicable law, TechGeekStudio&apos;s total liability for
                any claim arising from or related to our services shall not exceed the total fees paid by
                you in the three (3) months preceding the claim.
              </p>
              <p>
                We shall not be liable for any indirect, incidental, special, consequential, or punitive
                damages, including loss of profits or data, even if advised of the possibility of such damages.
              </p>
            </section>

            <section id="termination" className="policy-section">
              <h2>7. Termination</h2>
              <p>
                Either party may terminate the engagement with <strong>30 days&apos; written notice</strong> sent to
                the other party&apos;s registered email address.
              </p>
              <p>We may terminate immediately, without notice, if you:</p>
              <ul>
                <li>Fail to make payment within 30 days of a due date;</li>
                <li>Breach these Terms in a material way and fail to cure the breach within 7 days of written notice;</li>
                <li>Engage in fraudulent, illegal, or abusive conduct.</li>
              </ul>
              <p>
                Upon termination, you remain liable for all fees due up to the termination date. We will
                deliver all completed work product to you within 14 business days, provided all outstanding
                invoices are settled.
              </p>
            </section>

            <section id="governing-law" className="policy-section">
              <h2>8. Governing Law &amp; Disputes</h2>
              <p>
                These Terms are governed by and construed in accordance with the laws of India. Any disputes
                arising from or relating to these Terms shall first be attempted to be resolved through good-faith
                negotiation within 30 days.
              </p>
              <p>
                If negotiation fails, disputes shall be submitted to the exclusive jurisdiction of the courts
                located in Delhi, India.
              </p>
              <p>
                Nothing in these Terms limits either party&apos;s ability to seek emergency injunctive relief from
                a competent court.
              </p>
            </section>

            <section id="contact" className="policy-section">
              <h2>9. Contact</h2>
              <p>For any questions about these Terms, please contact us:</p>
              <div className="policy-highlight">
                <strong>TechGeekStudio</strong><br />
                Delhi NCR, India<br />
                <a href="mailto:hello@techgeekstudio.com">hello@techgeekstudio.com</a><br />
                +91 93542 23369
              </div>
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

        .policy-highlight { background: rgba(10,255,157,0.05); border: 1px solid rgba(10,255,157,0.15); border-radius: var(--radius-md); padding: 1rem 1.25rem; font-size: 0.875rem; color: var(--color-text-secondary); line-height: 1.8; margin-top: 0.75rem; }
        .policy-highlight strong { color: var(--color-text-primary); }
        .policy-highlight a { color: var(--color-primary); text-decoration: none; }

        @media (max-width: 900px) { .policy-container { grid-template-columns: 1fr; } .policy-toc { position: static; } }
      `}</style>
    </>
  );
}

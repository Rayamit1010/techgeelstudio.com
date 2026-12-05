"use client";
import { metaMeasurementPayload } from "@/lib/meta-measurement";
import { useState } from "react";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    setStatus("loading");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || ""}/api/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...metaMeasurementPayload(), email }),
      });
      // 201 (new) and 200 (already subscribed / re-subscribed) both count as success.
      setStatus(res.ok ? "success" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="nl-section">
      <div className="container">
        <div className="nl-card">
          <div className="nl-content">
            <span className="nl-badge">📧 Free Insights</span>
            <h2>Get <span className="gradient-text-mint">Growth Strategies</span> Every Week</h2>
            <p>Get our digest of AI marketing tactics, SEO insights, and growth experiments — no fluff.</p>
            <ul className="nl-points">
              <li>🤖 AI marketing tactics that actually work</li>
              <li>📊 SEO & PPC case studies with real numbers</li>
              <li>🎯 Growth frameworks you can implement today</li>
            </ul>
          </div>
          <div className="nl-form-wrap">
            {status === "success" ? (
              <div className="nl-success" role="status">
                <span className="nl-success__icon">✅</span>
                <h3>You&apos;re in!</h3>
                <p>First email lands in your inbox this Friday. Whitelist <strong>hello@techgeekstudio.com</strong> to make sure it doesn&apos;t go to spam.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="nl-form tgs-form">
                <div className="nl-form__inner tgs-form-inline">
                  <div className="tgs-field">
                  <label htmlFor="newsletter-email">Email address</label>
                  <input id="newsletter-email" autoComplete="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                    className="nl-input"
                  />
                  </div>
                  <button type="submit" className="btn btn-primary nl-btn" disabled={status === "loading"}>
                    {status === "loading" ? "Subscribing..." : "Subscribe Free →"}
                  </button>
                </div>
                {status === "error" && <p className="nl-error" role="alert">Something went wrong. Try again or email us directly.</p>}
                <p className="nl-privacy">🔒 No spam, ever. Unsubscribe in one click.</p>
              </form>
            )}
            <div className="nl-social-proof">
              <div className="nl-avatars">
                {["RK", "PS", "AM", "VR", "SK"].map(a => (
                  <div key={a} className="nl-avatar">{a}</div>
                ))}
              </div>
              <span>Marketing insights delivered to your inbox</span>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .nl-section { padding: clamp(56px, 8vw, 96px) 0; }
        .nl-card {
          display: grid; grid-template-columns: 1fr 1fr; gap: 4rem;
          align-items: center;
          background: linear-gradient(135deg, rgba(67,56,202,0.08) 0%, rgba(37,99,235,0.05) 100%);
          border: 1px solid rgba(67,56,202,0.2);
          border-radius: 28px; padding: 3rem 3.5rem;
        }
        @media (max-width: 860px) { .nl-card { grid-template-columns: 1fr; gap: 2.5rem; padding: 2.5rem 2rem; } }
        .nl-badge { display: inline-block; background: rgba(37,99,235,0.1); color: #2563EB; border: 1px solid rgba(37,99,235,0.25); border-radius: 20px; padding: 4px 14px; font-size: 0.75rem; font-weight: 700; margin-bottom: 1rem; }
        .nl-content h2 { font-size: clamp(1.6rem, 2.5vw, 2.2rem); margin-bottom: 0.75rem; line-height: 1.25; }
        .nl-content p { color: var(--color-text-secondary); line-height: 1.7; font-size: 0.95rem; margin-bottom: 1.5rem; }
        .nl-points { list-style: none; display: flex; flex-direction: column; gap: 8px; }
        .nl-points li { font-size: 0.88rem; color: var(--color-text-secondary); }
        .nl-form-wrap { display: flex; flex-direction: column; gap: 1.5rem; }
        .nl-form { display: flex; flex-direction: column; gap: 0.75rem; }
        .nl-form__inner { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .nl-input {
          flex: 1; min-width: 200px;
          background: rgba(15, 23, 42, 0.06);
          border: 1px solid rgba(15, 23, 42, 0.12);
          border-radius: 12px; padding: 12px 16px;
          color: var(--color-text-primary); font-size: 0.95rem;
          outline: none; transition: border-color 0.2s;
        }
        .nl-input:focus { border-color: #4338CA; }
        .nl-btn { padding: 12px 24px; white-space: nowrap; flex-shrink: 0; }
        .nl-error { color: #7C3AED; font-size: 0.8rem; margin: 0; }
        .nl-privacy { font-size: 0.75rem; color: var(--color-text-secondary); margin: 0; }
        .nl-success { text-align: center; padding: 1rem; }
        .nl-success__icon { font-size: 2.5rem; display: block; margin-bottom: 0.75rem; }
        .nl-success h3 { font-size: 1.4rem; color: #2563EB; margin-bottom: 0.5rem; }
        .nl-success p { font-size: 0.88rem; color: var(--color-text-secondary); line-height: 1.6; margin: 0; }
        .nl-social-proof { display: flex; align-items: center; gap: 12px; }
        .nl-avatars { display: flex; }
        .nl-avatar { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #4338CA, #2563EB); display: flex; align-items: center; justify-content: center; font-size: 0.65rem; font-weight: 800; color: #000; border: 2px solid var(--color-bg); margin-left: -8px; }
        .nl-avatar:first-child { margin-left: 0; }
        .nl-social-proof span { font-size: 0.78rem; color: var(--color-text-secondary); }
      `}</style>
    </section>
  );
}

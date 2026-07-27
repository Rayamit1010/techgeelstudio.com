"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useClientAuth } from "@/contexts/ClientAuthContext";

export default function PortalLogin() {
  const { login, isAuthenticated, loading } = useClientAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in → go to the portal.
  useEffect(() => {
    if (!loading && isAuthenticated) router.replace("/portal");
  }, [loading, isAuthenticated, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace("/portal");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pl-wrap">
      <div className="pl-card">
        <h1>Client Login</h1>
        <p className="pl-sub">Access your reports, invoices and project status.</p>
        <form onSubmit={onSubmit}>
          <label className="pl-label">Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className="pl-input" />
          </label>
          <label className="pl-label">Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" className="pl-input" />
          </label>
          {error && <p className="pl-error">{error}</p>}
          <button type="submit" className="pl-btn" disabled={submitting}>{submitting ? "Signing in…" : "Sign in →"}</button>
        </form>
        <p className="pl-help">Don&apos;t have access yet? <a href="/contact">Contact us</a> to set up your account.</p>
      </div>

      <style>{`
        .pl-wrap { min-height: 60vh; display: flex; align-items: center; justify-content: center; }
        .pl-card { width: 100%; max-width: 400px; background: var(--color-bg-card, rgba(255,255,255,0.03)); border: 1px solid var(--color-border, rgba(255,255,255,0.1)); border-radius: 16px; padding: 2rem; }
        .pl-card h1 { font-size: 1.5rem; margin: 0 0 0.4rem; }
        .pl-sub { font-size: 0.88rem; color: var(--color-text-secondary, #8888AA); margin: 0 0 1.5rem; }
        .pl-label { display: block; font-size: 0.82rem; color: var(--color-text-secondary, #8888AA); margin-bottom: 1rem; }
        .pl-input { display: block; width: 100%; margin-top: 0.35rem; background: rgba(255,255,255,0.05); border: 1px solid var(--color-border, rgba(255,255,255,0.15)); border-radius: 10px; padding: 0.7rem 0.9rem; color: var(--color-text-primary, #0F172A); font-size: 0.95rem; outline: none; box-sizing: border-box; }
        .pl-input:focus { border-color: #4338CA; }
        .pl-error { color: #7C3AED; font-size: 0.85rem; margin: 0 0 1rem; }
        .pl-btn { width: 100%; background: linear-gradient(135deg, #4338CA, #2563EB); color: #fff; border: none; border-radius: 10px; padding: 0.8rem; font-weight: 700; font-size: 0.95rem; cursor: pointer; }
        .pl-btn:disabled { opacity: 0.6; cursor: default; }
        .pl-help { font-size: 0.8rem; color: var(--color-text-muted, #666); margin: 1.25rem 0 0; text-align: center; }
        .pl-help a { color: #2563EB; }
      `}</style>
    </div>
  );
}

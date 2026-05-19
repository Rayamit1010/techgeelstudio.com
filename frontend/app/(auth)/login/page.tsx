"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

type BackendStatus = "checking" | "online" | "offline";

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");

  /* ── backend health check (passive indicator only — never blocks login) ── */
  const checkBackend = useCallback(async () => {
    try {
      const res = await fetch("/api/ping", { cache: "no-store" });
      setBackendStatus(res.ok ? "online" : "offline");
    } catch {
      setBackendStatus("offline");
    }
  }, []);

  useEffect(() => {
    checkBackend();
    // re-check every 30 s — purely informational
    const id = setInterval(checkBackend, 30_000);
    return () => clearInterval(id);
  }, [checkBackend]);

  useEffect(() => {
    if (!loading && isAuthenticated) router.push("/dashboard");
  }, [isAuthenticated, loading, router]);

  /* ── submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      const isNetworkError =
        msg.toLowerCase().includes("failed to fetch") ||
        msg.toLowerCase().includes("network") ||
        msg.toLowerCase().includes("fetch");
      if (isNetworkError) {
        setError("Unable to reach the server. Please try again in a moment.");
        setBackendStatus("offline");
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  /* ── fill default credentials (dev shortcut — set NEXT_PUBLIC_DEV_ADMIN_EMAIL/PASSWORD in .env.local) ── */
  const fillDefaults = () => {
    setEmail(process.env.NEXT_PUBLIC_DEV_ADMIN_EMAIL ?? "");
    setPassword(process.env.NEXT_PUBLIC_DEV_ADMIN_PASSWORD ?? "");
    setError("");
  };

  if (loading) return null;

  const statusColor =
    backendStatus === "online" ? "#0AFF9D" : backendStatus === "offline" ? "#ff4444" : "#ffaa00";
  const statusLabel =
    backendStatus === "online" ? "Server online" : backendStatus === "offline" ? "Server offline" : "Checking…";

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span
            className="gradient-text-mint"
            style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem" }}
          >
            TechGeekStudio
          </span>
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--color-text-muted)",
              display: "block",
              marginTop: "0.25rem",
            }}
          >
            Admin Dashboard
          </span>
        </div>

        {/* backend status dot — passive indicator, never disables sign-in */}
        <div className="backend-status">
          <span className="status-dot" style={{ background: statusColor }} />
          <span className="status-label" style={{ color: statusColor }}>
            {statusLabel}
          </span>
          {backendStatus === "offline" && (
            <button className="retry-btn" onClick={checkBackend} title="Retry connection">
              ↻
            </button>
          )}
        </div>

        <h1 className="login-title">Welcome Back</h1>
        <p className="login-subtitle">Sign in to your admin panel</p>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@techgeekstudio.com"
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••"
              required
            />
          </div>
          {error && <div className="login-error">{error}</div>}
          <div style={{ textAlign: "right", marginTop: "-0.5rem" }}>
            <Link href="/forgot-password" style={{ fontSize: "0.78rem", color: "var(--color-mint)", fontWeight: 600 }}>
              Forgot password?
            </Link>
          </div>
          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={submitting}
          >
            {submitting ? "Signing in…" : "Sign In →"}
          </button>
        </form>

        {process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEV_ADMIN_EMAIL && (
          <div className="login-hint">
            <span>Dev shortcut</span>
            <button className="fill-btn" onClick={fillDefaults} type="button">
              Fill
            </button>
          </div>
        )}
      </div>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg-dark);
          padding: 2rem;
        }
        .login-card {
          width: 100%;
          max-width: 420px;
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: 3rem 2.5rem;
        }
        .login-logo { text-align: center; margin-bottom: 1.25rem; }
        .login-title { font-size: 1.5rem; font-weight: 700; text-align: center; }
        .login-subtitle { font-size: 0.875rem; color: var(--color-text-secondary); text-align: center; margin-bottom: 2rem; }
        .login-form { display: flex; flex-direction: column; gap: 1.25rem; }
        .form-group { display: flex; flex-direction: column; gap: 0.4rem; }
        .form-group label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); }
        .form-group input { padding: 0.75rem 1rem; background: var(--color-bg); border: 1px solid var(--color-border); border-radius: var(--radius-md); color: var(--color-text-primary); font-size: 0.9rem; outline: none; transition: border-color 0.2s; }
        .form-group input:focus { border-color: var(--color-mint); }
        .login-error { background: rgba(255,60,60,0.1); border: 1px solid rgba(255,60,60,0.3); padding: 0.75rem 1rem; border-radius: var(--radius-md); font-size: 0.875rem; color: #ff6060; }
        .login-btn { width: 100%; margin-top: 0.5rem; }
        .login-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .login-hint { margin-top: 1.5rem; font-size: 0.75rem; color: var(--color-text-muted); text-align: center; display: flex; align-items: center; justify-content: center; gap: 0.5rem; flex-wrap: wrap; }
        .login-hint code { background: var(--color-bg); padding: 0.1em 0.4em; border-radius: 4px; font-family: var(--font-mono); }
        /* backend status */
        .backend-status { display: flex; align-items: center; justify-content: center; gap: 0.4rem; margin-bottom: 1rem; font-size: 0.75rem; }
        .status-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
        .status-label { font-weight: 600; }
        .retry-btn { background: none; border: none; cursor: pointer; color: var(--color-text-muted); font-size: 1rem; padding: 0 0.25rem; line-height: 1; transition: color 0.2s; }
        .retry-btn:hover { color: var(--color-mint); }
        .fill-btn { background: rgba(10,255,157,0.1); border: 1px solid rgba(10,255,157,0.3); color: var(--color-mint); font-size: 0.7rem; padding: 0.2em 0.6em; border-radius: 4px; cursor: pointer; transition: background 0.2s; }
        .fill-btn:hover { background: rgba(10,255,157,0.2); }
      `}</style>
    </div>
  );
}

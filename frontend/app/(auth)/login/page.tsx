"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

type BackendStatus = "checking" | "online" | "offline";

export default function LoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [backendStatus, setBackendStatus] = useState<BackendStatus>("checking");

  /* ── backend health check ── */
  const checkBackend = useCallback(async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(`${BACKEND}/api/ping`, { signal: controller.signal });
      setBackendStatus(res.ok ? "online" : "offline");
    } catch {
      setBackendStatus("offline");
    } finally {
      clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    checkBackend();
    // re-check every 10 s so user can see it come online without refreshing
    const id = setInterval(checkBackend, 10_000);
    return () => clearInterval(id);
  }, [checkBackend]);

  useEffect(() => {
    if (!loading && isAuthenticated) router.push("/dashboard");
  }, [isAuthenticated, loading, router]);

  /* ── submit ── */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (backendStatus === "offline") {
      setError("Backend server is offline. Run `php artisan serve` in the backend folder.");
      return;
    }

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
        setError("Cannot connect to server. Start the backend: `php artisan serve`");
        setBackendStatus("offline");
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  /* ── fill default credentials (dev shortcut) ── */
  const fillDefaults = () => {
    setEmail("admin@techgeekstudio.com");
    setPassword("TechGeek@2025!");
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

        {/* backend status badge */}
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

        {backendStatus === "offline" && (
          <div className="offline-banner">
            Backend is not running. Open a terminal in <code>backend/</code> and run:
            <br />
            <code className="cmd">php artisan serve</code>
          </div>
        )}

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
          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={submitting || backendStatus === "offline"}
          >
            {submitting ? "Signing in…" : "Sign In →"}
          </button>
        </form>

        <div className="login-hint">
          <span>
            Default: <code>admin@techgeekstudio.com</code> / <code>TechGeek@2025!</code>
          </span>
          <button className="fill-btn" onClick={fillDefaults} type="button">
            Fill
          </button>
        </div>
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
        .offline-banner { background: rgba(255,68,68,0.1); border: 1px solid rgba(255,68,68,0.3); border-radius: var(--radius-md); padding: 0.75rem 1rem; font-size: 0.8rem; color: #ff8080; margin-bottom: 1.25rem; line-height: 1.6; }
        .offline-banner code { font-family: var(--font-mono); background: rgba(0,0,0,0.3); padding: 0.1em 0.4em; border-radius: 3px; }
        .cmd { display: block; margin-top: 0.35rem; color: #0AFF9D; font-size: 0.85rem; }
        .fill-btn { background: rgba(10,255,157,0.1); border: 1px solid rgba(10,255,157,0.3); color: var(--color-mint); font-size: 0.7rem; padding: 0.2em 0.6em; border-radius: 4px; cursor: pointer; transition: background 0.2s; }
        .fill-btn:hover { background: rgba(10,255,157,0.2); }
      `}</style>
    </div>
  );
}

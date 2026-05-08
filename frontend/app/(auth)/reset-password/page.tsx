"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") ?? "";
  const email = searchParams.get("email") ?? "";

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token || !email) {
      setError("Invalid reset link. Please request a new one.");
      setStatus("error");
    }
  }, [token, email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      setError("Passwords do not match.");
      return;
    }
    setStatus("loading");
    setError("");
    try {
      const res = await fetch(`${BACKEND}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ token, email, password, password_confirmation: passwordConfirmation }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Reset failed.");
      setStatus("done");
      setTimeout(() => router.push("/login"), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStatus("error");
    }
  };

  return (
    <>
      {status === "done" ? (
        <div style={{ textAlign: "center", padding: "1rem 0" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>✅</div>
          <h1 className="login-title">Password Reset!</h1>
          <p style={{ color: "var(--color-text-secondary)", fontSize: "0.875rem", lineHeight: 1.6, marginTop: "0.75rem" }}>
            Your password has been updated. Redirecting to sign in…
          </p>
        </div>
      ) : (
        <>
          <h1 className="login-title">Reset Password</h1>
          <p className="login-subtitle">Choose a strong new password</p>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••"
                minLength={8}
                required
                autoFocus
              />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="••••••••••"
                minLength={8}
                required
              />
            </div>
            {error && <div className="login-error">{error}</div>}
            <button
              type="submit"
              className="btn btn-primary login-btn"
              disabled={status === "loading" || !token || !email}
            >
              {status === "loading" ? "Resetting…" : "Reset Password →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: "1.5rem", fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
            <Link href="/login" style={{ color: "var(--color-mint)", fontWeight: 600 }}>← Back to sign in</Link>
          </p>
        </>
      )}
    </>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <span className="gradient-text-mint" style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.5rem" }}>
            TechGeekStudio
          </span>
          <span style={{ fontSize: "0.75rem", color: "var(--color-text-muted)", display: "block", marginTop: "0.25rem" }}>
            Admin Dashboard
          </span>
        </div>

        <Suspense fallback={<p style={{ textAlign: "center", color: "var(--color-text-muted)" }}>Loading…</p>}>
          <ResetPasswordForm />
        </Suspense>
      </div>

      <style>{`
        .login-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: var(--color-bg-dark); padding: 2rem; }
        .login-card { width: 100%; max-width: 420px; background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: var(--radius-xl); padding: 3rem 2.5rem; }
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
      `}</style>
    </div>
  );
}

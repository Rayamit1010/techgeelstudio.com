"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

export default function CheckoutSuccessClient() {
  const [state, setState] = useState<"checking" | "paid" | "pending">("checking");

  useEffect(() => {
    let active = true;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const pid = new URLSearchParams(window.location.search).get("pid");

    const poll = async () => {
      if (!active) return;
      if (!pid) {
        setState("pending");
        return;
      }
      try {
        const res = await fetch(`${BACKEND}/api/payments/${pid}/status`);
        const data = await res.json();
        if (!active) return;
        if (data.paid) {
          setState("paid");
          return;
        }
      } catch {
        /* ignore and retry */
      }
      tries += 1;
      if (tries < 8) {
        timer = setTimeout(poll, 2000);
      } else {
        // Payment may still be confirming via webhook — reassure the user either way.
        setState("pending");
      }
    };

    timer = setTimeout(poll, 0); // defer off the effect body (no synchronous setState)
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, []);

  return (
    <main className="cs-wrap">
      <div className="container cs-inner">
        {state === "checking" && (
          <>
            <div className="cs-spinner" />
            <h1>Confirming your payment…</h1>
            <p>This only takes a moment. Please don&apos;t close this tab.</p>
          </>
        )}

        {state === "paid" && (
          <>
            <div className="cs-icon">✅</div>
            <h1>Payment successful!</h1>
            <p>Thank you — your payment is confirmed and a receipt is on its way to your inbox. Our team will reach out shortly to get you started.</p>
            <div className="cs-actions">
              <Link href="/" className="btn btn-primary">Back to Home</Link>
              <a href="https://wa.me/919354223369" className="btn btn-ghost">WhatsApp Us</a>
            </div>
          </>
        )}

        {state === "pending" && (
          <>
            <div className="cs-icon">⏳</div>
            <h1>Payment is processing</h1>
            <p>Your payment is being confirmed. If it was successful you&apos;ll receive a receipt by email within a few minutes. If anything looks off, reach out and we&apos;ll sort it out right away.</p>
            <div className="cs-actions">
              <Link href="/contact" className="btn btn-primary">Contact Support</Link>
              <Link href="/" className="btn btn-ghost">Back to Home</Link>
            </div>
          </>
        )}
      </div>

      <style>{`
        .cs-wrap { padding: clamp(88px, 11vw, 120px) 0; background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); min-height: 70vh; }
        .cs-inner { max-width: 560px; text-align: center; }
        .cs-inner h1 { font-size: clamp(1.6rem, 3vw, 2.3rem); margin: 1.25rem 0 0.75rem; }
        .cs-inner p { color: var(--color-text-secondary); line-height: 1.7; }
        .cs-icon { font-size: 3.5rem; }
        .cs-spinner { width: 44px; height: 44px; margin: 0 auto; border: 4px solid rgba(10,255,157,0.15); border-top-color: #0AFF9D; border-radius: 50%; animation: cs-spin 0.9s linear infinite; }
        @keyframes cs-spin { to { transform: rotate(360deg); } }
        .cs-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; margin-top: 2rem; }
      `}</style>
    </main>
  );
}

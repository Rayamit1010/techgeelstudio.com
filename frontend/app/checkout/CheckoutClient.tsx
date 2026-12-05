"use client";

import { metaMeasurementPayload } from "@/lib/meta-measurement";
import { useEffect, useState } from "react";
import Link from "next/link";
import { trackLeadFormSubmit } from "@/lib/analytics";

const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";

/** Packages whose price is fixed server-side (must match PaymentController::PACKAGES). */
const PACKAGES: Record<string, { label: string; display: string }> = {
  starter: { label: "Starter Plan", display: "₹15,000" },
  growth: { label: "Growth Plan", display: "₹35,000" },
};

interface RazorpayHandlerResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}
interface RazorpayInstance { open: () => void; }
interface RazorpayCtor {
  new (options: Record<string, unknown>): RazorpayInstance;
}

function loadRazorpay(): Promise<RazorpayCtor | null> {
  return new Promise((resolve) => {
    const w = window as unknown as { Razorpay?: RazorpayCtor };
    if (w.Razorpay) return resolve(w.Razorpay);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve((window as unknown as { Razorpay?: RazorpayCtor }).Razorpay ?? null);
    s.onerror = () => resolve(null);
    document.body.appendChild(s);
  });
}

export default function CheckoutClient() {
  const [pkg, setPkg] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [currency, setCurrency] = useState<string>("INR");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  // Read ?package= / ?amount= / ?currency= from the URL.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    if (p.get("package") && PACKAGES[p.get("package")!]) setPkg(p.get("package")!);
    if (p.get("amount")) setAmount(p.get("amount")!);
    if (p.get("currency")) setCurrency(p.get("currency")!.toUpperCase());
    if (p.get("cancelled")) setError("Payment cancelled. You can try again whenever you're ready.");
  }, []);

  const isPackage = !!pkg;
  const summary = isPackage
    ? `${PACKAGES[pkg].label} — ${PACKAGES[pkg].display}`
    : amount
    ? `${currency} ${Number(amount).toLocaleString("en-IN")}`
    : "Custom amount";

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      setError("Please enter your name and email.");
      return;
    }
    if (!isPackage && (!amount || Number(amount) <= 0)) {
      setError("Please enter a valid amount.");
      return;
    }
    setStatus("loading");
    setError("");

    try {
      const res = await fetch(`${BACKEND}/api/payments/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...metaMeasurementPayload(),
          package: isPackage ? pkg : undefined,
          amount: isPackage ? undefined : Number(amount),
          currency: isPackage ? undefined : currency,
          name: form.name,
          email: form.email,
          phone: form.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not start the payment.");

      trackLeadFormSubmit("checkout", isPackage ? PACKAGES[pkg].label : "custom");

      if (data.provider === "stripe" && data.checkout_url) {
        window.location.href = data.checkout_url; // Stripe hosted checkout
        return;
      }

      if (data.provider === "razorpay") {
        const Razorpay = await loadRazorpay();
        if (!Razorpay) throw new Error("Could not load the payment window. Check your connection.");
        const rzp = new Razorpay({
          key: data.key_id,
          order_id: data.order_id,
          amount: data.amount,
          currency: data.currency,
          name: "TechGeekStudio",
          description: summary,
          prefill: { name: data.name, email: data.email, contact: data.phone || "" },
          theme: { color: "#4338CA" },
          handler: async (r: RazorpayHandlerResponse) => {
            try {
              await fetch(`${BACKEND}/api/payments/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(r),
              });
            } catch {
              /* webhook is the source of truth — proceed to success regardless */
            }
            window.location.href = `/checkout/success?pid=${data.payment_id}`;
          },
          modal: { ondismiss: () => setStatus("idle") },
        });
        rzp.open();
        return;
      }

      throw new Error("Unexpected response from the payment service.");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  return (
    <div className="co-wrap">
      <div className="container">
        <div className="co-grid">
          {/* Summary */}
          <div className="co-summary">
            <span className="section-label">Secure Checkout</span>
            <h1>Complete your payment</h1>
            <div className="co-amount">{summary}</div>
            <ul className="co-trust">
              <li>🔒 256-bit encrypted — card details never touch our servers</li>
              <li>💳 UPI, cards, net banking &amp; wallets (India) · cards (international)</li>
              <li>🧾 Instant receipt by email</li>
            </ul>
            <p className="co-help">
              Questions before paying? <Link href="/contact">Talk to us</Link> or WhatsApp{" "}
              <a href="https://wa.me/919354223369">+91 93542 23369</a>.
            </p>
          </div>

          {/* Form */}
          <div className="co-card tgs-form-card">
            <form onSubmit={handlePay} className="tgs-form">
              <div className="co-field">
                <label htmlFor="checkout-name">Your Name *</label>
                <input id="checkout-name" autoComplete="name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Rahul Mehra" required />
              </div>
              <div className="co-field">
                <label htmlFor="checkout-email">Email *</label>
                <input id="checkout-email" autoComplete="email" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="rahul@company.com" required />
              </div>
              <div className="co-field">
                <label htmlFor="checkout-phone">Phone (optional)</label>
                <input id="checkout-phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" />
              </div>

              {!isPackage && (
                <div className="co-row">
                  <div className="co-field">
                    <label htmlFor="checkout-amount">Amount *</label>
                    <input id="checkout-amount" type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="15000" required />
                  </div>
                  <div className="co-field">
                    <label htmlFor="checkout-currency">Currency</label>
                    <select id="checkout-currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                      <option value="INR">INR ₹</option>
                      <option value="USD">USD $</option>
                      <option value="EUR">EUR €</option>
                      <option value="GBP">GBP £</option>
                      <option value="AED">AED</option>
                    </select>
                  </div>
                </div>
              )}

              {error && <p className="co-error" role="alert">{error}</p>}

              <button type="submit" className="btn btn-primary co-submit" disabled={status === "loading"}>
                {status === "loading" ? "Starting secure payment…" : `Pay ${isPackage ? PACKAGES[pkg].display : summary} →`}
              </button>
              <p className="co-note">You&apos;ll review the final amount on the secure payment screen before confirming.</p>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        .co-wrap { padding: clamp(80px, 10vw, 100px) 0 clamp(48px, 7vw, 80px); background: linear-gradient(180deg, var(--color-bg) 0%, var(--color-bg-dark) 100%); min-height: 70vh; }
        .co-grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 440px); gap: 4rem; align-items: start; }
        @media (max-width: 960px) { .co-grid { grid-template-columns: minmax(0, 1fr); gap: 2.5rem; } }
        .co-summary h1 { font-size: clamp(1.8rem, 3.5vw, 2.6rem); margin: 0.75rem 0 1.5rem; }
        .co-amount { font-family: var(--font-display); font-size: 2.2rem; font-weight: 800; color: #2563EB; margin-bottom: 1.75rem; }
        .co-trust { list-style: none; padding: 0; margin: 0 0 1.75rem; display: flex; flex-direction: column; gap: 0.6rem; }
        .co-trust li { font-size: 0.92rem; color: var(--color-text-secondary); }
        .co-help { font-size: 0.9rem; color: var(--color-text-secondary); }
        .co-help a { color: #2563EB; }
        .co-card { background: rgba(15, 23, 42, 0.03); border: 1px solid rgba(67,56,202,0.25); border-radius: 20px; padding: clamp(1rem, 4vw, 2.25rem) clamp(1rem, 4vw, 2rem); position: sticky; top: 100px; }
        .co-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 1rem; }
        .co-field label { font-size: 0.8rem; font-weight: 600; color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; }
        .co-field input, .co-field select { width: 100%; min-width: 0; background: rgba(15,23,42,0.03); border: 1px solid rgba(15, 23, 42, 0.1); border-radius: 10px; padding: 11px 14px; color: var(--color-text-primary); font-size: 0.92rem; outline: none; transition: border-color 0.2s; }
        .co-field input:focus, .co-field select:focus { border-color: #4338CA; }
        .co-field select option { background: #FFFFFF; }
        .co-row { display: grid; grid-template-columns: minmax(0, 1fr) 130px; gap: 1rem; }
        @media (max-width: 480px) { .co-row { grid-template-columns: minmax(0, 1fr); } }
        @media (max-width: 960px) { .co-card { position: static; } }
        .co-error { color: #7C3AED; font-size: 0.85rem; margin: 0.25rem 0; }
        .co-submit { width: 100%; padding: 14px; font-size: 1rem; margin-top: 0.75rem; }
        .co-note { font-size: 0.75rem; color: var(--color-text-muted); text-align: center; margin: 0.6rem 0 0; }
      `}</style>
    </div>
  );
}

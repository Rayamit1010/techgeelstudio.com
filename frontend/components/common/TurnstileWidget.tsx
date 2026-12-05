"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";

/**
 * Cloudflare Turnstile CAPTCHA widget.
 *
 * Env-gated: renders nothing unless NEXT_PUBLIC_TURNSTILE_SITE_KEY is set, so
 * forms keep working before keys are configured. When the key IS set, it
 * renders the challenge and calls onToken(token) once solved. The token is sent
 * to /api/leads, where the backend verifies it whenever TURNSTILE_SECRET_KEY is
 * configured.
 */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
export const TURNSTILE_ENABLED = Boolean(SITE_KEY);

interface TurnstileApi {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
}

export default function TurnstileWidget({ onToken }: { onToken: (token: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendered = useRef(false);
  const onTokenRef = useRef(onToken);

  // Keep the latest callback without re-running the render effect below.
  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!SITE_KEY) return;
    const interval = setInterval(() => {
      const ts = (window as unknown as { turnstile?: TurnstileApi }).turnstile;
      if (ts && containerRef.current && !rendered.current) {
        rendered.current = true;
        clearInterval(interval);
        ts.render(containerRef.current, {
          sitekey: SITE_KEY,
          // Normal is 300px wide; use Cloudflare’s compact presentation
          // when the form does not have enough horizontal room.
          theme: "light",
          size: containerRef.current.clientWidth < 300 ? "compact" : "normal",
          callback: (token: string) => onTokenRef.current(token),
          "expired-callback": () => onTokenRef.current(""),
          "error-callback": () => onTokenRef.current(""),
        });
      }
    }, 200);
    return () => clearInterval(interval);
  }, []);

  if (!SITE_KEY) return null;

  return (
    <>
      <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
      <div ref={containerRef} className="tgs-turnstile" aria-label="Security check" />
    </>
  );
}

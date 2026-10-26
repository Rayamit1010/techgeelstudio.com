import Link from "next/link";

/**
 * Official Hostinger partner badge (partnership approved 2026-09-14).
 *
 * The SVGs in /partners/ are Hostinger's own files, used unmodified — don't
 * recolour, crop or redraw them. The badge links to our partner referral page,
 * where Hostinger confirms the partnership to visitors. It is marked
 * rel="sponsored" because referral links can earn a commission, as search
 * engines require. NEXT_PUBLIC_HOSTINGER_REFERRAL_URL overrides it if the
 * referral code ever changes.
 */
export const HOSTINGER_REFERRAL_URL = process.env.NEXT_PUBLIC_HOSTINGER_REFERRAL_URL || "https://www.hostinger.com/in?REFERRALCODE=KQERAYAMIUQL";

type Variant = "brand-light" | "light";

export function HostingerPartnerBadge({ width = 160, variant = "brand-light" }: { width?: number; variant?: Variant }) {
  const src = variant === "light" ? "/partners/hostinger-partner-badge-light.svg" : "/partners/hostinger-partner-badge.svg";
  return (
    <a
      href={HOSTINGER_REFERRAL_URL}
      target="_blank"
      rel="sponsored nofollow noopener noreferrer"
      className="hostinger-badge"
      aria-label="TechGeekStudio is an official Hostinger Partner. Opens Hostinger's partner page."
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Hostinger Partner" width={width} height={Math.round((width * 30) / 80)} loading="lazy" decoding="async" />
    </a>
  );
}

/** Hosting section for pages where a website needs somewhere to live. */
export default function HostingerPartnerSection({ service = "Website Design & Development" }: { service?: string }) {
  return (
    <section className="hostinger-partner section-padding" aria-labelledby="hostinger-partner-title">
      <div className="container">
        <div className="hostinger-partner__card">
          <div className="hostinger-partner__badge">
            <HostingerPartnerBadge width={200} />
          </div>
          <div className="hostinger-partner__copy">
            <span className="section-label">Hosting</span>
            <h2 id="hostinger-partner-title">Hosting Through Our Hostinger Partnership</h2>
            <p>
              TechGeekStudio is an official Hostinger partner. When your website needs hosting, we can set it up on
              Hostinger in an account you own, configure SSL, backups and caching, and let you know about any partner
              offers available when you sign up.
            </p>
            <div className="hostinger-partner__actions">
              <Link href={`/contact/?service=${encodeURIComponent(service)}`} className="btn btn-primary">Ask About Hosting →</Link>
              <Link href="/partners/" className="btn btn-ghost">Platforms We Work With</Link>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        .hostinger-partner { background: var(--color-bg-dark); }
        .hostinger-partner__card {
          display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 2rem 3rem; align-items: center;
          background: var(--color-bg-card); border: 1px solid var(--color-border); border-radius: 20px;
          padding: clamp(1.5rem, 4vw, 2.5rem);
        }
        .hostinger-partner__copy h2 { font-size: clamp(1.4rem, 2.6vw, 2rem); margin: 0.5rem 0 0.75rem; }
        .hostinger-partner__copy p { margin: 0; color: var(--color-text-secondary); line-height: 1.7; max-width: 60ch; }
        .hostinger-partner__actions { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1.25rem; }
        .hostinger-badge { display: inline-block; line-height: 0; border-radius: 8px; }
        .hostinger-badge:focus-visible { outline: 2px solid #673DE6; outline-offset: 3px; }
        .hostinger-badge img { max-width: 100%; height: auto; }
        @media (max-width: 720px) { .hostinger-partner__card { grid-template-columns: 1fr; } }
      `}</style>
    </section>
  );
}

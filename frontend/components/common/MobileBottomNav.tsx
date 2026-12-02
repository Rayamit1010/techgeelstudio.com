"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Home",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    href: "/services",
    label: "Services",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="6" height="6" rx="1" /><rect x="16" y="3" width="6" height="6" rx="1" />
        <rect x="2" y="15" width="6" height="6" rx="1" /><rect x="16" y="15" width="6" height="6" rx="1" />
      </svg>
    ),
  },
  {
    href: null, // CTA button
    label: "Audit",
    isCta: true,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" />
      </svg>
    ),
  },
  {
    href: "/blog",
    label: "Blog",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      </svg>
    ),
  },
  {
    href: "/contact",
    label: "Contact",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.8a16 16 0 0 0 6.29 6.29l.88-.88a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
      </svg>
    ),
  },
];

const HIDDEN_ON = ["/dashboard", "/portal", "/embed", "/login", "/forgot-password", "/reset-password"];

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router   = useRouter();
  if (HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(p + "/"))) return null;

  // Navigate directly to /free-audit — no JS popup dependency
  const openAudit = () => router.push("/free-audit");

  return (
    <>
      <nav className="mob-nav" aria-label="Mobile quick navigation">
        {NAV_ITEMS.map((item) => {
          if (item.isCta) {
            return (
              <button
                key="cta"
                className="mob-nav__cta"
                onClick={openAudit}
                aria-label="Get Free Audit"
              >
                <span className="mob-nav__cta-ring" />
                {item.icon}
                <span className="mob-nav__label mob-nav__label--cta">{item.label}</span>
              </button>
            );
          }

          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href!);

          return (
            <Link
              key={item.href}
              href={item.href!}
              className={`mob-nav__item ${isActive ? "mob-nav__item--active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="mob-nav__icon">{item.icon}</span>
              <span className="mob-nav__label">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <style>{`
        .mob-nav {
          display: none;
        }
        @media (max-width: 960px) {
          .mob-nav {
            display: flex;
            align-items: center;
            justify-content: space-around;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 9990;
            height: calc(64px + env(safe-area-inset-bottom, 0px));
            background: rgba(248, 249, 250, 0.97);
            border-top: 1px solid rgba(67, 56, 202, 0.2);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            padding: 0 8px;
            box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.4);
            /* Safe area for iPhone home bar */
            padding-bottom: env(safe-area-inset-bottom, 0);
          }

          /* Spacer so page content isn't hidden under the bar */
          body:has(.mob-nav) { padding-bottom: calc(64px + env(safe-area-inset-bottom, 0px)); }
        }

        .mob-nav__item {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          flex: 1;
          padding: 8px 4px;
          color: rgba(15, 23, 42, 0.55);
          text-decoration: none;
          transition: color 0.2s;
          min-width: 0;
        }
        .mob-nav__item:hover,
        .mob-nav__item--active {
          color: #2563EB;
        }
        .mob-nav__item--active .mob-nav__icon {
          position: relative;
        }
        .mob-nav__item--active .mob-nav__icon::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 50%;
          transform: translateX(-50%);
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: #2563EB;
        }
        .mob-nav__icon {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* CTA Button — center, elevated */
        .mob-nav__cta {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 3px;
          flex: 1;
          padding: 6px 4px;
          background: linear-gradient(135deg, #4338CA, #2563EB);
          border: none;
          border-radius: 16px;
          color: #fff;
          cursor: pointer;
          max-width: 64px;
          height: 52px;
          margin-bottom: 6px;
          box-shadow: 0 4px 20px rgba(67, 56, 202, 0.5);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
          overflow: hidden;
        }
        .mob-nav__cta:active {
          transform: scale(0.94);
          box-shadow: 0 2px 12px rgba(67, 56, 202, 0.4);
        }
        .mob-nav__cta-ring {
          position: absolute;
          inset: -2px;
          border-radius: inherit;
          background: linear-gradient(135deg, #4338CA, #2563EB);
          opacity: 0;
          animation: cta-pulse-ring 2.5s ease-out infinite;
        }
        @keyframes cta-pulse-ring {
          0% { inset: -2px; opacity: 0.7; }
          100% { inset: -12px; opacity: 0; }
        }

        .mob-nav__label {
          font-size: 0.6rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          line-height: 1;
        }
        .mob-nav__label--cta {
          font-size: 0.6rem;
          font-weight: 700;
          color: #fff;
        }
      `}</style>
    </>
  );
}

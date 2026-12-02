"use client";
import { type ReactNode } from "react";
import Link from "next/link";
import BrandLogo from "@/components/layout/BrandLogo";
import { usePathname, useRouter } from "next/navigation";
import { ClientAuthProvider, useClientAuth } from "@/contexts/ClientAuthContext";

function PortalChrome({ children }: { children: ReactNode }) {
  const { client, logout, isAuthenticated } = useClientAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/portal/login");
  };

  return (
    <div className="cp-shell">
      <header className="cp-header">
        <Link href="/portal" className="cp-brand" aria-label="TechGeekStudio Client Portal">
          <BrandLogo className="cp-brand-image" />
          <span className="cp-brand-label">Client Portal</span>
        </Link>
        {isAuthenticated && (
          <div className="cp-header-right">
            <nav className="cp-nav">
              <Link href="/portal" className={pathname === "/portal" ? "active" : ""}>Overview</Link>
              <Link href="/portal/invoices" className={pathname?.startsWith("/portal/invoices") ? "active" : ""}>Invoices</Link>
              <Link href="/portal/documents" className={pathname?.startsWith("/portal/documents") ? "active" : ""}>Documents</Link>
            </nav>
            <span className="cp-user">{client?.name}</span>
            <button onClick={handleLogout} className="cp-logout">Log out</button>
          </div>
        )}
      </header>

      <div className="cp-main">{children}</div>

      <style>{`
        .cp-shell { min-height: 100vh; background: var(--color-bg, #F8F9FA); color: var(--color-text-primary, #0F172A); }
        .cp-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem clamp(1rem, 4vw, 2rem); border-bottom: 1px solid var(--color-border, rgba(15, 23, 42, 0.08)); flex-wrap: wrap; }
        .cp-brand { text-decoration: none; display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem 0.75rem; }
        .cp-brand-image { width: 164px; height: auto; }
        .cp-brand-label { color: #475569; font-size: 0.8rem; }
        .cp-header-right { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .cp-nav { display: flex; flex-wrap: wrap; gap: 0.5rem; }
        .cp-nav a { color: var(--color-text-secondary, #8888AA); text-decoration: none; font-size: 0.88rem; font-weight: 600; padding: 0.4rem 0.75rem; border-radius: 8px; }
        .cp-nav a:hover, .cp-nav a.active { color: #2563EB; background: rgba(37,99,235,0.08); }
        .cp-user { font-size: 0.85rem; color: var(--color-text-secondary, #8888AA); }
        .cp-logout { background: transparent; border: 1px solid var(--color-border, rgba(15, 23, 42, 0.15)); color: var(--color-text-primary, #0F172A); border-radius: 8px; padding: 0.45rem 0.9rem; font-size: 0.82rem; cursor: pointer; }
        .cp-logout:hover { border-color: #7C3AED; color: #7C3AED; }
         .cp-header-right, .cp-main, .cp-user { min-width: 0; overflow-wrap: anywhere; }
        .cp-main { max-width: 960px; margin: 0 auto; padding: clamp(1.5rem, 4vw, 2.5rem) clamp(1rem, 4vw, 2rem); }
      `}</style>
    </div>
  );
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <ClientAuthProvider>
      <PortalChrome>{children}</PortalChrome>
    </ClientAuthProvider>
  );
}

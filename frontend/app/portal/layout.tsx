"use client";
import { type ReactNode } from "react";
import Link from "next/link";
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
        <Link href="/portal" className="cp-brand">
          <span style={{ color: "#7B2FFF", fontFamily: "monospace" }}>&lt;</span>
          <span style={{ color: "#F0F0FF", fontWeight: 800 }}>TechGeek</span>
          <span style={{ color: "#7B2FFF", fontFamily: "monospace" }}>/&gt;</span>
          <span style={{ color: "#0AFF9D", fontSize: "0.8rem", marginLeft: 4 }}>Client Portal</span>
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

      <main className="cp-main">{children}</main>

      <style>{`
        .cp-shell { min-height: 100vh; background: var(--color-bg, #050510); color: var(--color-text-primary, #F0F0FF); }
        .cp-header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: 1rem clamp(1rem, 4vw, 2rem); border-bottom: 1px solid var(--color-border, rgba(255,255,255,0.08)); flex-wrap: wrap; }
        .cp-brand { text-decoration: none; font-size: 1.05rem; }
        .cp-header-right { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; }
        .cp-nav { display: flex; gap: 0.5rem; }
        .cp-nav a { color: var(--color-text-secondary, #8888AA); text-decoration: none; font-size: 0.88rem; font-weight: 600; padding: 0.4rem 0.75rem; border-radius: 8px; }
        .cp-nav a:hover, .cp-nav a.active { color: #0AFF9D; background: rgba(10,255,157,0.08); }
        .cp-user { font-size: 0.85rem; color: var(--color-text-secondary, #8888AA); }
        .cp-logout { background: transparent; border: 1px solid var(--color-border, rgba(255,255,255,0.15)); color: var(--color-text-primary, #F0F0FF); border-radius: 8px; padding: 0.45rem 0.9rem; font-size: 0.82rem; cursor: pointer; }
        .cp-logout:hover { border-color: #FF3CAC; color: #FF3CAC; }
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

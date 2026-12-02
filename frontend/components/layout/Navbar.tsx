"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import BrandLogo from "./BrandLogo";
import styles from "./EditorialNav.module.css";

const navigation = [
  { label: "Work", href: "/portfolio/" },
  { label: "Services", href: "/services/" },
  { label: "About", href: "/about/" },
  { label: "Insights", href: "/blog/" },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenPath(null);
        menuButton.current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);

  if (/^\/(dashboard|portal|embed|login|forgot-password|reset-password)(\/|$)/.test(pathname)) return null;

  return (
    <header className={styles.header}>
      <nav aria-label="Main navigation" className={styles.inner}>
        <Link href="/" className={styles.brand} aria-label="TechGeekStudio home">
          <BrandLogo className={styles.logo} />
        </Link>
        <button
          ref={menuButton}
          type="button"
          className={`navbar__hamburger ${styles.toggle}`}
          aria-expanded={open}
          aria-controls="editorial-navigation"
          onClick={() => setOpenPath(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"}
          <span aria-hidden="true">{open ? "×" : "☰"}</span>
        </button>
        <div
          id="editorial-navigation"
          className={`${styles.links} ${open ? styles.open : ""}`}
          onBlur={(event) => {
            if (open && !event.currentTarget.contains(event.relatedTarget) && event.relatedTarget !== menuButton.current) {
              setOpenPath(null);
            }
          }}
        >
          <ul>
            {navigation.map(({ label, href }) => {
              const path = href.slice(0, -1);
              const active = pathname === path || pathname.startsWith(href);
              return <li key={href}><Link aria-current={active ? "page" : undefined} href={href} onClick={() => setOpenPath(null)}>{label}</Link></li>;
            })}
          </ul>
          <Link href="/contact/#enquiry" className={styles.project} onClick={() => setOpenPath(null)}>
            Discuss your project
          </Link>
        </div>
      </nav>
    </header>
  );
}

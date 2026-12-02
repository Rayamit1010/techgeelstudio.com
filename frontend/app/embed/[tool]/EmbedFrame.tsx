"use client";
import { useEffect } from "react";

/**
 * Wraps a calculator for use inside someone else's page.
 *
 * The root layout always renders the site chrome, so embed mode hides it with a
 * class on <html> rather than a second layout (a nested layout cannot remove
 * its parent). The attribution link is the point of the embed — it is what the
 * host site gives us in exchange for a free tool — so it is never hidden and
 * never nofollow from our side.
 */
export default function EmbedFrame({ tool, title, children }: { tool: string; title: string; children: React.ReactNode }) {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add("embed-mode");

    // Tell the host page how tall we are, so it can size the iframe without a
    // scrollbar. Hosts opt in by listening; nothing breaks if they don't.
    const post = () => {
      const height = Math.ceil(document.body.scrollHeight);
      window.parent?.postMessage({ type: "tgs-embed-height", tool, height }, "*");
    };
    post();
    const ro = new ResizeObserver(post);
    ro.observe(document.body);

    return () => {
      root.classList.remove("embed-mode");
      ro.disconnect();
    };
  }, [tool]);

  return (
    <div className="embed-wrap">
      {children}
      <p className="embed-credit">
        <a href={`https://techgeekstudio.com/tools/${tool}/?utm_source=embed&utm_medium=referral&utm_campaign=${tool}`} target="_blank" rel="noopener">
          {title}
        </a>{" "}
        by <a href="https://techgeekstudio.com/?utm_source=embed&utm_medium=referral" target="_blank" rel="noopener">TechGeekStudio</a>.
        Free to embed.
      </p>
      <style>{`
        .embed-wrap { padding: 0 0 8px; }
        .embed-credit { text-align: center; font-size: 0.82rem; color: var(--color-text-secondary); padding: 10px 16px 0; margin: 0; border-top: 1px solid var(--color-border); }
        .embed-credit a { color: #2563EB; font-weight: 600; }
        .embed-wrap .calc-hero { padding-top: 24px; }
      `}</style>
    </div>
  );
}

"use client";
import { useState } from "react";
import { EMBEDDABLE_TOOLS, embedSnippet } from "@/lib/embeds";

/**
 * "Put this on your own site" block for a calculator page.
 *
 * Every embed carries a link back, so this is the tool doing outreach on its
 * own. Kept deliberately plain: a box, the code, one button.
 */
export default function EmbedSnippet({ slug }: { slug: string }) {
  const tool = EMBEDDABLE_TOOLS.find((t) => t.slug === slug);
  const [copied, setCopied] = useState(false);
  if (!tool) return null;
  const code = embedSnippet(tool);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard can be blocked; the code is selectable either way.
      setCopied(false);
    }
  };

  return (
    <section className="es">
      <div className="container es__inner">
        <h2>Use this calculator on your own site</h2>
        <p>
          Free to embed on any site, including a competitor&apos;s. Paste this where you want it to appear. The only
          condition is the credit line that comes with it.
        </p>
        <label className="es__label" htmlFor={`embed-${slug}`}>Embed code</label>
        <textarea id={`embed-${slug}`} className="es__code" readOnly rows={3} value={code} onFocus={(e) => e.currentTarget.select()} />
        <button type="button" className="btn btn-primary es__btn" onClick={copy}>
          {copied ? "Copied" : "Copy embed code"}
        </button>
        <p className="es__note">
          The frame posts its height to the parent page (<code>tgs-embed-height</code>), so you can resize it to fit if
          you want to. Questions, or want it restyled to match your site? <a href="/contact/">Ask us</a>.
        </p>
      </div>
      <style>{`
        .es { padding: 0 0 clamp(48px, 7vw, 72px); }
        .es__inner { max-width: 760px; }
        .es h2 { font-size: clamp(1.3rem, 2.4vw, 1.7rem); margin: 0 0 0.6rem; }
        .es p { color: var(--color-text-secondary); line-height: 1.7; margin: 0 0 1rem; }
        .es__label { display: block; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-secondary); margin-bottom: 0.4rem; }
        .es__code { width: 100%; font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.8rem; line-height: 1.6; padding: 0.9rem 1rem; border-radius: 12px; border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); resize: vertical; }
        .es__btn { margin-top: 0.9rem; }
        .es__note { font-size: 0.85rem; margin: 1rem 0 0; }
        .es__note code { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.9em; }
        .es__note a { color: #2563EB; }
      `}</style>
    </section>
  );
}

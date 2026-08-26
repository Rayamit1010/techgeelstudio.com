"use client";
import { useEffect, useState } from "react";

/**
 * Live Google reviews, fetched from our own backend (/api/google-reviews),
 * which proxies + caches the Places API so the key never reaches the browser.
 *
 * Styled to mirror Google's own review UI (white cards, Google palette, gold
 * stars, Roboto) — the familiar look is itself a trust signal: visitors read it
 * as genuine third-party proof rather than self-written copy. Attribution and
 * the link back to the listing are kept intact, as Google's terms require.
 *
 * Renders NOTHING until real reviews exist — no placeholders, no fake data.
 */
interface GoogleReview {
  author: string;
  photo: string | null;
  rating: number;
  text: string;
  relative: string;
  author_url: string | null;
}

interface ReviewsPayload {
  configured: boolean;
  rating?: number | null;
  total?: number;
  profile_url?: string | null;
  reviews: GoogleReview[];
}

/* Google's own star treatment: filled #FBBC04, empty #DADCE0 */
function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="gr-stars" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"
          fill={i <= Math.round(rating) ? "#FBBC04" : "#DADCE0"}>
          <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
      ))}
    </span>
  );
}

function GoogleG({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label="Google">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09a6.6 6.6 0 0 1 0-4.18V7.07H2.18a11 11 0 0 0 0 9.86l3.66-2.84z" />
      <path fill="#EA4335" d="M12 4.75c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.46 14.97.5 12 .5A11 11 0 0 0 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.16 6.16-4.16z" />
    </svg>
  );
}

/* Google truncates long reviews behind a "More" toggle — mirror that. */
function ReviewText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const isLong = text.length > 220;
  if (!isLong) return <p className="gr-text">{text}</p>;
  return (
    <p className="gr-text">
      {open ? text : `${text.slice(0, 220).trimEnd()}…`}{" "}
      <button type="button" className="gr-more" onClick={() => setOpen((v) => !v)}>
        {open ? "Less" : "More"}
      </button>
    </p>
  );
}

export default function GoogleReviews() {
  const [data, setData] = useState<ReviewsPayload | null>(null);

  useEffect(() => {
    const BACKEND = process.env.NEXT_PUBLIC_BACKEND_URL || "";
    fetch(`${BACKEND}/api/google-reviews`)
      .then((r) => r.json())
      .then((d) => setData(d))
      .catch(() => setData(null));
  }, []);

  // No reviews yet (or not configured) → render nothing at all.
  if (!data?.configured || !data.reviews?.length) return null;

  const { rating, total, profile_url, reviews } = data;

  return (
    <section className="section-padding" style={{ background: "var(--color-bg-dark)" }}>
      <div className="container">
        <div className="gr-head">
          <span className="section-label">Reviews</span>
          <h2>What clients say on <span className="gradient-text">Google</span></h2>
        </div>

        {/* Google-style summary card */}
        <div className="gr-widget">
          <div className="gr-summary">
            <div className="gr-summary-brand">
              <GoogleG size={22} />
              <span className="gr-summary-title">Google Reviews</span>
            </div>
            {typeof rating === "number" && (
              <div className="gr-summary-score">
                <span className="gr-score-num">{rating.toFixed(1)}</span>
                <span className="gr-score-right">
                  <Stars rating={rating} size={18} />
                  <span className="gr-score-count">Based on {total} review{total === 1 ? "" : "s"}</span>
                </span>
              </div>
            )}
            {profile_url && (
              <a href={profile_url} target="_blank" rel="noopener noreferrer" className="gr-write">
                Write a review
              </a>
            )}
          </div>

          {/* Google-style review cards */}
          <div className="gr-grid">
            {reviews.map((r, i) => (
              <article key={i} className="gr-card">
                <header className="gr-card-top">
                  {r.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={r.photo} alt="" width={40} height={40} className="gr-avatar" loading="lazy" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="gr-avatar gr-avatar-fallback" aria-hidden="true">{r.author.charAt(0).toUpperCase()}</div>
                  )}
                  <div className="gr-meta">
                    {r.author_url ? (
                      <a href={r.author_url} target="_blank" rel="noopener noreferrer nofollow" className="gr-author">{r.author}</a>
                    ) : (
                      <span className="gr-author">{r.author}</span>
                    )}
                    <span className="gr-when">{r.relative}</span>
                  </div>
                  <GoogleG size={18} />
                </header>
                <Stars rating={r.rating} />
                <ReviewText text={r.text} />
              </article>
            ))}
          </div>

          {profile_url && (
            <div className="gr-foot">
              <a href={profile_url} target="_blank" rel="noopener noreferrer" className="gr-all">
                <GoogleG size={16} /> Read all reviews on Google
              </a>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .gr-head { text-align: center; margin-bottom: 2.25rem; }
        /* White Google surface deliberately contrasts the dark site — reads as
           authentic third-party content, not self-written copy. */
        .gr-widget { background: #fff; border-radius: 16px; padding: 1.75rem; box-shadow: 0 4px 12px rgba(15,23,42,0.05), 0 12px 32px rgba(15,23,42,0.09);
          font-family: Roboto, "Helvetica Neue", Arial, sans-serif; }
        .gr-summary { display: flex; align-items: center; gap: 1.5rem; flex-wrap: wrap; padding-bottom: 1.25rem; border-bottom: 1px solid #DADCE0; }
        .gr-summary-brand { display: flex; align-items: center; gap: 0.55rem; }
        .gr-summary-title { font-size: 1rem; font-weight: 500; color: #202124; }
        .gr-summary-score { display: flex; align-items: center; gap: 0.75rem; }
        .gr-score-num { font-size: 2.25rem; font-weight: 400; color: #202124; line-height: 1; }
        .gr-score-right { display: flex; flex-direction: column; gap: 0.15rem; }
        .gr-score-count { font-size: 0.78rem; color: #5F6368; }
        .gr-stars { display: inline-flex; gap: 1px; }
        .gr-write { margin-left: auto; background: #1a73e8; color: #fff; font-size: 0.82rem; font-weight: 500;
          padding: 0.5rem 1rem; border-radius: 100px; text-decoration: none; transition: background .2s; }
        .gr-write:hover { background: #1765cc; }
        .gr-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; padding: 1.5rem 0; }
        .gr-card { border: 1px solid #DADCE0; border-radius: 10px; padding: 1.1rem; background: #fff; }
        .gr-card-top { display: flex; align-items: center; gap: 0.7rem; margin-bottom: 0.6rem; }
        .gr-avatar { border-radius: 50%; object-fit: cover; flex-shrink: 0; }
        .gr-avatar-fallback { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
          background: #1a73e8; color: #fff; font-weight: 500; font-size: 1rem; }
        .gr-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .gr-author { font-size: 0.88rem; font-weight: 500; color: #202124; text-decoration: none; }
        a.gr-author:hover { text-decoration: underline; }
        .gr-when { font-size: 0.73rem; color: #5F6368; }
        .gr-text { font-size: 0.85rem; line-height: 1.6; color: #3c4043; margin-top: 0.5rem; white-space: pre-line; }
        .gr-more { background: none; border: 0; padding: 0; color: #1a73e8; font-size: 0.85rem; cursor: pointer; font-family: inherit; }
        .gr-more:hover { text-decoration: underline; }
        .gr-foot { text-align: center; padding-top: 1.25rem; border-top: 1px solid #DADCE0; }
        .gr-all { display: inline-flex; align-items: center; gap: 0.5rem; color: #1a73e8; font-size: 0.88rem; font-weight: 500; text-decoration: none; }
        .gr-all:hover { text-decoration: underline; }
        @media (max-width: 600px) {
          .gr-widget { padding: 1.25rem; }
          .gr-summary { gap: 1rem; }
          .gr-write { margin-left: 0; }
        }
      `}</style>
    </section>
  );
}

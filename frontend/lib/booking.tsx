/**
 * "Book a call" scheduler link (Cal.com, Google appointment schedules,
 * Calendly…). Env-gated: set NEXT_PUBLIC_BOOKING_URL and every booking CTA
 * appears; leave it empty and they render nothing. Clicks are tracked as
 * book_call by ConversionTracking, which matches this URL's host.
 */
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL || "";

export function BookCallLink({
  className = "btn btn-ghost",
  children = "Book a 20-minute strategy call",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  if (!BOOKING_URL) return null;

  return (
    <a href={BOOKING_URL} className={className} target="_blank" rel="noopener noreferrer" data-track-location="book-call">
      {children}
    </a>
  );
}

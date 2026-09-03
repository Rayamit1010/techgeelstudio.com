import { NextRequest, NextResponse } from "next/server";

/**
 * Next.js 16 proxy (replaces middleware.ts).
 *
 * DEV SERVER ONLY. Production is a static export (NEXT_EXPORT=true), and a
 * static export has no Node process to run a proxy — Apache serves every
 * request from public/.htaccess, which carries its own copy of these rules.
 *
 * Handles one concern: the WordPress legacy URL handler — 301 redirects for old
 * WP query params, canonical trailing-slash cleanup, and blocking of WP attack
 * paths.
 *
 * There used to be a second: a /dashboard guard keyed on a `tgs_auth` presence
 * cookie, described in AuthContext as protecting the dashboard "instantly". It
 * never ran in production, so it protected nothing there — and it was redundant
 * everywhere else. The dashboard is actually guarded in two real places:
 *
 *   app/dashboard/layout.tsx  redirects to /login unless /api/auth/me has
 *                             validated the token, and renders null until then
 *   routes/api.php            auth:sanctum + EnsureAdmin on every dashboard
 *                             route — the only control an attacker cannot skip
 *
 * A cookie whose value is the literal "1" was never evidence of anything. Do
 * not reintroduce one here: a guard that runs in dev and not in production is
 * worse than no guard, because it reads like protection.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const url = request.nextUrl.clone();

  // ── WordPress post ID params ────────────────────────────────────────────
  const postId  = searchParams.get("p");
  const pageId  = searchParams.get("page_id");
  const preview = searchParams.get("preview");

  if (postId || pageId) {
    url.pathname = "/";
    url.search   = "";
    return NextResponse.redirect(url, { status: 301 });
  }

  if (preview === "true") {
    url.pathname = "/";
    url.search   = "";
    return NextResponse.redirect(url, { status: 301 });
  }

  // ── WordPress search ────────────────────────────────────────────────────
  const search = searchParams.get("s");
  if (search !== null) {
    url.pathname = "/blog";
    url.search   = "";
    return NextResponse.redirect(url, { status: 301 });
  }

  // ── WordPress category / tag / author archives ──────────────────────────
  const cat    = searchParams.get("cat");
  const tag    = searchParams.get("tag");
  const author = searchParams.get("author");
  const month  = searchParams.get("m");

  if (cat || tag || author || month) {
    url.pathname = "/blog";
    url.search   = "";
    return NextResponse.redirect(url, { status: 301 });
  }

  // ── Strip trailing index.php ────────────────────────────────────────────
  if (pathname.endsWith("/index.php")) {
    url.pathname = pathname.replace("/index.php", "") || "/";
    url.search   = "";
    return NextResponse.redirect(url, { status: 301 });
  }

  // ── Block common WordPress attack / spam paths ──────────────────────────
  const blockedPaths = [
    "/wp-admin",
    "/wp-login.php",
    "/wp-cron.php",
    "/xmlrpc.php",
    "/wp-config.php",
    "/wp-content/uploads/",
    "/wp-content/plugins/",
    "/wp-content/themes/",
    "/wp-includes/",
    "/.env",
    "/.git",
  ];

  if (blockedPaths.some((p) => pathname.startsWith(p))) {
    return new NextResponse("Not found", { status: 404 });
  }

  // ── Canonical trailing-slash normalisation ──────────────────────────────
  if (pathname !== "/" && pathname.endsWith("/") && !pathname.startsWith("/_next")) {
    url.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(url, { status: 301 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf|otf)).*)",
  ],
};

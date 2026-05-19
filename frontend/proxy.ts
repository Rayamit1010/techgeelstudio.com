import { NextRequest, NextResponse } from "next/server";

/**
 * Next.js 16 proxy (replaces middleware.ts).
 *
 * Handles two concerns:
 *  1. Dashboard auth guard — redirects unauthenticated users to /login.
 *  2. WordPress legacy URL handler — 301 redirects for old WP query params,
 *     canonical trailing-slash cleanup, and blocking of WP attack paths.
 */
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const url = request.nextUrl.clone();

  // ── 1. Dashboard auth guard ─────────────────────────────────────────────
  if (pathname.startsWith("/dashboard")) {
    const hasAuth = request.cookies.has("tgs_auth");
    if (!hasAuth) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // ── 2. WordPress post ID params ─────────────────────────────────────────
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

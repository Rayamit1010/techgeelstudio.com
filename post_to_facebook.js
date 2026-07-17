#!/usr/bin/env node
/**
 * post_to_facebook.js — publish a photo post to the TechGeekStudio Facebook Page
 * via the Graph API. Full automation: no browser, no file picker, no bot-defense.
 *
 * WHY THIS EXISTS
 * ---------------
 * Facebook's web composer can't be automated end-to-end (the file picker is a
 * native OS dialog and "Publish" is guarded against synthetic clicks). The Graph
 * API is the supported, repeatable way to post — this same script can drive
 * future AI-generated posts too.
 *
 * ONE-TIME SETUP (only you can do this — it needs a Facebook login I can't perform)
 * --------------------------------------------------------------------------------
 *   1. Open https://developers.facebook.com/tools/explorer
 *   2. Pick (or create) an app, then "Generate Access Token".
 *   3. Grant these permissions: pages_show_list, pages_manage_posts,
 *      pages_read_engagement.
 *   4. Copy the token it gives you (a USER token is fine — this script trades it
 *      for the correct Page token automatically).
 *
 * RUN
 * ---
 *   # PowerShell:
 *   $env:FB_TOKEN="PASTE_TOKEN_HERE"; node post_to_facebook.js
 *
 *   # Bash:
 *   FB_TOKEN="PASTE_TOKEN_HERE" node post_to_facebook.js
 *
 * Optional env:
 *   FB_PAGE_NAME  — substring to match your page (default: "techgeekstudio")
 *   FB_IMAGE_URL  — image to post (default: the live free-audit creative)
 *   FB_DRY_RUN=1  — resolve the page + token and print, but DON'T publish
 */

const GRAPH = "https://graph.facebook.com/v21.0";

const TOKEN = process.env.FB_TOKEN || process.env.FB_USER_TOKEN || process.env.FB_PAGE_TOKEN;
const PAGE_NAME = (process.env.FB_PAGE_NAME || "techgeekstudio").toLowerCase();
const IMAGE_URL = process.env.FB_IMAGE_URL || "https://techgeekstudio.com/social/fb_post_free_audit.png";
const DRY_RUN = process.env.FB_DRY_RUN === "1";

const MESSAGE = `🚀 Struggling to get customers from Google?

Most business websites are invisible in search — quietly losing leads every day to competitors who show up first.

🎁 Get a FREE Website & SEO Audit. In 24 hours you'll know exactly:
✅ Why you're not ranking on Google
✅ What's quietly costing you customers
✅ The exact fixes to get more leads

No cost. No obligation. Just clarity.

👉 Claim yours: techgeekstudio.com/free-audit
📲 Or WhatsApp us: +91 93542 23369

#DigitalMarketing #SEO #GoogleAds #WebDesign #DelhiBusiness #LeadGeneration`;

function die(msg) {
  console.error("\n❌ " + msg + "\n");
  process.exit(1);
}

async function graph(path, params, method = "GET") {
  const url = new URL(GRAPH + path);
  const body = new URLSearchParams(params);
  const opts = { method };
  if (method === "GET") url.search = body.toString();
  else opts.body = body;
  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    const e = json.error || {};
    die(`Graph API error (${res.status}): ${e.message || JSON.stringify(json)}` +
        (e.code ? `  [code ${e.code}${e.error_subcode ? "/" + e.error_subcode : ""}]` : ""));
  }
  return json;
}

(async () => {
  if (typeof fetch !== "function") die("Node 18+ required (needs global fetch). Run `node -v`.");
  if (!TOKEN) die("No token. Set FB_TOKEN to a Page or User access token (see setup notes at top of file).");

  // 1) Resolve the correct Page + a Page access token from the token we were given.
  console.log("🔎 Resolving your Facebook Page…");
  const me = await graph("/me/accounts", { access_token: TOKEN, limit: "100" });
  const pages = me.data || [];
  if (!pages.length) die("This token manages no Pages. Make sure it has pages_show_list and you admin the Page.");

  let page = pages.find((p) => (p.name || "").toLowerCase().includes(PAGE_NAME));
  if (!page && pages.length === 1) page = pages[0];
  if (!page) {
    console.error("Pages this token can post to:");
    pages.forEach((p) => console.error(`  • ${p.name} (id ${p.id})`));
    die(`No page matched "${PAGE_NAME}". Set FB_PAGE_NAME to one of the names above.`);
  }
  const pageToken = page.access_token;
  if (!pageToken) die(`Found page "${page.name}" but the token didn't include a Page token — add pages_manage_posts permission.`);
  console.log(`✅ Page: ${page.name} (id ${page.id})`);
  console.log(`🖼️  Image: ${IMAGE_URL}`);

  if (DRY_RUN) {
    console.log("\n(FB_DRY_RUN=1) — resolved successfully, not publishing. Unset FB_DRY_RUN to post.\n");
    return;
  }

  // 2) Publish the photo post.
  console.log("📮 Publishing…");
  const out = await graph(`/${page.id}/photos`, {
    url: IMAGE_URL,
    message: MESSAGE,
    published: "true",
    access_token: pageToken,
  }, "POST");

  const postId = out.post_id || out.id;
  console.log(`\n✅ PUBLISHED. post_id=${postId}`);
  console.log(`🔗 https://www.facebook.com/${postId}\n`);
})();
